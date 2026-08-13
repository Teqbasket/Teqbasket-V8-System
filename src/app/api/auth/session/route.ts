import { cookies, headers } from 'next/headers';
import { NextResponse } from 'next/server';
import { adminAuth, adminDb } from '@/core/firebase/admin';
import { env } from '@/core/config/env';
import * as admin from 'firebase-admin';

/**
 * APN Business OS - Session Synchronization Node
 * Handles secure exchange of Firebase ID tokens for server-side cookies
 * and synchronizes the session mesh in Firestore.
 */
export async function POST(request: Request) {
  try {
    const { idToken } = await request.json();
    const headerList = await headers();
    const ip = headerList.get('x-forwarded-for') || 'unknown';
    const userAgent = headerList.get('user-agent') || 'unknown';
    const host = headerList.get('host') || '';
    
    // Verify the ID token using the privileged Admin Kernel
    const decodedToken = await adminAuth.verifyIdToken(idToken);
    
    if (decodedToken) {
      // Set the session cookie with appropriate security flags
      const expiresIn = 60 * 60 * 24 * 5 * 1000; // 5 days
      const sessionCookie = await adminAuth.createSessionCookie(idToken, { expiresIn });
      
      const cookieStore = await cookies();
      
      /**
       * WORKSTATION STABILIZATION:
       * Forced secure: true and lax for subdomain cross-access.
       * Cookies are scoped to the Apex domain to allow sharing across portals.
       */
      const rootDomain = env.NEXT_PUBLIC_ROOT_DOMAIN;
      const isProd = !host.includes('localhost');
      const cookieDomain = isProd ? `.${rootDomain}` : undefined;

      cookieStore.set('__session', sessionCookie, {
        maxAge: expiresIn,
        httpOnly: true,
        secure: true, 
        path: '/',
        sameSite: 'lax',
        domain: cookieDomain,
      });

      // Set a JS-readable cookie to prevent infinite sync loops in the client hook
      cookieStore.set('__apn_session_active', 'true', {
        maxAge: expiresIn,
        httpOnly: false, 
        secure: true,
        path: '/',
        sameSite: 'lax',
        domain: cookieDomain,
      });

      // Create high-fidelity session document in Firestore for administrative control
      const sessionId = crypto.randomUUID(); 
      
      const isMobile = /mobile/i.test(userAgent);
      const browser = userAgent.includes('Chrome') ? 'Chrome' : 
                      userAgent.includes('Firefox') ? 'Firefox' : 
                      userAgent.includes('Safari') ? 'Safari' : 'APN Browser';

      await adminDb.collection('sessions').doc(sessionId).set({
        uid: decodedToken.uid,
        email: decodedToken.email,
        ip,
        userAgent,
        device: isMobile ? 'Mobile' : 'Workstation',
        browser,
        status: 'active',
        loginTime: admin.firestore.FieldValue.serverTimestamp(),
        lastActivity: admin.firestore.FieldValue.serverTimestamp(),
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        isDeleted: false,
      });

      cookieStore.set('__apn_session_id', sessionId, {
        maxAge: expiresIn,
        httpOnly: true,
        secure: true,
        path: '/',
        sameSite: 'lax',
        domain: cookieDomain,
      });

      return NextResponse.json({ status: 'success' });
    }

    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  } catch (error) {
    console.error('[AUTH SESSION] Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE() {
  const cookieStore = await cookies();
  const headerList = await headers();
  const host = headerList.get('host') || '';
  const rootDomain = env.NEXT_PUBLIC_ROOT_DOMAIN;
  const isProd = !host.includes('localhost');
  const cookieDomain = isProd ? `.${rootDomain}` : undefined;
  
  const sessionId = cookieStore.get('__apn_session_id')?.value;

  if (sessionId) {
    try {
      await adminDb.collection('sessions').doc(sessionId).update({
        status: 'revoked',
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });
    } catch (e) {
      console.warn('[AUTH SESSION] Failed to revoke session node in DB');
    }
  }

  // Ensure cookies are cleared from the apex domain
  cookieStore.delete({ name: '__session', domain: cookieDomain, path: '/' });
  cookieStore.delete({ name: '__apn_session_id', domain: cookieDomain, path: '/' });
  cookieStore.delete({ name: '__apn_session_active', domain: cookieDomain, path: '/' });
  cookieStore.delete({ name: '__apn_mfa_verified', domain: cookieDomain, path: '/' });
  
  return NextResponse.json({ status: 'success' });
}
