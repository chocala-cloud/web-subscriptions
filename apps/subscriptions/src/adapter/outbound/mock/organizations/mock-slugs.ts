// cdk-modulith-core's slug_service reserves these words
export const RESERVED_SLUGS = new Set([
  'admin',
  'administrator',
  'api',
  'app',
  'avila',
  'avila-labs',
  'billing',
  'chocala',
  'help',
  'new',
  'official',
  'root',
  'security',
  'settings',
  'staff',
  'status',
  'support',
  'system',
  'www',
]);

// Slugs some other group already holds, in every mock session
export const MOCK_TAKEN_SLUGS: readonly string[] = ['acme', 'los-pumas'];
