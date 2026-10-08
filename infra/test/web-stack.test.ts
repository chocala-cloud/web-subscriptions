import { App } from 'aws-cdk-lib';
import { Match, Template } from 'aws-cdk-lib/assertions';
import { describe, expect, it } from 'vitest';
import { environments, type WebEnvironmentConfig } from '../lib/config/environments';
import { WebStack } from '../lib/stacks/web-stack';

const synth = (config: WebEnvironmentConfig) => {
  const app = new App();
  const stack = new WebStack(app, `Test-${config.envName}`, {
    config,
    env: { account: config.account, region: config.region },
  });
  return Template.fromStack(stack);
};

const withFlags = (
  config: WebEnvironmentConfig,
  flags: { domain?: boolean; webApi?: boolean }
): WebEnvironmentConfig => ({
  ...config,
  domain: { ...config.domain, enabled: flags.domain ?? config.domain.enabled },
  webApi: { ...config.webApi, enabled: flags.webApi ?? config.webApi.enabled },
});

const appByName = (template: Template, name: string) =>
  Object.values(template.findResources('AWS::Amplify::App', { Properties: { Name: name } }))[0];

const parameterDefaults = (template: Template) =>
  Object.values(template.toJSON().Parameters as Record<string, { Default?: string }>).map(
    (p) => p.Default
  );

describe('WebStack (dev)', () => {
  const template = synth(environments.dev);

  it('creates one SSR Amplify app per frontend with its monorepo root', () => {
    template.resourceCountIs('AWS::Amplify::App', 2);

    for (const [name, root] of [
      ['landing-dev', 'apps/landing'],
      ['subscriptions-dev', 'apps/subscriptions'],
    ]) {
      template.hasResourceProperties('AWS::Amplify::App', {
        Name: name,
        Platform: 'WEB_COMPUTE',
        Repository: environments.dev.repository,
        EnvironmentVariables: [{ Name: 'AMPLIFY_MONOREPO_APP_ROOT', Value: root }],
      });
    }
  });

  it('never puts the GitHub token in the template (dynamic reference only)', () => {
    const apps = template.findResources('AWS::Amplify::App');
    for (const resource of Object.values(apps)) {
      expect(JSON.stringify(resource.Properties.AccessToken)).toContain(
        'resolve:secretsmanager:avila-labs/dev/web-subscriptions/github/amplify-access-token'
      );
    }
  });

  it('enables auto-build on main for DEV', () => {
    template.resourceCountIs('AWS::Amplify::Branch', 2);
    template.allResourcesProperties('AWS::Amplify::Branch', {
      BranchName: 'main',
      EnableAutoBuild: true,
      Stage: 'DEVELOPMENT',
      Framework: 'Next.js - SSR',
    });
  });

  it('wires app URLs and the cookie prefix into the branches', () => {
    template.hasResourceProperties('AWS::Amplify::Branch', {
      EnvironmentVariables: Match.arrayWith([
        Match.objectLike({ Name: 'NEXT_PUBLIC_LANDING_URL' }),
        { Name: 'COOKIE_PREFIX', Value: 'avl-' },
      ]),
    });
    template.hasResourceProperties('AWS::Amplify::Branch', {
      EnvironmentVariables: Match.arrayWith([
        Match.objectLike({ Name: 'NEXT_PUBLIC_SUBSCRIPTIONS_URL' }),
      ]),
    });
  });

  it('sets NEXT_PUBLIC_MOCK_MODE=false on both DEV branches', () => {
    for (const branch of Object.values(template.findResources('AWS::Amplify::Branch'))) {
      expect(branch.Properties.EnvironmentVariables).toContainEqual({
        Name: 'NEXT_PUBLIC_MOCK_MODE',
        Value: 'false',
      });
    }
  });

  it('protects both DEV branches with basic auth, credentials read from SSM at deploy time', () => {
    expect(parameterDefaults(template)).toEqual(
      expect.arrayContaining([
        '/avila-labs/dev/web-subscriptions/basic-auth/username',
        '/avila-labs/dev/web-subscriptions/basic-auth/password',
      ])
    );
    const branches = Object.values(template.findResources('AWS::Amplify::Branch'));
    expect(branches).toHaveLength(2);
    for (const branch of branches) {
      const config = branch.Properties.BasicAuthConfig;
      expect(config.EnableBasicAuth).toBe(true);
      expect(config.Username).toHaveProperty('Ref');
      expect(config.Password).toHaveProperty('Ref');
    }
  });

  it('owns no Cognito resources (the web client lives in bff-web)', () => {
    template.resourceCountIs('AWS::Cognito::UserPool', 0);
    template.resourceCountIs('AWS::Cognito::UserPoolClient', 0);
    expect(JSON.stringify(template.toJSON())).not.toContain('COGNITO_');
  });

  it('publishes app IDs and URLs to SSM', () => {
    template.resourceCountIs('AWS::SSM::Parameter', 4);
    for (const name of [
      '/avila-labs/dev/web-subscriptions/landing/amplify-app-id',
      '/avila-labs/dev/web-subscriptions/subscriptions/amplify-app-id',
      '/avila-labs/dev/web-subscriptions/landing/url',
      '/avila-labs/dev/web-subscriptions/subscriptions/url',
    ]) {
      template.hasResourceProperties('AWS::SSM::Parameter', { Name: name });
    }
  });
});

