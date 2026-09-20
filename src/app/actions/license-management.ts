
'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { generateAPNId } from '@/lib/id-generator';
import * as admin from 'firebase-admin';
import type { ProductLicenseMapping } from '@/types/domain';

/**
 * APN License Management Kernel
 * Orchestrates clinical stabilization of product license mappings.
 */

export async function stabilizeLicenseMapping(adminUid: string, data: Partial<ProductLicenseMapping>) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.LICENSES_MANAGE);
    if (!isAuthorized) throw new Error('Unauthorized privilege level for license management.');

    if (!adminDb) throw new Error('Registry Gateway Offline.');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const docId = data.id || adminDb.collection('product_mappings').doc().id;
    const ref = adminDb.collection('product_mappings').doc(docId);

    const isNew = !data.id;
    
    const payload = {
      ...data,
      id: docId,
      updatedAt: timestamp,
      isDeleted: false
    };

    if (isNew) {
      const serial = Math.floor(Math.random() * 1000000);
      (payload as any).displayId = generateAPNId('DOC', serial).replace('DOC', 'LIC');
      (payload as any).createdAt = timestamp;
      await ref.set(payload);
    } else {
      await ref.update(payload);
    }

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'license-admin',
      action: isNew ? 'LICENSE_MAPPING_CREATE' : 'LICENSE_MAPPING_UPDATE',
      resource: 'product_mappings',
      resourceId: docId,
      status: 'success',
      metadata: { productName: data.productName }
    });

    return { success: true, id: docId };
  } catch (error: any) {
    console.error('[LICENSE KERNEL] Stabilization Failure:', error);
    return { success: false, error: error.message };
  }
}

export async function purgeLicenseMapping(adminUid: string, id: string) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.LICENSES_MANAGE);
    if (!isAuthorized) throw new Error('Unauthorized');

    if (!adminDb) throw new Error('Database offline.');

    await adminDb.collection('product_mappings').doc(id).update({
      isDeleted: true,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'license-admin',
      action: 'LICENSE_MAPPING_PURGE',
      resource: 'product_mappings',
      resourceId: id,
      status: 'success'
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
