import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getPortalByHostname } from '@/core/config/portals';
import { env } from '@/core/config/env';

/**
 * APN Business OS - Edge Security & Routing Mesh
 * 
 * 1. Subdomain Rewriting: Maps portals (admin, ceo, etc.) to internal routes.
 * 2. Identity Guard: Enforces authentication and session validity via shared cookies.
 */
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hostname = request.headers.get('host') || '';
  
  // --- PHASE 1: SUBDOMAIN REWRITING ---
  
  // Skip internal next.js nodes and clinical assets
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  const portal = getPortalByHostname(hostname, env.NEXT_PUBLIC_ROOT_DOMAIN);

  // Perform internal rewrite if accessing a portal subdomain root
  if (portal && portal.subdomain !== '' && pathname === '/') {
    return NextResponse.rewrite(new URL(portal.targetRoute, request.url));
  }

  // --- PHASE 2: IDENTITY GUARD ---

  // NOTE: In Firebase App Hosting, ONLY '__session' reaches the server.
  const session = request.cookies.get('__session')?.value;

  // Allow public onboarding nodes
  if (
    pathname === '/auth/accept-invite' || 
    pathname === '/auth/reset-password' ||
    pathname === '/auth/forgot-password' ||
    pathname === '/auth/login'
  ) {
    return NextResponse.next();
  }

  // Protect dashboard paths and portal targets
  const isDashboardPath = pathname.startsWith('/dashboard');
  const isPortalRoot = portal && portal.subdomain !== '' && pathname === '/';

  if (isDashboardPath || isPortalRoot) {
    if (!session) {
      const loginUrl = new URL('/auth/login', request.url);
      
      // Preserve deep-link destination for post-handshake redirection
      // Capture full search params for seamless landing
      const searchParams = request.nextUrl.search;
      const target = pathname + searchParams;
      loginUrl.searchParams.set('redirect', target);
      
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};
