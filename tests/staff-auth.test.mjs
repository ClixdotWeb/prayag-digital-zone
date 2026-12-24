// Admin staff login: accounts, password check, signed session cookie.  Run:  npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';

process.env.STAFF_SESSION_SECRET = 'test-secret-'.padEnd(40, 'x');
process.env.STAFF_ACCOUNTS = 'Owner@Shop.in:owner:correct horse 1; counter@shop.in:front:pa:ss:word2\nbad-line; x@y.in:boss:longenough; short@y.in:front:short';
const A = await import('../src/server/staff-auth.js');

test('parses accounts; skips bad roles, short passwords and broken lines', () => {
  const list = A.accounts();
  assert.deepEqual(list.map((a) => [a.email, a.role]), [['owner@shop.in', 'owner'], ['counter@shop.in', 'front']]);
  assert.equal(list[1].password, 'pa:ss:word2'); // a password may contain ":"
});

test('checks the password; email is not case sensitive', () => {
  assert.equal(A.checkLogin('OWNER@shop.in', 'correct horse 1').role, 'owner');
  assert.throws(() => A.checkLogin('owner@shop.in', 'wrong password'), { code: 'bad_login' });
  assert.throws(() => A.checkLogin('nobody@shop.in', 'correct horse 1'), { code: 'bad_login' });
  assert.throws(() => A.checkLogin('', ''), { code: 'bad_login' });
});

test('session cookie: valid, tampered, expired, account removed', () => {
  const acc = A.checkLogin('counter@shop.in', 'pa:ss:word2');
  const tok = A.makeSession(acc);
  assert.deepEqual(A.readSession(tok), { email: 'counter@shop.in', role: 'front' });
  const [body, sig] = tok.split('.');
  const forged = Buffer.from(JSON.stringify({ e: 'counter@shop.in', r: 'owner', x: 9999999999 })).toString('base64url');
  assert.equal(A.readSession(`${forged}.${sig}`), null);
  assert.equal(A.readSession(`${body}.x${sig.slice(1)}`), null);
  assert.equal(A.readSession(tok, Date.now() + (A.MAX_AGE + 5) * 1000), null);
  assert.equal(A.readSession('junk'), null);
  assert.equal(A.readSession(undefined), null);
  const keep = process.env.STAFF_ACCOUNTS;
  process.env.STAFF_ACCOUNTS = 'owner@shop.in:owner:correct horse 1';
  assert.equal(A.readSession(tok), null); // removed accounts are signed out
  process.env.STAFF_ACCOUNTS = keep;
});

test('login is refused when the server has no secret', () => {
  const keep = process.env.STAFF_SESSION_SECRET;
  process.env.STAFF_SESSION_SECRET = '';
  assert.throws(() => A.checkLogin('owner@shop.in', 'correct horse 1'), { code: 'not_set_up' });
  assert.equal(A.readSession('a.b'), null);
  process.env.STAFF_SESSION_SECRET = keep;
});

test('slows down password guessing', () => {
  for (let i = 0; i < 10; i++) A.limitLogin('1.2.3.4');
  assert.throws(() => A.limitLogin('1.2.3.4'), { code: 'too_many' });
  A.limitLogin('5.6.7.8');
});
