export interface Session {
  identityId: string;
  personId: string | null;
  expiresAt: string;
}
