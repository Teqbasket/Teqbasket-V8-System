'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import * as admin from 'firebase-admin';
import { getVerifiedUid } from '@/core/security/server-auth';

/**
 * APN Hero Configuration Kernel
 * Orchestrates clinical stabilization of the primary Home discovery node.
 */
export async function updateHeroConfiguration(data: any) {
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('Unauthenticated: Access session missing.');

    const isAuthorized = await verifyPermission(uid, APN_PERMISSIONS.CMS_MANAGE);
    if (!isAuthorized) throw new Error('Unauthorized Access: Identity node lacks CMS management privileges.');

    if (!adminDb) throw new Error('Registry Gateway Offline: Database connection unavailable.');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    
    // Stabilize the configuration node
    await adminDb.collection('managed_content').doc('hero-configuration').set({
      ...data,
      id: 'hero-configuration',
      updatedAt: timestamp,
      updatedBy: uid,
      category: 'SYSTEM',
      status: 'published',
      isDeleted: false
    }, { merge: true });

    // Forensic Logging
    await logAuditEvent({
      actorUid: uid,
      actorEmail: 'system-admin',
      action: 'HERO_CONFIG_UPDATE',
      resource: 'managed_content',
      resourceId: 'hero-configuration',
      status: 'success',
      metadata: { 
        title: data.title,
        hasImage: !!data.heroImage,
        preset: data.animationPreset
      }
    });

    return { success: true };
  } catch (error: any) {
    console.error('[HERO KERNEL] Stabilization Failure:', error);
    return { success: false, error: error.message };
  }
}
