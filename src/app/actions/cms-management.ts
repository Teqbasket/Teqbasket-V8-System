'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { getVerifiedUid } from '@/core/security/server-auth';
import { generateAPNId } from '@/lib/id-generator';
import { verifyLegalReadiness } from '@/lib/legal-mesh';
import { revalidatePath } from 'next/cache';
import * as admin from 'firebase-admin';
import type { ManagedContentNode, ContentPayload, ContentVersion } from '@/types/domain';

/**
 * APN CMS Orchestration Kernel - STABILIZED v1.3
 * Handles privileged publication and lifecycle management for public assets.
 * Hardened with authoritative path revalidation for Next.js 15.
 */

export async function stabilizeManagedNode(data: Partial<ManagedContentNode>) {
  try {
    const adminUid = await getVerifiedUid();
    if (!adminUid) throw new Error('Unauthenticated: Identity node missing from session.');

    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.CMS_MANAGE);
    if (!isAuthorized) throw new Error('Unauthorized Access: Your identity node lacks CMS management privileges.');

    if (!adminDb) throw new Error('Registry Gateway Offline: Database connection unavailable.');

    // --- TECHNICAL VALIDATION MESH ---
    
    // 1. DUPLICATE PREVENTION: Enforce unique slugs within the same category
    if (data.slug && data.category) {
      const duplicateQuery = await adminDb.collection('managed_content')
        .where('category', '==', data.category)
        .where('slug', '==', data.slug)
        .where('isDeleted', '==', false)
        .limit(2)
        .get();

      const isDuplicate = duplicateQuery.docs.some(doc => doc.id !== data.id);
      if (isDuplicate) {
        throw new Error(`Registry Collision: Slug "${data.slug}" is already stabilized within the ${data.category} mesh.`);
      }
    }

    // 2. Metadata Node Normalization
    const metadata = data.metadata || {};
    
    if (metadata.basePrice !== undefined && metadata.basePrice !== '') {
      const price = parseFloat(metadata.basePrice.toString());
      if (isNaN(price)) throw new Error('Capital Anomaly: Base price must be a valid numeric node.');
      metadata.basePrice = price;
    }

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const collectionName = 'managed_content';
    const docId = data.id || adminDb.collection(collectionName).doc().id;
    const ref = adminDb.collection(collectionName).doc(docId);

    const isNew = !data.id;
    
    const payload: any = {
      ...data,
      metadata,
      id: docId,
      updatedAt: timestamp,
      isDeleted: false, // ENFORCED Consistency
      version: admin.firestore.FieldValue.increment(1)
    };

    // Ensure status is valid and lowercase
    payload.status = (data.status || 'draft').toLowerCase();

    if (payload.status === 'published' || payload.status === 'approved') {
      const adminUser = await adminDb.collection('users').doc(adminUid).get();
      payload.approvedBy = adminUid;
      payload.approvedByEmail = adminUser.data()?.email || 'system-admin';
      payload.approvedAt = timestamp;
      if (payload.status === 'published') payload.lastPublishedAt = timestamp;
    }

    if (isNew) {
      const serial = Math.floor(Math.random() * 1000000);
      payload.displayId = generateAPNId('DOC', serial);
      payload.createdAt = timestamp;
      await ref.set(payload);
    } else {
      await ref.update(payload);
    }

    // --- CACHE INVALIDATION MESH ---
    // Force Next.js to drop stale RSC payloads for affected discovery nodes
    revalidatePath('/about');
    revalidatePath('/team');
    revalidatePath('/services');
    revalidatePath('/industries');
    revalidatePath('/pricing');
    revalidatePath('/portfolio');
    revalidatePath('/blog');
    revalidatePath('/legal', 'layout');
    revalidatePath('/dashboard/settings/about');
    revalidatePath('/dashboard/settings/team-architect');

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'cms-admin',
      action: isNew ? 'CMS_NODE_INITIALIZE' : 'CMS_NODE_STABILIZE',
      resource: collectionName,
      resourceId: docId,
      status: 'success',
      metadata: { category: data.category, slug: data.slug, nodeStatus: payload.status }
    });

    return { success: true, id: docId };
  } catch (error: any) {
    console.error('[CMS KERNEL] Stabilization Failure:', error);
    return { success: false, error: error.message };
  }
}

