
'use server';

import { adminDb } from '@/core/firebase/admin';
import { generateNumericOtp, hashOtp, OTP_CONFIG } from '@/core/security/otp-kernel';
import { checkRateLimit } from '@/lib/rate-limiter';
import { sendEmail } from '@/services/mail';
import * as admin from 'firebase-admin';

/**
 * APN Privileged OTP Actions - STABILIZED v2.1
 * 
 * Synchronized with the Universal Identity Mesh (users collection).
 * Enforces SMTP propagation with clinical error logging.
 */

export async function initiateEmailOtp(uid: string, email: string) {
  try {
    if (!adminDb) throw new Error('Registry gateway offline.');

    // 1. Robust Rate Limiting: 5 requests per 10 mins
    const rateLimit = await checkRateLimit('otp_request', 5, 600, uid);
    if (!rateLimit.allowed) {
      return { 
        success: false, 
        error: `Identity Security: Please wait ${rateLimit.waitSeconds}s before requesting a new token.` 
      };
    }

    const userRef = adminDb.collection('users').doc(uid);
    const otpRef = userRef.collection('otp_challenges').doc('current');

    // 2. Generate and store OTP
    const otp = generateNumericOtp();
    const hashedOtp = hashOtp(otp);

    await otpRef.set({
      hash: hashedOtp,
      attempts: 0,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    // 3. Dispatch Email via SMTP
    try {
      await sendEmail(
        email,
        'APN Business OS: Identity Verification Token',
        `Your verification token is: ${otp}\n\nThis token will expire in ${OTP_CONFIG.expiryMinutes} minutes. If you did not request this, please ignore this message.`
      );
    } catch (smtpError: any) {
      console.error('[OTP KERNEL] SMTP propagation failed:', smtpError.message);
      throw new Error('Ecosystem dispatch failure: Could not reach mail server.');
    }

    // 4. Audit Log
    await adminDb.collection('auditLogs').add({
      uid,
      action: 'OTP_SENT',
      timestamp: admin.firestore.FieldValue.serverTimestamp(),
      metadata: { method: 'EMAIL', target: email }
    });

    return { success: true };
  } catch (error: any) {
    console.error('[OTP KERNEL] Initiation Error:', error.message);
    return { success: false, error: error.message };
  }
}

export async function verifyEmailOtp(uid: string, token: string) {
  if (!adminDb) return { success: false, error: 'Registry offline.' };

  const userRef = adminDb.collection('users').doc(uid);
  const otpRef = userRef.collection('otp_challenges').doc('current');
  const otpDoc = await otpRef.get();

  if (!otpDoc.exists) return { success: false, error: 'No active verification session.' };

  const { hash, attempts, createdAt } = otpDoc.data()!;
  const createdDate = (createdAt as admin.firestore.Timestamp).toDate();

  // 1. Check Expiry Node
  const now = new Date();
  const expiry = new Date(createdDate.getTime() + OTP_CONFIG.expiryMinutes * 60000);
  if (now > expiry) {
    await otpRef.delete();
    return { success: false, error: 'Verification token expired.' };
  }

  // 2. Check Attempts Threshold
  if (attempts >= OTP_CONFIG.maxAttempts) {
    await otpRef.delete();
    return { success: false, error: 'Too many failed attempts. Session terminated.' };
  }

  // 3. Verify Handshake Token
  const inputHash = hashOtp(token);
  if (inputHash === hash) {
    // Cleanup on success
    await otpRef.delete();

    // REGISTRY STABILIZATION: Update Firestore identity node as verified
    await userRef.update({
      emailVerified: true,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    // Audit Log
    await adminDb.collection('auditLogs').add({
      uid,
      action: 'OTP_VERIFIED',
      timestamp: admin.firestore.FieldValue.serverTimestamp(),
    });

    return { success: true };
  } else {
    // Increment attempts
    await otpRef.update({
      attempts: admin.firestore.FieldValue.increment(1)
    });

    return { success: false, error: 'The code provided is incorrect.' };
  }
}
