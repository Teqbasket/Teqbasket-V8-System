'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { generateAPNId } from '@/lib/id-generator';
import { dispatchNotification } from '@/services/notifications/kernel';
import { getAbsolutePortalUrl } from '@/lib/portal-urls';
import { getBrandingConfiguration } from './branding-management';
import { headers } from 'next/headers';
import * as admin from 'firebase-admin';
import crypto from 'crypto';
import { format } from 'date-fns';
import type { AgreementStatus } from '@/types/domain';

/**
 * APN Agreement Management Kernel - AUTOMATED v8.1
 * Orchestrates clinical stabilization of legal and strategic instruments.
 * FIXED: Missing format import from date-fns.
 */

/**
 * Technical Kernel: Checks if an agreement node has all mandatory parameters for propagation.
 */
export async function verifyAgreementReadiness(agreement: any) {
  const missing = [];
  
  // 1. Logic Node: Branding Verification
  const brandingRes = await getBrandingConfiguration();
  if (!brandingRes.data?.logoPrimary) missing.push('Official Company Logo');

  // 2. Logic Node: Narrative Verification
  if (!agreement.sections?.scope) missing.push('Scope of Work');
  if (!agreement.sections?.deliverables) missing.push('High-Fidelity Deliverables');
  if (!agreement.sections?.paymentTerms) missing.push('Payment Terms');
  if (!agreement.clientId) missing.push('Linked Client Identity');
  
  return {
    ready: missing.length === 0,
    missing
  };
}

/**
 * MISSION CRITICAL: Automatically initializes an agreement node for a new project.
 */
export async function initializeAgreementFromProject(projectId: string, adminUid: string) {
  try {
    const projectRef = adminDb.collection('projects').doc(projectId);
    const projectDoc = await projectRef.get();
    if (!projectDoc.exists) throw new Error('Project node not resolved.');
    const project = projectDoc.data()!;

    const clientRef = adminDb.collection('clients').doc(project.clientId);
    const clientDoc = await clientRef.get();
    if (!clientDoc.exists) throw new Error('Client identity not resolved.');
    const client = clientDoc.data()!;

    // Resolve Default Template
    const templateSnap = await adminDb.collection('agreementTemplates')
      .where('isActive', '==', true)
      .where('isDeleted', '==', false)
      .limit(1)
      .get();

    const template = !templateSnap.empty ? templateSnap.docs[0].data() : null;

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const serial = Math.floor(Math.random() * 1000000);
    const displayId = generateAPNId('AGR', serial);

    const payload = {
      title: `Service Agreement: ${project.title}`,
      displayId,
      projectId,
      clientId: project.clientId,
      clientEmail: client.email,
      status: 'DRAFT' as AgreementStatus,
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false,
      signatures: {},
      sections: template?.defaultSections || {
        scope: `Full architectural implementation of ${project.title}.`,
        deliverables: `Operational production node for ${project.title}.`,
        timeline: `Target completion node: ${project.targetDate ? format(project.targetDate.toDate(), 'MMM dd, yyyy') : 'TBD'}`,
        paymentTerms: `Total Capital Allocation: ${project.cost || 'Custom'}. 50% stabilization deposit required.`,
        revisions: 'Up to three (3) technical iteration cycles included.',
        maintenance: '30-day clinical stability monitoring included post-propagation.',
        confidentiality: 'Standard corporate secrecy mesh applies.',
        ipOwnership: 'Full IP transfer upon final capital settlement.',
        termination: '30-day operational terminus notice required.',
        serviceTerms: 'Executed under APN Business OS standard protocol.'
      }
    };

    const docRef = await adminDb.collection('agreements').add(payload);

    // Link to Document Center
    await adminDb.collection('documents').add({
      displayId: displayId.replace('AGR', 'DOC'),
      title: `Agreement Artifact: ${project.title}`,
      category: 'AGREEMENT',
      url: `/dashboard/agreements/${docRef.id}`,
      projectId,
      clientId: project.clientId,
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false
    });

    const readiness = await verifyAgreementReadiness(payload);
    
    if (readiness.ready) {
      await sendAgreementToClient(adminUid, docRef.id);
    }

    return { success: true, id: docRef.id };
  } catch (error: any) {
    console.error('[AGREEMENT KERNEL] Auto-Initialization Failure:', error.message);
    return { success: false, error: error.message };
  }
}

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

    // VALIDATION MESH: Never send incomplete agreements
    const readiness = await verifyAgreementReadiness(agrData);
    if (!readiness.ready) {
      throw new Error(`Incomplete Registry Node: Cannot dispatch agreement with missing fields [${readiness.missing.join(', ')}].`);
    }

    await agrRef.update({
      status: 'SENT',
      updatedAt: timestamp
    });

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
