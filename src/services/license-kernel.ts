'use server';
/**
 * @fileOverview APN License Orchestration Kernel - SECURITY HARDENED v26.0
 * 
 * Orchestrates clinical transitions and platform handshakes.
 * Features: Lifecycle management for one_time/lifetime models, idempotency, 
 * and conflict reconciliation.
 */
import { entitlementRepo } from './entitlement-repository';
import { licenseClient } from './license-platform-client';
import { getLicenseMapping } from './license-mapping-service';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { adminDb } from '@/core/firebase/admin';
import { sendEmail } from './mail';
import { getLegalFooterText } from '@/lib/legal-mesh';
import * as admin from 'firebase-admin';
import { addMonths } from 'date-fns';
import type { PurchaseEntitlement, EntitlementStatus, LicenseType } from '@/types/domain';

/**
 * Technical execution of the License Platform handshake.
 * Idempotent and resilient to platform-side conflicts.
 */
export async function executeSyncMission(id: string) {
  try {
    const entitlement = await entitlementRepo.getById(id);
    if (!entitlement) throw new Error('Registry node resolution failure.');

    // SEMAPHORE: Prevent concurrent race conditions
    if (entitlement.syncStatus === 'sending') {
      console.log(`[LICENSE KERNEL] Mission ${id} already in transit. Intercepting duplicate.`);
      return { success: true, deferred: true };
    }

    if (!['ready', 'synced'].includes(entitlement.status)) {
      return { success: true, deferred: true };
    }

    await entitlementRepo.updateSyncStatus(id, 'sending');

    // CONSTRICED PAYLOAD: Strictly essential verification nodes only
    const claimPayload = {
      orderId: entitlement.orderId,
      customerEmail: entitlement.customerEmail,
      customerId: entitlement.customerId,
      productId: entitlement.productId,
      productName: entitlement.productName,
      licenseType: entitlement.licenseType,
      plan: entitlement.plan,
      billingPeriod: entitlement.billingPeriod,
      paymentStatus: entitlement.paymentStatus,
      purchaseDate: entitlement.purchaseDate instanceof admin.firestore.Timestamp 
        ? entitlement.purchaseDate.toDate().toISOString() 
        : (typeof entitlement.purchaseDate === 'string' ? entitlement.purchaseDate : new Date().toISOString()),
      renewalDate: entitlement.renewalDate instanceof admin.firestore.Timestamp 
        ? entitlement.renewalDate.toDate().toISOString() 
        : (typeof entitlement.renewalDate === 'string' ? entitlement.renewalDate : null),
      expiryDate: entitlement.expiryDate instanceof admin.firestore.Timestamp 
        ? entitlement.expiryDate.toDate().toISOString() 
        : (typeof entitlement.expiryDate === 'string' ? entitlement.expiryDate : null),
      businessOsReferenceId: entitlement.id
    };

    let platformRes;
    const options = { idempotencyKey: entitlement.id };

    if (entitlement.licensePlatformReferenceId) {
      platformRes = await licenseClient.updatePurchaseEntitlement(entitlement.licensePlatformReferenceId, claimPayload, options);
    } else {
      platformRes = await licenseClient.createPurchaseEntitlement(claimPayload, options);

      // CONFLICT RESOLUTION: Intercept "Already Exists" and transition to reconciliation
      if (!platformRes.success && (platformRes.status === 409 || platformRes.error?.includes('exists'))) {
        console.warn(`[LICENSE KERNEL] Platform conflict detected for ${entitlement.displayId}. Reconciling...`);
        // In a real environment, we would poll the platform to resolve the ReferenceId
        // For this mesh, we mark as failed to prompt manual reconciliation if needed.
        throw new Error('Entitlement already stabilized on Platform. Manual Reference ID reconciliation required.');
      }
    }

    if (platformRes.success) {
      await entitlementRepo.updateSyncStatus(id, 'synced', {
        referenceId: platformRes.data?.id || entitlement.licensePlatformReferenceId
      });

      await logAuditEvent({
        actorUid: 'system-sync',
        actorEmail: 'license-kernel@apn.com',
        action: 'LICENSE_SYNC_SUCCESS',
        resource: 'purchase_entitlements',
        resourceId: id,
        status: 'success',
        metadata: { referenceId: platformRes.data?.id || entitlement.licensePlatformReferenceId }
      });

      return { success: true, referenceId: platformRes.data?.id };
    } else {
      throw new Error(platformRes.error || 'Registry node rejected handshake.');
    }
  } catch (err: any) {
    console.error(`[LICENSE KERNEL] Sync Failure (${id}):`, err.message);
    await entitlementRepo.updateSyncStatus(id, 'failed', { error: err.message });
    return { success: false, error: err.message };
  }
}

