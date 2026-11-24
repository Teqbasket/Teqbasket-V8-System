import { headers } from 'next/headers';
import { NextResponse } from 'next/server';
import { verifyWebhookSignature } from '@/services/billing';
import { adminDb } from '@/core/firebase/admin';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { sendEmail } from '@/services/mail';
import { finalizeInvoicePayment, markInvoiceAsFailed } from '@/app/actions/finance';
import { dispatchNotification } from '@/services/notifications/kernel';
import { processLicenseEntitlement, processRenewalHandshake, handleFailedRenewal } from '@/services/license-kernel';
import * as admin from 'firebase-admin';

/**
 * APN Business OS - Financial Webhook Mesh
 * Clinically verifies Stripe events and synchronizes registry state.
 * Hardened for project booking and license entitlement flows.
 */
export async function POST(request: Request) {
  const body = await request.text();
  const headerList = await headers();
  const signature = headerList.get('stripe-signature') as string;

  let event;

  try {
    event = await verifyWebhookSignature(body, signature);
  } catch (err: any) {
    console.error(`[WEBHOOK MESH] Security Verification Failed: ${err.message}`);
    return NextResponse.json({ error: 'Unauthorized Handshake' }, { status: 400 });
  }

  if (!adminDb) {
    console.error('[WEBHOOK MESH] Database Node Offline. Critical Handshake Aborted.');
    return NextResponse.json({ error: 'Infrastructure Anomaly' }, { status: 503 });
  }

  const session = event.data.object as any;
  const nodeType = session.metadata?.nodeType;

  // Orchestrate Event Types
  switch (event.type) {
    case 'checkout.session.completed':
    case 'checkout.session.async_payment_succeeded':
      if (nodeType === 'BKG_ADVANCE_DEPOSIT') {
        const bookingId = session.metadata?.bookingId;
        if (bookingId) {
          const timestamp = admin.firestore.FieldValue.serverTimestamp();
          const bookingRef = adminDb.collection('bookings').doc(bookingId);
          const bookingDoc = await bookingRef.get();

          if (bookingDoc.exists) {
            const bookingData = bookingDoc.data()!;
            
            // IDEMPOTENCY CHECK: Ensure we don't process twice
            if (bookingData.status !== 'ACCEPTED') {
              await bookingRef.update({
                paymentStatus: 'succeeded',
                status: 'ACCEPTED', 
                paymentIntentId: session.payment_intent,
                updatedAt: timestamp
              });

              // Notify Administration
              const adminsSnap = await adminDb.collection('users')
                .where('roles', 'array-contains-any', ['OWNER', 'SUPER_ADMIN', 'COO', 'ADMIN'])
                .limit(5)
                .get();

              for (const adminDoc of adminsSnap.docs) {
                await dispatchNotification('PAYMENT_VERIFIED', adminDoc.id, {
                  displayId: bookingData.displayId,
                  company: bookingData.company,
                  name: bookingData.name,
                  resource: 'bookings',
                  resourceId: bookingId,
                  severity: 'success'
                });
              }

              // Dispatched Branded Receipt Handshake
              await sendEmail(
                bookingData.email,
                'APN WebWorks: Priority Node Stabilized',
                `Greetings ${bookingData.name},\n\nYour priority deposit has been verified. Your project node (${bookingData.displayId}) is now locked for immediate execution.\n\nRegistry Status: ACCEPTED\nPayment Status: VERIFIED\n\nA senior technical orchestrator will initiate discovery within 12 operational hours.`
              );

              await logAuditEvent({
                actorUid: 'stripe-webhook',
                actorEmail: 'billing@apnwebworks.ca',
                action: 'PAYMENT_VERIFY_SUCCESS',
                resource: 'bookings',
                resourceId: bookingId,
                status: 'success',
                metadata: { sessionId: session.id, amount: session.amount_total }
              });

              // Process License Entitlement if applicable (Initial Activation)
              if (session.metadata?.licenseRequired === 'true') {
                await processLicenseEntitlement(session);
              }
            }
          }
        }
      } else if (nodeType === 'INV_PAYMENT') {
        const invoiceId = session.metadata?.invoiceId;
        const paymentAmount = (session.amount_total || 0) / 100;
        
        if (invoiceId) {
          try {
            // 1. Incremental Registry Stabilization & Receipt Generation
            const result = await finalizeInvoicePayment(invoiceId, session.id, session.payment_intent, paymentAmount);
            
            const invDoc = await adminDb.collection('invoices').doc(invoiceId).get();
            const invData = invDoc.data()!;
            const clientDoc = await adminDb.collection('clients').doc(invData.clientId).get();
            const clientData = clientDoc.data();

            // 2. Dispatch Official Receipt Handshake to Client
            if (clientData?.email) {
              await sendEmail(
                clientData.email,
                `Official Receipt: Payment for Invoice ${invData.displayId}`,
                `Greetings,\n\nThis is a clinical confirmation of your capital stabilization of ${paymentAmount.toLocaleString()} ${invData.currency} for Invoice Node ${invData.displayId}.\n\nOfficial Receipt No.: ${result.receiptId}\nRegistry Status: ${invData.status}\nRemaining Balance: ${invData.balance.toLocaleString()} ${invData.currency}\nVerification Token: ${session.id}\n\nYour official receipt artifact is now available for download in the client portal.`
              );
            }

            await logAuditEvent({
              actorUid: 'stripe-webhook',
              actorEmail: 'billing@apnwebworks.ca',
              action: 'CLIENT_PAYMENT_VERIFIED',
              resource: 'invoices',
              resourceId: invoiceId,
              status: 'success',
              metadata: { receiptId: result.receiptId, amount: paymentAmount }
            });

            // Process License Entitlement or Renewal if applicable
            if (session.metadata?.licenseRequired === 'true') {
              await processLicenseEntitlement(session);
            }

          } catch (e: any) {
            console.error('[WEBHOOK] Invoice Finalization Failed:', e.message);
            return NextResponse.json({ error: 'Registry Synchronization Failure' }, { status: 500 });
          }
        }
      }
      break;

    case 'invoice.payment_succeeded':
      const projectId = session.subscription_details?.metadata?.projectId || session.metadata?.projectId;
      if (projectId) {
        await processRenewalHandshake(projectId);
      }
      break;

    case 'invoice.payment_failed':
      const failureProjectId = session.subscription_details?.metadata?.projectId || session.metadata?.projectId;
      if (failureProjectId) {
        await handleFailedRenewal(failureProjectId, session.last_payment_error?.message || 'Renewal payment failed at gateway.');
      }
      break;

    case 'checkout.session.async_payment_failed':
    case 'checkout.session.expired':
      const failureInvoiceId = session.metadata?.invoiceId;
      if (failureInvoiceId) {
        const reason = event.type === 'checkout.session.expired' ? 'Checkout session expired.' : 'Transaction failed at gateway.';
        await markInvoiceAsFailed(failureInvoiceId, reason);
        
        // If it was a license renewal, propagate failure to platform
        const failureProjId = session.metadata?.projectId;
        if (failureProjId) {
          await handleFailedRenewal(failureProjId, reason);
        }
      }
      
      await adminDb.collection('securityEvents').add({
        type: 'PAYMENT_FAILURE',
        nodeType,
        sessionId: session.id,
        timestamp: admin.firestore.FieldValue.serverTimestamp(),
        reason: event.type,
        metadata: session.metadata
      });
      break;

    default:
      console.log(`[WEBHOOK MESH] Unhandled Event Type: ${event.type}`);
  }

  return NextResponse.json({ received: true });
}
