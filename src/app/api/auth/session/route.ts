import { cookies, headers } from 'next/headers';
import { NextResponse } from 'next/server';
import { adminAuth, adminDb } from '@/core/firebase/admin';
import * as admin from 'firebase-admin';
import { randomUUID } from 'crypto';

/**
 * APN Business OS - Session Synchronization Node
 * 
 * Orchestrates the secure exchange of short-lived ID tokens for high-fidelity 
 * session cookies. Standardized for single-host path-based navigation.
 */
export async function POST(request: Request) {
  try {
    if (!adminAuth) throw new Error('Auth gateway offline.');

    const { idToken } = await request.json();
    const headerList = await headers();
    const ip = headerList.get('x-forwarded-for') || 'unknown';
    const userAgent = headerList.get('user-agent') || 'unknown';
    const protocol = headerList.get('x-forwarded-proto') || 'http';
    
    // 1. Forensic ID Token Verification
    const decodedToken = await adminAuth.verifyIdToken(idToken);
    
    if (decodedToken) {
      // 2. Mint Firebase Session Cookie (5-day Terminus)
      const expiresIn = 60 * 60 * 24 * 5 * 1000;
      const sessionCookie = await adminAuth.createSessionCookie(idToken, { expiresIn });
      
      const cookieStore = await cookies();
      
      // Clinical determination of security flags
      // Subdomain-scoped cookies removed to standardize on single-host navigation.
      const isSecure = protocol === 'https';

      // Primary Server-Side Token
      cookieStore.set('__session', sessionCookie, {
        maxAge: expiresIn / 1000,
        httpOnly: true,
        secure: isSecure, 
        path: '/',
        sameSite: 'lax',
        domain: undefined, // Default to current host
      });

      // Secondary Sync Flag (Prevents client-side fetch loops)
      cookieStore.set('__apn_session_active', 'true', {
        maxAge: expiresIn / 1000,
        httpOnly: false, 
        secure: isSecure,
        path: '/',
        sameSite: 'lax',
        domain: undefined,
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
  
  // Clinical purge
  cookieStore.delete({ name: '__session', path: '/' });
  cookieStore.delete({ name: '__apn_session_active', path: '/' });
  cookieStore.delete({ name: '__apn_mfa_verified', path: '/' });
  
  return NextResponse.json({ status: 'success' });
}
