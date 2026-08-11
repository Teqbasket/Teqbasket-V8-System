
'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import * as admin from 'firebase-admin';

/**
 * APN Client Management Kernel
 * Orchestrates clinical transitions within the enterprise relationship mesh.
 */

export async function promoteClientToActive(clientId: string, adminUid: string) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.CLIENTS_ACTIVATE);
    if (!isAuthorized) throw new Error('Unauthorized Access Attempt: Client Activation');

    const clientRef = adminDb.collection('clients').doc(clientId);
    const clientDoc = await clientRef.get();

    if (!clientDoc.exists) throw new Error('Client node not found in registry.');

    const clientData = clientDoc.data()!;
    if (clientData.status === 'ACTIVE') return { success: true, message: 'Node already stabilized as ACTIVE.' };

    const timestamp = admin.firestore.FieldValue.serverTimestamp();

    await clientRef.update({
      status: 'ACTIVE',
      activatedAt: timestamp,
      updatedAt: timestamp,
      activatedBy: adminUid
    });

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-admin',
      action: 'CLIENT_PROMOTE_ACTIVE',
      resource: 'clients',
      resourceId: clientId,
      status: 'success',
      metadata: { company: clientData.company }
    });

    return { success: true };
  } catch (error: any) {
    console.error('[CLIENT OPS] Promotion Error:', error);
    return { success: false, error: error.message };
  }
}

export async function updateClientStatus(
  clientId: string, 
  adminUid: string, 
  status: 'PLANNED' | 'ACTIVE' | 'INACTIVE' | 'ARCHIVED'
) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.CLIENTS_ACTIVATE);
    if (!isAuthorized) throw new Error('Unauthorized Access Attempt: Registry Modification');

    const clientRef = adminDb.collection('clients').doc(clientId);
    const clientDoc = await clientRef.get();

    if (!clientDoc.exists) throw new Error('Client node not found');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const oldStatus = clientDoc.data()?.status;

    await clientRef.update({
      status,
      updatedAt: timestamp
    });

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-admin',
      action: 'CLIENT_STATUS_UPDATE',
      resource: 'clients',
      resourceId: clientId,
      status: 'success',
      payload: { before: { status: oldStatus }, after: { status } }
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