/**
 * APN Platform Callback Handler
 */
export async function handlePlatformCallback(payload: {
  event: string;
  businessOsReferenceId: string;
  licensePlatformReferenceId: string;
  data: any;
}) {
  const { event, businessOsReferenceId, licensePlatformReferenceId, data } = payload;
  
  if (!businessOsReferenceId) throw new Error('Missing internal reference node.');

  const entitlement = await entitlementRepo.getById(businessOsReferenceId);
  if (!entitlement) throw new Error(`Internal node ${businessOsReferenceId} not resolved.`);

  const timestamp = admin.firestore.FieldValue.serverTimestamp();
  const updateData: any = { 
    updatedAt: timestamp,
    licensePlatformReferenceId 
  };

  switch (event) {
    case 'LICENSE_GENERATED':
    case 'CLAIM_STABILIZED':
      updateData.status = 'synced';
      break;
    case 'LICENSE_ACTIVATED':
      updateData.paymentStatus = 'paid';
      break;
    case 'LICENSE_EXPIRED':
      updateData.status = 'ready'; // Needs renewal
      if (data.expiryDate) updateData.expiryDate = admin.firestore.Timestamp.fromDate(new Date(data.expiryDate));
      break;
    case 'LICENSE_RENEWED':
      updateData.status = 'synced';
      if (data.expiryDate) updateData.expiryDate = admin.firestore.Timestamp.fromDate(new Date(data.expiryDate));
      if (data.renewalDate) updateData.renewalDate = admin.firestore.Timestamp.fromDate(new Date(data.renewalDate));
      break;
    case 'LICENSE_SUSPENDED':
    case 'LICENSE_REVOKED':
      updateData.status = 'cancelled';
      break;
    default:
      console.log(`[LICENSE KERNEL] Unhandled Platform Event: ${event}`);
      return;
  }

  // INTEGRATION ISOLATION: Strictly update only integration fields
  await entitlementRepo.update(businessOsReferenceId, updateData);

  // Forensic Audit
  await logAuditEvent({
    actorUid: 'platform-webhook',
    actorEmail: 'callback-node@apn.com',
    action: `PLATFORM_CALLBACK_${event}`,
    resource: 'purchase_entitlements',
    resourceId: businessOsReferenceId,
    status: 'success',
    metadata: { event, licensePlatformReferenceId }
  });
}

