
'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { getVerifiedUid } from '@/core/security/server-auth';
import { generateAPNId } from '@/lib/id-generator';
import { verifyLegalReadiness } from '@/lib/legal-mesh';
import * as admin from 'firebase-admin';
import type { ManagedContentNode, ContentPayload, ContentVersion } from '@/types/domain';

/**
 * APN CMS Orchestration Kernel
 * Handles privileged publication and lifecycle management for public assets.
 * Supports high-fidelity dynamic content nodes and code architectural drafting.
 */

export async function stabilizeManagedNode(data: Partial<ManagedContentNode>) {
  try {
    const adminUid = await getVerifiedUid();
    if (!adminUid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.CMS_MANAGE);
    if (!isAuthorized) throw new Error('Unauthorized access to CMS management.');

    if (!adminDb) throw new Error('Database connection unavailable.');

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

    // 2. Pricing Validation
    if (data.category === 'PACKAGES' && data.metadata) {
      const meta = data.metadata;
      if (meta.basePrice && meta.basePrice !== '') {
        const price = parseFloat(meta.basePrice.toString());
        if (isNaN(price)) {
          throw new Error('Capital Anomaly: Base price must be a valid numeric node.');
        }
      }
      
      // Validate Country Override Ledger
      if (meta.countryPrices) {
        Object.entries(meta.countryPrices).forEach(([loc, price]) => {
          if (price && price !== '' && isNaN(parseFloat(price.toString()))) {
            throw new Error(`Capital Anomaly: Price for region ${loc} is malformed.`);
          }
        });
      }
    }

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const collectionName = 'managed_content';
    const docId = data.id || adminDb.collection(collectionName).doc().id;
    const ref = adminDb.collection(collectionName).doc(docId);

    const isNew = !data.id;
    
    const payload: any = {
      ...data,
      id: docId,
      updatedAt: timestamp,
      isDeleted: false,
      version: admin.firestore.FieldValue.increment(1)
    };

    // --- STRATEGIC APPROVAL HANDSHAKE ---
    if (data.status === 'approved') {
      const adminUser = await adminDb.collection('users').doc(adminUid).get();
      payload.approvedBy = adminUid;
      payload.approvedByEmail = adminUser.data()?.email || 'system-admin';
      payload.approvedAt = timestamp;
    }

    if (isNew) {
      const serial = Math.floor(Math.random() * 1000000);
      payload.displayId = generateAPNId('DOC', serial);
      payload.createdAt = timestamp;
      payload.status = data.status || 'draft';
      await ref.set(payload);
    } else {
      // Avoid overwriting core fields if not present in partial update
      await ref.update(payload);
    }

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'cms-admin',
      action: isNew ? 'CMS_NODE_INITIALIZE' : 'CMS_NODE_STABILIZE',
      resource: collectionName,
      resourceId: docId,
      status: 'success',
      metadata: { category: data.category, slug: data.slug, nodeStatus: data.status }
    });

    return { success: true, id: docId };
  } catch (error: any) {
    console.error('[CMS KERNEL] Stabilization Failure:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Creates a clinical snapshot of content state in the history mesh.
 */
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
    const displayId = generateAPNId('DOC', serial);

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

    // Also update the main document's body to match the latest draft
    await adminDb.collection('managed_content').doc(nodeId).update({
      body,
      updatedAt: timestamp,
      version: admin.firestore.FieldValue.increment(1)
    });

    return { success: true, versionId: versionDoc.id };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

/**
 * Forensicially restores a node to a previous historical state.
 */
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
    if (!isAuthorized) throw new Error('Unauthorized privilege level for public propagation.');

    if (!adminDb) throw new Error('Database connection unavailable.');

    // --- COMPLIANCE INTEGRITY SENTINEL ---
    // Before promoting any node to public, verify that required legal instruments are published.
    if (isPublic) {
      const { ready, missing } = await verifyLegalReadiness();
      if (!ready) {
        throw new Error(`Compliance Violation: Required legal instruments [${missing.join(', ')}] must be published before global propagation can proceed.`);
      }
    }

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
    console.error('[CMS KERNEL] Publication Error:', error.message);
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
