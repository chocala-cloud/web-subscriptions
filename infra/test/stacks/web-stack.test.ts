import { Match, Template } from 'aws-cdk-lib/assertions';
import { App } from 'aws-cdk-lib/core';
import { describe, expect, it } from 'vitest';
import { type EnvironmentConfig, environments } from '../../lib/config/environments';
import { WebStack } from '../../lib/stacks/web-stack';

const synth = (config: EnvironmentConfig) => {
  const app = new App();
  const stack = new WebStack(app, `Test-${config.env}`, {
    config,
    env: { account: config.account, region: config.region },
  });
  return Template.fromStack(stack);
};

const withDomain = (config: EnvironmentConfig, enabled: boolean): EnvironmentConfig => ({
  ...config,
  domain: { ...config.domain, enabled },
});

const appLogicalId = (template: Template, name: string) => {
  const [id] = Object.keys(
    template.findResources('AWS::Amplify::App', { Properties: { Name: name } })
  );
  expect(id).toBeDefined();
  return id;
};

const appByName = (template: Template, name: string) =>
  Object.values(template.findResources('AWS::Amplify::App', { Properties: { Name: name } }))[0];

const branchVariables = (template: Template, appName: string) => {
  const appId = appLogicalId(template, appName);
  const branches = Object.values(template.findResources('AWS::Amplify::Branch')).filter((branch) =>
    JSON.stringify(branch.Properties.AppId).includes(`"${appId}"`)
  );
  expect(branches).toHaveLength(1);
  return branches[0]?.Properties.EnvironmentVariables;
};

const parameterDefaults = (template: Template) =>
  Object.values(template.toJSON().Parameters as Record<string, { Default?: string }>).map(
    (p) => p.Default
  );

const parameterIdByDefault = (template: Template, path: string) => {
  const [id] = Object.entries(
    template.toJSON().Parameters as Record<string, { Default?: string }>
  ).find(([, p]) => p.Default === path) ?? [undefined];
  expect(id).toBeDefined();
  return id;
};

// The alpha references the branch with Fn::GetAtt instead of a literal name
const branchRef = { 'Fn::GetAtt': [Match.anyValue(), 'BranchName'] };

// Path-based logical id, the same one infra/cdk.out/ChocalaWeb-development.template.json has
const SUBSCRIPTIONS_COMPUTE_ROLE = { Ref: 'chocalawebsubscriptionsComputeRole5D277838' };

