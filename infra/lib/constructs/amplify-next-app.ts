import { Lazy, SecretValue } from 'aws-cdk-lib';
import * as amplify from 'aws-cdk-lib/aws-amplify';
import { Construct } from 'constructs';

export interface AmplifyNextAppProps {
  appName: string;
  appRoot: string;
  repository: string;
  githubTokenSecretName: string;
  branch: {
    name: string;
    autoBuild: boolean;
    stage: 'DEVELOPMENT' | 'PRODUCTION';
  };
}

export interface AmplifyRewriteRule {
  source: string;
  target: string;
  status: '200' | '301' | '302' | '404';
}

export interface AmplifyDomainOptions {
  domainName: string;
  redirectWww?: boolean;
}

export class AmplifyNextApp extends Construct {
  readonly app: amplify.CfnApp;
  readonly branch: amplify.CfnBranch;
  readonly defaultUrl: string;
  domain?: amplify.CfnDomain;
  private customUrl?: string;
  private readonly branchVariables: Record<string, string> = {};
  private readonly rules: AmplifyRewriteRule[] = [];

  constructor(scope: Construct, id: string, props: AmplifyNextAppProps) {
    super(scope, id);

    this.app = new amplify.CfnApp(this, 'App', {
      name: props.appName,
      repository: props.repository,
      // Dynamic reference resolved by CloudFormation: the token never appears in the template
      accessToken: SecretValue.secretsManager(props.githubTokenSecretName).unsafeUnwrap(),
      platform: 'WEB_COMPUTE',
      environmentVariables: [
        // Must be set explicitly when the app is created by CloudFormation
        { name: 'AMPLIFY_MONOREPO_APP_ROOT', value: props.appRoot },
      ],
      customRules: Lazy.any({ produce: () => (this.rules.length ? this.rules : undefined) }),
    });

    this.branch = new amplify.CfnBranch(this, 'Branch', {
      appId: this.app.attrAppId,
      branchName: props.branch.name,
      enableAutoBuild: props.branch.autoBuild,
      stage: props.branch.stage,
      framework: 'Next.js - SSR',
      // Lazy so variables added later through addEnvironment() are included
      environmentVariables: Lazy.any({
        produce: () =>
          Object.entries(this.branchVariables).map(([name, value]) => ({ name, value })),
      }),
    });

    this.defaultUrl = `https://${props.branch.name}.${this.app.attrDefaultDomain}`;
  }

  get url(): string {
    return this.customUrl ?? this.defaultUrl;
  }

  addEnvironment(name: string, value: string): this {
    this.branchVariables[name] = value;
    return this;
  }

  enableBasicAuth(username: string, password: string): this {
    this.branch.basicAuthConfig = { enableBasicAuth: true, username, password };
    return this;
  }

  // Rules are evaluated in the order they are added
  addRewrite(rule: AmplifyRewriteRule): this {
    this.rules.push(rule);
    return this;
  }

  addDomain({ domainName, redirectWww = false }: AmplifyDomainOptions): this {
    const branchName = this.branch.branchName;
    const subDomainSettings = [{ branchName, prefix: '' }];

    if (redirectWww) {
      subDomainSettings.push({ branchName, prefix: 'www' });
      this.addRewrite({
        source: `https://www.${domainName}`,
        target: `https://${domainName}`,
        status: '301',
      });
    }

    this.domain = new amplify.CfnDomain(this, 'Domain', {
      appId: this.app.attrAppId,
      domainName,
      subDomainSettings,
      certificateSettings: { certificateType: 'AMPLIFY_MANAGED' },
    });
    this.domain.addDependency(this.branch);

    this.customUrl = `https://${domainName}`;
    return this;
  }
}
