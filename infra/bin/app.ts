#!/usr/bin/env node
import { App } from 'aws-cdk-lib';
import { environments } from '../lib/config/environments';
import { WebEdgeStack } from '../lib/stacks/web-edge-stack';
import { WebStack } from '../lib/stacks/web-stack';

const app = new App();

for (const config of Object.values(environments)) {
  const web = new WebStack(app, `ChocalaWeb-${config.envName}`, {
    config,
    env: { account: config.account, region: config.region },
    crossRegionReferences: config.waf.enabled,
    description: `${config.name} frontends (${config.envName}): Amplify Hosting apps`,
    terminationProtection: config.envName === 'prod',
  });

  if (config.waf.enabled) {
    new WebEdgeStack(app, `ChocalaWebEdge-${config.envName}`, {
      config,
      env: { account: config.account, region: 'us-east-1' },
      crossRegionReferences: true,
      amplifyAppArns: {
        Landing: web.landing.app.attrArn,
        Subscriptions: web.subscriptions.app.attrArn,
      },
      description: `${config.name} WAF association (${config.envName})`,
      terminationProtection: config.envName === 'prod',
    });
  }
}
