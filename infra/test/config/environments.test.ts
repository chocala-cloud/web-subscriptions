import { describe, expect, it } from 'vitest';
import { environments } from '../../lib/config/environments';

describe('environments', () => {
  it('lets search engines index PROD only', () => {
    expect(environments.DEVELOPMENT.seo.indexable).toBe(false);
    expect(environments.PRODUCTION.seo.indexable).toBe(true);
  });

  it('names the platform WAF contract and keeps no WAF flag of its own', () => {
    expect(environments.DEVELOPMENT.waf).toEqual({
      webAclArnParameter: '/avila-labs/development/cdk-platform-infra/waf/amplify-web-acl-arn',
      originVerifySecretNameParameter:
        '/avila-labs/development/cdk-platform-infra/waf/origin-verify-secret-name',
    });
    expect(environments.PRODUCTION.waf).toEqual({
      webAclArnParameter: '/avila-labs/production/cdk-platform-infra/waf/amplify-web-acl-arn',
      originVerifySecretNameParameter:
        '/avila-labs/production/cdk-platform-infra/waf/origin-verify-secret-name',
    });
  });
});
