import type { CountryCode } from './country';

export interface PhoneNumber {
  // "+34": a plus and 1 to 4 digits
  prefix: string;
  // Digits only, 4 to 15
  number: string;
}

export interface PersonDetails {
  firstName: string;
  lastName?: string;
  email: string;
  nationality: CountryCode;
  phone?: PhoneNumber;
  // BCP 47, as cdk-modulith-core stores it: the language the app was in when the person signed up
  locale: string;
}
