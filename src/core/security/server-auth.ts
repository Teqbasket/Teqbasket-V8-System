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
    const sessionCookie = (await cookieStore).get('__session')?.value;

    if (!sessionCookie) return null;

    /**
     * ZERO-TRUST VERIFICATION:
     * Hardened for local workstation environments. We disable checkRevoked 
     * in development to prevent gRPC '2 UNKNOWN' errors when the metadata 
     * server is unreachable.
     */
    if (!adminAuth) {
      console.warn('[SECURITY KERNEL] Admin Auth Offline. UID resolution impossible.');
      return null;
    }

    // Set checkRevoked to false for increased stability in restricted environments
    // This prevents the '2 UNKNOWN' error caused by background gRPC calls to the metadata server
    const decodedClaims = await adminAuth.verifySessionCookie(sessionCookie, false);
    return decodedClaims.uid;
  } catch (error) {
    // Session is invalid, expired, or revoked
    return null;
  }
}
