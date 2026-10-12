import type { ISourceCodeProvider, SourceCodeProviderConfig } from '@aws-cdk/aws-amplify-alpha';
import type { SecretValue } from 'aws-cdk-lib/core';

// GitHubSourceCodeProvider only sends oauthToken (legacy OAuth); Amplify's GitHub App flow needs accessToken
export class GitHubAppSourceCodeProvider implements ISourceCodeProvider {
  constructor(
    private readonly repository: string,
    private readonly accessToken: SecretValue
  ) {}

  bind(): SourceCodeProviderConfig {
    return { repository: this.repository, accessToken: this.accessToken };
  }
}
