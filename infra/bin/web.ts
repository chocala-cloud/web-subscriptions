#!/usr/bin/env node
import { App } from 'aws-cdk-lib/core';
import { environments, getEnvironmentSlug } from '../lib/config/environments';
import { WebStack } from '../lib/stacks/web-stack';
import { WebWafStack } from '../lib/stacks/web-waf-stack';

const app = new App();

for (const config of Object.values(environments)) {
  const webStack = new WebStack(app, `ChocalaWeb-${getEnvironmentSlug(config.env)}`, {
    config,
    env: { account: config.account, region: config.region },
    crossRegionReferences: config.waf.enabled,
    description: `${config.name} frontends (${config.env}): Amplify Hosting apps`,
    terminationProtection: config.env === 'PRODUCTION',
  });

  if (config.waf.enabled) {
    new WebWafStack(app, `ChocalaWebWaf-${getEnvironmentSlug(config.env)}`, {
      config,
      env: { account: config.account, region: 'us-east-1' },
      crossRegionReferences: true,
      amplifyAppArns: {
        [webStack.landing.appName]: webStack.landing.amplifyApp.arn,
        [webStack.subscriptions.appName]: webStack.subscriptions.amplifyApp.arn,
      },
      description: `${config.name} WAF association (${config.env})`,
      terminationProtection: config.env === 'PRODUCTION',
    });
  }
}
