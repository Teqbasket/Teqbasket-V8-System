
import { adminAuth } from '@/core/firebase/admin';

/**
 * APN Security Kernel - Server Authentication
 * 
 * Forensicially extracts and verifies the identity node from the shared 
 * apex session cookie. This is the primary guard against identity spoofing.
 */
export async function getVerifiedUid(): Promise<string | null> {
  try {
    // DYNAMIC IMPORT MESH: Prevents compilation anomalies in shared security utilities
    const { cookies } = await import('next/headers');
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get('__session')?.value;

    if (!sessionCookie) {
      console.warn('[SECURITY KERNEL] No session cookie resolved from request.');
      return null;
    }

    if (!adminAuth) {
      console.warn('[SECURITY KERNEL] Admin Auth Offline. UID resolution impossible.');
      return null;
    }

    /**
     * WORKSTATION STABILIZATION:
     * We disable checkRevoked (set to false) to prevent gRPC hangs in restricted environments.
     * This avoids background metadata server pings that frequently trigger the '2 UNKNOWN' error.
     */
    const decodedClaims = await adminAuth.verifySessionCookie(sessionCookie, false);
    return decodedClaims.uid;
  } catch (error: any) {
    console.error('[SECURITY KERNEL] UID Resolution Failure:', error.message);
    return null;
  }
}
