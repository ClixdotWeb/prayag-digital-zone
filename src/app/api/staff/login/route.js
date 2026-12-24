// POST /api/staff/login { email, password } → sets the staff login cookie. See src/server/staff-auth.js.
import { cookies } from 'next/headers';
import { AuthError, checkLogin, clearTries, COOKIE, cookieOptions, limitLogin, makeSession } from '@/server/staff-auth';
import { clientIp } from '@/server/drop-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req) {
  const ip = clientIp(req);
  try {
    limitLogin(ip);
    const { email, password } = await req.json().catch(() => ({}));
    const acc = checkLogin(email, password);
    clearTries(ip);
    (await cookies()).set(COOKIE, makeSession(acc), cookieOptions());
    return Response.json({ email: acc.email, role: acc.role });
  } catch (e) {
    if (e instanceof AuthError) return Response.json({ error: e.code, message: e.message }, { status: e.status });
    console.error('staff login', e);
    return Response.json({ error: 'server', message: 'Could not sign in. Please try again.' }, { status: 500 });
  }
}