export async function saveContentVersion(nodeId: string, body: ContentPayload, note?: string) {
  try {
    const adminUid = await getVerifiedUid();
    if (!adminUid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.CMS_MANAGE);
    if (!isAuthorized) throw new Error('Unauthorized');

    if (!adminDb) throw new Error('Database connection unavailable.');

    const userDoc = await adminDb.collection('users').doc(adminUid).get();
    const authorEmail = userDoc.data()?.email || 'system-admin';

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const historyRef = adminDb.collection('managed_content').doc(nodeId).collection('history');
    
    const serial = Math.floor(Math.random() * 1000000);
    const displayId = generateAPNId('DOC', serial).replace('DOC', 'EML');

    const versionDoc: Partial<ContentVersion> = {
      id: historyRef.doc().id,
      displayId,
      nodeId,
      body,
      authorUid: adminUid,
      authorEmail,
      changeNote: note,
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false
    };

    await historyRef.doc(versionDoc.id!).set(versionDoc);

    await adminDb.collection('managed_content').doc(nodeId).update({
      body,
      updatedAt: timestamp,
      version: admin.firestore.FieldValue.increment(1)
    });

    revalidatePath('/about');
    revalidatePath('/legal', 'layout');
    revalidatePath('/dashboard/cms/editor/' + nodeId);

    return { success: true, versionId: versionDoc.id };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function rollbackNode(nodeId: string, versionId: string) {
  try {
    const adminUid = await getVerifiedUid();
    if (!adminUid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.CMS_MANAGE);
    if (!isAuthorized) throw new Error('Unauthorized');

    if (!adminDb) throw new Error('Database connection unavailable.');

    const versionDoc = await adminDb.collection('managed_content').doc(nodeId).collection('history').doc(versionId).get();
    if (!versionDoc.exists) throw new Error('Version node not found in registry history.');

    const historicalData = versionDoc.data() as ContentVersion;
    const timestamp = admin.firestore.FieldValue.serverTimestamp();

    await adminDb.collection('managed_content').doc(nodeId).update({
      body: historicalData.body,
      updatedAt: timestamp,
      version: admin.firestore.FieldValue.increment(1)
    });

    revalidatePath('/about');
    revalidatePath('/legal', 'layout');
    revalidatePath('/dashboard/cms/editor/' + nodeId);

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'cms-admin',
      action: 'CMS_NODE_ROLLBACK',
      resource: 'managed_content',
      resourceId: nodeId,
      status: 'success',
      metadata: { restoredVersionId: versionId }
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function publishManagedNode(id: string, isPublic: boolean) {
  try {
    const adminUid = await getVerifiedUid();
    if (!adminUid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.CMS_MANAGE);
    if (!isAuthorized) throw new Error('Unauthorized');

    if (!adminDb) throw new Error('Database connection unavailable.');

    if (isPublic) {
      const { ready, missing } = await verifyLegalReadiness();
      // Only block if we are NOT currently publishing one of the required slugs
      const docSnap = await adminDb.collection('managed_content').doc(id).get();
      const currentSlug = docSnap.data()?.slug;
      
      if (!ready && !['privacy-policy', 'terms-of-service'].includes(currentSlug)) {
        throw new Error(`Compliance Violation: Required legal instruments [${missing.join(', ')}] must be published first.`);
      }
    }

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const status = isPublic ? 'published' : 'draft';

    await adminDb.collection('managed_content').doc(id).update({
      status,
      lastPublishedAt: isPublic ? timestamp : null,
      updatedAt: timestamp
    });

    revalidatePath('/about');
    revalidatePath('/legal', 'layout');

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

    if (!adminDb) throw new Error('Database connection unavailable.');

    await adminDb.collection('managed_content').doc(id).update({
      isDeleted: true,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    revalidatePath('/about');
    revalidatePath('/legal', 'layout');

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'cms-admin',
      action: 'CMS_NODE_PURGE',
      resource: 'managed_content',
      resourceId: id,
      status: 'success'
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
