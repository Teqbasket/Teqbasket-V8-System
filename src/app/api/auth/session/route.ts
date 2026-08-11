
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { adminAuth } from '@/core/firebase/admin';

/**
 * APN Business OS - Session Synchronization Node
 * Handles secure exchange of Firebase ID tokens for server-side cookies.
 */
export async function POST(request: Request) {
  try {
    const { idToken } = await request.json();
    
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
  cookieStore.delete('__session');
  return NextResponse.json({ status: 'success' });
}
