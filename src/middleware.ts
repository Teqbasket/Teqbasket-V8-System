import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getPortalByHostname } from '@/core/config/portals';
import { env } from '@/core/config/env';

/**
 * APN Business OS - Edge Security & Routing Mesh
 * 
 * 1. Subdomain Rewriting: Maps portals (admin, ceo, etc.) to internal routes.
 * 2. Identity Guard: Enforces authentication and session validity via shared cookies.
 * 3. Cache Guard: Prevents edge caching for private authenticated portals.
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
  const isDashboardPath = pathname.startsWith('/dashboard');
  const isPortalRoot = portal && portal.subdomain !== '' && pathname === '/';

  // --- PHASE 2: IDENTITY GUARD ---

  // NOTE: In Firebase App Hosting, ONLY '__session' reaches the server.
  const session = request.cookies.get('__session')?.value;

  // Allow public onboarding nodes
  const isPublicAuthNode = [
    '/auth/accept-invite',
    '/auth/reset-password',
    '/auth/forgot-password',
    '/auth/login'
  ].includes(pathname);

  if (isPublicAuthNode) {
    return NextResponse.next();
  }

  // Protect dashboard paths and portal targets
  if (isDashboardPath || isPortalRoot) {
    if (!session) {
      const loginUrl = new URL('/auth/login', request.url);
      
      // Preserve deep-link destination for post-handshake redirection
      const searchParams = request.nextUrl.search;
      const target = pathname + searchParams;
      loginUrl.searchParams.set('redirect', target);
      
      return NextResponse.redirect(loginUrl);
    }
  }

  // --- PHASE 3: RESPONSE & CACHE ORCHESTRATION ---

  let response: NextResponse;

  // Perform internal rewrite if accessing a portal subdomain root
  if (isPortalRoot) {
    response = NextResponse.rewrite(new URL(portal.targetRoute, request.url));
  } else {
    response = NextResponse.next();
  }

  /**
   * PRIVATE PORTAL CACHE GUARD
   * 
   * Forensicially prevents edge caching for all authenticated portals and dashboard routes.
   * This ensures private content is never stored in public CDNs (Cloudflare/Vercel Edge).
   */
  if (isDashboardPath || isPortalRoot) {
    response.headers.set('Cache-Control', 'private, no-store, max-age=0, must-revalidate');
    response.headers.set('Pragma', 'no-cache');
    response.headers.set('Expires', '0');
  }

  return response;
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};
