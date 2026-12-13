import { App, BasicAuth, type Branch, Platform, RedirectStatus } from '@aws-cdk/aws-amplify-alpha';
import type { CfnBranch } from 'aws-cdk-lib/aws-amplify';
import { PolicyStatement } from 'aws-cdk-lib/aws-iam';
import { StringParameter } from 'aws-cdk-lib/aws-ssm';
import { ArnFormat, CfnOutput, SecretValue, Stack, type StackProps, Tags } from 'aws-cdk-lib/core';
import type { Construct } from 'constructs';

import { type EnvironmentConfig, getEnvironmentSlug } from '../config/environments';
import { GitHubAppSourceCodeProvider } from '../constructs/github-app-source-code-provider';

export interface WebStackProps extends StackProps {
  config: EnvironmentConfig;
}

export interface NextAmplifyApp {
  amplifyApp: App;
  branch: Branch;
  appName: string;
  domain?: string;
}

export class WebStack extends Stack {
  readonly landing: NextAmplifyApp;
  readonly subscriptions: NextAmplifyApp;

  constructor(scope: Construct, id: string, webStackProps: WebStackProps) {
    super(scope, id, webStackProps);
    const { config } = webStackProps;
    const landingConstructId = `${config.name}-landing`;
    const landingAppName = `${config.name}-landing-${getEnvironmentSlug(config.env)}`;
    const subscriptionConstructId = `${config.name}-subscriptions`;
    const subscriptionAppName = `${config.name}-subscriptions-${getEnvironmentSlug(config.env)}`;

    this.landing = this.createAmplifyApp(
      config,
      landingConstructId,
      landingAppName,
      'apps/landing'
    );
    this.subscriptions = this.createAmplifyApp(
      config,
      subscriptionConstructId,
      subscriptionAppName,
      'apps/subscriptions'
    );

    this.registerDomain(config);

    const landingUrl =
      config.domain.enabled && this.landing.domain !== undefined
        ? this.landing.domain
        : `https://${config.amplify.branch}.${this.landing.amplifyApp.defaultDomain}`;
    const subscriptionUrl =
      config.domain.enabled && this.subscriptions.domain !== undefined
        ? this.subscriptions.domain
        : `https://${config.amplify.branch}.${this.subscriptions.amplifyApp.defaultDomain}`;

    this.landing.branch
      .addEnvironment('NEXT_PUBLIC_SUBSCRIPTIONS_URL', subscriptionUrl)
      .addEnvironment('NEXT_PUBLIC_SITE_URL', landingUrl)
      .addEnvironment('NEXT_PUBLIC_SEO_INDEXABLE', String(config.seo.indexable));
    // One Clarity project for both apps: one journey from the landing into the app (D5 of AVL-57)
    const clarityProjectId = config.analytics.clarityProjectId;
    if (clarityProjectId !== undefined) {
      for (const app of [this.landing, this.subscriptions]) {
        app.branch.addEnvironment('NEXT_PUBLIC_CLARITY_PROJECT_ID', clarityProjectId);
      }
    }
    this.subscriptions.branch
      .addEnvironment('NEXT_PUBLIC_LANDING_URL', landingUrl)
      .addEnvironment('COOKIE_PREFIX', config.cookiePrefix);

    this.registerWebApi(config);

    this.configParamsAndCfnOutputs(
      config,
      landingAppName,
      this.landing.amplifyApp.appId,
      landingUrl
    );
    this.configParamsAndCfnOutputs(
      config,
      subscriptionAppName,
      this.subscriptions.amplifyApp.appId,
      subscriptionUrl
    );

    Tags.of(this).add('Project', config.name);
    Tags.of(this).add('Environment', config.env);
    Tags.of(this).add('ManagedBy', 'cdk');
  }

  private createAmplifyApp(
    environmentConfig: EnvironmentConfig,
    appConstructId: string,
    appName: string,
    appRoot: string
  ): NextAmplifyApp {
    const amplifyApp = new App(this, `${appConstructId}`, {
      appName: `${appName}`,
      platform: Platform.WEB_COMPUTE,
      sourceCodeProvider: new GitHubAppSourceCodeProvider(
        `https://github.com/${environmentConfig.repositoryOwner}/${environmentConfig.repository}`,
        SecretValue.secretsManager(environmentConfig.githubToken)
      ),
      environmentVariables: {
        AMPLIFY_MONOREPO_APP_ROOT: `${appRoot}`,
      },
    });

    const branch = amplifyApp.addBranch(environmentConfig.amplify.branch, {
      autoBuild: environmentConfig.amplify.autoBuild,
      stage: environmentConfig.amplify.stage,
      basicAuth: environmentConfig.basicAuth.enabled
        ? BasicAuth.fromCredentials(
            StringParameter.valueForStringParameter(
              this,
              environmentConfig.basicAuth.usernameParameter || ''
            ),
            SecretValue.unsafePlainText(
              StringParameter.valueForStringParameter(
                this,
                environmentConfig.basicAuth.passwordParameter || ''
              )
            )
          )
        : undefined,
      pullRequestPreview: false,
    });
    // The alpha has no `framework` prop
    (branch.node.defaultChild as CfnBranch).framework = 'Next.js - SSR';

    if (environmentConfig.mockMode !== undefined) {
      branch.addEnvironment('NEXT_PUBLIC_MOCK_MODE', String(environmentConfig.mockMode));
    }

    return { amplifyApp, branch, appName };
  }

