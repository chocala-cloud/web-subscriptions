// Stand-in for the cdk-bff-subscriptions routes the SSR reaches through WEB_API_URL
import { createServer } from 'node:http';

const PORT = Number(process.env.FAKE_BFF_PORT ?? 3101);
const SESSION_COOKIE = 'avl-session';
const EXPIRES_AT = '2099-01-01T00:00:00.000Z';

const sessions = {
  linked: { identityId: 'identity-1', personId: 'person-1', expiresAt: EXPIRES_AT },
  unlinked: { identityId: 'identity-2', personId: null, expiresAt: EXPIRES_AT },
  // Like DEV before the BFF's authorizer phase: a session, but no /v1/identities/me
  orphan: { identityId: 'identity-3', personId: null, expiresAt: EXPIRES_AT },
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
  '/auth/session': (session) => session,
  '/v1/identities/me': ({ identityId, personId }) => ({
    identityId,
    personId,
    email: 'ada@example.com',
  }),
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
  json(response, 200, route(session));
}).listen(PORT);
