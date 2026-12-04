import { readFileSync } from 'node:fs';
import { Match, Template } from 'aws-cdk-lib/assertions';
import { App } from 'aws-cdk-lib/core';
import { describe, expect, it } from 'vitest';
import { type EnvironmentConfig, environments } from '../../lib/config/environments';
import { WebStack } from '../../lib/stacks/web-stack';
import { WebWafStack } from '../../lib/stacks/web-waf-stack';

// What the CLI injects: with "weak" references a bare App() would test an ExportsReader instead
const { context: cdkContext } = JSON.parse(
  readFileSync(new URL('../../cdk.json', import.meta.url), 'utf8')
) as { context: Record<string, unknown> };

const synthWaf = (config: EnvironmentConfig, amplifyAppArns: Record<string, string>) => {
  const stack = new WebWafStack(new App(), 'TestWaf', {
    config,
    env: { account: config.account, region: 'us-east-1' },
    amplifyAppArns,
  });
  return { stack, template: Template.fromStack(stack) };
};

const LANDING_ARN = 'arn:aws:amplify:eu-west-1:792289066708:apps/landing123';
const SUBSCRIPTIONS_ARN = 'arn:aws:amplify:eu-west-1:792289066708:apps/subscriptions123';

describe('WebWafStack', () => {
  const config = environments.PRODUCTION;
  const { stack, template } = synthWaf(config, {
    'chocala-web-landing-production': LANDING_ARN,
    'chocala-web-subscriptions-production': SUBSCRIPTIONS_ARN,
  });
  const aclArn = {
    Ref: Object.entries(template.toJSON().Parameters as Record<string, { Default?: string }>).find(
      ([, p]) => p.Default === config.waf.webAclArnParameter
    )?.[0],
  };

  it('lives in us-east-1, where Amplify requires CLOUDFRONT-scoped web ACLs', () => {
    expect(stack.region).toBe('us-east-1');
  });

  it('associates only while the platform publishes an ARN instead of "none"', () => {
    expect(aclArn.Ref).toBeDefined();
    expect(template.toJSON().Conditions).toEqual({
      WebAclPublished: { 'Fn::Not': [{ 'Fn::Equals': [aclArn, 'none'] }] },
    });
  });

  it('associates the platform web ACL, read from SSM at deploy time, with every app', () => {
    template.resourceCountIs('AWS::WAFv2::WebACLAssociation', 2);

    for (const resourceArn of [LANDING_ARN, SUBSCRIPTIONS_ARN]) {
      template.hasResource('AWS::WAFv2::WebACLAssociation', {
        Condition: 'WebAclPublished',
        Properties: { ResourceArn: resourceArn, WebACLArn: aclArn },
      });
    }
  });

  it('owns no web ACL or rules (cdk-platform-infra does)', () => {
    template.resourceCountIs('AWS::WAFv2::WebACL', 0);
    template.resourceCountIs('AWS::WAFv2::IPSet', 0);
    template.resourceCountIs('AWS::WAFv2::RuleGroup', 0);
  });

  it('tags the stack like the web stack', () => {
    expect(stack.tags.tagValues()).toEqual({
      Project: 'chocala-web',
      Environment: 'PRODUCTION',
      ManagedBy: 'cdk',
    });
  });
});

describe('WebWafStack wired to WebStack across regions', () => {
  it('reads the app ARNs from the eu-west-1 stack outputs, as the CLI synthesises it', () => {
    const config = environments.PRODUCTION;
    const app = new App({ context: cdkContext });
    const web = new WebStack(app, 'TestWeb', {
      config,
      env: { account: config.account, region: config.region },
      crossRegionReferences: true,
    });
    // Construct ids must be plain strings: amplifyApp.appName is a deploy-time token and fails synth
    const waf = new WebWafStack(app, 'TestWaf', {
      config,
      env: { account: config.account, region: 'us-east-1' },
      crossRegionReferences: true,
      amplifyAppArns: {
        [web.landing.appName]: web.landing.amplifyApp.arn,
        [web.subscriptions.appName]: web.subscriptions.amplifyApp.arn,
      },
    });
    const template = Template.fromStack(waf);
    const published = Object.keys(Template.fromStack(web).findOutputs('*')).filter((id) =>
      id.startsWith('PublishOutput')
    );

    template.resourceCountIs('AWS::WAFv2::WebACLAssociation', 2);
    template.allResourcesProperties('AWS::WAFv2::WebACLAssociation', {
      ResourceArn: {
        'Fn::GetStackOutput': {
          StackName: 'TestWeb',
          OutputName: Match.stringLikeRegexp('^PublishOutput'),
          Region: 'eu-west-1',
        },
      },
    });
    template.resourceCountIs('Custom::CrossRegionExportReader', 0);
    expect(published).toHaveLength(2);
    expect(Object.keys(template.findResources('AWS::WAFv2::WebACLAssociation')).sort()).toEqual([
      expect.stringMatching(/^chocalaweblandingproductionWebAcl/),
      expect.stringMatching(/^chocalawebsubscriptionsproductionWebAcl/),
    ]);
  });
});