  private registerDomain(environmentConfig: EnvironmentConfig) {
    if (environmentConfig.domain.enabled) {
      const landingDomain = this.landing.amplifyApp
        .addDomain('Domain', { domainName: environmentConfig.domain.zoneName })
        .mapRoot(this.landing.branch);
      this.landing.domain = `https://${environmentConfig.domain.zoneName}`;

      if (environmentConfig.domain.redirectWww) {
        landingDomain.mapSubDomain(this.landing.branch, 'www');
        this.landing.amplifyApp.addCustomRule({
          source: `https://www.${environmentConfig.domain.zoneName}`,
          target: `https://${environmentConfig.domain.zoneName}`,
          status: RedirectStatus.PERMANENT_REDIRECT,
        });
      }

      if (environmentConfig.domain.landingDefaultHost) {
        this.landing.amplifyApp.addCustomRule({
          source: `https://${environmentConfig.domain.landingDefaultHost}`,
          target: `https://${environmentConfig.domain.zoneName}`,
          status: RedirectStatus.PERMANENT_REDIRECT,
        });
      }

      this.subscriptions.amplifyApp
        .addDomain('Domain', {
          domainName: `${environmentConfig.domain.prefixes.subscriptions}.${environmentConfig.domain.zoneName}`,
        })
        .mapRoot(this.subscriptions.branch);
      this.subscriptions.domain = `https://${environmentConfig.domain.prefixes.subscriptions}.${environmentConfig.domain.zoneName}`;

      // The consent cookie on the zone: one choice covers the landing and the app
      for (const app of [this.landing, this.subscriptions]) {
        app.branch.addEnvironment(
          'NEXT_PUBLIC_CONSENT_COOKIE_DOMAIN',
          environmentConfig.domain.zoneName
        );
      }
    }
  }

  private registerWebApi(environmentConfig: EnvironmentConfig) {
    if (environmentConfig.webApi.enabled) {
      const webApiUrl = StringParameter.valueForStringParameter(
        this,
        environmentConfig.webApi.urlParameter
      );
      const originVerifySecretName = StringParameter.valueForStringParameter(
        this,
        environmentConfig.waf.originVerifySecretNameParameter
      );
      // Not grantPrincipal: in the alpha that is the service role, not the SSR's
      const computeRole = this.subscriptions.amplifyApp.computeRole;
      if (computeRole === undefined) {
        throw new Error('the subscriptions app has no SSR compute role');
      }

      this.subscriptions.amplifyApp.addCustomRule({
        source: '/api/<*>',
        target: `${webApiUrl}/<*>`,
        status: RedirectStatus.REWRITE,
      });
      computeRole.addToPrincipalPolicy(
        new PolicyStatement({
          actions: ['secretsmanager:GetSecretValue'],
          resources: [
            this.formatArn({
              service: 'secretsmanager',
              resource: 'secret',
              resourceName: `${originVerifySecretName}-??????`,
              arnFormat: ArnFormat.COLON_RESOURCE_NAME,
            }),
          ],
        })
      );
      this.subscriptions.branch
        .addEnvironment('WEB_API_URL', webApiUrl)
        .addEnvironment('WEB_API_ORIGIN_SECRET_NAME', originVerifySecretName);
    }
  }

  private configParamsAndCfnOutputs(
    environmentConfig: EnvironmentConfig,
    appName: string,
    appId: string,
    appUrl: string
  ) {
    new StringParameter(this, `${appName}AppIdParam`, {
      parameterName: `/avila-labs/${getEnvironmentSlug(environmentConfig.env)}/web-subscriptions/${appName}/amplify-app-id`,
      stringValue: appId,
    });

    new StringParameter(this, `${appName}UrlParam`, {
      parameterName: `/avila-labs/${getEnvironmentSlug(environmentConfig.env)}/web-subscriptions/${appName}/url`,
      stringValue: appUrl,
    });

    new CfnOutput(this, `${appName}AppId`, {
      value: appId,
    });

    new CfnOutput(this, `${appName}Url`, {
      value: appUrl,
    });
  }
}
