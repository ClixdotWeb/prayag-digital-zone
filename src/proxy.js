// Runs on the server before every /admin page (Next.js 16 "proxy", formerly middleware).
// No valid staff login cookie → redirect to /admin/login?next=<page>. Logged in + /admin/login → dashboard.
// See src/server/staff-auth.js for accounts and the cookie.
import { NextResponse } from 'next/server';
import { COOKIE, readSession } from '@/server/staff-auth';

export function proxy(req) {
  const { pathname, search } = req.nextUrl;
  const me = readSession(req.cookies.get(COOKIE)?.value);
  if (pathname === '/admin/login') {
    return me ? NextResponse.redirect(new URL('/admin/dashboard', req.url)) : NextResponse.next();
  }
  if (me) return NextResponse.next();
  const url = new URL('/admin/login', req.url);
  if (pathname !== '/admin' && pathname !== '/admin/dashboard') url.searchParams.set('next', pathname + search);
  return NextResponse.redirect(url);
}

export const config = { matcher: ['/admin', '/admin/:path*'] };
