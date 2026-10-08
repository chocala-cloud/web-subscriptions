import { CfnOutput, Stack, type StackProps, Tags } from 'aws-cdk-lib';
import * as ssm from 'aws-cdk-lib/aws-ssm';
import type { Construct } from 'constructs';
import { outputParameters, type WebEnvironmentConfig } from '../config/environments';
import { AmplifyNextApp } from '../constructs/amplify-next-app';

export interface WebStackProps extends StackProps {
  config: WebEnvironmentConfig;
}

export class WebStack extends Stack {
  readonly landing: AmplifyNextApp;
  readonly subscriptions: AmplifyNextApp;

  constructor(scope: Construct, id: string, props: WebStackProps) {
    super(scope, id, props);

    const { config } = props;
    const shared = {
      repository: config.repository,
      githubTokenSecretName: config.githubTokenSecretName,
      branch: {
        name: config.amplify.branch,
        autoBuild: config.amplify.autoBuild,
        stage: config.amplify.stage,
      },
    };

    this.landing = new AmplifyNextApp(this, 'Landing', {
      ...shared,
      appName: `landing-${config.envName}`,
      appRoot: 'apps/landing',
    });

    this.subscriptions = new AmplifyNextApp(this, 'Subscriptions', {
      ...shared,
      appName: `subscriptions-${config.envName}`,
      appRoot: 'apps/subscriptions',
    });

    if (config.domain.enabled) {
      const { zoneName, subscriptionsPrefix, redirectWww } = config.domain;
      this.landing.addDomain({ domainName: zoneName, redirectWww });
      this.subscriptions.addDomain({ domainName: `${subscriptionsPrefix}.${zoneName}` });
    }

    if (config.basicAuth.enabled) {
      const { usernameParameter, passwordParameter } = config.basicAuth;
      const username = ssm.StringParameter.valueForStringParameter(this, usernameParameter);
      const password = ssm.StringParameter.valueForStringParameter(this, passwordParameter);
      this.landing.enableBasicAuth(username, password);
      this.subscriptions.enableBasicAuth(username, password);
    }

    this.landing.addEnvironment('NEXT_PUBLIC_SUBSCRIPTIONS_URL', this.subscriptions.url);

    this.subscriptions
      .addEnvironment('NEXT_PUBLIC_LANDING_URL', this.landing.url)
      .addEnvironment('COOKIE_PREFIX', config.cookiePrefix);

    if (config.mockMode !== undefined) {
      for (const app of [this.landing, this.subscriptions]) {
        app.addEnvironment('NEXT_PUBLIC_MOCK_MODE', String(config.mockMode));
      }
    }

    if (config.webApi.enabled) {
      const webApiUrl = ssm.StringParameter.valueForStringParameter(
        this,
        config.webApi.urlParameter
      );
      this.subscriptions
        .addRewrite({ source: '/api/<*>', target: `${webApiUrl}/<*>`, status: '200' })
        .addEnvironment('WEB_API_URL', webApiUrl);
    }

    const params = outputParameters(config.envName);
    const apps = { landing: this.landing, subscriptions: this.subscriptions };

    for (const [name, app] of Object.entries(apps)) {
      new ssm.StringParameter(this, `${app.node.id}AppIdParam`, {
        parameterName: params.amplifyAppId(name),
        stringValue: app.app.attrAppId,
      });
      new ssm.StringParameter(this, `${app.node.id}UrlParam`, {
        parameterName: params.url(name),
        stringValue: app.url,
      });
      new CfnOutput(this, `${app.node.id}Url`, { value: app.url });
      new CfnOutput(this, `${app.node.id}AppId`, { value: app.app.attrAppId });
    }

    Tags.of(this).add('Project', config.name);
    Tags.of(this).add('Environment', config.envName);
    Tags.of(this).add('ManagedBy', 'cdk');
  }
}
