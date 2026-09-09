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
import type { PurchaseEntitlement, EntitlementStatus, EntitlementSyncStatus } from '@/types/domain';

export async function processLicenseEntitlement(stripeSession: any) {
  const meta = stripeSession.metadata;
  if (!meta || meta.licenseRequired !== 'true') return;

  const paymentId = stripeSession.payment_intent || stripeSession.id;
  const amount = (stripeSession.amount_total || 0) / 100;
  const currency = stripeSession.currency?.toUpperCase() || 'USD';
  
  // 1. Resolve Product Mapping
  const productId = meta.productId;
  const mapping = getLicenseMapping(productId);
  
  if (!mapping) {
    console.error(`[LICENSE KERNEL] Mapping Resolution Failure: ${productId}`);
    return;
  }

  // 2. Stabilize Local Entitlement Record
  const entitlementPayload: Omit<PurchaseEntitlement, 'id' | 'displayId' | 'createdAt' | 'updatedAt' | 'internalReferenceToken'> = {
    orderId: meta.invoiceId || meta.bookingId || 'unknown',
    projectId: meta.projectId || '',
    customerId: stripeSession.customer || meta.customerId || 'unknown-entity',
    customerEmail: stripeSession.customer_email || meta.customerEmail || 'unknown-contact',
    productId: productId,
    licensePlatformProductId: mapping.licensePlatformProductId,
    productName: mapping.productName,
    paymentId: paymentId,
    paymentMethod: 'Stripe',
    paymentStatus: 'paid',
    amountPaid: amount,
    currency,
    licenseType: (meta.licenseType || mapping.defaultLicenseType) as any,
    plan: meta.plan || mapping.defaultPlan,
    billingPeriod: meta.billingPeriod || (meta.licenseType === 'yearly' ? 'yearly' : 'monthly'),
    status: 'ready' as EntitlementStatus,
    syncStatus: 'not_sent' as EntitlementSyncStatus,
    createdBy: 'system-stripe-webhook'
  };

  let entitlementId: string;
  try {
    // The repository generates the HRID and the Secure Internal Purchase Token
    entitlementId = await entitlementRepo.create(entitlementPayload);
    console.log(`[LICENSE KERNEL] Entitlement Stabilized: ${entitlementId}`);
  } catch (error: any) {
    console.error('[LICENSE KERNEL] Registry Stabilization Failure:', error.message);
    return;
  }

  // 3. Platform Synchronization Mission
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

      await logAuditEvent({
        actorUid: 'system-license',
        actorEmail: 'billing@apnwebworks.ca',
        action: 'LICENSE_ENTITLEMENT_SYNC_SUCCESS',
        resource: 'purchase_entitlements',
        resourceId: entitlementId,
        status: 'success',
        metadata: { platformRef: platformRes.data.id, productId }
      });
    } else {
      throw new Error(platformRes.error);
    }
  } catch (err: any) {
    // RESILIENCE PROTOCOL: Do not fail the payment. Mark for later retry.
    console.warn(`[LICENSE KERNEL] Platform sync interrupted for ${entitlementId}. Error: ${err.message}`);
    
    await entitlementRepo.updateSyncStatus(entitlementId, 'failed', {
      error: err.message
    });

    await logAuditEvent({
      actorUid: 'system-license',
      actorEmail: 'billing@apnwebworks.ca',
      action: 'LICENSE_ENTITLEMENT_SYNC_DEFERRED',
      resource: 'purchase_entitlements',
      resourceId: entitlementId,
      status: 'failure',
      metadata: { error: err.message, productId }
    });
  }
}
