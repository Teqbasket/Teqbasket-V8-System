'use server';

import { adminDb, adminAuth } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import * as admin from 'firebase-admin';

/**
 * APN Privileged Session Controls
 */

export async function revokeSession(sessionId: string, adminUid: string) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.SECURITY_AUDIT_READ);
    if (!isAuthorized) throw new Error('Identity does not have revocation rights.');

    const sessionRef = adminDb.collection('sessions').doc(sessionId);
    const sessionDoc = await sessionRef.get();

    if (!sessionDoc.exists) throw new Error('Session node not found');

    const sessionData = sessionDoc.data()!;

    await sessionRef.update({
      status: 'revoked',
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    // High-Fidelity Audit
    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-admin',
      action: 'ADMIN_REVOKE_SESSION',
      resource: 'sessions',
      resourceId: sessionId,
      status: 'success',
      metadata: { targetUid: sessionData.uid, ip: sessionData.ip }
    });

    return { success: true };
  } catch (error: any) {
    console.error('[SESSION OPS] Revocation Error:', error);
    return { success: false, error: error.message };
  }
}

export async function clearAllUserSessions(uid: string, adminUid: string) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.USERS_UPDATE);
    if (!isAuthorized) throw new Error('Unauthorized');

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

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-admin',
      action: 'ADMIN_REVOKE_ALL_SESSIONS',
      resource: 'users',
      resourceId: uid,
      status: 'success',
      metadata: { sessionCount: sessionsSnap.size }
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
