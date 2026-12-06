import { describe, expect, it } from 'vitest';
import { environments } from '../../lib/config/environments';

describe('environments', () => {
  it('lets search engines index PROD only', () => {
    expect(environments.DEVELOPMENT.seo.indexable).toBe(false);
    expect(environments.PRODUCTION.seo.indexable).toBe(true);
  });

  // DEV and local stay out of Clarity: test visits would mix with real ones
  it('measures the PROD landing with Clarity only', () => {
    expect(environments.PRODUCTION.analytics.clarityProjectId).toMatch(/^[a-z0-9]+$/);
    expect(environments.DEVELOPMENT.analytics.clarityProjectId).toBeUndefined();
  });

  // C2: the PROD landing's amplifyapp host served the site as a duplicate of the apex
  it('names the PROD landing amplifyapp host of its own branch, and none in DEV', () => {
    const { amplify, domain } = environments.PRODUCTION;

    expect(domain.landingDefaultHost).toMatch(
      new RegExp(`^${amplify.branch}\\.d[a-z0-9]+\\.amplifyapp\\.com$`)
    );
    expect(environments.DEVELOPMENT.domain.landingDefaultHost).toBeUndefined();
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
