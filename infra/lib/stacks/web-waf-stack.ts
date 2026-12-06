import { StringParameter } from 'aws-cdk-lib/aws-ssm';
import { CfnWebACLAssociation } from 'aws-cdk-lib/aws-wafv2';
import { CfnCondition, Fn, Stack, type StackProps, Tags } from 'aws-cdk-lib/core';
import type { Construct } from 'constructs';
import type { EnvironmentConfig } from '../config/environments';

export interface WebWafStackProps extends StackProps {
  config: EnvironmentConfig;
  // One app only: Amplify throttles a second association for minutes and the deploy rolls back
  amplifyApp: { name: string; arn: string };
}
export class WebWafStack extends Stack {
  constructor(scope: Construct, id: string, webWafStackProps: WebWafStackProps) {
    super(scope, id, webWafStackProps);

    const { config, amplifyApp } = webWafStackProps;
    const webAclArn = StringParameter.valueForStringParameter(this, config.waf.webAclArnParameter);
    // cdk-platform-infra publishes "none" while its web ACL does not exist
    const webAclPublished = new CfnCondition(this, 'WebAclPublished', {
      expression: Fn.conditionNot(Fn.conditionEquals(webAclArn, 'none')),
    });

    const association = new CfnWebACLAssociation(this, `${amplifyApp.name}WebAcl`, {
      resourceArn: amplifyApp.arn,
      webAclArn,
    });
    association.cfnOptions.condition = webAclPublished;

    Tags.of(this).add('Project', config.name);
    Tags.of(this).add('Environment', config.env);
    Tags.of(this).add('ManagedBy', 'cdk');
  }
}
