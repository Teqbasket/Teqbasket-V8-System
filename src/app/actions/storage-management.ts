
'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { encryptSecret } from '@/lib/encryption';
import { generateAPNId } from '@/lib/id-generator';
import { getVerifiedUid } from '@/core/security/server-auth';
import * as admin from 'firebase-admin';

/**
 * APN Infrastructure Storage Management Kernel
 * Orchestrates external storage configuration and synchronization.
 */

export async function stabilizeStorageAccount(data: any) {
  try {
    const adminUid = await getVerifiedUid();
    if (!adminUid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.DEVOPS_MANAGE);
    if (!isAuthorized) throw new Error('Unauthorized privilege level for infrastructure modification.');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const docId = data.id || adminDb.collection('storage_accounts').doc().id;
    const accountRef = adminDb.collection('storage_accounts').doc(docId);

    const isNew = !data.id;

    // Encrypt sensitive secret mesh
    const password = data.password && data.password !== '••••••••'
      ? encryptSecret(data.password)
      : (isNew ? '' : (await accountRef.get()).data()?.password);

    const payload = {
      ...data,
      password,
      updatedAt: timestamp,
      isDeleted: false
    };

    if (isNew) {
      const serial = Math.floor(Math.random() * 1000000);
      payload.displayId = generateAPNId('DOC', serial);
      payload.createdAt = timestamp;
      await accountRef.set(payload);
    } else {
      await accountRef.update(payload);
    }

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'infra-admin',
      action: 'STORAGE_ACCOUNT_STABILIZE',
      resource: 'storage_accounts',
      resourceId: docId,
      status: 'success',
      metadata: { type: data.type, host: data.host }
    });

    return { success: true, id: docId };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function getActiveStorageNode() {
  try {
    const snap = await adminDb.collection('storage_accounts')
      .where('isActive', '==', true)
      .where('isDeleted', '==', false)
      .limit(1)
      .get();
    
    if (snap.empty) return null;
    return { id: snap.docs[0].id, ...snap.docs[0].data() };
  } catch (e) {
    return null;
  }
}
