// Staff login for the admin panel (server only).
// Accounts come from the environment, never from code:
//   STAFF_ACCOUNTS = "email:role:password" entries, one per line or separated by ";"
//                    role = owner | front | accounts | production; the password is everything after the 2nd ":".
//   STAFF_SESSION_SECRET = long random text used to sign the login cookie (changing it signs everyone out).
// The session is a signed cookie (HMAC-SHA256, httpOnly) that lasts 12 hours; src/proxy.js checks it before
// any /admin page is served. Removing an account (or changing its role) ends that person's session.
import crypto from 'node:crypto';

export const COOKIE = 'prayag_staff';
export const MAX_AGE = 12 * 60 * 60; // seconds
export const ROLES = ['owner', 'front', 'accounts', 'production'];

export class AuthError extends Error {
  constructor(code, message, status = 400) { super(message); this.code = code; this.status = status; }
}

/** Parse STAFF_ACCOUNTS. Bad lines are skipped. */
export function accounts(raw = process.env.STAFF_ACCOUNTS || '') {
  return raw.split(/[;\n]/).map((l) => l.trim()).filter((l) => l && !l.startsWith('#')).map((line) => {
    const a = line.indexOf(':'), b = line.indexOf(':', a + 1);
    if (a < 1 || b < 0) return null;
    const email = line.slice(0, a).trim().toLowerCase(), role = line.slice(a + 1, b).trim(), password = line.slice(b + 1);
    return email.includes('@') && ROLES.includes(role) && password.length >= 8 ? { email, role, password } : null;
  }).filter(Boolean);
}

function secret() {
  const s = process.env.STAFF_SESSION_SECRET || '';
  if (s.length < 32) throw new AuthError('not_set_up', 'Staff login is not set up on this server (STAFF_SESSION_SECRET missing).', 503);
  return s;
}
const b64 = (s) => Buffer.from(s).toString('base64url');
const mac = (data, key) => crypto.createHmac('sha256', key).update(data).digest('base64url');
const same = (a, b) => {
  const x = crypto.createHash('sha256').update(String(a)).digest(), y = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(x, y);
};

/** Check email + password. Returns the account, or throws. Same work whether or not the email exists. */
export function checkLogin(email, password) {
  secret(); // fail early if the server is not set up
  const list = accounts();
  if (!list.length) throw new AuthError('not_set_up', 'No staff accounts are set up on this server (STAFF_ACCOUNTS).', 503);
  const e = String(email || '').trim().toLowerCase();
  const acc = list.find((x) => x.email === e);
  const ok = same(password || '', acc ? acc.password : 'x'.repeat(24)) && !!acc;
  if (!ok) throw new AuthError('bad_login', 'Wrong email or password.', 401);
  return acc;
}

/** Signed session token for an account. */
export function makeSession(acc, now = Date.now()) {
  const body = b64(JSON.stringify({ e: acc.email, r: acc.role, x: Math.floor(now / 1000) + MAX_AGE }));
  return `${body}.${mac(body, secret())}`;
}

/** The logged-in staff member ({ email, role }) from a token, or null. Never throws. */
export function readSession(token, now = Date.now()) {
  try {
    if (!token || typeof token !== 'string') return null;
    const [body, sig] = token.split('.');
    if (!body || !sig || !same(sig, mac(body, secret()))) return null;
    const { e, r, x } = JSON.parse(Buffer.from(body, 'base64url').toString());
    if (!x || x * 1000 < now) return null;
    const acc = accounts().find((a) => a.email === e);
    if (!acc || acc.role !== r) return null; // account removed or role changed
    return { email: acc.email, role: acc.role };
  } catch { return null; }
}

export const cookieOptions = (maxAge = MAX_AGE) => ({
  httpOnly: true, sameSite: 'lax', path: '/', maxAge, secure: process.env.NODE_ENV === 'production',
});

/* ---------- Slow down password guessing: 10 tries per 15 minutes per connection ---------- */
const tries = new Map();
export function limitLogin(ip, now = Date.now()) {
  const win = 15 * 60 * 1000;
  const list = (tries.get(ip) || []).filter((t) => now - t < win);
  if (list.length >= 10) throw new AuthError('too_many', 'Too many tries. Please wait 15 minutes and try again.', 429);
  list.push(now); tries.set(ip, list);
  if (tries.size > 5000) tries.clear();
}
export const clearTries = (ip) => tries.delete(ip);
