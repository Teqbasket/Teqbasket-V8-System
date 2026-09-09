
import 'server-only';
/**
 * @fileOverview APN License Orchestration Kernel - LIFECYCLE PROTOCOL v16.0
 * 
 * Orchestrates the transition from payment confirmed to purchase entitlement.
 * Handles initial activation, recurring renewals, and one-time/lifetime rules.
 */
import { entitlementRepo } from './entitlement-repository';
import { licenseClient } from './license-platform-client';
import { getLicenseMapping } from './license-mapping-service';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { adminDb } from '@/core/firebase/admin';
import { sendEmail } from './mail';
import { getLegalFooterText } from '@/lib/legal-mesh';
import * as admin from 'firebase-admin';
import { addMonths, addYears } from 'date-fns';
import type { PurchaseEntitlement, EntitlementStatus, EntitlementSyncStatus, LicenseType } from '@/types/domain';

/**
 * Dispatches a clinical activation handshake to the customer.
 */
async function dispatchLicenseActivationEmail(entitlement: PurchaseEntitlement) {
  try {
    let customerName = 'Valued Partner';
    if (adminDb) {
      const clientDoc = await adminDb.collection('clients').doc(entitlement.customerId).get();
      if (clientDoc.exists) {
        const clientData = clientDoc.data();
        customerName = clientData?.name || clientData?.company || customerName;
      }
    }

    const platformUrl = process.env.APN_LICENSE_PLATFORM_URL || 'https://licenses.apnwebworks.ca';
    const legalFooter = await getLegalFooterText();

    const subject = `APN WebWorks: License Activation for ${entitlement.productName}`;
    const body = `Hello ${customerName},

Your purchase entitlement for ${entitlement.productName} has been successfully synchronized and is ready for activation.

Order Details:
- Product: ${entitlement.productName}
- Order ID: ${entitlement.orderId}
- Plan: ${entitlement.plan}
- License Type: ${entitlement.licenseType}

Activation Instructions:
1. Visit the APN License Platform at: ${platformUrl}
2. Create a new account or sign in to your existing account.
3. IMPORTANT: You must use this purchase email address (${entitlement.customerEmail}) to access your license.
4. When asked for a reference node, please provide your Order ID: ${entitlement.orderId}

Our team is standing by if you require technical assistance.

Best regards,
The APN WebWorks Team

${legalFooter}`;

    await sendEmail(entitlement.customerEmail, subject, body);
  } catch (error: any) {
    console.warn('[LICENSE KERNEL] Activation email failed to propagate:', error.message);
  }
}

/**
 * Technical execution of the License Platform handshake.
 */
export async function executeSyncMission(id: string) {
  try {
    const entitlement = await entitlementRepo.getById(id);
    if (!entitlement) throw new Error('Registry node resolution failure.');

    if (!['ready', 'synced'].includes(entitlement.status)) {
      return { success: true, deferred: true };
    }

    await entitlementRepo.updateSyncStatus(id, 'sending');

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
      licenseExpiry: entitlement.licenseExpiry instanceof admin.firestore.Timestamp 
        ? entitlement.licenseExpiry.toDate().toISOString() 
        : (typeof entitlement.licenseExpiry === 'string' ? entitlement.licenseExpiry : null),
      supportExpiry: entitlement.supportExpiry instanceof admin.firestore.Timestamp 
        ? entitlement.supportExpiry.toDate().toISOString() 
        : (typeof entitlement.supportExpiry === 'string' ? entitlement.supportExpiry : null),
      updatesExpiry: entitlement.updatesExpiry instanceof admin.firestore.Timestamp 
        ? entitlement.updatesExpiry.toDate().toISOString() 
        : (typeof entitlement.updatesExpiry === 'string' ? entitlement.updatesExpiry : null),
      businessOsReferenceId: entitlement.id
    };

    let platformRes;
    if (entitlement.status === 'synced' && entitlement.licensePlatformReferenceId) {
      platformRes = await licenseClient.updatePurchaseEntitlement(entitlement.licensePlatformReferenceId, claimPayload);
    } else {
      platformRes = await licenseClient.createPurchaseEntitlement(claimPayload);
    }

    if (platformRes.success) {
      await entitlementRepo.updateSyncStatus(id, 'synced', {
        referenceId: platformRes.data.id || entitlement.licensePlatformReferenceId
      });

      await logAuditEvent({
        actorUid: 'system-sync',
        actorEmail: 'license-kernel@apn.com',
        action: 'LICENSE_RENEWAL_SYNC_SUCCESS' : 'LICENSE_SYNC_SUCCESS',
        resource: 'purchase_entitlements',
        resourceId: id,
        status: 'success',
        metadata: { referenceId: platformRes.data.id || entitlement.licensePlatformReferenceId }
      });

      if (entitlement.status === 'ready') {
        await dispatchLicenseActivationEmail(entitlement);
      }

      return { success: true, referenceId: platformRes.data.id };
    } else {
      throw new Error(platformRes.error);
    }
  } catch (err: any) {
    console.warn(`[LICENSE KERNEL] Platform sync interrupted for ${id}. Error: ${err.message}`);
    await entitlementRepo.updateSyncStatus(id, 'failed', { error: err.message });
    
    await logAuditEvent({
      actorUid: 'system-sync',
      actorEmail: 'license-kernel@apn.com',
      action: 'LICENSE_SYNC_FAILED',
      resource: 'purchase_entitlements',
      resourceId: id,
      status: 'failure',
      metadata: { error: err.message }
    });

    return { success: false, error: err.message };
  }
}

