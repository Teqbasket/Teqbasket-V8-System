import 'server-only';
/**
 * @fileOverview APN License Orchestration Kernel - READY PROTOCOL v3.5
 * 
 * Orchestrates the transition from payment confirmed to purchase entitlement.
 * Enforces technical and financial readiness before platform synchronization.
 */
import { entitlementRepo } from './entitlement-repository';
import { licenseClient } from './license-platform-client';
import { getLicenseMapping } from './license-mapping-service';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { adminDb } from '@/core/firebase/admin';
import * as admin from 'firebase-admin';
import type { PurchaseEntitlement, EntitlementStatus, EntitlementSyncStatus } from '@/types/domain';

/**
 * Technical execution of the License Platform handshake.
 */
export async function executeSyncMission(id: string) {
  try {
    const entitlement = await entitlementRepo.getById(id);
    if (!entitlement) throw new Error('Registry node resolution failure.');

    // Only sync if status is explicitly 'ready'
    if (entitlement.status !== 'ready') {
      console.log(`[LICENSE KERNEL] Sync deferred: Node ${id} status is ${entitlement.status}.`);
      return { success: true, deferred: true };
    }

    // 1. Mark as SENDING to prevent duplicate missions
    await entitlementRepo.updateSyncStatus(id, 'sending');

    const platformRes = await licenseClient.createPurchaseEntitlement({
      entitlementId: entitlement.displayId,
      internalReferenceToken: entitlement.internalReferenceToken,
      customerId: entitlement.customerId,
      customerEmail: entitlement.customerEmail,
      productId: entitlement.licensePlatformProductId,
      plan: entitlement.plan,
      licenseType: entitlement.licenseType,
      billingPeriod: entitlement.billingPeriod,
      paymentId: entitlement.paymentId
    });

    if (platformRes.success) {
      // 2. Success Handshake: Save reference ID and promote status
      await entitlementRepo.updateSyncStatus(id, 'synced', {
        referenceId: platformRes.data.id
      });

      await logAuditEvent({
        actorUid: 'system-sync',
        actorEmail: 'license-kernel@apn.com',
        action: 'LICENSE_SYNC_SUCCESS',
        resource: 'purchase_entitlements',
        resourceId: id,
        status: 'success',
        metadata: { referenceId: platformRes.data.id }
      });

      return { success: true, referenceId: platformRes.data.id };
    } else {
      throw new Error(platformRes.error);
    }
  } catch (err: any) {
    console.warn(`[LICENSE KERNEL] Platform sync interrupted for ${id}. Error: ${err.message}`);
    
    // 3. Fail-Safe: Record error and allow future retry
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
 * Common orchestration logic for stabilizing a purchase entitlement.
 */
async function stabilizeAndSyncEntitlement(payload: Omit<PurchaseEntitlement, 'id' | 'displayId' | 'createdAt' | 'updatedAt' | 'internalReferenceToken'>) {
  // --- READINESS PROTOCOL ---
  // A software project is ready for licensing only if it is COMPLETED.
  // Standard product purchases (without project link) are ready immediately.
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
    console.log(`[LICENSE KERNEL] Entitlement Stabilized: ${entitlementId} | Status: ${status}`);
  } catch (error: any) {
    console.error('[LICENSE KERNEL] Registry Stabilization Failure:', error.message);
    return { success: false, error: error.message };
  }

  // Execution Mission: Platform Synchronization (Only if READY)
  if (status === 'ready') {
    return await executeSyncMission(entitlementId);
  }

  return { success: true, status };
}

/**
 * Promotes a pending entitlement to ready upon project completion or final payment.
 * Forensicially verifies that BOTH technical and financial conditions are met.
 */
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
    const entitlement = entitlementDoc.data();

    // 1. Technical Readiness Check
    const projectDoc = await adminDb.collection('projects').doc(projectId).get();
    const project = projectDoc.data();
    const isFinished = ['COMPLETED', 'PUBLISHED', 'DOCUMENTS'].includes(project?.status);

    // 2. Financial Readiness Check
    // If the entitlement is recorded, payment is already verified (Prompt 8/9).
    // We confirm the specific entitlement record marks the payment as paid.
    const isPaid = entitlement.paymentStatus === 'paid';

    if (isFinished && isPaid) {
      console.log(`[LICENSE KERNEL] Promoting entitlement ${entitlementDoc.id} to READY for project ${projectId}`);

      await entitlementRepo.update(entitlementDoc.id, {
        status: 'ready',
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });

      await executeSyncMission(entitlementDoc.id);
    } else {
      console.log(`[LICENSE KERNEL] Promotion deferred for project ${projectId}. Finished: ${isFinished}, Paid: ${isPaid}`);
    }
  } catch (error: any) {
    console.error('[LICENSE KERNEL] Promotion Anomaly:', error.message);
  }
}

/**
 * Triggers license flow from an automated Stripe checkout session.
 */
export async function processLicenseEntitlement(stripeSession: any) {
  const meta = stripeSession.metadata;
  if (!meta || meta.licenseRequired !== 'true') return;

  const paymentId = stripeSession.payment_intent || stripeSession.id;
  const amount = (stripeSession.amount_total || 0) / 100;
  const currency = stripeSession.currency?.toUpperCase() || 'USD';
  
  const mapping = getLicenseMapping(meta.productId);
  if (!mapping) return;

  const payload: any = {
    orderId: meta.invoiceId || meta.bookingId || 'unknown',
    projectId: meta.projectId || '',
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
    licenseType: (meta.licenseType || mapping.defaultLicenseType),
    plan: meta.plan || mapping.defaultPlan,
    billingPeriod: meta.billingPeriod || (meta.licenseType === 'yearly' ? 'yearly' : 'monthly'),
    syncStatus: 'not_sent',
    createdBy: 'system-stripe-webhook',
    purchaseDate: admin.firestore.FieldValue.serverTimestamp()
  };

  await stabilizeAndSyncEntitlement(payload);
}

/**
 * Triggers license flow from a manual staff confirmation.
 */
export async function processManualLicenseEntitlement(params: {
  invoice: any;
  project?: any;
  confirmedByUid: string;
}) {
  const { invoice, project, confirmedByUid } = params;
  
  // Resolve product mapping from project serviceId or invoice metadata
  const productId = project?.serviceId || invoice.metadata?.productId;
  const mapping = getLicenseMapping(productId);
  
  if (!mapping) {
    console.log(`[LICENSE KERNEL] Manual flow: Product ${productId} is not mapped for licensing.`);
    return;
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
    licenseType: mapping.defaultLicenseType,
    plan: mapping.defaultPlan,
    billingPeriod: mapping.defaultLicenseType === 'yearly' ? 'yearly' : 'monthly',
    syncStatus: 'not_sent',
    createdBy: confirmedByUid,
    purchaseDate: admin.firestore.FieldValue.serverTimestamp()
  };

  return await stabilizeAndSyncEntitlement(payload);
}
