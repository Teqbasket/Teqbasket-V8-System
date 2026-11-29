'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { getVerifiedUid } from '@/core/security/server-auth';
import { generateAPNId } from '@/lib/id-generator';
import * as admin from 'firebase-admin';

/**
 * APN Project Governance Kernel
 * Orchestrates technical discovery cases and high-fidelity production versions.
 */

export async function stabilizeProjectCase(projectId: string, data: any) {
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(uid, APN_PERMISSIONS.PROJECTS_UPDATE);
    if (!isAuthorized) throw new Error('Unauthorized privilege level for case management.');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const caseRef = adminDb.collection('projects').doc(projectId).collection('cases');
    const docId = data.id || caseRef.doc().id;
    
    const isNew = !data.id;
    const payload = {
      ...data,
      id: docId,
      projectId,
      updatedAt: timestamp,
      isDeleted: false
    };

    if (isNew) {
      payload.createdAt = timestamp;
      await caseRef.doc(docId).set(payload);
    } else {
      await caseRef.doc(docId).update(payload);
    }

    await logAuditEvent({
      actorUid: uid,
      actorEmail: 'governance-kernel',
      action: isNew ? 'PROJECT_CASE_INITIALIZE' : 'PROJECT_CASE_STABILIZE',
      resource: 'projects',
      resourceId: projectId,
      status: 'success',
      metadata: { caseId: docId, title: data.title }
    });

    return { success: true, id: docId };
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

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const versionRef = adminDb.collection('projects').doc(projectId).collection('versions');
    const docId = versionRef.doc().id;

    const payload = {
      ...data,
      id: docId,
      projectId,
      capturedAt: timestamp,
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false
    };

    await versionRef.doc(docId).set(payload);

    await logAuditEvent({
      actorUid: uid,
      actorEmail: 'governance-kernel',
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
