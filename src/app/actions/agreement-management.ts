'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { generateAPNId } from '@/lib/id-generator';
import { sendEmail } from '@/services/mail';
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

    // 1. Resolve Recipient Mesh
    const clientDoc = await adminDb.collection('clients').doc(data.clientId).get();
    const clientData = clientDoc.data();

    // 2. Dispatch Intelligence Notifications
    if (clientData) {
      // In-App Notification
      await adminDb.collection('notifications').add({
        type: 'AGREEMENT_INITIALIZED',
        title: 'New Strategic Instrument Ready',
        message: `An agreement node (${displayId}) has been initialized for your review.`,
        resource: 'agreements',
        resourceId: docRef.id,
        recipientUid: data.clientId, // Assumes clientId maps to portal user UID
        status: 'unread',
        severity: 'info',
        createdAt: timestamp,
        updatedAt: timestamp,
        isDeleted: false
      });

      // Email Dispatch
      if (clientData.email) {
        await sendEmail(
          clientData.email,
          `APN WebWorks: Agreement Ready for Review [${displayId}]`,
          `Greetings,\n\nA new legal instrument (${data.title}) has been synchronized for your production node.\n\nYou can review, print, and execute this document directly in your secure portal.\n\nRegistry Node: ${displayId}`
        ).catch(e => console.warn('[AGREEMENT KERNEL] Client Email Alert Failed', e));
      }
    }

    // 3. Forensic Logging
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
