import { Stack, type StackProps, Tags } from 'aws-cdk-lib';
import * as ssm from 'aws-cdk-lib/aws-ssm';
import * as wafv2 from 'aws-cdk-lib/aws-wafv2';
import type { Construct } from 'constructs';
import type { WebEnvironmentConfig } from '../config/environments';

export interface WebEdgeStackProps extends StackProps {
  config: WebEnvironmentConfig;
  amplifyAppArns: Record<string, string>;
}

// Amplify only accepts web ACLs with CLOUDFRONT scope, which live in us-east-1
export class WebEdgeStack extends Stack {
  constructor(scope: Construct, id: string, props: WebEdgeStackProps) {
    super(scope, id, props);

    const { config, amplifyAppArns } = props;
    const webAclArn = ssm.StringParameter.valueForStringParameter(
      this,
      config.waf.webAclArnParameter
    );

    for (const [name, appArn] of Object.entries(amplifyAppArns)) {
      new wafv2.CfnWebACLAssociation(this, `${name}WebAcl`, {
        resourceArn: appArn,
        webAclArn,
      });
    }

    Tags.of(this).add('Project', config.name);
    Tags.of(this).add('Environment', config.envName);
    Tags.of(this).add('ManagedBy', 'cdk');
  }
}
