const APP_NAME = 'chocala-web';
const REPOSITORY_OWNER = 'chocala-cloud';
const REPOSITORY = `web-subscriptions`;

export type EnvironmentName = 'DEVELOPMENT' | 'PRODUCTION';
export type EnvironmentSlug = Lowercase<EnvironmentName>;

export type EnvironmentConfig = {
  name: string;
  env: EnvironmentName;
  account: string;
  region: string;

  repositoryOwner: string;
  repository: string;
  githubToken: string;
  amplify: {
    branch: string;
    autoBuild: boolean;
    stage: EnvironmentName;
  };

  domain: {
    enabled: boolean;
    zoneName: string;
    prefixes: {
      subscriptions: string;
    };
    redirectWww: boolean;
    // The landing's amplifyapp host, sent with a 301 to the apex so Google sees no duplicate.
    // Written out: the App's own defaultDomain in its rules is a circular dependency
    landingDefaultHost?: string;
  };

  webApi: {
    enabled: boolean;
    urlParameter: string;
  };

  waf: {
    webAclArnParameter: string;
    originVerifySecretNameParameter: string;
  };

  basicAuth: {
    enabled: boolean;
    usernameParameter?: string;
    passwordParameter?: string;
  };

  seo: {
    // The landing allows crawling and indexing: PROD only
    indexable: boolean;
  };

  analytics: {
    // Microsoft Clarity on the landing and the app, behind one consent; unset means no Clarity at all
    clarityProjectId?: string;
  };

  cookiePrefix: string;
  mockMode?: boolean;
};

export const environments: Record<EnvironmentName, EnvironmentConfig> = {
  DEVELOPMENT: {
    name: APP_NAME,
    env: 'DEVELOPMENT',
    account: '068889454979',
    region: 'eu-west-1',
    repositoryOwner: REPOSITORY_OWNER,
    repository: REPOSITORY,
    githubToken: `avila-labs/development/web-subscriptions/github/amplify-access-token`,
    amplify: { branch: 'main', autoBuild: true, stage: 'DEVELOPMENT' },
    domain: {
      enabled: true,
      zoneName: 'dev.chocala.cloud',
      prefixes: {
        subscriptions: 'app',
      },
      redirectWww: false,
    },
    webApi: {
      enabled: true,
      urlParameter: '/avila-labs/development/cdk-bff-subscriptions/api-url',
    },
    waf: {
      webAclArnParameter: '/avila-labs/development/cdk-platform-infra/waf/amplify-web-acl-arn',
      originVerifySecretNameParameter:
        '/avila-labs/development/cdk-platform-infra/waf/origin-verify-secret-name',
    },
    basicAuth: {
      enabled: true,
      usernameParameter: '/avila-labs/development/web-subscriptions/basic-auth/username',
      passwordParameter: '/avila-labs/development/web-subscriptions/basic-auth/password',
    },
    seo: { indexable: false },
    analytics: {},
    cookiePrefix: 'avl-',
    mockMode: false,
  },
  PRODUCTION: {
    name: APP_NAME,
    env: 'PRODUCTION',
    account: '792289066708',
    region: 'eu-west-1',
    repositoryOwner: REPOSITORY_OWNER,
    repository: REPOSITORY,
    githubToken: 'avila-labs/production/web-subscriptions/github/amplify-access-token',
    amplify: { branch: 'deploy-prod', autoBuild: false, stage: 'PRODUCTION' },
    domain: {
      enabled: true,
      zoneName: 'chocala.cloud',
      prefixes: {
        subscriptions: 'app',
      },
      redirectWww: true,
      landingDefaultHost: 'deploy-prod.d3al9ewlvvp7g.amplifyapp.com',
    },
    webApi: {
      enabled: true,
      urlParameter: '/avila-labs/production/cdk-bff-subscriptions/api-url',
    },
    waf: {
      webAclArnParameter: '/avila-labs/production/cdk-platform-infra/waf/amplify-web-acl-arn',
      originVerifySecretNameParameter:
        '/avila-labs/production/cdk-platform-infra/waf/origin-verify-secret-name',
    },
    basicAuth: {
      enabled: false,
    },
    seo: { indexable: true },
    analytics: { clarityProjectId: 'zox0zz3ddt' },
    cookiePrefix: 'avl-',
  },
};

export const getEnvironmentSlug = (env: EnvironmentName): EnvironmentSlug => {
  return env.toLowerCase() as EnvironmentSlug;
};
