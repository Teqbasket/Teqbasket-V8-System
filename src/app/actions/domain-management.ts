'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { generateAPNId } from '@/lib/id-generator';
import * as admin from 'firebase-admin';
import { addYears } from 'date-fns';
import { getVerifiedUid } from '@/core/security/server-auth';

/**
 * APN DevOps Domain Management Kernel
 * Orchestrates clinical stabilization of digital assets.
 */

export async function stabilizeDomainNode(data: any) {
  try {
    const adminUid = await getVerifiedUid();
    if (!adminUid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.DEVOPS_MANAGE);
    if (!isAuthorized) throw new Error('Unauthorized privilege level for infrastructure modification.');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const docId = data.id || adminDb.collection('domains').doc().id;
    const domainRef = adminDb.collection('domains').doc(docId);

    const isNew = !data.id;
    
    // Clinical processing of dates with validation for empty strings
    const purchaseDate = (data.purchaseDate && data.purchaseDate !== '') ? admin.firestore.Timestamp.fromDate(new Date(data.purchaseDate)) : null;
    const expiryDate = (data.expiryDate && data.expiryDate !== '') ? admin.firestore.Timestamp.fromDate(new Date(data.expiryDate)) : null;
    const hostingExpiry = (data.hostingExpiry && data.hostingExpiry !== '') ? admin.firestore.Timestamp.fromDate(new Date(data.hostingExpiry)) : null;
    const sslExpiry = (data.sslMetadata?.expiry && data.sslMetadata.expiry !== '') ? admin.firestore.Timestamp.fromDate(new Date(data.sslMetadata.expiry)) : null;

    const payload: any = {
      domain: data.domain,
      registrar: data.registrar || '',
      purchaseDate,
      expiryDate,
      hostingProvider: data.hostingProvider || '',
      hostingExpiry,
      renewalPrice: parseFloat(data.renewalPrice) || 0,
      autoRenew: data.autoRenew ?? true,
      projectId: data.projectId || '',
      clientId: data.clientId || '',
      productionUrl: data.productionUrl || '',
      monitoringStatus: data.monitoringStatus || 'ACTIVE',
      sslMetadata: {
        provider: data.sslMetadata?.provider || '',
        type: data.sslMetadata?.type || 'DV',
        expiry: sslExpiry
      },
      updatedAt: timestamp,
      isDeleted: false
    };

    if (isNew) {
      const serial = Math.floor(Math.random() * 1000000);
      payload.displayId = generateAPNId('DOM', serial);
      payload.createdAt = timestamp;
      await domainRef.set(payload);
    } else {
      // Corrected pattern: Always provide full objects to update to ensure nesting integrity
      await domainRef.update(payload);
    }

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'devops-kernel',
      action: isNew ? 'DOMAIN_CREATE' : 'DOMAIN_STABILIZE',
      resource: 'domains',
      resourceId: docId,
      status: 'success',
      metadata: { domain: data.domain }
    });

    return { success: true, id: docId };
  } catch (error: any) {
    console.error('[DOMAIN KERNEL] Stabilization Failure:', error);
    return { success: false, error: error.message };
  }
}

export async function extendDomainTerminus(actorUid: string, domainId: string, type: 'DOMAIN' | 'HOSTING' | 'MAINTENANCE') {
  try {
    const domainRef = adminDb.collection('domains').doc(domainId);
    const domainDoc = await domainRef.get();
    
    if (!domainDoc.exists) throw new Error('Domain node not resolved for extension.');
    
    const data = domainDoc.data()!;
    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const updateData: any = { updatedAt: timestamp };

    if (type === 'DOMAIN' && data.expiryDate) {
      const currentExpiry = (data.expiryDate as admin.firestore.Timestamp).toDate();
      updateData.expiryDate = admin.firestore.Timestamp.fromDate(addYears(currentExpiry, 1));
    } else if (type === 'HOSTING' && data.hostingExpiry) {
      const currentExpiry = (data.hostingExpiry as admin.firestore.Timestamp).toDate();
      updateData.hostingExpiry = admin.firestore.Timestamp.fromDate(addYears(currentExpiry, 1));
    }

    await domainRef.update(updateData);

    await logAuditEvent({
      actorUid,
      actorEmail: 'automation-kernel',
      action: `INFRASTRUCTURE_EXTENSION_${type}`,
      resource: 'domains',
      resourceId: domainId,
      status: 'success',
      metadata: { extendedTo: updateData.expiryDate || updateData.hostingExpiry }
    });

    return { success: true };
  } catch (error: any) {
    console.error('[DEVOPS MESH] Extension Failure:', error);
    return { success: false, error: error.message };
  }
}

export async function recordScanTelemetry(domainId: string, telemetry: any) {
  try {
    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    await adminDb.collection('domains').doc(domainId).update({
      monitoringTelemetry: {
        ...telemetry,
        lastChecked: timestamp
      },
      updatedAt: timestamp
    });

    // Sub-collection for historical uptime mesh
    await adminDb.collection('domains').doc(domainId).collection('scan_history').add({
      ...telemetry,
      timestamp
    });

    return { success: true };
  } catch (error: any) {
    console.error('[DEVOPS MESH] Telemetry Record Failure:', error);
    return { success: false };
  }
}

export async function purgeDomainNode(domainId: string) {
  try {
    const adminUid = await getVerifiedUid();
    if (!adminUid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.DEVOPS_MANAGE);
    if (!isAuthorized) throw new Error('Unauthorized');

    await adminDb.collection('domains').doc(domainId).update({
      isDeleted: true,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'devops-kernel',
      action: 'DOMAIN_PURGE',
      resource: 'domains',
      resourceId: domainId,
      status: 'success'
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}