import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * APN Business OS - Unified Security & Routing Mesh
 * 
 * Orchestrates clinical session detection and zero-trust authentication.
 * Standardized on path-based routing for Localhost and Production deployments.
 * UPDATED: Propagates x-pathname for high-level maintenance enforcement.
 */
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // --- PHASE 1: BYPASS & ASSET FILTERING ---
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.startsWith('/public') ||
    pathname.includes('.') ||
    pathname === '/maintenance'
  ) {
    return NextResponse.next();
  }

  // --- PHASE 2: IDENTITY DETECTION ---
  const session = request.cookies.get('__session')?.value;
  const isAuthPage = pathname.startsWith('/auth');
  const isDashboardPath = pathname.startsWith('/dashboard');

  // --- PHASE 3: ACCESS CONTROL & REDIRECTION ---

  // 1. Unauthenticated users trying to access dashboard
  if (isDashboardPath && !session) {
    const loginUrl = new URL('/auth/login', request.url);
    const searchParams = request.nextUrl.search;
    const target = pathname + searchParams;
    
    // Prevent redirect loop if already on login or about to redirect
    if (!isAuthPage) {
      loginUrl.searchParams.set('redirect', target);
      return NextResponse.redirect(loginUrl);
    }
  }

  // 2. Authenticated users visiting login nodes
  if (isAuthPage && session) {
    if (pathname === '/auth/login') {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-pathname', pathname);

  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });

  /**
   * PRIVATE PORTAL CACHE GUARD
   * Forensicially prevents edge caching for all private dashboard routes.
   */
  if (isDashboardPath) {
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
