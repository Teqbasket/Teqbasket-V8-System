
import 'server-only';
/**
 * @fileOverview APN License Orchestration Kernel
 * 
 * ClinicalDecision Node: Manages the transition from a confirmed payment 
 * to a purchase entitlement. Synchronizes with the external License Platform.
 */
import { entitlementRepo } from './entitlement-repository';
import { licenseClient } from './license-platform-client';
import { getLicenseMapping } from './license-mapping-service';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { adminDb } from '@/core/firebase/admin';
import * as admin from 'firebase-admin';
import type { PurchaseEntitlement, EntitlementStatus, EntitlementSyncStatus } from '@/types/domain';

/**
 * Common orchestration logic for stabilizing a purchase entitlement.
 */
async function stabilizeAndSyncEntitlement(payload: Omit<PurchaseEntitlement, 'id' | 'displayId' | 'createdAt' | 'updatedAt' | 'internalReferenceToken'>) {
  let entitlementId: string;
  try {
    entitlementId = await entitlementRepo.create(payload);
    console.log(`[LICENSE KERNEL] Entitlement Stabilized: ${entitlementId}`);
  } catch (error: any) {
    console.error('[LICENSE KERNEL] Registry Stabilization Failure:', error.message);
    return { success: false, error: error.message };
  }

  // Execution Mission: Platform Synchronization
  try {
    const entitlement = await entitlementRepo.getById(entitlementId);
    if (!entitlement) throw new Error('Registry node resolution failure.');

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
      await entitlementRepo.updateSyncStatus(entitlementId, 'synced', {
        referenceId: platformRes.data.id
      });

      return { success: true, referenceId: platformRes.data.id };
    } else {
      throw new Error(platformRes.error);
    }
  } catch (err: any) {
    console.warn(`[LICENSE KERNEL] Platform sync interrupted for ${entitlementId}. Error: ${err.message}`);
    await entitlementRepo.updateSyncStatus(entitlementId, 'failed', { error: err.message });
    return { success: true, deferred: true, error: err.message };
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
    status: 'ready',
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
    status: 'ready',
    syncStatus: 'not_sent',
    createdBy: confirmedByUid,
    purchaseDate: admin.firestore.FieldValue.serverTimestamp()
  };

  return await stabilizeAndSyncEntitlement(payload);
}