describe('WebStack (DEVELOPMENT)', () => {
  const template = synth(environments.DEVELOPMENT);

  it('creates one SSR Amplify app per frontend with its monorepo root', () => {
    template.resourceCountIs('AWS::Amplify::App', 2);

    for (const [name, root] of [
      ['chocala-web-landing-development', 'apps/landing'],
      ['chocala-web-subscriptions-development', 'apps/subscriptions'],
    ]) {
      template.hasResourceProperties('AWS::Amplify::App', {
        Name: name,
        Platform: 'WEB_COMPUTE',
        Repository: 'https://github.com/chocala-cloud/web-subscriptions',
        EnvironmentVariables: [{ Name: 'AMPLIFY_MONOREPO_APP_ROOT', Value: root }],
      });
    }
  });

  it('connects through the GitHub App token, read from Secrets Manager at deploy time', () => {
    template.allResourcesProperties('AWS::Amplify::App', { OauthToken: Match.absent() });
    for (const app of Object.values(template.findResources('AWS::Amplify::App'))) {
      expect(JSON.stringify(app.Properties.AccessToken)).toContain(
        'resolve:secretsmanager:avila-labs/development/web-subscriptions/github/amplify-access-token'
      );
    }
  });

  it('creates a service role and an SSR compute role per app (alpha defaults)', () => {
    template.resourceCountIs('AWS::IAM::Role', 4);
    template.allResourcesProperties('AWS::Amplify::App', {
      IAMServiceRole: Match.anyValue(),
      ComputeRoleArn: Match.anyValue(),
    });
  });

  it('auto-builds main as a Next.js SSR branch without PR previews', () => {
    template.resourceCountIs('AWS::Amplify::Branch', 2);
    template.allResourcesProperties('AWS::Amplify::Branch', {
      BranchName: 'main',
      EnableAutoBuild: true,
      Stage: 'DEVELOPMENT',
      Framework: 'Next.js - SSR',
      EnablePullRequestPreview: false,
    });
  });

  it('wires each app to the other one and the cookie prefix into subscriptions', () => {
    expect(branchVariables(template, 'chocala-web-landing-development')).toContainEqual({
      Name: 'NEXT_PUBLIC_SUBSCRIPTIONS_URL',
      Value: 'https://app.dev.chocala.cloud',
    });
    expect(branchVariables(template, 'chocala-web-subscriptions-development')).toEqual(
      expect.arrayContaining([
        { Name: 'NEXT_PUBLIC_LANDING_URL', Value: 'https://dev.chocala.cloud' },
        { Name: 'COOKIE_PREFIX', Value: 'avl-' },
      ])
    );
  });

  it('keeps the DEV landing out of search engines, pointed at its own origin', () => {
    expect(branchVariables(template, 'chocala-web-landing-development')).toEqual(
      expect.arrayContaining([
        { Name: 'NEXT_PUBLIC_SITE_URL', Value: 'https://dev.chocala.cloud' },
        { Name: 'NEXT_PUBLIC_SEO_INDEXABLE', Value: 'false' },
      ])
    );
    expect(branchVariables(template, 'chocala-web-subscriptions-development')).not.toContainEqual(
      expect.objectContaining({ Name: 'NEXT_PUBLIC_SEO_INDEXABLE' })
    );
  });

  it('loads no Clarity in DEV', () => {
    expect(JSON.stringify(template.toJSON())).not.toContain('NEXT_PUBLIC_CLARITY_PROJECT_ID');
  });

  it('sets NEXT_PUBLIC_MOCK_MODE=false on both branches', () => {
    for (const branch of Object.values(template.findResources('AWS::Amplify::Branch'))) {
      expect(branch.Properties.EnvironmentVariables).toContainEqual({
        Name: 'NEXT_PUBLIC_MOCK_MODE',
        Value: 'false',
      });
    }
  });

  it('protects both branches with basic auth, credentials read from SSM at deploy time', () => {
    expect(parameterDefaults(template)).toEqual(
      expect.arrayContaining([
        '/avila-labs/development/web-subscriptions/basic-auth/username',
        '/avila-labs/development/web-subscriptions/basic-auth/password',
      ])
    );
    for (const branch of Object.values(template.findResources('AWS::Amplify::Branch'))) {
      const config = branch.Properties.BasicAuthConfig;
      expect(config.EnableBasicAuth).toBe(true);
      expect(config.Username).toHaveProperty('Ref');
      expect(config.Password).toHaveProperty('Ref');
    }
  });

  it('owns no Cognito resources (the web client lives in cdk-bff-subscriptions)', () => {
    template.resourceCountIs('AWS::Cognito::UserPool', 0);
    template.resourceCountIs('AWS::Cognito::UserPoolClient', 0);
  });

  it('publishes each app id and URL to SSM and as stack outputs', () => {
    template.resourceCountIs('AWS::SSM::Parameter', 4);

    for (const [app, url] of [
      ['landing', 'https://dev.chocala.cloud'],
      ['subscriptions', 'https://app.dev.chocala.cloud'],
    ] as const) {
      const appName = `chocala-web-${app}-development`;
      const prefix = `/avila-labs/development/web-subscriptions/${appName}`;

      template.hasResourceProperties('AWS::SSM::Parameter', {
        Name: `${prefix}/amplify-app-id`,
        Value: { 'Fn::GetAtt': [appLogicalId(template, appName), 'AppId'] },
      });
      template.hasResourceProperties('AWS::SSM::Parameter', { Name: `${prefix}/url`, Value: url });
      expect(Object.values(template.findOutputs('*')).map((o) => o.Value)).toContain(url);
    }
  });

  it('maps landing to the zone apex and subscriptions to app.<zone>', () => {
    template.resourceCountIs('AWS::Amplify::Domain', 2);
    template.hasResourceProperties('AWS::Amplify::Domain', {
      DomainName: 'dev.chocala.cloud',
      SubDomainSettings: [{ BranchName: branchRef, Prefix: '' }],
    });
    template.hasResourceProperties('AWS::Amplify::Domain', {
      DomainName: 'app.dev.chocala.cloud',
      SubDomainSettings: [{ BranchName: branchRef, Prefix: '' }],
    });
  });

  // C1 of AVL-57: a wrong Domain makes the browser drop the consent cookie without a word
  it('shares the consent cookie across the DEV zone, in both apps', () => {
    for (const app of ['landing', 'subscriptions']) {
      expect(branchVariables(template, `chocala-web-${app}-development`), app).toContainEqual({
        Name: 'NEXT_PUBLIC_CONSENT_COOKIE_DOMAIN',
        Value: 'dev.chocala.cloud',
      });
    }
  });

  it('leaves the certificate to Amplify and adds no www redirect', () => {
    for (const domain of Object.values(template.findResources('AWS::Amplify::Domain'))) {
      expect(domain.Properties.CertificateSettings).toBeUndefined();
    }
    expect(
      appByName(template, 'chocala-web-landing-development')?.Properties.CustomRules
    ).toBeUndefined();
  });

  it('proxies subscriptions /api/* to the BFF URL read from SSM and exposes it to the SSR', () => {
    const apiUrl = {
      Ref: parameterIdByDefault(template, '/avila-labs/development/cdk-bff-subscriptions/api-url'),
    };

    expect(
      appByName(template, 'chocala-web-subscriptions-development')?.Properties.CustomRules
    ).toEqual([
      { Source: '/api/<*>', Target: { 'Fn::Join': ['', [apiUrl, '/<*>']] }, Status: '200' },
    ]);
    expect(branchVariables(template, 'chocala-web-subscriptions-development')).toContainEqual({
      Name: 'WEB_API_URL',
      Value: apiUrl,
    });
    expect(branchVariables(template, 'chocala-web-landing-development')).not.toContainEqual(
      expect.objectContaining({ Name: 'WEB_API_URL' })
    );
  });

  it('lets only the subscriptions SSR read the origin-verify secret replica, by name', () => {
    const secretName = {
      Ref: parameterIdByDefault(
        template,
        '/avila-labs/development/cdk-platform-infra/waf/origin-verify-secret-name'
      ),
    };

    template.resourceCountIs('AWS::IAM::Policy', 1);
    template.hasResourceProperties('AWS::IAM::Policy', {
      Roles: [SUBSCRIPTIONS_COMPUTE_ROLE],
      PolicyDocument: {
        Statement: [
          {
            Action: 'secretsmanager:GetSecretValue',
            Effect: 'Allow',
            // new App() has no enablePartitionLiterals: the deployed template says arn:aws:
            Resource: {
              'Fn::Join': [
                '',
                [
                  'arn:',
                  { Ref: 'AWS::Partition' },
                  ':secretsmanager:eu-west-1:068889454979:secret:',
                  secretName,
                  '-??????',
                ],
              ],
            },
          },
        ],
      },
    });
  });

  it('gives the subscriptions SSR the secret name, never its value', () => {
    const secretName = {
      Ref: parameterIdByDefault(
        template,
        '/avila-labs/development/cdk-platform-infra/waf/origin-verify-secret-name'
      ),
    };

    expect(branchVariables(template, 'chocala-web-subscriptions-development')).toContainEqual({
      Name: 'WEB_API_ORIGIN_SECRET_NAME',
      Value: secretName,
    });
    expect(branchVariables(template, 'chocala-web-landing-development')).not.toContainEqual(
      expect.objectContaining({ Name: 'WEB_API_ORIGIN_SECRET_NAME' })
    );
    expect(JSON.stringify(template.toJSON())).not.toContain(
      'resolve:secretsmanager:avila-labs/development/cdk-platform-infra'
    );
  });
});

