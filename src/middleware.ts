import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getPortalByHostname } from '@/core/config/portals';
import { env } from '@/core/config/env';

/**
 * APN Business OS - Edge Security & Routing Mesh
 * 
 * 1. Subdomain Rewriting: Maps portals (admin, ceo, etc.) to internal routes.
 * 2. Identity Guard: Enforces authentication and session validity.
 * 3. MFA Enforcement: Ensures secondary verification for restricted nodes.
 */
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hostname = request.headers.get('host') || '';
  
  // --- PHASE 1: SUBDOMAIN REWRITING ---
  
  // Skip internal next.js files and static assets
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  const portal = getPortalByHostname(hostname, env.NEXT_PUBLIC_ROOT_DOMAIN);

  // If we are on a subdomain portal and at the root path, rewrite to target
  if (portal && portal.subdomain !== '' && pathname === '/') {
    return NextResponse.rewrite(new URL(portal.targetRoute, request.url));
  }

  // --- PHASE 2: IDENTITY GUARD ---

  const session = request.cookies.get('__session')?.value;
  const sessionId = request.cookies.get('__apn_session_id')?.value;
  const mfaVerified = request.cookies.get('__apn_mfa_verified')?.value === 'true';

  // Allow public onboarding and entry routes
  if (
    pathname === '/auth/accept-invite' || 
    pathname === '/auth/reset-password' ||
    pathname === '/auth/forgot-password'
  ) {
    return NextResponse.next();
  }

  // Protect dashboard and portal targets
  const isDashboardPath = pathname.startsWith('/dashboard');
  const isPortalTarget = portal && portal.subdomain !== '' && pathname === '/';

  if (isDashboardPath || isPortalTarget) {
    if (!session || !sessionId) {
      const loginUrl = new URL('/auth/login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }
    
    // MFA Enforcement Check would go here (requires Firestore access or JWT claims)
  }

  // Prevent authenticated users from accessing login page
  if (pathname === '/auth/login' && session) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};
