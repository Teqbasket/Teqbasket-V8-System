'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { generateAPNId } from '@/lib/id-generator';
import { dispatchNotification } from '@/services/notifications/kernel';
import { headers } from 'next/headers';
import * as admin from 'firebase-admin';
import crypto from 'crypto';
import type { AgreementStatus } from '@/types/domain';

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

    // Forensic Logging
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
    console.error('[AGREEMENT KERNEL] Creation Error:', error);
    return { success: false, error: error.message };
  }
}

export async function sendAgreementToClient(adminUid: string, agreementId: string) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.AGREEMENTS_CREATE);
    if (!isAuthorized) throw new Error('Unauthorized');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const agrRef = adminDb.collection('agreements').doc(agreementId);
    const agrDoc = await agrRef.get();
    
    if (!agrDoc.exists) throw new Error('Agreement node not found.');
    const agrData = agrDoc.data()!;

    // 1. Update Status
    await agrRef.update({
      status: 'SENT',
      updatedAt: timestamp
    });

    // 2. Dispatch Intelligence Notifications via Mesh
    await dispatchNotification('AGREEMENT_SENT', agrData.clientId, {
      displayId: agrData.displayId,
      resource: 'agreements',
      resourceId: agreementId,
      severity: 'critical'
    });

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-legal',
      action: 'AGREEMENT_SENT',
      resource: 'agreements',
      resourceId: agreementId,
      status: 'success'
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function recordAgreementView(agreementId: string, uid?: string) {
  try {
    const headerList = await headers();
    const ip = headerList.get('x-forwarded-for') || 'unknown';
    const serverTimestamp = admin.firestore.FieldValue.serverTimestamp();
    const now = admin.firestore.Timestamp.now();

    const agrRef = adminDb.collection('agreements').doc(agreementId);
    const agrDoc = await agrRef.get();
    
    if (!agrDoc.exists) return;
    const data = agrDoc.data()!;

    // Only update status to VIEWED if currently SENT
    if (data.status === 'SENT') {
      await agrRef.update({
        status: 'VIEWED',
        updatedAt: serverTimestamp,
        viewLog: admin.firestore.FieldValue.arrayUnion({
          timestamp: now,
          ip,
          uid: uid || null
        })
      });
    } else {
      await agrRef.update({
        viewLog: admin.firestore.FieldValue.arrayUnion({
          timestamp: now,
          ip,
          uid: uid || null
        })
      });
    }
  } catch (e) {
    console.warn('[AGREEMENT KERNEL] View Log Failed', e);
  }
}

export async function executeAgreementSignature(
  agreementId: string, 
  uid: string, 
  signerName: string, 
  email: string
) {
  try {
    const headerList = await headers();
    const ip = headerList.get('x-forwarded-for') || 'unknown';
    const userAgent = headerList.get('user-agent') || 'unknown';
    const serverTimestamp = admin.firestore.FieldValue.serverTimestamp();
    const now = admin.firestore.Timestamp.now();
    const signatureToken = crypto.randomUUID();

    const agrRef = adminDb.collection('agreements').doc(agreementId);
    const agrDoc = await agrRef.get();
    
    if (!agrDoc.exists) throw new Error('Agreement node not found');
    const agrData = agrDoc.data()!;

    const signaturePayload = {
      name: signerName,
      email,
      timestamp: now,
      ip,
      userAgent,
      signatureToken
    };

    const isClient = agrData.clientId === uid;

    if (isClient) {
      await agrRef.update({
        'signatures.client': signaturePayload,
        status: agrData.signatures?.apn ? 'COMPLETED' : 'SIGNED',
        updatedAt: serverTimestamp
      });
    } else {
      const isAuthorized = await verifyPermission(uid, APN_PERMISSIONS.AGREEMENTS_CREATE);
      if (!isAuthorized) throw new Error('Unauthorized');

      await agrRef.update({
        'signatures.apn': { ...signaturePayload, uid },
        status: agrData.signatures?.client ? 'COMPLETED' : 'SIGNED',
        updatedAt: serverTimestamp
      });
    }

    // Notify other party of execution
    const recipient = isClient ? 'teqbasketcanada@gmail.com' : agrData.clientId;
    const recipientSnap = await adminDb.collection('users').where(isClient ? 'email' : 'uid', '==', recipient).limit(1).get();
    if (!recipientSnap.empty) {
      await dispatchNotification('AGREEMENT_SIGN', recipientSnap.docs[0].id, {
        signerName,
        displayId: agrData.displayId,
        resource: 'agreements',
        resourceId: agreementId,
        severity: 'success'
      });
    }

    await logAuditEvent({
      actorUid: uid,
      actorEmail: email,
      action: 'AGREEMENT_SIGN',
      resource: 'agreements',
      resourceId: agreementId,
      status: 'success',
      metadata: { signatureToken, ip }
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function declineAgreementNode(agreementId: string, uid: string, reason: string) {
  try {
    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    await adminDb.collection('agreements').doc(agreementId).update({
      status: 'DECLINED',
      declineReason: reason,
      declinedBy: uid,
      updatedAt: timestamp
    });

    await logAuditEvent({
      actorUid: uid,
      actorEmail: 'client-node',
      action: 'AGREEMENT_DECLINE',
      resource: 'agreements',
      resourceId: agreementId,
      status: 'success',
      metadata: { reason }
    });

    return { success: true };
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
