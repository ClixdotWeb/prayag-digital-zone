// POST /api/staff/logout → clears the staff login cookie.
import { cookies } from 'next/headers';
import { COOKIE, cookieOptions } from '@/server/staff-auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST() {
  (await cookies()).set(COOKIE, '', cookieOptions(0));
  return Response.json({ ok: true });
}