describe('WebStack (PRODUCTION)', () => {
  const template = synth(environments.PRODUCTION);

  it('builds the dedicated deploy-prod branch with auto-build disabled', () => {
    template.allResourcesProperties('AWS::Amplify::Branch', {
      BranchName: 'deploy-prod',
      EnableAutoBuild: false,
      Stage: 'PRODUCTION',
      EnablePullRequestPreview: false,
    });
  });

  it('reads the PROD GitHub token', () => {
    for (const app of Object.values(template.findResources('AWS::Amplify::App'))) {
      expect(JSON.stringify(app.Properties.AccessToken)).toContain(
        'resolve:secretsmanager:avila-labs/production/web-subscriptions/github/amplify-access-token'
      );
    }
  });

  it('keeps PROD public and without the mock flag', () => {
    for (const branch of Object.values(template.findResources('AWS::Amplify::Branch'))) {
      expect(branch.Properties.BasicAuthConfig).toBeUndefined();
    }
    expect(JSON.stringify(template.toJSON())).not.toContain('NEXT_PUBLIC_MOCK_MODE');
  });

  it('proxies subscriptions /api/* to the PROD BFF and exposes it to the SSR', () => {
    const apiUrl = {
      Ref: parameterIdByDefault(template, '/avila-labs/production/cdk-bff-subscriptions/api-url'),
    };

    expect(
      appByName(template, 'chocala-web-subscriptions-production')?.Properties.CustomRules
    ).toEqual([
      { Source: '/api/<*>', Target: { 'Fn::Join': ['', [apiUrl, '/<*>']] }, Status: '200' },
    ]);
    expect(branchVariables(template, 'chocala-web-subscriptions-production')).toContainEqual({
      Name: 'WEB_API_URL',
      Value: apiUrl,
    });
    expect(branchVariables(template, 'chocala-web-landing-production')).not.toContainEqual(
      expect.objectContaining({ Name: 'WEB_API_URL' })
    );
  });

  // C1: a PROD build without the flag would answer Disallow: / and drop the site from Google
  it('makes the PROD landing indexable under the apex', () => {
    expect(branchVariables(template, 'chocala-web-landing-production')).toEqual(
      expect.arrayContaining([
        { Name: 'NEXT_PUBLIC_SITE_URL', Value: 'https://chocala.cloud' },
        { Name: 'NEXT_PUBLIC_SEO_INDEXABLE', Value: 'true' },
      ])
    );
  });

  it('measures the PROD landing with Clarity, and never the app', () => {
    expect(branchVariables(template, 'chocala-web-landing-production')).toContainEqual({
      Name: 'NEXT_PUBLIC_CLARITY_PROJECT_ID',
      Value: 'zox0zz3ddt',
    });
    expect(branchVariables(template, 'chocala-web-subscriptions-production')).not.toContainEqual(
      expect.objectContaining({ Name: 'NEXT_PUBLIC_CLARITY_PROJECT_ID' })
    );
  });

  it('shares the consent cookie across the PROD zone, in both apps', () => {
    for (const app of ['landing', 'subscriptions']) {
      expect(branchVariables(template, `chocala-web-${app}-production`), app).toContainEqual({
        Name: 'NEXT_PUBLIC_CONSENT_COOKIE_DOMAIN',
        Value: 'chocala.cloud',
      });
    }
  });

  it('publishes the app ids where deploy-prod.yml reads them', () => {
    for (const app of ['landing', 'subscriptions']) {
      template.hasResourceProperties('AWS::SSM::Parameter', {
        Name: `/avila-labs/production/web-subscriptions/chocala-web-${app}-production/amplify-app-id`,
      });
    }
  });

  it('serves www, and redirects it and the amplifyapp host to the apex', () => {
    template.hasResourceProperties('AWS::Amplify::Domain', {
      DomainName: 'chocala.cloud',
      SubDomainSettings: [
        { BranchName: branchRef, Prefix: '' },
        { BranchName: branchRef, Prefix: 'www' },
      ],
    });
    template.hasResourceProperties('AWS::Amplify::Domain', {
      DomainName: 'app.chocala.cloud',
      SubDomainSettings: [{ BranchName: branchRef, Prefix: '' }],
    });
    expect(appByName(template, 'chocala-web-landing-production')?.Properties.CustomRules).toEqual([
      { Source: 'https://www.chocala.cloud', Target: 'https://chocala.cloud', Status: '301' },
      {
        Source: 'https://deploy-prod.d3al9ewlvvp7g.amplifyapp.com',
        Target: 'https://chocala.cloud',
        Status: '301',
      },
    ]);
  });
});

