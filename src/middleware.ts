import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getPortalByHostname } from '@/core/config/portals';
import { env } from '@/core/config/env';

/**
 * APN Business OS - Edge Security & Routing Mesh
 * 
 * Orchestrates clinical session detection and portal resolution.
 * Hardened for Localhost Testing and Production Subdomain Mesh.
 */
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hostname = request.headers.get('host') || '';
  
  // --- PHASE 1: BYPASS & ASSET FILTERING ---
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  // --- PHASE 2: IDENTITY DETECTION ---
  const session = request.cookies.get('__session')?.value;
  const isAuthPage = pathname.startsWith('/auth');
  const isDashboardPath = pathname.startsWith('/dashboard');

  // Log detection for local debugging
  if (process.env.NODE_ENV === 'development') {
    // console.log(`[MIDDLEWARE] Path: ${pathname} | Session: ${!!session}`);
  }

  // --- PHASE 3: ACCESS CONTROL & REDIRECTION ---

  // 1. Unauthenticated users trying to access dashboard
  if (isDashboardPath && !session) {
    const loginUrl = new URL('/auth/login', request.url);
    const searchParams = request.nextUrl.search;
    const target = pathname + searchParams;
    loginUrl.searchParams.set('redirect', target);
    
    console.log(`[MIDDLEWARE] Unauthenticated access to ${pathname}. Redirecting to Login.`);
    return NextResponse.redirect(loginUrl);
  }

  // 2. Authenticated users visiting login/onboarding nodes
  if (isAuthPage && session) {
    // Avoid loop if already on dashboard or going to a specific sub-auth path
    if (pathname === '/auth/login' || pathname === '/auth/accept-invite') {
      console.log(`[MIDDLEWARE] Authenticated user on auth page. Redirecting to Hub.`);
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }
  }

  // --- PHASE 4: PORTAL RESOLUTION ---
  const useSubdomains = env.NEXT_PUBLIC_TEAM_SUBDOMAIN_MODE === 'true';
  const portal = getPortalByHostname(hostname, env.NEXT_PUBLIC_ROOT_DOMAIN);

  // If subdomains are disabled but the user is on one, redirect to current host's target route
  if (!useSubdomains && portal && portal.subdomain !== '') {
    const targetPath = pathname === '/' ? portal.targetRoute : pathname;
    const url = request.nextUrl.clone();
    url.pathname = targetPath;
    return NextResponse.redirect(url);
  }

  const isPortalRoot = useSubdomains && portal && portal.subdomain !== '' && pathname === '/';

  let response: NextResponse;

  if (isPortalRoot) {
    response = NextResponse.rewrite(new URL(portal.targetRoute, request.url));
  } else {
    response = NextResponse.next();
  }

  /**
   * PRIVATE PORTAL CACHE GUARD
   * Forensicially prevents edge caching for all private dashboard routes.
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
