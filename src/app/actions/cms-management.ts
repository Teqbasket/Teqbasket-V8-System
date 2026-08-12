'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { getVerifiedUid } from '@/core/security/server-auth';
import { generateAPNId } from '@/lib/id-generator';
import * as admin from 'firebase-admin';
import type { ManagedContentNode, ManagedCategory } from '@/types/domain';

/**
 * APN CMS Orchestration Kernel
 * Handles privileged publication and lifecycle management for public assets.
 * Supports high-fidelity dynamic content nodes.
 */

export async function stabilizeManagedNode(data: Partial<ManagedContentNode>) {
  try {
    const adminUid = await getVerifiedUid();
    if (!adminUid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.CMS_MANAGE);
    if (!isAuthorized) throw new Error('Unauthorized access to CMS management.');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const collectionName = 'managed_content'; // Central registry for all dynamic nodes
    const docId = data.id || adminDb.collection(collectionName).doc().id;
    const ref = adminDb.collection(collectionName).doc(docId);

    const isNew = !data.id;
    
    // Resolve Mapping for Legacy Compatibility (Services/Industries/Blogs)
    // In a high-fidelity system, these exist in the unified managed_content mesh
    const payload = {
      ...data,
      id: docId,
      updatedAt: timestamp,
      isDeleted: false,
      version: admin.firestore.FieldValue.increment(1)
    };

    if (isNew) {
      const serial = Math.floor(Math.random() * 1000000);
      (payload as any).displayId = generateAPNId('DOC', serial);
      (payload as any).createdAt = timestamp;
      (payload as any).status = data.status || 'draft';
      await ref.set(payload);
    } else {
      await ref.update(payload);
    }

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'cms-admin',
      action: isNew ? 'CMS_NODE_INITIALIZE' : 'CMS_NODE_STABILIZE',
      resource: collectionName,
      resourceId: docId,
      status: 'success',
      metadata: { category: data.category, slug: data.slug }
    });

    return { success: true, id: docId };
  } catch (error: any) {
    console.error('[CMS KERNEL] Stabilization Failure:', error);
    return { success: false, error: error.message };
  }
}

export async function publishManagedNode(id: string, isPublic: boolean) {
  try {
    const adminUid = await getVerifiedUid();
    if (!adminUid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.PROJECTS_PUBLISH);
    if (!isAuthorized) throw new Error('Unauthorized privilege level for public propagation.');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const status = isPublic ? 'published' : 'draft';

    await adminDb.collection('managed_content').doc(id).update({
      status,
      lastPublishedAt: isPublic ? timestamp : null,
      updatedAt: timestamp
    });

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'cms-admin',
      action: isPublic ? 'CMS_NODE_PUBLISH' : 'CMS_NODE_UNPUBLISH',
      resource: 'managed_content',
      resourceId: id,
      status: 'success',
      metadata: { status }
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function purgeManagedNode(id: string) {
  try {
    const adminUid = await getVerifiedUid();
    if (!adminUid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.CMS_MANAGE);
    if (!isAuthorized) throw new Error('Unauthorized');

    await adminDb.collection('managed_content').doc(id).update({
      isDeleted: true,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

// Legacy Portfolio Actions (Preserved for projects mesh)
export async function stabilizePortfolioEntry(data: any) {
  return stabilizeManagedNode({
    ...data,
    category: 'PORTFOLIO'
  });
}
