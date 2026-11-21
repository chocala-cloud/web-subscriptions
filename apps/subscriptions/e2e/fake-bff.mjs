// Stand-in for the cdk-bff-subscriptions routes the SSR reaches through WEB_API_URL
import { createServer } from 'node:http';

const PORT = Number(process.env.FAKE_BFF_PORT ?? 3101);
const SESSION_COOKIE = 'avl-session';

// Since AVL-16 every identity carries its derived personId: only /v1/people/me tells whether the person exists
const sessions = {
  linked: { identityId: 'identity-1', personId: 'person-1', hasPerson: true },
  unlinked: { identityId: 'identity-2', personId: 'person-2', hasPerson: false },
  // A session whose identity cannot be read: the prefill falls back to an empty email
  orphan: { identityId: 'identity-3', personId: 'person-3', hasPerson: false },
};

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

const routes = {
  '/v1/identities/me': ({ identityId, personId }) => [
    200,
    { identityId, personId, email: 'ada@example.com' },
  ],
  '/v1/people/me': ({ personId, hasPerson }) =>
    hasPerson
      ? [200, { personId, firstName: 'Ada' }]
      : [404, { code: 'person_not_found', message: 'person not found' }],
};

createServer((request, response) => {
  const route = routes[request.url ?? ''];
  if (request.method !== 'GET' || route === undefined) {
    response.writeHead(404).end();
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
