
'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { generateAPNId } from '@/lib/id-generator';
import * as admin from 'firebase-admin';
import type { AgreementStatus, AgreementSections } from '@/types/domain';

/**
 * APN Agreement Management Kernel
 * Orchestrates clinical stabilization of legal and strategic instruments.
 */

export async function createAgreementNode(adminUid: string, data: any) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.AGREEMENTS_CREATE);
    if (!isAuthorized) throw new Error('Unauthorized privilege level for agreement generation.');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const serial = Math.floor(Math.random() * 1000000);
    const displayId = generateAPNId('AGR', serial);

    const payload = {
      ...data,
      displayId,
      status: 'DRAFT',
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false,
      signatures: {}
    };

    const docRef = await adminDb.collection('agreements').add(payload);

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-legal',
      action: 'AGREEMENT_CREATE',
      resource: 'agreements',
      resourceId: docRef.id,
      status: 'success',
      metadata: { displayId, clientId: data.clientId, title: data.title }
    });

    return { success: true, id: docRef.id, displayId };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function updateAgreementStatus(adminUid: string, id: string, status: AgreementStatus) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.AGREEMENTS_CREATE);
    if (!isAuthorized) throw new Error('Unauthorized');

    await adminDb.collection('agreements').doc(id).update({
      status,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function createAgreementTemplate(adminUid: string, data: any) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.CMS_MANAGE);
    if (!isAuthorized) throw new Error('Unauthorized');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const serial = Math.floor(Math.random() * 1000000);
    const displayId = generateAPNId('DOC', serial);

    const payload = {
      ...data,
      displayId,
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false,
    };

    const docRef = await adminDb.collection('agreementTemplates').add(payload);

    return { success: true, id: docRef.id };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
