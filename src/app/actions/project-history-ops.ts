
'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { getVerifiedUid } from '@/core/security/server-auth';
import { generateAPNId } from '@/lib/id-generator';
import * as admin from 'firebase-admin';

/**
 * APN Project Governance Kernel - UPDATED v2.0
 * Orchestrates technical discovery cases and high-fidelity production versions.
 * RECALIBRATED: Expanded case stabilization to include behavior telemetry and reproduction mesh.
 */

export async function stabilizeProjectCase(projectId: string, data: any) {
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(uid, APN_PERMISSIONS.PROJECTS_UPDATE);
    if (!isAuthorized) throw new Error('Unauthorized privilege level for case management.');

    const userDoc = await adminDb.collection('users').doc(uid).get();
    const actorEmail = userDoc.data()?.email || 'system-admin';

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const caseRef = adminDb.collection('projects').doc(projectId).collection('cases');
    const docId = data.id || caseRef.doc().id;
    
    const isNew = !data.id;
    const now = admin.firestore.Timestamp.now();

    const activityEntry = {
      timestamp: now,
      actorUid: uid,
      actorEmail: actorEmail,
      content: isNew ? 'Case node initialized in registry.' : `Registry update stabilized. Status: ${data.status}`
    };

    // Technical Node: Financial Calculations
    const quote = parseFloat(data.quoteAmount || '0') || 0;
    const paid = parseFloat(data.amountPaid || '0') || 0;
    const balance = Math.max(0, quote - paid);

    const payload = {
      ...data,
      id: docId,
      projectId,
      quoteAmount: quote,
      amountPaid: paid,
      balanceDue: balance,
      updatedAt: timestamp,
      isDeleted: false
    };

    if (isNew) {
      const serial = Math.floor(Math.random() * 1000000);
      payload.displayId = generateAPNId('CSE', serial);
      payload.createdAt = timestamp;
      payload.reportedAt = data.reportedAt ? admin.firestore.Timestamp.fromDate(new Date(data.reportedAt)) : timestamp;
      payload.activity = [activityEntry];
      await caseRef.doc(docId).set(payload);
    } else {
      payload.activity = admin.firestore.FieldValue.arrayUnion(activityEntry);
      if (data.resolvedAt) {
        payload.resolvedAt = admin.firestore.Timestamp.fromDate(new Date(data.resolvedAt));
      }
      await caseRef.doc(docId).update(payload);
    }

    await logAuditEvent({
      actorUid: uid,
      actorEmail: actorEmail,
      action: isNew ? 'PROJECT_CASE_INITIALIZE' : 'PROJECT_CASE_STABILIZE',
      resource: 'projects',
      resourceId: projectId,
      status: 'success',
      metadata: { caseId: docId, title: data.title, billingType: data.billingType }
    });

    return { success: true, id: docId };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function addCaseActivity(projectId: string, caseId: string, content: string) {
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('Unauthenticated');

    const userDoc = await adminDb.collection('users').doc(uid).get();
    const actorEmail = userDoc.data()?.email || 'system-admin';

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const activityEntry = {
      timestamp: admin.firestore.Timestamp.now(),
      actorUid: uid,
      actorEmail,
      content
    };

    await adminDb.collection('projects').doc(projectId).collection('cases').doc(caseId).update({
      activity: admin.firestore.FieldValue.arrayUnion(activityEntry),
      updatedAt: timestamp
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function stabilizeProjectVersion(projectId: string, data: any) {
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(uid, APN_PERMISSIONS.PROJECTS_UPDATE);
    if (!isAuthorized) throw new Error('Unauthorized');

    const userDoc = await adminDb.collection('users').doc(uid).get();
    const actorEmail = userDoc.data()?.email || 'system-admin';

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const versionRef = adminDb.collection('projects').doc(projectId).collection('versions');
    const docId = versionRef.doc().id;

    const payload = {
      ...data,
      id: docId,
      projectId,
      uploaderUid: uid,
      uploaderEmail: actorEmail,
      capturedAt: timestamp,
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false
    };

    await versionRef.doc(docId).set(payload);

    await logAuditEvent({
      actorUid: uid,
      actorEmail: actorEmail,
      action: 'PROJECT_VERSION_SNAPSHOT',
      resource: 'projects',
      resourceId: projectId,
      status: 'success',
      metadata: { version: data.versionNumber }
    });

    return { success: true, id: docId };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function purgeProjectCase(projectId: string, caseId: string) {
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('Unauthenticated');

    await adminDb.collection('projects').doc(projectId).collection('cases').doc(caseId).update({
      isDeleted: true,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