/**
 * Orchestrates the clinical synchronization of a recurring payment.
 */
export async function processRenewalHandshake(projectId: string) {
  if (!adminDb) return { success: false, error: 'Registry gateway offline.' };

  try {
    const entitlementsSnap = await adminDb.collection('purchase_entitlements')
      .where('projectId', '==', projectId)
      .where('status', '==', 'synced')
      .where('isDeleted', '==', false)
      .limit(1)
      .get();

    if (entitlementsSnap.empty) {
      console.log(`[LICENSE KERNEL] No synced entitlement resolved for project ${projectId}. Renewal ignored.`);
      return { success: true, renewalTriggered: false };
    }

    const entitlementDoc = entitlementsSnap.docs[0];
    const entitlement = entitlementDoc.data() as PurchaseEntitlement;

    if (!['monthly', 'yearly'].includes(entitlement.licenseType)) {
      console.log(`[LICENSE KERNEL] License type ${entitlement.licenseType} is not recurring. Renewal aborted.`);
      return { success: true, renewalTriggered: false };
    }

    const currentExpiry = entitlement.expiryDate instanceof admin.firestore.Timestamp 
      ? entitlement.expiryDate.toDate() 
      : new Date();
    
    const baseDate = currentExpiry.getTime() > Date.now() ? currentExpiry : new Date();
    const newExpiry = entitlement.licenseType === 'monthly' 
      ? addMonths(baseDate, 1) 
      : addYears(baseDate, 1);

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const firestoreExpiry = admin.firestore.Timestamp.fromDate(newExpiry);

    await entitlementRepo.update(entitlementDoc.id, {
      expiryDate: firestoreExpiry,
      licenseExpiry: firestoreExpiry,
      supportExpiry: firestoreExpiry,
      updatesExpiry: firestoreExpiry,
      renewalDate: admin.firestore.Timestamp.fromDate(baseDate),
      paymentStatus: 'paid',
      updatedAt: timestamp
    });

    await logAuditEvent({
      actorUid: 'system-renewal',
      actorEmail: 'license-kernel@apn.com',
      action: 'LICENSE_RENEWAL_LOCAL_STABILIZED',
      resource: 'purchase_entitlements',
      resourceId: entitlementDoc.id,
      status: 'success',
      metadata: { previousExpiry: currentExpiry, newExpiry }
    });

    return await executeSyncMission(entitlementDoc.id);

  } catch (error: any) {
    console.error('[LICENSE KERNEL] Renewal Handshake Anomaly:', error.message);
    return { success: false, error: error.message };
  }
}

/**
 * Handles missed recurring payments and synchronizes billing status with platform.
 */
