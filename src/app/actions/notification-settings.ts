'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import * as admin from 'firebase-admin';
import { getVerifiedUid } from '@/core/security/server-auth';

/**
 * APN Global Alert Configuration Actions
 * Orchestrates system-wide communication defaults and quiet hours.
 */

export async function getGlobalAlertConfig() {
  try {
    const doc = await adminDb.collection('managed_content').doc('notification-configuration').get();
    if (!doc.exists) {
      return {
        success: true,
        data: {
          emailSenderName: 'APN Business OS',
          emailSenderAddress: 'no-reply@apnwebworks.ca',
          smsEnabled: false,
          quietHoursEnabled: false,
          quietHoursStart: '22:00',
          quietHoursEnd: '08:00',
          escalationPolicy: 'IMMEDIATE',
          fallbackToEmail: true
        }
      };
    }
    
    const rawData = doc.data()!;
    // SERIALIZATION FIX: Convert Firestore Timestamp objects to serializable ISO strings
    const serializedData = Object.entries(rawData).reduce((acc, [key, value]) => {
      if (value instanceof admin.firestore.Timestamp) {
        acc[key] = value.toDate().toISOString();
      } else {
        acc[key] = value;
      }
      return acc;
    }, {} as any);

    return { 
      success: true, 
      data: serializedData
    };
  } catch (error: any) {
    console.error('[ALERT SETTINGS] Fetch Error:', error.message);
    return { success: false, error: error.message };
  }
}

export async function updateGlobalAlertConfig(data: any) {
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('You must be signed in.');

    const isAuthorized = await verifyPermission(uid, APN_PERMISSIONS.SYSTEM_SETTINGS_MANAGE);
    if (!isAuthorized) throw new Error('Unauthorized access to system alerts.');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    await adminDb.collection('managed_content').doc('notification-configuration').set({
      ...data,
      updatedAt: timestamp,
      updatedBy: uid
    }, { merge: true });

    await logAuditEvent({
      actorUid: uid,
      actorEmail: 'system-admin',
      action: 'GLOBAL_ALERT_CONFIG_UPDATE',
      resource: 'managed_content',
      resourceId: 'notification-configuration',
      status: 'success',
      metadata: { fields: Object.keys(data) }
    });

    return { success: true };
  } catch (error: any) {
    console.error('[ALERT SETTINGS] Update Error:', error.message);
    return { success: false, error: error.message };
  }
}
