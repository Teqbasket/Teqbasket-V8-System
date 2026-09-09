import 'server-only';
/**
 * @fileOverview APN License Orchestration Kernel - READY PROTOCOL v4.0
 * 
 * Orchestrates the transition from payment confirmed to purchase entitlement.
 * Enforces technical and financial readiness before platform synchronization.
 */
import { entitlementRepo } from './entitlement-repository';
import { licenseClient } from './license-platform-client';
import { getLicenseMapping } from './license-mapping-service';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { adminDb } from '@/core/firebase/admin';
import { sendEmail } from './mail';
import { getLegalFooterText } from '@/lib/legal-mesh';
import * as admin from 'firebase-admin';
import type { PurchaseEntitlement, EntitlementStatus, EntitlementSyncStatus } from '@/types/domain';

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
 * PROMPT 12: Ensure the platform receives exactly the required claim data.
 */
export async function executeSyncMission(id: string) {
  try {
    const entitlement = await entitlementRepo.getById(id);
    if (!entitlement) throw new Error('Registry node resolution failure.');

    if (entitlement.status !== 'ready') {
      return { success: true, deferred: true };
    }

    await entitlementRepo.updateSyncStatus(id, 'sending');

    // --- PROMPT 12: DATA CLAIM PAYLOAD ---
    // Mapping internal registry nodes to platform verification fields.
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
      businessOsReferenceId: entitlement.id // Internal unique GUID for reverse lookups
    };

    const platformRes = await licenseClient.createPurchaseEntitlement(claimPayload);

    if (platformRes.success) {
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

      await dispatchLicenseActivationEmail(entitlement);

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
 * Common orchestration logic for stabilizing a purchase entitlement.
 */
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

/**
 * Promotes a pending entitlement to ready upon project completion or final payment.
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
  const productId = project?.serviceId || invoice.metadata?.productId;
  const mapping = getLicenseMapping(productId);
  
  if (!mapping) return;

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
