import { cookies } from 'next/headers';
import { adminAuth } from '@/core/firebase/admin';

/**
 * APN Security Kernel - Server Authentication
 * 
 * Forensicially extracts and verifies the identity node from the shared 
 * apex session cookie. This is the primary guard against identity spoofing.
 */
export async function getVerifiedUid(): Promise<string | null> {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get('__session')?.value;

    if (!sessionCookie) return null;

    /**
     * ZERO-TRUST VERIFICATION:
     * checkRevoked: true ensures that if a session is killed in the Firebase 
     * Console or via administrative override, access is immediately blocked.
     */
    if (!adminAuth) {
      console.warn('[SECURITY KERNEL] Admin Auth Offline. UID resolution impossible.');
      return null;
    }

    const decodedClaims = await adminAuth.verifySessionCookie(sessionCookie, true);
    return decodedClaims.uid;
  } catch (error) {
    // Session is invalid, expired, or revoked
    return null;
  }
}
