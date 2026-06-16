import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { AUTH_COOKIE } from '@/lib/auth';

/**
 * Route guard (task §2): unauthenticated visitors are bounced to /login, and
 * already-authenticated ones skip the login page. Auth is the presence of the
 * mock AUTH_COOKIE set by AuthProvider — swap for a real session check later.
 */
export function middleware(req: NextRequest) {
  const authed = req.cookies.has(AUTH_COOKIE);
  const isLogin = req.nextUrl.pathname === '/login';

  if (!authed && !isLogin) {
    return NextResponse.redirect(new URL('/login', req.url));
  }
  if (authed && isLogin) {
    return NextResponse.redirect(new URL('/', req.url));
  }
  return NextResponse.next();
}

export const config = {
  // Guard all app routes except Next internals and static assets.
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)'],
};
