export type EnvironmentName = 'dev' | 'prod';

export interface WebEnvironmentConfig {
  name: string;
  envName: EnvironmentName;
  account: string;
  region: string;

  repository: string;
  githubTokenSecretName: string;

  amplify: {
    // PROD tracks `deploy-prod`: an Amplify RELEASE job always builds the latest commit of its branch
    branch: string;
    autoBuild: boolean;
    stage: 'DEVELOPMENT' | 'PRODUCTION';
  };

  domain: {
    // Off until platform-infra has created the hosted zone in this account
    enabled: boolean;
    zoneName: string;
    subscriptionsPrefix: string;
    redirectWww: boolean;
  };

  webApi: {
    // Off until the bff-web repo publishes its URL
    enabled: boolean;
    urlParameter: string;
  };

  waf: {
    // Off until platform-infra publishes the web ACL (stored in us-east-1)
    enabled: boolean;
    webAclArnParameter: string;
  };

  basicAuth: {
    enabled: boolean;
    // Plain String parameters: Amplify returns the credentials through its API anyway
    usernameParameter: string;
    passwordParameter: string;
  };

  cookiePrefix: string;

  // Omitted: the variable is not set and both apps read it as false
  mockMode?: boolean;
}

const APP_NAME = 'chocala-web';
const REPOSITORY = 'https://github.com/avila-labs-dev/web-subscriptions';

export const environments: Record<EnvironmentName, WebEnvironmentConfig> = {
  dev: {
    name: APP_NAME,
    envName: 'dev',
    account: '068889454979',
    region: 'eu-west-1',
    repository: REPOSITORY,
    githubTokenSecretName: 'avila-labs/dev/web-subscriptions/github/amplify-access-token',
    amplify: { branch: 'main', autoBuild: true, stage: 'DEVELOPMENT' },
    domain: {
      enabled: true,
      zoneName: 'dev.chocala.cloud',
      subscriptionsPrefix: 'app',
      redirectWww: false,
    },
    webApi: { enabled: false, urlParameter: '/avila-labs/dev/bff-web/api-url' },
    waf: {
      enabled: false,
      webAclArnParameter: '/avila-labs/dev/cdk-platform-infra/waf/amplify-web-acl-arn',
    },
    basicAuth: {
      enabled: true,
      usernameParameter: '/avila-labs/dev/web-subscriptions/basic-auth/username',
      passwordParameter: '/avila-labs/dev/web-subscriptions/basic-auth/password',
    },
    cookiePrefix: 'avl-',
    mockMode: false,
  },
  prod: {
    name: APP_NAME,
    envName: 'prod',
    account: '792289066708',
    region: 'eu-west-1',
    repository: REPOSITORY,
    githubTokenSecretName: 'avila-labs/prod/web-subscriptions/github/amplify-access-token',
    amplify: { branch: 'deploy-prod', autoBuild: false, stage: 'PRODUCTION' },
    domain: {
      enabled: true,
      zoneName: 'chocala.cloud',
      subscriptionsPrefix: 'app',
      redirectWww: true,
    },
    webApi: { enabled: false, urlParameter: '/avila-labs/prod/bff-web/api-url' },
    waf: {
      enabled: false,
      webAclArnParameter: '/avila-labs/prod/cdk-platform-infra/waf/amplify-web-acl-arn',
    },
    basicAuth: {
      enabled: false,
      usernameParameter: '/avila-labs/prod/web-subscriptions/basic-auth/username',
      passwordParameter: '/avila-labs/prod/web-subscriptions/basic-auth/password',
    },
    cookiePrefix: 'avl-',
  },
};

export const outputParameters = (env: EnvironmentName) => ({
  amplifyAppId: (app: string) => `/avila-labs/${env}/web-subscriptions/${app}/amplify-app-id`,
  url: (app: string) => `/avila-labs/${env}/web-subscriptions/${app}/url`,
});