describe('mock mode', () => {
  it('writes the flag as a string when enabled', () => {
    const template = synth({ ...environments.DEVELOPMENT, mockMode: true });

    template.allResourcesProperties('AWS::Amplify::Branch', {
      EnvironmentVariables: Match.arrayWith([{ Name: 'NEXT_PUBLIC_MOCK_MODE', Value: 'true' }]),
    });
  });
});

describe('custom domains disabled', () => {
  const template = synth(withDomain(environments.DEVELOPMENT, false));

  it('creates no domain associations', () => {
    template.resourceCountIs('AWS::Amplify::Domain', 0);
  });

  it('keeps the consent cookie on each amplifyapp host', () => {
    expect(JSON.stringify(template.toJSON())).not.toContain('NEXT_PUBLIC_CONSENT_COOKIE_DOMAIN');
  });

  it('falls back to the Amplify default URLs', () => {
    const urlParam = template.findResources('AWS::SSM::Parameter', {
      Properties: {
        Name: '/avila-labs/development/web-subscriptions/chocala-web-subscriptions-development/url',
      },
    });
    const value = JSON.stringify(urlParam);
    expect(value).toContain('DefaultDomain');
    expect(value).toContain('https://main.');
    expect(value).not.toContain('chocala.cloud');
  });
});

