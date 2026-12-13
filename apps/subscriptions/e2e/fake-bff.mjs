// Stand-in for the cdk-bff-subscriptions routes the SSR reaches through WEB_API_URL
import { createServer } from 'node:http';

const PORT = Number(process.env.FAKE_BFF_PORT ?? 3101);
const SESSION_COOKIE = 'avl-session';
// With a secret name it also fakes Secrets Manager and checks the origin header (WAF enforce mode)
const ORIGIN_SECRET_NAME = process.env.ORIGIN_SECRET_NAME;
const ORIGIN_VERIFY = 'e2e-origin-verify';

// Since AVL-16 every identity carries its derived personId: only /v1/people/me tells whether the person exists
const sessions = {
  linked: { identityId: 'identity-1', personId: 'person-1', hasPerson: true, organizations: [] },
  unlinked: { identityId: 'identity-2', personId: 'person-2', hasPerson: false, organizations: [] },
  // A session whose identity cannot be read: the prefill falls back to an empty email
  orphan: { identityId: 'identity-3', personId: 'person-3', hasPerson: false, organizations: [] },
  // A person who already created their organization
  organized: {
    identityId: 'identity-4',
    personId: 'person-4',
    hasPerson: true,
    organizations: [
      {
        orgId: '01JF8XKQ6R4M3N2P1Q0R9S8T7V',
        slug: 'los-pinos-padel',
        name: 'Los Pinos Pádel',
        category: 'SPORTS',
        kind: 'SPORTS_TEAM',
        kindDetails: { sport: 'Pádel' },
        timeZone: 'Europe/Madrid',
        createdByPersonId: 'person-4',
        createdAt: '2026-12-09T18:00:00.000Z',
      },
    ],
  },
};

// cdk-modulith-core's catalog, trimmed to what the specs read: every category, the sports values
const CATEGORIES = [
  {
    code: 'WORK',
    name: 'Work',
    kinds: [
      { code: 'COMPANY', name: 'A company' },
      { code: 'COMPANY_TEAM', name: 'A team in a company' },
    ],
  },
  {
    code: 'SPORTS',
    name: 'Sports and esports',
    kinds: [
      { code: 'SPORTS_TEAM', name: 'Sports team or club' },
      { code: 'ESPORTS_TEAM', name: 'Esports team' },
    ],
  },
  {
    code: 'EDUCATION',
    name: 'Education',
    kinds: [
      { code: 'STUDENTS', name: 'Students' },
      { code: 'CLASS', name: 'A class or course' },
    ],
  },
  {
    code: 'COMMUNITY',
    name: 'Community and personal',
    kinds: [
      { code: 'VOLUNTEERS', name: 'Volunteers or non-profit' },
      { code: 'FRIENDS_FAMILY', name: 'Friends and family' },
      { code: 'OTHER', name: 'Something else' },
    ],
  },
];
const sportsValue = (code, name) => ({
  code,
  name,
  description: '',
  categories: ['SPORTS'],
  kinds: [],
  plans: ['FREE'],
});
const VALUES = [
  sportsValue('EFFORT', 'Effort'),
  sportsValue('TEAM_PLAY', 'Team play'),
  sportsValue('GOOD_COMMS', 'Good comms'),
  sportsValue('LEADERSHIP', 'Leadership'),
  sportsValue('CLUTCH_MOMENT', 'Clutch moment'),
];
const PLANS = [
  {
    code: 'FREE',
    name: 'Free',
    entitlements: {
      maxPeople: 5,
      kudosCap: 10,
      maxValues: 5,
      teamValues: false,
      maxTeams: 1,
      maxFreeOrganizations: 1,
    },
  },
];

function readCookie(header, name) {
  for (const pair of (header ?? '').split(';')) {
    const [key, ...value] = pair.trim().split('=');
    if (key === name) {
      return value.join('=');
    }
  }
  return undefined;
}

function json(response, status, body) {
  response.writeHead(status, { 'content-type': 'application/json' }).end(JSON.stringify(body));
}

function getSecretValue(request, response) {
  let body = '';
  request.on('data', (chunk) => {
    body += chunk;
  });
  request.on('end', () => {
    const { SecretId } = JSON.parse(body);
    const [status, answer] =
      SecretId === ORIGIN_SECRET_NAME
        ? [200, { Name: SecretId, SecretString: ORIGIN_VERIFY }]
        : [400, { __type: 'ResourceNotFoundException', message: 'secret not found' }];
    response
      .writeHead(status, { 'content-type': 'application/x-amz-json-1.1' })
      .end(JSON.stringify(answer));
  });
}

// API Gateway answers before the session authorizer: 401 without the header, 403 with a wrong one
function originRefused(request) {
  const origin = request.headers['x-amzn-waf-origin-verify'];
  if (ORIGIN_SECRET_NAME === undefined || origin === ORIGIN_VERIFY) {
    return undefined;
  }
  return origin === undefined ? 401 : 403;
}

const routes = {
  '/v1/identities/me': ({ identityId, personId }) => [
    200,
    { identityId, personId, email: 'ada@example.com' },
  ],
  '/v1/people/me': ({ personId, hasPerson }) =>
    hasPerson
      ? [200, { personId, firstName: 'Ada' }]
      : [404, { code: 'person_not_found', message: 'person not found' }],
  '/v1/people/me/organizations': ({ organizations }) => [200, organizations],
  '/v1/organizations/categories': () => [200, CATEGORIES],
  '/v1/values': () => [200, VALUES],
  '/v1/plans': () => [200, PLANS],
};

createServer((request, response) => {
  if (ORIGIN_SECRET_NAME && request.headers['x-amz-target'] === 'secretsmanager.GetSecretValue') {
    getSecretValue(request, response);
    return;
  }
  const route = routes[request.url ?? ''];
  if (request.method !== 'GET' || route === undefined) {
    response.writeHead(404).end();
    return;
  }
  const refused = originRefused(request);
  if (refused !== undefined) {
    response.writeHead(refused).end();
    return;
  }
  const sessionId = readCookie(request.headers.cookie, SESSION_COOKIE);
  if (sessionId === 'broken') {
    response.writeHead(500).end();
    return;
  }
  const session = sessions[sessionId];
  if (sessionId === 'orphan' && request.url === '/v1/identities/me') {
    response.writeHead(404).end();
    return;
  }
  if (session === undefined) {
    response.writeHead(401).end();
    return;
  }
  json(response, ...route(session));
}).listen(PORT);
