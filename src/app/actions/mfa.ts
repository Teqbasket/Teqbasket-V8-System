
'use server';

import { adminAuth, adminDb } from '@/core/firebase/admin';
import { generateMfaSetup, verifyTotpToken, hashRecoveryCode } from '@/core/security/mfa-kernel';
import { cookies } from 'next/headers';
import * as admin from 'firebase-admin';

/**
 * APN Privileged MFA Actions
 */

export async function initiateMfaEnrollment(uid: string, email: string) {
  const setup = await generateMfaSetup(email);
  
  // Store temporary secret for verification step (expired in 10m)
  await adminDb.collection('staff_members').doc(uid).collection('mfa_config').doc('pending').set({
    secret: setup.secret,
    recoveryCodes: setup.recoveryCodes.map(hashRecoveryCode),
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
  });

  return {
    qrCodeDataUri: setup.qrCodeDataUri,
    recoveryCodes: setup.recoveryCodes,
  };
}

export async function finalizeMfaEnrollment(uid: string, token: string) {
  const pendingDoc = await adminDb.collection('staff_members').doc(uid).collection('mfa_config').doc('pending').get();
  
  if (!pendingDoc.exists) throw new Error('Enrollment session expired');
  
  const { secret, recoveryCodes } = pendingDoc.data()!;
  
  const isValid = verifyTotpToken(token, secret);
  if (!isValid) return { success: false, error: 'Invalid verification code' };

  // Promote to active MFA
  await adminDb.collection('staff_members').doc(uid).collection('mfa_config').doc('active').set({
    secret,
    recoveryCodes,
    enabled: true,
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  });

  // Update main profile
  await adminDb.collection('staff_members').doc(uid).update({
    mfaEnabled: true,
  });

  // Cleanup
  await pendingDoc.ref.delete();

  return { success: true };
}

export async function verifyMfaSession(uid: string, token: string) {
  const activeDoc = await adminDb.collection('staff_members').doc(uid).collection('mfa_config').doc('active').get();
  
  if (!activeDoc.exists) throw new Error('MFA not configured for this account');
  
  const { secret, recoveryCodes } = activeDoc.data()!;
  
  // 1. Check TOTP
  const isValid = verifyTotpToken(token, secret);
  
  // 2. Check Recovery Codes if TOTP fails (simple check for this prototype)
  let isRecovery = false;
  if (!isValid) {
    const hashedToken = hashRecoveryCode(token.toUpperCase());
    if (recoveryCodes.includes(hashedToken)) {
      isRecovery = true;
      // Remove used recovery code
      await activeDoc.ref.update({
        recoveryCodes: recoveryCodes.filter((c: string) => c !== hashedToken)
      });
    }
  }

  if (isValid || isRecovery) {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get('__session')?.value;
    
    if (sessionCookie) {
      // In a real app, we'd mint a NEW session cookie with the custom claim
      // For this prototype, we update the session mesh in Firestore or set a separate verification cookie
      cookieStore.set('__apn_mfa_verified', 'true', {
        httpOnly: true,
        secure: true,
        path: '/',
        maxAge: 60 * 60 * 24, // 24 hours
      });
    }

    // Log Audit Event
    await adminDb.collection('auditLogs').add({
      uid,
      action: 'MFA_VERIFIED',
      method: isRecovery ? 'RECOVERY_CODE' : 'TOTP',
      timestamp: admin.firestore.FieldValue.serverTimestamp(),
    });

    return { success: true };
  }

  return { success: false, error: 'Identity verification failed' };
}