describe('web API proxy', () => {
  it('has no proxy rule while the web API is disabled', () => {
    const template = synth(environments.dev);

    expect(appByName(template, 'subscriptions-dev')?.Properties.CustomRules).toBeUndefined();
    expect(JSON.stringify(template.toJSON())).not.toContain('WEB_API_URL');
  });

  it('proxies /api/* to the bff-web URL read from SSM and exposes it to the SSR', () => {
    const template = synth(withFlags(environments.dev, { webApi: true }));

    expect(parameterDefaults(template)).toContain('/avila-labs/dev/bff-web/api-url');

    const rules = appByName(template, 'subscriptions-dev')?.Properties.CustomRules;
    expect(rules).toHaveLength(1);
    expect(rules[0]).toMatchObject({ Source: '/api/<*>', Status: '200' });
    expect(JSON.stringify(rules[0].Target)).toContain('/<*>');

    template.hasResourceProperties('AWS::Amplify::Branch', {
      EnvironmentVariables: Match.arrayWith([Match.objectLike({ Name: 'WEB_API_URL' })]),
    });
    expect(appByName(template, 'landing-dev')?.Properties.CustomRules).toBeUndefined();
  });
});

describe('WebStack (prod)', () => {
  const template = synth(environments.prod);

  it('builds the dedicated deploy-prod branch with auto-build disabled', () => {
    template.allResourcesProperties('AWS::Amplify::Branch', {
      BranchName: 'deploy-prod',
      EnableAutoBuild: false,
      Stage: 'PRODUCTION',
    });
  });

  it('keeps PROD public (no basic auth)', () => {
    for (const branch of Object.values(template.findResources('AWS::Amplify::Branch'))) {
      expect(branch.Properties.BasicAuthConfig).toBeUndefined();
    }
  });

  it('does not set NEXT_PUBLIC_MOCK_MODE in PROD', () => {
    expect(JSON.stringify(template.toJSON())).not.toContain('NEXT_PUBLIC_MOCK_MODE');
  });
});

describe('mock mode', () => {
  it('writes the flag as a string when enabled', () => {
    const template = synth({ ...environments.dev, mockMode: true });

    template.allResourcesProperties('AWS::Amplify::Branch', {
      EnvironmentVariables: Match.arrayWith([{ Name: 'NEXT_PUBLIC_MOCK_MODE', Value: 'true' }]),
    });
  });
});

describe('custom domains', () => {
  it('uses Amplify default URLs while domains are disabled', () => {
    const template = synth(withFlags(environments.dev, { domain: false }));

    template.resourceCountIs('AWS::Amplify::Domain', 0);
    const urlParam = template.findResources('AWS::SSM::Parameter', {
      Properties: { Name: '/avila-labs/dev/web-subscriptions/subscriptions/url' },
    });
    const value = JSON.stringify(urlParam);
    expect(value).toContain('DefaultDomain');
    expect(value).not.toContain('chocala.cloud');
  });

  it('maps landing to the zone apex and subscriptions to app.<zone> in DEV', () => {
    const template = synth(withFlags(environments.dev, { domain: true }));

    template.resourceCountIs('AWS::Amplify::Domain', 2);
    template.hasResourceProperties('AWS::Amplify::Domain', {
      DomainName: 'dev.chocala.cloud',
      SubDomainSettings: [{ BranchName: 'main', Prefix: '' }],
    });
    template.hasResourceProperties('AWS::Amplify::Domain', {
      DomainName: 'app.dev.chocala.cloud',
      SubDomainSettings: [{ BranchName: 'main', Prefix: '' }],
    });
  });

  it('leaves the certificate to Amplify (no CertificateSettings)', () => {
    const template = synth(withFlags(environments.dev, { domain: true }));

    for (const domain of Object.values(template.findResources('AWS::Amplify::Domain'))) {
      expect(domain.Properties.CertificateSettings).toBeUndefined();
    }
  });

  it('points app URLs to the custom domains', () => {
    const template = synth(withFlags(environments.dev, { domain: true }));

    template.hasResourceProperties('AWS::Amplify::Branch', {
      EnvironmentVariables: Match.arrayWith([
        { Name: 'NEXT_PUBLIC_LANDING_URL', Value: 'https://dev.chocala.cloud' },
      ]),
    });
    template.hasResourceProperties('AWS::SSM::Parameter', {
      Name: '/avila-labs/dev/web-subscriptions/subscriptions/url',
      Value: 'https://app.dev.chocala.cloud',
    });
  });

  it('serves www and redirects it to the apex in PROD, keeping the proxy on subscriptions', () => {
    const template = synth(withFlags(environments.prod, { domain: true, webApi: true }));

    template.hasResourceProperties('AWS::Amplify::Domain', {
      DomainName: 'chocala.cloud',
      SubDomainSettings: [
        { BranchName: 'deploy-prod', Prefix: '' },
        { BranchName: 'deploy-prod', Prefix: 'www' },
      ],
    });
    template.hasResourceProperties('AWS::Amplify::Domain', {
      DomainName: 'app.chocala.cloud',
      SubDomainSettings: [{ BranchName: 'deploy-prod', Prefix: '' }],
    });
    expect(appByName(template, 'landing-prod')?.Properties.CustomRules).toEqual([
      { Source: 'https://www.chocala.cloud', Target: 'https://chocala.cloud', Status: '301' },
    ]);
    const proxy = appByName(template, 'subscriptions-prod')?.Properties.CustomRules;
    expect(proxy).toHaveLength(1);
    expect(proxy[0]).toMatchObject({ Source: '/api/<*>', Status: '200' });
  });
});
