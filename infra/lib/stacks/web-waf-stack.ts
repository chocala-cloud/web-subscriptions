import { StringParameter } from 'aws-cdk-lib/aws-ssm';
import { CfnWebACLAssociation } from 'aws-cdk-lib/aws-wafv2';
import { Stack, type StackProps, Tags } from 'aws-cdk-lib/core';
import type { Construct } from 'constructs';
import type { EnvironmentConfig } from '../config/environments';

export interface WebWafStackProps extends StackProps {
  config: EnvironmentConfig;
  amplifyAppArns: Record<string, string>;
}
export class WebWafStack extends Stack {
  constructor(scope: Construct, id: string, webWafStackProps: WebWafStackProps) {
    super(scope, id, webWafStackProps);

    const { config, amplifyAppArns } = webWafStackProps;
    const webAclArn = StringParameter.valueForStringParameter(this, config.waf.webAclArnParameter);

    for (const [name, appArn] of Object.entries(amplifyAppArns)) {
      new CfnWebACLAssociation(this, `${name}WebAcl`, {
        resourceArn: appArn,
        webAclArn,
      });
    }

    Tags.of(this).add('Project', config.name);
    Tags.of(this).add('Environment', config.env);
    Tags.of(this).add('ManagedBy', 'cdk');
  }
}
