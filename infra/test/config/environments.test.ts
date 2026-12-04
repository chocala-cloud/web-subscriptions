import { describe, expect, it } from 'vitest';
import { environments } from '../../lib/config/environments';

describe('environments', () => {
  it('names the platform WAF contract and keeps no WAF flag of its own', () => {
    expect(environments.DEVELOPMENT.waf).toEqual({
      webAclArnParameter: '/avila-labs/development/cdk-platform-infra/waf/amplify-web-acl-arn',
    });
    expect(environments.PRODUCTION.waf).toEqual({
      webAclArnParameter: '/avila-labs/production/cdk-platform-infra/waf/amplify-web-acl-arn',
    });
  });
});