describe('custom domains disabled in PROD', () => {
  it('keeps the amplifyapp host serving: there is no apex to send it to', () => {
    const template = synth(withDomain(environments.PRODUCTION, false));

    expect(
      appByName(template, 'chocala-web-landing-production')?.Properties.CustomRules
    ).toBeUndefined();
  });
});

describe('web api disabled', () => {
  const template = synth({
    ...environments.PRODUCTION,
    webApi: { ...environments.PRODUCTION.webApi, enabled: false },
  });

  it('adds no /api proxy and reads no BFF parameter', () => {
    expect(parameterDefaults(template)).not.toContain(
      '/avila-labs/production/cdk-bff-subscriptions/api-url'
    );
    expect(
      appByName(template, 'chocala-web-subscriptions-production')?.Properties.CustomRules
    ).toBeUndefined();
    expect(JSON.stringify(template.toJSON())).not.toContain('WEB_API_URL');
  });

  it('grants nothing and reads no origin-verify parameter', () => {
    expect(parameterDefaults(template)).not.toContain(
      '/avila-labs/production/cdk-platform-infra/waf/origin-verify-secret-name'
    );
    template.resourceCountIs('AWS::IAM::Policy', 0);
    expect(JSON.stringify(template.toJSON())).not.toContain('WEB_API_ORIGIN_SECRET_NAME');
  });
});