export async function processRenewalHandshake(projectId: string) {
  if (!adminDb) return { success: false, error: 'Registry gateway offline.' };
  try {
    const entitlementsSnap = await adminDb.collection('purchase_entitlements')
      .where('projectId', '==', projectId)
      .where('status', 'in', ['synced', 'ready'])
      .where('isDeleted', '==', false)
      .limit(1)
      .get();

    if (entitlementsSnap.empty) return { success: true, renewalTriggered: false };

    const entitlementDoc = entitlementsSnap.docs[0];
    const entitlement = entitlementDoc.data() as PurchaseEntitlement;

    if (entitlement.syncStatus === 'sending') return { success: true, deferred: true };

    if (!['monthly', 'yearly'].includes(entitlement.licenseType)) return { success: true, renewalTriggered: false };

    const currentExpiry = entitlement.expiryDate instanceof admin.firestore.Timestamp ? entitlement.expiryDate.toDate() : new Date();
    const baseDate = currentExpiry.getTime() > Date.now() ? currentExpiry : new Date();
    const duration = entitlement.licenseType === 'monthly' ? 1 : 12;
    const newExpiry = addMonths(baseDate, duration);

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const firestoreExpiry = admin.firestore.Timestamp.fromDate(newExpiry);

    await entitlementRepo.update(entitlementDoc.id, {
      expiryDate: firestoreExpiry,
      renewalDate: admin.firestore.Timestamp.fromDate(baseDate),
      paymentStatus: 'paid',
      updatedAt: timestamp
    });

    return await executeSyncMission(entitlementDoc.id);
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function handleFailedRenewal(projectId: string, reason: string) {
  if (!adminDb) return { success: false };
  try {
    const entitlementsSnap = await adminDb.collection('purchase_entitlements')
      .where('projectId', '==', projectId)
      .where('isDeleted', '==', false)
      .limit(1)
      .get();

    if (entitlementsSnap.empty) return { success: true };

    const entitlementDoc = entitlementsSnap.docs[0];
    await entitlementRepo.update(entitlementDoc.id, {
      paymentStatus: 'failed',
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    const entitlement = entitlementDoc.data() as PurchaseEntitlement;
    if (entitlement.licensePlatformReferenceId) {
      await licenseClient.updatePurchaseEntitlement(entitlement.licensePlatformReferenceId, {
        paymentStatus: 'failed',
        lastSyncError: reason
      }, { idempotencyKey: `${entitlement.id}-fail` });
    }

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

async function stabilizeAndSyncEntitlement(payload: Omit<PurchaseEntitlement, 'id' | 'displayId' | 'createdAt' | 'updatedAt' | 'internalReferenceToken'>) {
  let status: EntitlementStatus = 'ready';
  if (payload.projectId && adminDb) {
    const projectDoc = await adminDb.collection('projects').doc(payload.projectId).get();
    if (projectDoc.exists) {
      const projectData = projectDoc.data();
      status = ['COMPLETED', 'PUBLISHED', 'DOCUMENTS'].includes(projectData?.status) ? 'ready' : 'pending';
    }
  }

  const entitlementId = await entitlementRepo.create({ ...payload, status });
  if (status === 'ready') return await executeSyncMission(entitlementId);
  return { success: true, status };
}

export async function processLicenseEntitlement(stripeSession: any) {
  const meta = stripeSession.metadata;
  if (!meta || meta.licenseRequired !== 'true') return;
  const projectId = meta.projectId || '';
  const mapping = getLicenseMapping(meta.productId);
  if (!mapping) return;

  const licenseType = (meta.licenseType || mapping.defaultLicenseType) as LicenseType;
  const now = new Date();
  const timestamp = admin.firestore.FieldValue.serverTimestamp();
  
  // LIFECYCLE MESH: Specialized Expiries
  let licenseExpiry = null;
  let supportExpiry = null;
  let updatesExpiry = null;

  if (licenseType === 'monthly' || licenseType === 'yearly') {
    const duration = licenseType === 'monthly' ? 1 : 12;
    const expiry = admin.firestore.Timestamp.fromDate(addMonths(now, duration));
    licenseExpiry = expiry;
    supportExpiry = expiry;
    updatesExpiry = expiry;
  } else if (licenseType === 'one_time' || licenseType === 'lifetime') {
    const supportMonths = mapping.supportDurationMonths || (licenseType === 'lifetime' ? 12 : 6);
    const updatesMonths = mapping.updatesDurationMonths || (licenseType === 'lifetime' ? 12 : 6);
    // License is permanent (null), service benefits reach terminus
    supportExpiry = admin.firestore.Timestamp.fromDate(addMonths(now, supportMonths));
    updatesExpiry = admin.firestore.Timestamp.fromDate(addMonths(now, updatesMonths));
  }

  const payload: any = {
    orderId: meta.invoiceId || meta.bookingId || 'unknown',
    projectId,
    customerId: stripeSession.customer || meta.customerId || 'unknown-entity',
    customerEmail: stripeSession.customer_email || meta.customerEmail || 'unknown-contact',
    productId: meta.productId,
    licensePlatformProductId: mapping.licensePlatformProductId,
    productName: mapping.productName,
    paymentId: stripeSession.payment_intent || stripeSession.id,
    paymentMethod: 'Stripe',
    paymentStatus: 'paid',
    amountPaid: (stripeSession.amount_total || 0) / 100,
    currency: stripeSession.currency?.toUpperCase() || 'USD',
    licenseType,
    plan: meta.plan || mapping.defaultPlan,
    billingPeriod: meta.billingPeriod || (licenseType === 'yearly' ? 'yearly' : 'monthly'),
    syncStatus: 'not_sent',
    createdBy: 'system-stripe-webhook',
    purchaseDate: timestamp,
    licenseExpiry,
    supportExpiry,
    updatesExpiry,
    expiryDate: licenseExpiry
  };

  await stabilizeAndSyncEntitlement(payload);
}

export async function processManualLicenseEntitlement(params: { invoice: any; project?: any; confirmedByUid: string }) {
  const { invoice, project, confirmedByUid } = params;
  const productId = project?.serviceId || invoice.metadata?.productId;
  const mapping = getLicenseMapping(productId);
  if (!mapping) return;

  const licenseType = mapping.defaultLicenseType;
  const now = new Date();
  const timestamp = admin.firestore.FieldValue.serverTimestamp();

  let licenseExpiry = null;
  let supportExpiry = null;
  let updatesExpiry = null;

  if (licenseType === 'monthly' || licenseType === 'yearly') {
    const duration = licenseType === 'monthly' ? 1 : 12;
    const expiry = admin.firestore.Timestamp.fromDate(addMonths(now, duration));
    licenseExpiry = expiry;
    supportExpiry = expiry;
    updatesExpiry = expiry;
  } else if (licenseType === 'one_time' || licenseType === 'lifetime') {
    const supportMonths = mapping.supportDurationMonths || (licenseType === 'lifetime' ? 12 : 6);
    const updatesMonths = mapping.updatesDurationMonths || (licenseType === 'lifetime' ? 12 : 6);
    supportExpiry = admin.firestore.Timestamp.fromDate(addMonths(now, supportMonths));
    updatesExpiry = admin.firestore.Timestamp.fromDate(addMonths(now, updatesMonths));
  }

  const payload: any = {
    orderId: invoice.id,
    projectId: project?.id || '',
    customerId: invoice.clientId,
    customerEmail: invoice.metadata?.customerEmail || 'manual@customer.apn',
    productId,
    licensePlatformProductId: mapping.licensePlatformProductId,
    productName: mapping.productName,
    paymentId: `MANUAL-${invoice.displayId}`,
    paymentMethod: 'Manual Confirmation',
    paymentStatus: 'paid',
    amountPaid: invoice.total,
    currency: invoice.currency,
    licenseType,
    plan: mapping.defaultPlan,
    billingPeriod: mapping.defaultLicenseType === 'yearly' ? 'yearly' : 'monthly',
    syncStatus: 'not_sent',
    createdBy: confirmedByUid,
    purchaseDate: timestamp,
    licenseExpiry,
    supportExpiry,
    updatesExpiry,
    expiryDate: licenseExpiry
  };

  return await stabilizeAndSyncEntitlement(payload);
}

export async function promoteEntitlementToReady(projectId: string) {
  if (!adminDb) return;
  try {
    const entitlementsSnap = await adminDb.collection('purchase_entitlements')
      .where('projectId', '==', projectId)
      .where('status', '==', 'pending')
      .where('isDeleted', '==', false)
      .limit(1)
      .get();

    if (entitlementsSnap.empty) return;
    await entitlementRepo.update(entitlementsSnap.docs[0].id, {
      status: 'ready',
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });
    await executeSyncMission(entitlementsSnap.docs[0].id);
  } catch (error) {
    console.error('[LICENSE KERNEL] Promotion Anomaly:', error);
  }
}