export async function handleFailedRenewal(projectId: string, reason: string) {
  if (!adminDb) return { success: false, error: 'Registry gateway offline.' };

  try {
    const entitlementsSnap = await adminDb.collection('purchase_entitlements')
      .where('projectId', '==', projectId)
      .where('status', '==', 'synced')
      .where('isDeleted', '==', false)
      .limit(1)
      .get();

    if (entitlementsSnap.empty) {
      console.log(`[LICENSE KERNEL] No active entitlement node resolved for project ${projectId} on failure.`);
      return { success: true, deferred: true };
    }

    const entitlementDoc = entitlementsSnap.docs[0];
    const entitlement = entitlementDoc.data() as PurchaseEntitlement;

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    await entitlementRepo.update(entitlementDoc.id, {
      paymentStatus: 'failed',
      updatedAt: timestamp
    });

    await logAuditEvent({
      actorUid: 'system-billing',
      actorEmail: 'stripe-handshake',
      action: 'LICENSE_RENEWAL_PAYMENT_FAILED',
      resource: 'purchase_entitlements',
      resourceId: entitlementDoc.id,
      status: 'failure',
      metadata: { reason, projectId }
    });

    if (entitlement.licensePlatformReferenceId) {
      await licenseClient.updatePurchaseEntitlement(entitlement.licensePlatformReferenceId, {
        paymentStatus: 'failed',
        lastSyncError: reason
      });
    }

    const clientDoc = await adminDb.collection('clients').doc(entitlement.customerId).get();
    if (clientDoc.exists) {
      const clientData = clientDoc.data();
      const legalFooter = await getLegalFooterText();
      
      await sendEmail(
        entitlement.customerEmail,
        `APN WebWorks: Action Required - Renewal Payment Failed for ${entitlement.productName}`,
        `Hello ${clientData?.name || clientData?.company || 'Valued Partner'},\n\nOur system detected a failed renewal payment for your ${entitlement.productName} license.\n\nReason: ${reason}\n\nPlease visit your client portal to update your payment information to ensure continued software access. Your license status is currently subject to the grace period protocol of the APN License Platform.\n\nBest regards,\nThe APN WebWorks Team\n\n${legalFooter}`
      );
    }

    return { success: true };
  } catch (error: any) {
    console.error('[LICENSE KERNEL] Failure Handshake Anomaly:', error.message);
    return { success: false, error: error.message };
  }
}

async function stabilizeAndSyncEntitlement(payload: Omit<PurchaseEntitlement, 'id' | 'displayId' | 'createdAt' | 'updatedAt' | 'internalReferenceToken'>) {
  let status: EntitlementStatus = 'ready';
  
  if (payload.projectId && adminDb) {
    const projectDoc = await adminDb.collection('projects').doc(payload.projectId).get();
    if (projectDoc.exists) {
      const projectData = projectDoc.data();
      const isFinished = ['COMPLETED', 'PUBLISHED', 'DOCUMENTS'].includes(projectData?.status);
      status = isFinished ? 'ready' : 'pending';
    }
  }

  let entitlementId: string;
  try {
    entitlementId = await entitlementRepo.create({
      ...payload,
      status
    });
  } catch (error: any) {
    console.error('[LICENSE KERNEL] Registry Stabilization Failure:', error.message);
    return { success: false, error: error.message };
  }

  if (status === 'ready') {
    return await executeSyncMission(entitlementId);
  }

  return { success: true, status };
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

    const entitlementDoc = entitlementsSnap.docs[0];
    const projectDoc = await adminDb.collection('projects').doc(projectId).get();
    const project = projectDoc.data();
    const isFinished = ['COMPLETED', 'PUBLISHED', 'DOCUMENTS'].includes(project?.status);

    if (isFinished) {
      await entitlementRepo.update(entitlementDoc.id, {
        status: 'ready',
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });
      await executeSyncMission(entitlementDoc.id);
    }
  } catch (error: any) {
    console.error('[LICENSE KERNEL] Promotion Anomaly:', error.message);
  }
}

