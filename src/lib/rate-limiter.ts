
import 'server-only';
import { adminDb } from '@/core/firebase/admin';
import * as admin from 'firebase-admin';

/**
 * APN Rate Limiting Kernel
 * Provides clinical server-side request throttling for sensitive handshakes.
 */

export interface RateLimitResult {
  allowed: boolean;
  waitSeconds?: number;
}

/**
 * Verifies if an action is within the allowed frequency bounds.
 * @param action The designation of the handshake being limited.
 * @param limit Max attempts allowed within the window.
 * @param windowSeconds Duration of the temporal window.
 * @param customId Optional specific identity node ID to limit instead of IP.
 */
export async function checkRateLimit(
  action: string, 
  limit: number, 
  windowSeconds: number, 
  customId?: string
): Promise<RateLimitResult> {
  try {
    let identifier = customId || '127.0.0.1';

    if (!customId) {
      try {
        const { headers } = await import('next/headers');
        const headerList = await headers();
        identifier = headerList.get('x-forwarded-for')?.split(',')[0] || '127.0.0.1';
      } catch (e) {
        // Fallback to local default if headers() is unreachable
      }
    }

    const key = `rate_limit_${action}_${identifier}`;

    if (!adminDb) {
      console.warn('[SECURITY KERNEL] Rate limiter unavailable (Database Offline). Failing open.');
      return { allowed: true };
    }

    const limitRef = adminDb.collection('rate_limits').doc(key);
    const limitDoc = await limitRef.get();
    const now = Date.now();
    const windowMs = windowSeconds * 1000;

    if (!limitDoc.exists) {
      await limitRef.set({
        attempts: 1,
        resetAt: admin.firestore.Timestamp.fromMillis(now + windowMs),
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });
      return { allowed: true };
    }

    const data = limitDoc.data()!;
    const resetAt = data.resetAt.toMillis();

    // Reset cycle if window has elapsed
    if (now > resetAt) {
      await limitRef.set({
        attempts: 1,
        resetAt: admin.firestore.Timestamp.fromMillis(now + windowMs),
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });
      return { allowed: true };
    }

    // Violation Check
    if (data.attempts >= limit) {
      const waitSeconds = Math.ceil((resetAt - now) / 1000);
      return { allowed: false, waitSeconds };
    }

    // Increment Attempt Node
    await limitRef.update({
      attempts: admin.firestore.FieldValue.increment(1),
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    return { allowed: true };
  } catch (error) {
    console.error('[SECURITY KERNEL] Rate Limit Check Failure:', error);
    // Fail open to prevent blocking legitimate business logic on registry errors
    return { allowed: true };
  }
}
