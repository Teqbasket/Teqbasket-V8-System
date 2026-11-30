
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
 * APN CMS Orchestration Kernel - STABILIZED v4.0
 * Handles privileged publication and lifecycle management for public assets.
 * 
 * UPDATED: Enforced slug auto-generation safety logic and hardened revalidation mesh.
 */

export async function stabilizeManagedNode(data: Partial<ManagedContentNode>) {
  try {
    const adminUid = await getVerifiedUid();
    if (!adminUid) throw new Error('Unauthenticated: Identity node missing from session.');

    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.CMS_MANAGE);
    if (!isAuthorized) throw new Error('Unauthorized Access: Your identity node lacks CMS management privileges.');

    if (!adminDb) throw new Error('Registry Gateway Offline: Database connection unavailable.');

    // --- SLUG STABILIZATION MESH ---
    // Enforce slug generation if missing to ensure canonical reachability.
    let slug = data.slug?.trim() || '';
    if (!slug && data.title) {
      slug = data.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    }
    
    if (!slug) throw new Error('Technical Discovery Error: A valid slug node is required for registry stabilization.');

    // 1. DUPLICATE PREVENTION: Enforce unique slugs within the same category
    if (data.category) {
      const duplicateQuery = await adminDb.collection('managed_content')
        .where('category', '==', data.category)
        .where('slug', '==', slug)
        .where('isDeleted', '==', false)
        .limit(2)
        .get();

      const isDuplicate = duplicateQuery.docs.some(doc => doc.id !== data.id);
      if (isDuplicate) {
        throw new Error(`Registry Collision: Slug "${slug}" is already stabilized within the ${data.category} mesh.`);
      }
    }

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const collectionName = 'managed_content';
    const docId = data.id || adminDb.collection(collectionName).doc().id;
    const ref = adminDb.collection(collectionName).doc(docId);

    const isNew = !data.id;
    
    const payload: any = {
      ...data,
      slug,
      id: docId,
      updatedAt: timestamp,
      isDeleted: false,
      version: admin.firestore.FieldValue.increment(1)
    };

    // Ensure status is valid and lowercase
    if (data.status) {
      payload.status = (data.status || 'draft').toLowerCase();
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
    revalidatePath('/', 'layout');
    revalidatePath('/services');
    revalidatePath('/industries');
    revalidatePath('/portfolio');
    revalidatePath('/blog');
    
    revalidatePath(`/services/${slug}`);
    revalidatePath(`/industries/${slug}`);
    revalidatePath(`/blog/${slug}`);

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'cms-admin',
      action: isNew ? 'CMS_NODE_INITIALIZE' : 'CMS_NODE_STABILIZE',
      resource: collectionName,
      resourceId: docId,
      status: 'success',
      metadata: { category: data.category, slug, nodeStatus: payload.status }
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

    const nodeRef = adminDb.collection('managed_content').doc(nodeId);
    const nodeDoc = await nodeRef.get();
    if (!nodeDoc.exists) throw new Error('Node not resolved.');
    const nodeData = nodeDoc.data()!;

    const userDoc = await adminDb.collection('users').doc(adminUid).get();
    const authorEmail = userDoc.data()?.email || 'system-admin';

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const historyRef = nodeRef.collection('history');
    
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

    await nodeRef.update({
      body,
      updatedAt: timestamp,
      version: admin.firestore.FieldValue.increment(1)
    });

    revalidatePath('/', 'layout');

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

    const nodeRef = adminDb.collection('managed_content').doc(nodeId);
    const nodeDoc = await nodeRef.get();
    if (!nodeDoc.exists) throw new Error('Node not found.');
    const nodeData = nodeDoc.data()!;

    const versionDoc = await nodeRef.collection('history').doc(versionId).get();
    if (!versionDoc.exists) throw new Error('Version node not found in registry history.');

    const historicalData = versionDoc.data() as ContentVersion;
    const timestamp = admin.firestore.FieldValue.serverTimestamp();

    await nodeRef.update({
      body: historicalData.body,
      updatedAt: timestamp,
      version: admin.firestore.FieldValue.increment(1)
    });

    revalidatePath('/', 'layout');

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

    const nodeRef = adminDb.collection('managed_content').doc(id);
    const nodeDoc = await nodeRef.get();
    if (!nodeDoc.exists) throw new Error('Node not resolved.');
    const nodeData = nodeDoc.data()!;

    // COMPLIANCE SENTINEL: Enforce legal baseline for non-legal categories
    if (isPublic && nodeData.category !== 'LEGAL') {
      const { ready, missing } = await verifyLegalReadiness();
      if (!ready) {
        throw new Error(`Compliance Violation: Required legal instruments [${missing.join(', ')}] must be published first.`);
      }
    }

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const status = isPublic ? 'published' : 'draft';

    await nodeRef.update({
      status,
      lastPublishedAt: isPublic ? timestamp : null,
      updatedAt: timestamp
    });

    revalidatePath('/', 'layout');
    revalidatePath('/services');
    revalidatePath('/industries');

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'cms-admin',
      action: isPublic ? 'CMS_NODE_PUBLISH' : 'CMS_NODE_UNPUBLISH',
      resource: 'managed_content',
      resourceId: id,
      status: 'success',
      metadata: { status, slug: nodeData.slug }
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

    revalidatePath('/', 'layout');
    revalidatePath('/services');
    revalidatePath('/industries');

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

export async function restoreManagedNode(id: string) {
  try {
    const adminUid = await getVerifiedUid();
    if (!adminUid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.CMS_MANAGE);
    if (!isAuthorized) throw new Error('Unauthorized');

    if (!adminDb) throw new Error('Database connection unavailable.');

    await adminDb.collection('managed_content').doc(id).update({
      isDeleted: false,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    revalidatePath('/', 'layout');
    revalidatePath('/services');
    revalidatePath('/industries');

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'cms-admin',
      action: 'CMS_NODE_RESTORE',
      resource: 'managed_content',
      resourceId: id,
      status: 'success'
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

/**
 * BOOTSTRAP LEGAL REGISTRY
 * Initializes standard policy nodes as drafts if they do not exist.
 */
export async function bootstrapLegalRegistry() {
  try {
    const adminUid = await getVerifiedUid();
    if (!adminUid) throw new Error('Unauthenticated');
    
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.CMS_MANAGE);
    if (!isAuthorized) throw new Error('Unauthorized privilege level for bootstrap mission.');

    const baseline = [
      { title: 'Privacy Policy', slug: 'privacy-policy' },
      { title: 'Terms of Service', slug: 'terms-of-service' },
      { title: 'Cookie Policy', slug: 'cookie-policy' }
    ];

    let initializedCount = 0;

    for (const item of baseline) {
       // Handshake with Registry: Check for existing non-deleted node
       const existing = await adminDb.collection('managed_content')
         .where('category', '==', 'LEGAL')
         .where('slug', '==', item.slug)
         .where('isDeleted', '==', false)
         .limit(1)
         .get();
       
       if (existing.empty) {
          await stabilizeManagedNode({
            ...item,
            category: 'LEGAL',
            status: 'draft',
            body: { 
              html: `<h1>${item.title}</h1><p>Technical narrative pending stabilization. Use the architect hub to define clinical terms.</p>`, 
              css: '' 
            }
          });
          initializedCount++;
       }
    }

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-admin',
      action: 'LEGAL_REGISTRY_BOOTSTRAP',
      resource: 'managed_content',
      resourceId: 'legal-baseline',
      status: 'success',
      metadata: { initializedCount }
    });

    return { success: true, initializedCount };
  } catch (error: any) {
    console.error('[CMS KERNEL] Bootstrap Failure:', error.message);
    return { success: false, error: error.message };
  }
}
