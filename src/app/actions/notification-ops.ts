
'use server';

import { adminDb } from '@/core/firebase/admin';
import * as admin from 'firebase-admin';

/**
 * APN Notification Operational Actions
 */

export async function markNotificationAsRead(id: string) {
  try {
    await adminDb.collection('notifications').doc(id).update({
      status: 'read',
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function markAllNotificationsRead(uid: string) {
  try {
    const snap = await adminDb.collection('notifications')
      .where('recipientUid', '==', uid)
      .where('status', '==', 'unread')
      .get();

    const batch = adminDb.batch();
    snap.docs.forEach(doc => {
      batch.update(doc.ref, { status: 'read', updatedAt: admin.firestore.FieldValue.serverTimestamp() });
    });
    
    await batch.commit();
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function purgeNotification(id: string) {
  try {
    await adminDb.collection('notifications').doc(id).update({
      isDeleted: true,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
