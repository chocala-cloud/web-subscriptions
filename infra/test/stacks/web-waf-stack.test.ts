import { readFileSync } from 'node:fs';
import { Match, Template } from 'aws-cdk-lib/assertions';
import { App, type CfnElement } from 'aws-cdk-lib/core';
import { describe, expect, it } from 'vitest';
import { type EnvironmentConfig, environments } from '../../lib/config/environments';
import { WebStack } from '../../lib/stacks/web-stack';
import { WebWafStack } from '../../lib/stacks/web-waf-stack';

// What the CLI injects: with "weak" references a bare App() would test an ExportsReader instead
const { context: cdkContext } = JSON.parse(
  readFileSync(new URL('../../cdk.json', import.meta.url), 'utf8')
) as { context: Record<string, unknown> };

const synthWaf = (config: EnvironmentConfig, amplifyApp: { name: string; arn: string }) => {
  const stack = new WebWafStack(new App(), 'TestWaf', {
    config,
    env: { account: config.account, region: 'us-east-1' },
    amplifyApp,
  });
  return { stack, template: Template.fromStack(stack) };
};

const SUBSCRIPTIONS_ARN = 'arn:aws:amplify:eu-west-1:792289066708:apps/subscriptions123';

describe('WebWafStack', () => {
  const config = environments.PRODUCTION;
  const { stack, template } = synthWaf(config, {
    name: 'chocala-web-subscriptions-production',
    arn: SUBSCRIPTIONS_ARN,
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

  it('associates the platform web ACL, read from SSM at deploy time, with its one app', () => {
    template.resourceCountIs('AWS::WAFv2::WebACLAssociation', 1);
    template.hasResource('AWS::WAFv2::WebACLAssociation', {
      Condition: 'WebAclPublished',
      Properties: { ResourceArn: SUBSCRIPTIONS_ARN, WebACLArn: aclArn },
    });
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
  it('attaches only the subscriptions app, read from the eu-west-1 stack outputs', () => {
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
      amplifyApp: { name: web.subscriptions.appName, arn: web.subscriptions.amplifyApp.arn },
    });
    const template = Template.fromStack(waf);
    const published = Template.fromStack(web).findOutputs('*') as Record<
      string,
      { Value: unknown }
    >;
    const publishedIds = Object.keys(published).filter((id) => id.startsWith('PublishOutput'));
    const subscriptionsApp = web.getLogicalId(
      web.subscriptions.amplifyApp.node.defaultChild as CfnElement
    );

    template.resourceCountIs('AWS::WAFv2::WebACLAssociation', 1);
    template.hasResourceProperties('AWS::WAFv2::WebACLAssociation', {
      ResourceArn: {
        'Fn::GetStackOutput': {
          StackName: 'TestWeb',
          OutputName: Match.stringLikeRegexp('^PublishOutput'),
          Region: 'eu-west-1',
        },
      },
    });
    template.resourceCountIs('Custom::CrossRegionExportReader', 0);
    expect(publishedIds).toHaveLength(1);
    expect(published[publishedIds[0] ?? '']?.Value).toEqual({
      'Fn::GetAtt': [subscriptionsApp, 'Arn'],
    });
    expect(Object.keys(template.findResources('AWS::WAFv2::WebACLAssociation'))).toEqual([
      expect.stringMatching(/^chocalawebsubscriptionsproductionWebAcl/),
    ]);
  });
});