export async function processLicenseEntitlement(stripeSession: any) {
  const meta = stripeSession.metadata;
  if (!meta || meta.licenseRequired !== 'true') return;

  const projectId = meta.projectId || '';
  
  if (projectId && adminDb) {
    const existing = await adminDb.collection('purchase_entitlements')
      .where('projectId', '==', projectId)
      .where('status', '==', 'synced')
      .where('isDeleted', '==', false)
      .limit(1)
      .get();
    
    if (!existing.empty) {
      return await processRenewalHandshake(projectId);
    }
  }

  const paymentId = stripeSession.payment_intent || stripeSession.id;
  const amount = (stripeSession.amount_total || 0) / 100;
  const currency = stripeSession.currency?.toUpperCase() || 'USD';
  
  const mapping = getLicenseMapping(meta.productId);
  if (!mapping) return;

  const licenseType = (meta.licenseType || mapping.defaultLicenseType) as LicenseType;
  const now = new Date();
  
  let licenseExpiry = null;
  let supportExpiry = null;
  let updatesExpiry = null;

  const supportMonths = mapping.supportDurationMonths || 12;
  const updatesMonths = mapping.updatesDurationMonths || 12;

  // --- LIFECYCLE EXPIRY ORCHESTRATION ---
  if (licenseType === 'lifetime') {
    licenseExpiry = null;
    supportExpiry = admin.firestore.Timestamp.fromDate(addMonths(now, supportMonths));
    updatesExpiry = admin.firestore.Timestamp.fromDate(addMonths(now, updatesMonths));
  } else if (licenseType === 'one_time') {
    licenseExpiry = null;
    supportExpiry = admin.firestore.Timestamp.fromDate(addMonths(now, supportMonths));
    updatesExpiry = admin.firestore.Timestamp.fromDate(addMonths(now, updatesMonths));
  } else {
    // monthly / yearly
    const duration = licenseType === 'monthly' ? 1 : 12;
    const expiry = addMonths(now, duration);
    const firestoreExpiry = admin.firestore.Timestamp.fromDate(expiry);
    licenseExpiry = firestoreExpiry;
    supportExpiry = firestoreExpiry;
    updatesExpiry = firestoreExpiry;
  }

  const payload: any = {
    orderId: meta.invoiceId || meta.bookingId || 'unknown',
    projectId,
    customerId: stripeSession.customer || meta.customerId || 'unknown-entity',
    customerEmail: stripeSession.customer_email || meta.customerEmail || 'unknown-contact',
    productId: meta.productId,
    licensePlatformProductId: mapping.licensePlatformProductId,
    productName: mapping.productName,
    paymentId,
    paymentMethod: 'Stripe',
    paymentStatus: 'paid',
    amountPaid: amount,
    currency,
    licenseType,
    plan: meta.plan || mapping.defaultPlan,
    billingPeriod: meta.billingPeriod || (licenseType === 'yearly' ? 'yearly' : 'monthly'),
    syncStatus: 'not_sent',
    createdBy: 'system-stripe-webhook',
    purchaseDate: admin.firestore.FieldValue.serverTimestamp(),
    licenseExpiry,
    supportExpiry,
    updatesExpiry,
    expiryDate: licenseExpiry // legacy sync
  };

  await stabilizeAndSyncEntitlement(payload);
}

export async function processManualLicenseEntitlement(params: {
  invoice: any;
  project?: any;
  confirmedByUid: string;
}) {
  const { invoice, project, confirmedByUid } = params;
  
  if (project?.id && adminDb) {
    const existing = await adminDb.collection('purchase_entitlements')
      .where('projectId', '==', project.id)
      .where('status', '==', 'synced')
      .where('isDeleted', '==', false)
      .limit(1)
      .get();
    
    if (!existing.empty) {
      return await processRenewalHandshake(project.id);
    }
  }

  const productId = project?.serviceId || invoice.metadata?.productId;
  const mapping = getLicenseMapping(productId);
  
  if (!mapping) return;

  const licenseType = mapping.defaultLicenseType;
  const now = new Date();
  
  let licenseExpiry = null;
  let supportExpiry = null;
  let updatesExpiry = null;

  const supportMonths = mapping.supportDurationMonths || 12;
  const updatesMonths = mapping.updatesDurationMonths || 12;

  if (licenseType === 'lifetime' || licenseType === 'one_time') {
    licenseExpiry = null;
    supportExpiry = admin.firestore.Timestamp.fromDate(addMonths(now, supportMonths));
    updatesExpiry = admin.firestore.Timestamp.fromDate(addMonths(now, updatesMonths));
  } else {
    const duration = licenseType === 'monthly' ? 1 : 12;
    const expiry = addMonths(now, duration);
    const firestoreExpiry = admin.firestore.Timestamp.fromDate(expiry);
    licenseExpiry = firestoreExpiry;
    supportExpiry = firestoreExpiry;
    updatesExpiry = firestoreExpiry;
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
    purchaseDate: admin.firestore.FieldValue.serverTimestamp(),
    licenseExpiry,
    supportExpiry,
    updatesExpiry,
    expiryDate: licenseExpiry
  };

  return await stabilizeAndSyncEntitlement(payload);
}
