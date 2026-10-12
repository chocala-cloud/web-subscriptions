import { Match, Template } from 'aws-cdk-lib/assertions';
import { App } from 'aws-cdk-lib/core';
import { describe, expect, it } from 'vitest';
import { type EnvironmentConfig, environments } from '../../lib/config/environments';
import { WebStack } from '../../lib/stacks/web-stack';
import { WebWafStack } from '../../lib/stacks/web-waf-stack';

const withWaf = (config: EnvironmentConfig): EnvironmentConfig => ({
  ...config,
  waf: { ...config.waf, enabled: true },
});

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
  const config = withWaf(environments.PRODUCTION);
  const { stack, template } = synthWaf(config, {
    'chocala-web-landing-production': LANDING_ARN,
    'chocala-web-subscriptions-production': SUBSCRIPTIONS_ARN,
  });

  it('lives in us-east-1, where Amplify requires CLOUDFRONT-scoped web ACLs', () => {
    expect(stack.region).toBe('us-east-1');
  });

  it('associates the platform web ACL, read from SSM at deploy time, with every app', () => {
    template.resourceCountIs('AWS::WAFv2::WebACLAssociation', 2);

    const aclParam = Object.entries(
      template.toJSON().Parameters as Record<string, { Default?: string }>
    ).find(([, p]) => p.Default === config.waf.webAclArnParameter);
    expect(aclParam).toBeDefined();

    for (const resourceArn of [LANDING_ARN, SUBSCRIPTIONS_ARN]) {
      template.hasResourceProperties('AWS::WAFv2::WebACLAssociation', {
        ResourceArn: resourceArn,
        WebACLArn: { Ref: aclParam?.[0] },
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
  it('takes the app ARNs from the eu-west-1 stack and keys them by app name', () => {
    const config = withWaf(environments.PRODUCTION);
    const app = new App();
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

    template.resourceCountIs('AWS::WAFv2::WebACLAssociation', 2);
    template.allResourcesProperties('AWS::WAFv2::WebACLAssociation', {
      ResourceArn: { 'Fn::GetAtt': [Match.stringLikeRegexp('ExportsReader'), Match.anyValue()] },
    });
    expect(Object.keys(template.findResources('AWS::WAFv2::WebACLAssociation')).sort()).toEqual([
      expect.stringMatching(/^chocalaweblandingproductionWebAcl/),
      expect.stringMatching(/^chocalawebsubscriptionsproductionWebAcl/),
    ]);
  });
});
