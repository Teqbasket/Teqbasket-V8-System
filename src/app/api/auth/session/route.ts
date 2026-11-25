import { cookies, headers } from 'next/headers';
import { NextResponse } from 'next/server';
import { adminAuth, adminDb } from '@/core/firebase/admin';
import { setOfflineStatus } from '@/app/actions/presence-ops';
import * as admin from 'firebase-admin';
import { randomUUID } from 'crypto';

/**
 * APN Business OS - Session Synchronization Node
 * 
 * Orchestrates the secure exchange of short-lived ID tokens for high-fidelity 
 * session cookies. Recalibrated for persistence in proxied preview environments.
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
       * PREVIEW PERSISTENCE MESH:
       * We use SameSite: None + Secure to ensure cookie propagation across proxies 
       * and iframes within the Firebase Studio Live Preview environment.
       */
      cookieStore.set('__session', sessionCookie, {
        maxAge: expiresIn / 1000,
        httpOnly: true,
        secure: true, 
        path: '/',
        sameSite: 'none', 
      });

      // Secondary Sync Flag (Prevents client-side fetch loops)
      cookieStore.set('__apn_session_active', 'true', {
        maxAge: expiresIn / 1000,
        httpOnly: false, 
        secure: true,
        path: '/',
        sameSite: 'none',
      });

      // 3. Stabilize Session Registry
      if (adminDb) {
        const sessionId = randomUUID(); 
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
        }).catch(e => console.warn('[AUTH SESSION] Registry sync failed:', e.message));
      }

      return NextResponse.json({ status: 'success' });
    }

    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  } catch (error: any) {
    console.error('[AUTH SESSION] Synchronization Failure:', error.message);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE() {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get('__session')?.value;

  // --- TERMINUS PROTOCOL ---
  // Transition identity to OFFLINE before clearing the session cookie.
  if (sessionCookie && adminAuth) {
    try {
      const decoded = await adminAuth.verifySessionCookie(sessionCookie, false);
      if (decoded.uid) {
        await setOfflineStatus(decoded.uid);
      }
    } catch (e) {
      console.warn('[AUTH SESSION] Presence cleanup bypassed during logout.');
    }
  }
  
  // Clinical purge
  cookieStore.delete({ name: '__session', path: '/' });
  cookieStore.delete({ name: '__apn_session_active', path: '/' });
  cookieStore.delete({ name: '__apn_mfa_verified', path: '/' });
  
  return NextResponse.json({ status: 'success' });
}
