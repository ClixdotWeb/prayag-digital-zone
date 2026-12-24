// GET /api/staff/me → { email, role } of the logged-in staff member, or 401.
import { cookies } from 'next/headers';
import { COOKIE, readSession } from '@/server/staff-auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const me = readSession((await cookies()).get(COOKIE)?.value);
  return me ? Response.json(me, { headers: { 'Cache-Control': 'no-store' } }) : Response.json({ error: 'signed_out' }, { status: 401 });
}
