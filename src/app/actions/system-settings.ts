'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import * as admin from 'firebase-admin';
import { getVerifiedUid } from '@/core/security/server-auth';

/**
 * APN System Settings Kernel - DEFAULTS RECALIBRATED v12.0
 * Orchestrates clinical stabilization of global ecosystem parameters.
 */

export async function getSystemSettings() {
  try {
    const doc = await adminDb.collection('managed_content').doc('system-configuration').get();
    
    // --- AUTHORITATIVE DEFAULTS REGISTRY ---
    const defaultRegistry = {
      companyName: 'APN WebWorks',
      shortName: 'APN',
      timezone: 'America/Toronto',
      language: 'en-CA',
      dateFormat: 'MMM dd, yyyy',
      timeFormat: 'HH:mm',
      // Financial Defaults
      defaultCurrency: 'USD',
      defaultCountry: 'CA',
      defaultTaxRate: 13,
      defaultPaymentTerms: 'Net 30',
      // Operational Defaults
      defaultPaginationLimit: 50,
      defaultProjectStatus: 'PLANNING',
      defaultTaskPriority: 'NORMAL'
    };

    if (!doc.exists) {
      return {
        success: true,
        data: defaultRegistry
      };
    }

    return { 
      success: true, 
      data: { ...defaultRegistry, ...doc.data() } 
    };
  } catch (error: any) {
    console.error('[SYSTEM SETTINGS] Fetch Error:', error.message);
    return { success: false, error: error.message };
  }
}

export async function updateSystemSettings(data: any) {
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(uid, APN_PERMISSIONS.SYSTEM_SETTINGS_MANAGE);
    if (!isAuthorized) throw new Error('Unauthorized');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    
    // Sanitize numeric inputs for registry stabilization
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
      metadata: { fields: Object.keys(data) }
    });

    return { success: true };
  } catch (error: any) {
    console.error('[SYSTEM SETTINGS] Update Error:', error.message);
    return { success: false, error: error.message };
  }
}
