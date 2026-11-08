// Stand-in for cdk-bff-subscriptions GET /auth/session: the SSR reaches it through WEB_API_URL
import { createServer } from 'node:http';

const PORT = Number(process.env.FAKE_BFF_PORT ?? 3101);
const SESSION_COOKIE = 'avl-session';

const sessions = {
  linked: { identityId: 'identity-1', personId: 'person-1', expiresAt: '2099-01-01T00:00:00.000Z' },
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

createServer((request, response) => {
  if (request.method !== 'GET' || request.url !== '/auth/session') {
    response.writeHead(404).end();
    return;
  }
  const sessionId = readCookie(request.headers.cookie, SESSION_COOKIE);
  if (sessionId === 'broken') {
    response.writeHead(500).end();
    return;
  }
  const session = sessions[sessionId];
  if (session === undefined) {
    response.writeHead(401).end();
    return;
  }
  response.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify(session));
}).listen(PORT);
