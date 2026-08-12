'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { getVerifiedUid } from '@/core/security/server-auth';
import * as admin from 'firebase-admin';

/**
 * APN CMS Orchestration Kernel
 * Handles privileged publication and lifecycle management for public assets.
 */

export async function stabilizePortfolioEntry(data: any) {
  try {
    const adminUid = await getVerifiedUid();
    if (!adminUid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.CMS_MANAGE);
    if (!isAuthorized) throw new Error('Unauthorized access to CMS management.');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const docId = data.id || adminDb.collection('portfolio').doc().id;
    const ref = adminDb.collection('portfolio').doc(docId);

    // Destructure to prevent direct write of protected status fields
    const { status, isPublic, ...payload } = data;

    if (!data.id) {
      // Initialize as non-public draft
      await ref.set({
        ...payload,
        status: 'draft',
        isPublic: false,
        createdAt: timestamp,
        updatedAt: timestamp,
        isDeleted: false
      });
    } else {
      await ref.update({
        ...payload,
        updatedAt: timestamp
      });
    }

    return { success: true, id: docId };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function publishPortfolioEntry(id: string, isPublic: boolean) {
  try {
    const adminUid = await getVerifiedUid();
    if (!adminUid) throw new Error('Unauthenticated');

    // Explicit check for PUBLISH permission (usually restricted to Owners/Admins)
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.PROJECTS_PUBLISH);
    if (!isAuthorized) throw new Error('Unauthorized privilege level for public propagation.');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const status = isPublic ? 'published' : 'draft';

    await adminDb.collection('portfolio').doc(id).update({
      isPublic,
      status,
      updatedAt: timestamp
    });

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'cms-admin',
      action: isPublic ? 'PORTFOLIO_PUBLISH' : 'PORTFOLIO_UNPUBLISH',
      resource: 'portfolio',
      resourceId: id,
      status: 'success',
      metadata: { isPublic, status }
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function purgePortfolioEntry(id: string) {
  try {
    const adminUid = await getVerifiedUid();
    if (!adminUid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.CMS_MANAGE);
    if (!isAuthorized) throw new Error('Unauthorized');

    await adminDb.collection('portfolio').doc(id).update({
      isDeleted: true,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
