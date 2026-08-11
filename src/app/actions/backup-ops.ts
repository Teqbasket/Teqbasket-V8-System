
'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { generateAPNId } from '@/lib/id-generator';
import * as admin from 'firebase-admin';

/**
 * APN Backup & Restoration Control Actions
 */

export async function triggerRegistrySnapshot(adminUid: string, type: string = 'FULL_ECOSYSTEM') {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.SECURITY_AUDIT_READ);
    if (!isAuthorized) throw new Error('Unauthorized Access Attempt: Backup Trigger');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const serial = Math.floor(Math.random() * 1000000);
    const displayId = generateAPNId('DOC', serial);

    // 1. Initialize Snapshot Log
    const logRef = await adminDb.collection('backupLogs').add({
      displayId,
      type,
      triggeredBy: adminUid,
      status: 'PENDING',
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false
    });

    // In a real GCP environment, we would trigger the Firestore export API here
    // For this prototype, we simulate the stabilization handshake
    
    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-admin',
      action: 'BACKUP_TRIGGERED',
      resource: 'global',
      resourceId: logRef.id,
      status: 'success',
      metadata: { type }
    });

    return { success: true, id: logRef.id, displayId };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function getBackupMeshStatus() {
  try {
    // In production, we'd query the bucket directly for the last file timestamp
    // For now, we query the registry
    const snap = await adminDb.collection('backupLogs')
      .orderBy('createdAt', 'desc')
      .limit(1)
      .get();
    
    if (snap.empty) return { status: 'INITIALIZING', lastSync: null };
    
    const data = snap.docs[0].data();
    return {
      status: data.status,
      lastSync: data.createdAt.toDate(),
      displayId: data.displayId
    };
  } catch (e) {
    return { status: 'OFFLINE', lastSync: null };
  }
}
