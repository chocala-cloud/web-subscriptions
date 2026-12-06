import type { CountryCode } from './country';

export interface PersonDetails {
  firstName: string;
  lastName?: string;
  email: string;
  nationality: CountryCode;
  // BCP 47, as cdk-modulith-core stores it: the language the app was in when the person signed up
  locale: string;
}
