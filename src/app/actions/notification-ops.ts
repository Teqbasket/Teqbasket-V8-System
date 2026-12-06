'use server';

import { adminDb } from '@/core/firebase/admin';
import { getVerifiedUid } from '@/core/security/server-auth';
import * as admin from 'firebase-admin';

/**
 * APN Notification Operational Actions - STABILIZED v2.0
 * 
 * Orchestrates clinical state transitions for in-app alerts.
 * ENFORCED: Identity verification for all modification nodes.
 */

export async function markNotificationAsRead(id: string) {
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('Unauthenticated');

    const ref = adminDb.collection('notifications').doc(id);
    const doc = await ref.get();
    
    if (!doc.exists) throw new Error('Notification node not resolved.');
    if (doc.data()?.recipientUid !== uid) throw new Error('Identity Mesh Violation: Access Denied.');

    await ref.update({
      status: 'read',
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });
    
    return { success: true };
  } catch (error: any) {
    console.error('[ALERTS OPS] Stabilization Failure:', error.message);
    return { success: false, error: error.message };
  }
}

export async function markAllNotificationsRead(uid: string) {
  try {
    const verifiedUid = await getVerifiedUid();
    if (!verifiedUid || verifiedUid !== uid) throw new Error('Identity Mismatch');

    const snap = await adminDb.collection('notifications')
      .where('recipientUid', '==', uid)
      .where('status', '==', 'unread')
      .where('isDeleted', '==', false)
      .get();

    if (snap.empty) return { success: true };

    const batch = adminDb.batch();
    snap.docs.forEach(doc => {
      batch.update(doc.ref, { 
        status: 'read', 
        updatedAt: admin.firestore.FieldValue.serverTimestamp() 
      });
    });
    
    await batch.commit();
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function purgeNotification(id: string) {
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('Unauthenticated');

    const ref = adminDb.collection('notifications').doc(id);
    const doc = await ref.get();
    
    if (!doc.exists) throw new Error('Node not found');
    if (doc.data()?.recipientUid !== uid) throw new Error('Access Denied');

    await ref.update({
      isDeleted: true,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
