'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import * as admin from 'firebase-admin';
import { getVerifiedUid } from '@/core/security/server-auth';

/**
 * APN System Settings
 * Central hub for global business settings and defaults.
 */

const defaultRegistry = {
  companyName: 'APN WebWorks',
  shortName: 'APN',
  timezone: 'America/Toronto',
  language: 'en-CA',
  dateFormat: 'MMM dd, yyyy',
  timeFormat: 'HH:mm',
  defaultCurrency: 'USD',
  defaultCountry: 'CA',
  defaultTaxRate: 13,
  defaultPaymentTerms: 'Net 30',
  defaultPaginationLimit: 50,
  defaultProjectStatus: 'PLANNING',
  defaultTaskPriority: 'NORMAL'
};

export async function getSystemSettings() {
  try {
    if (!adminDb) return { success: true, data: defaultRegistry };

    const doc = await adminDb.collection('managed_content').doc('system-configuration').get();
    
    if (!doc.exists) {
      return {
        success: true,
        data: defaultRegistry
      };
    }

    const rawData = doc.data()!;
    
    // SERIALIZATION: Deeply convert all Firestore Timestamps to ISO strings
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
      data: { ...defaultRegistry, ...serializedData }
    };
  } catch (error: any) {
    console.warn('[SETTINGS] Load Error (using defaults):', error.message);
    return { 
      success: true, 
      data: defaultRegistry 
    };
  }
}

export async function updateSystemSettings(data: any) {
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(uid, APN_PERMISSIONS.SYSTEM_SETTINGS_MANAGE);
    if (!isAuthorized) throw new Error('Access denied.');

    if (!adminDb) throw new Error('Database connection unavailable.');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    
    const sanitizedData = {
      ...data,
      defaultTaxRate: parseFloat(data.defaultTaxRate) || 0,
      defaultPaginationLimit: parseInt(data.defaultPaginationLimit) || 50,
      updatedAt: timestamp,
      updatedBy: uid
    };

    await adminDb.collection('managed_content').doc('system-configuration').set(sanitizedData, { merge: true });

    await logAuditEvent({
      actorUid: uid,
      actorEmail: 'system-admin',
      action: 'SYSTEM_SETTINGS_UPDATE',
      resource: 'managed_content',
      resourceId: 'system-configuration',
      status: 'success',
      metadata: { updatedFields: Object.keys(data) }
    });

    return { success: true };
  } catch (error: any) {
    console.error('[SETTINGS] Save Error:', error.message);
    return { success: false, error: error.message };
  }
}
