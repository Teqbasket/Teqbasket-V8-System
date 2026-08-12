
import { cookies } from 'next/headers';
import { adminAuth } from '@/core/firebase/admin';

/**
 * APN Security Kernel - Server Authentication
 * 
 * Forensicially extracts and verifies the identity node from secure session cookies.
 * This is the primary guard against browser-side identity spoofing.
 */
export async function getVerifiedUid(): Promise<string | null> {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get('__session')?.value;

    if (!sessionCookie) return null;

    // Verify session cookie with checkRevoked=true for high-stakes operational safety
    const decodedClaims = await adminAuth.verifySessionCookie(sessionCookie, true);
    return decodedClaims.uid;
  } catch (error) {
    console.error('[SECURITY KERNEL] Session Verification Failure:', error);
    return null;
  }
}
