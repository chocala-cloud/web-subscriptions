import { StringParameter } from 'aws-cdk-lib/aws-ssm';
import { CfnWebACLAssociation } from 'aws-cdk-lib/aws-wafv2';
import { CfnCondition, Fn, Stack, type StackProps, Tags } from 'aws-cdk-lib/core';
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
    // cdk-platform-infra publishes "none" while its web ACL does not exist
    const webAclPublished = new CfnCondition(this, 'WebAclPublished', {
      expression: Fn.conditionNot(Fn.conditionEquals(webAclArn, 'none')),
    });

    for (const [name, appArn] of Object.entries(amplifyAppArns)) {
      const association = new CfnWebACLAssociation(this, `${name}WebAcl`, {
        resourceArn: appArn,
        webAclArn,
      });
      association.cfnOptions.condition = webAclPublished;
    }

    Tags.of(this).add('Project', config.name);
    Tags.of(this).add('Environment', config.env);
    Tags.of(this).add('ManagedBy', 'cdk');
  }
}
