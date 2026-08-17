import { cookies, headers } from 'next/headers';
import { NextResponse } from 'next/server';
import { adminAuth, adminDb } from '@/core/firebase/admin';
import { env } from '@/core/config/env';
import * as admin from 'firebase-admin';

/**
 * APN Business OS - Session Synchronization Node
 * 
 * Orchestrates the secure exchange of short-lived ID tokens for high-fidelity 
 * session cookies scoped to the corporate apex domain for Subdomain SSO.
 */
export async function POST(request: Request) {
  try {
    if (!adminAuth) throw new Error('Auth gateway offline.');

    const { idToken } = await request.json();
    const headerList = await headers();
    const ip = headerList.get('x-forwarded-for') || 'unknown';
    const userAgent = headerList.get('user-agent') || 'unknown';
    
    // 1. Forensic ID Token Verification
    const decodedToken = await adminAuth.verifyIdToken(idToken);
    
    if (decodedToken) {
      // 2. Mint Firebase Session Cookie (5-day Terminus)
      const expiresIn = 60 * 60 * 24 * 5 * 1000;
      const sessionCookie = await adminAuth.createSessionCookie(idToken, { expiresIn });
      
      const cookieStore = await cookies();
      
      /**
       * APEX DOMAIN STABILIZATION:
       * Scoping to the root domain allows the cookie to be shared across all portals 
       * (admin, ceo, cto, etc.).
       */
      const rootDomain = env.NEXT_PUBLIC_ROOT_DOMAIN;
      const isProd = process.env.NODE_ENV === 'production';
      
      // Scoping to .domain.com allows all subdomains to access the node. 
      // On localhost, we use undefined to bind to the local hostname.
      const cookieDomain = isProd ? `.${rootDomain}` : undefined;

      // Primary Server-Side Token (Required by Firebase App Hosting)
      cookieStore.set('__session', sessionCookie, {
        maxAge: expiresIn / 1000,
        httpOnly: true,
        secure: isProd, 
        path: '/',
        sameSite: 'lax',
        domain: cookieDomain,
      });

      // Secondary JS-Readable Sync Flag (Prevents client-side redirection loops)
      cookieStore.set('__apn_session_active', 'true', {
        maxAge: expiresIn / 1000,
        httpOnly: false, 
        secure: isProd,
        path: '/',
        sameSite: 'lax',
        domain: cookieDomain,
      });

      // 3. Stabilize Session Registry for Administrative Oversight
      if (adminDb) {
        const sessionId = crypto.randomUUID(); 
        await adminDb.collection('sessions').doc(sessionId).set({
          uid: decodedToken.uid,
          email: decodedToken.email,
          ip,
          userAgent,
          status: 'active',
          loginTime: admin.firestore.FieldValue.serverTimestamp(),
          lastActivity: admin.firestore.FieldValue.serverTimestamp(),
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
          updatedAt: admin.firestore.FieldValue.serverTimestamp(),
          isDeleted: false,
        });
      }

      return NextResponse.json({ status: 'success' });
    }

    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  } catch (error) {
    console.error('[AUTH SESSION] Synchronization Failure:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE() {
  const rootDomain = env.NEXT_PUBLIC_ROOT_DOMAIN;
  const isProd = process.env.NODE_ENV === 'production';
  const cookieDomain = isProd ? `.${rootDomain}` : undefined;
  
  const cookieStore = await cookies();
  
  // Clinical purge of all identity cookies from the apex domain
  cookieStore.delete({ name: '__session', domain: cookieDomain, path: '/' });
  cookieStore.delete({ name: '__apn_session_active', domain: cookieDomain, path: '/' });
  cookieStore.delete({ name: '__apn_mfa_verified', domain: cookieDomain, path: '/' });
  
  return NextResponse.json({ status: 'success' });
}
