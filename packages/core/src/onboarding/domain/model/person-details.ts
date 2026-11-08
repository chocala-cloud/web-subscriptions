import type { CountryCode } from './country';

export interface PersonDetails {
  firstName: string;
  lastName?: string;
  email: string;
  nationality: CountryCode;
}
