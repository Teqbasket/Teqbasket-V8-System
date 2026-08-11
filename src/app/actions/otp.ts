'use server';

import { adminDb } from '@/core/firebase/admin';
import { generateNumericOtp, hashOtp, OTP_CONFIG } from '@/core/security/otp-kernel';
import { sendEmail } from '@/services/mail';
import * as admin from 'firebase-admin';

/**
 * APN Privileged OTP Actions
 * 
 * Synchronized with the Universal Identity Mesh (users collection).
 */

export async function initiateEmailOtp(uid: string, email: string) {
  const userRef = adminDb.collection('users').doc(uid);
  const otpRef = userRef.collection('otp_challenges').doc('current');

  // 1. Check for resend cooldown
  const lastOtp = await otpRef.get();
  if (lastOtp.exists) {
    const data = lastOtp.data()!;
    const lastSent = (data.createdAt as admin.firestore.Timestamp).toDate();
    const secondsSince = Math.floor((Date.now() - lastSent.getTime()) / 1000);
    
    if (secondsSince < OTP_CONFIG.resendCooldownSeconds) {
      return { 
        success: false, 
        error: `Please wait ${OTP_CONFIG.resendCooldownSeconds - secondsSince}s before resending.` 
      };
    }
  }

  // 2. Generate and store OTP
  const otp = generateNumericOtp();
  const hashedOtp = hashOtp(otp);

  await otpRef.set({
    hash: hashedOtp,
    attempts: 0,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
  });

  // 3. Dispatch Email
  await sendEmail(
    email,
    'APN Business OS: Identity Verification Token',
    `Your verification token is: ${otp}\n\nThis token will expire in ${OTP_CONFIG.expiryMinutes} minutes. If you did not request this, please contact the Security Kernel.`
  );

  // 4. Audit Log
  await adminDb.collection('auditLogs').add({
    uid,
    action: 'OTP_SENT',
    timestamp: admin.firestore.FieldValue.serverTimestamp(),
    metadata: { method: 'EMAIL' }
  });

  return { success: true };
}

export async function verifyEmailOtp(uid: string, token: string) {
  const otpRef = adminDb.collection('users').doc(uid).collection('otp_challenges').doc('current');
  const otpDoc = await otpRef.get();

  if (!otpDoc.exists) return { success: false, error: 'No active verification session.' };

  const { hash, attempts, createdAt } = otpDoc.data()!;
  const createdDate = (createdAt as admin.firestore.Timestamp).toDate();

  // 1. Check Expiry
  const now = new Date();
  const expiry = new Date(createdDate.getTime() + OTP_CONFIG.expiryMinutes * 60000);
  if (now > expiry) {
    await otpRef.delete();
    return { success: false, error: 'Verification token expired.' };
  }

  // 2. Check Attempts
  if (attempts >= OTP_CONFIG.maxAttempts) {
    await otpRef.delete();
    return { success: false, error: 'Too many failed attempts. Session terminated.' };
  }

  // 3. Verify Token
  const inputHash = hashOtp(token);
  if (inputHash === hash) {
    // Cleanup on success
    await otpRef.delete();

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
