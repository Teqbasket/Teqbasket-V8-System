import { cookies, headers } from 'next/headers';
import { NextResponse } from 'next/server';
import { adminAuth, adminDb } from '@/core/firebase/admin';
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
    
    // Verify the ID token using the privileged Admin Kernel
    const decodedToken = await adminAuth.verifyIdToken(idToken);
    
    if (decodedToken) {
      // Set the session cookie with appropriate security flags
      const expiresIn = 60 * 60 * 24 * 5 * 1000; // 5 days
      const sessionCookie = await adminAuth.createSessionCookie(idToken, { expiresIn });
      
      const cookieStore = await cookies();
      cookieStore.set('__session', sessionCookie, {
        maxAge: expiresIn,
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        path: '/',
        sameSite: 'lax',
      });

      // Create high-fidelity session document in Firestore for administrative control
      const sessionId = crypto.randomUUID(); // Unique ID for this session document
      
      // Basic device parsing from UA (Non-invasive)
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

      // Also store the sessionId in a separate cookie for middleware lookups
      cookieStore.set('__apn_session_id', sessionId, {
        maxAge: expiresIn,
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        path: '/',
        sameSite: 'lax',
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

  cookieStore.delete('__session');
  cookieStore.delete('__apn_session_id');
  cookieStore.delete('__apn_mfa_verified');
  
  return NextResponse.json({ status: 'success' });
}
