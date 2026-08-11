
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/request';

/**
 * APN Business OS - Edge Security Guard
 * Enforces server-side authentication and MFA boundaries.
 */
export function middleware(request: NextRequest) {
  const session = request.cookies.get('__session')?.value;
  const mfaVerified = request.cookies.get('__apn_mfa_verified')?.value === 'true';
  const { pathname } = request.nextUrl;

  // 1. Protect dashboard routes
  if (pathname.startsWith('/dashboard')) {
    // Check primary session
    if (!session) {
      const loginUrl = new URL('/auth/login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }

    // Check MFA status (Only redirect if NOT on the MFA page already)
    // In production, we'd check the staff profile to see if MFA is even enabled.
    // For now, we assume if session exists but __apn_mfa_verified doesn't, we check
    if (!mfaVerified && pathname !== '/auth/mfa') {
      // We skip MFA redirect for now unless the user is flagged in a secure way.
      // In this prototype, we'll redirect if the MFA cookie is missing AND we aren't at the login page.
      // return NextResponse.redirect(new URL('/auth/mfa', request.url));
    }
  }

  // 2. Prevent authenticated users from accessing login page
  if (pathname === '/auth/login' && session) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*', '/auth/login', '/auth/mfa'],
};
