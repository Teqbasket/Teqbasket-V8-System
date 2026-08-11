'use server';

import { adminDb, adminAuth } from '@/core/firebase/admin';
import * as admin from 'firebase-admin';

/**
 * APN Privileged Session Controls
 */

export async function revokeSession(sessionId: string, adminUid: string) {
  try {
    const sessionRef = adminDb.collection('sessions').doc(sessionId);
    const sessionDoc = await sessionRef.get();

    if (!sessionDoc.exists) throw new Error('Session node not found');

    const sessionData = sessionDoc.data()!;

    // 1. Revoke in Firestore
    await sessionRef.update({
      status: 'revoked',
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    // 2. Optional: Revoke all tokens for the user if high-risk
    // await adminAuth.revokeRefreshTokens(sessionData.uid);

    // 3. Log Audit Action
    await adminDb.collection('auditLogs').add({
      uid: adminUid,
      targetUid: sessionData.uid,
      targetSessionId: sessionId,
      action: 'ADMIN_REVOKE_SESSION',
      timestamp: admin.firestore.FieldValue.serverTimestamp(),
      metadata: { ip: sessionData.ip }
    });

    return { success: true };
  } catch (error: any) {
    console.error('[SESSION OPS] Revocation Error:', error);
    return { success: false, error: error.message };
  }
}

export async function clearAllUserSessions(uid: string, adminUid: string) {
  try {
    const sessionsSnap = await adminDb.collection('sessions')
      .where('uid', '==', uid)
      .where('status', '==', 'active')
      .get();

    const batch = adminDb.batch();
    sessionsSnap.docs.forEach(doc => {
      batch.update(doc.ref, { 
        status: 'revoked', 
        updatedAt: admin.firestore.FieldValue.serverTimestamp() 
      });
    });

    await batch.commit();

    // Force sign-out at the identity provider level
    await adminAuth.revokeRefreshTokens(uid);

    await adminDb.collection('auditLogs').add({
      uid: adminUid,
      targetUid: uid,
      action: 'ADMIN_REVOKE_ALL_SESSIONS',
      timestamp: admin.firestore.FieldValue.serverTimestamp()
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
