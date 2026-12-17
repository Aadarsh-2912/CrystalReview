import { createHmac, timingSafeEqual } from 'node:crypto';

const memoryMode = () => process.env.DEMO_MEMORY_DB === '1';

function secret() {
  const value = process.env.SESSION_SECRET || (memoryMode() ? 'local-only-secret' : '');
  if (!value) throw new Error('SESSION_SECRET is not set');
  return value;
}

export function demoPassword() {
  const value = process.env.DEMO_PASSWORD || (memoryMode() ? 'crystal-demo' : '');
  if (!value) throw new Error('DEMO_PASSWORD is not set');
  return value;
}

const sign = (body) => createHmac('sha256', secret()).update(body).digest('base64url');

export function createToken(user, now = Date.now()) {
  const body = Buffer.from(
    JSON.stringify({ id: user.id, role: user.role, exp: now + 8 * 60 * 60 * 1000 }),
  ).toString('base64url');
  return `${body}.${sign(body)}`;
}

export function readToken(token, now = Date.now()) {
  const [body, mac] = String(token || '').split('.');
  if (!body || !mac) return null;
  const expected = Buffer.from(sign(body));
  const given = Buffer.from(mac);
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
  const data = JSON.parse(Buffer.from(body, 'base64url').toString());
  return data.exp > now ? data : null;
}
