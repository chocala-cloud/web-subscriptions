import { App } from 'aws-cdk-lib';
import { Template } from 'aws-cdk-lib/assertions';
import { describe, expect, it } from 'vitest';
import { environments } from '../lib/config/environments';
import { WebWafStack } from '../lib/stacks/web-waf-stack';

describe('WebWafStack', () => {
  const config = environments.dev;
  const stack = new WebWafStack(new App(), 'Test-waf', {
    config,
    env: { account: config.account, region: 'us-east-1' },
    amplifyAppArns: {
      Landing: 'arn:aws:amplify:eu-west-1:068889454979:apps/dlanding',
      Subscriptions: 'arn:aws:amplify:eu-west-1:068889454979:apps/dsubscriptions',
    },
  });
  const template = Template.fromStack(stack);

  it('is deployed to us-east-1', () => {
    expect(stack.region).toBe('us-east-1');
  });

  it('associates the platform web ACL with every Amplify app', () => {
    template.resourceCountIs('AWS::WAFv2::WebACLAssociation', 2);
    for (const app of ['dlanding', 'dsubscriptions']) {
      template.hasResourceProperties('AWS::WAFv2::WebACLAssociation', {
        ResourceArn: `arn:aws:amplify:eu-west-1:068889454979:apps/${app}`,
      });
    }
  });

  it('reads the web ACL ARN from the platform SSM parameter', () => {
    const parameters = template.toJSON().Parameters as Record<string, { Default?: string }>;
    expect(Object.values(parameters).map((p) => p.Default)).toContain(
      '/avila-labs/dev/cdk-platform-infra/waf/amplify-web-acl-arn'
    );
  });

  it('creates no web ACL of its own (owned by platform infra)', () => {
    template.resourceCountIs('AWS::WAFv2::WebACL', 0);
  });
});
