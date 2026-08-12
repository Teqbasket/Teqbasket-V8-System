
import { headers } from 'next/headers';
import { NextResponse } from 'next/server';
import { verifyWebhookSignature } from '@/services/billing';
import { adminDb } from '@/core/firebase/admin';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { sendEmail } from '@/services/mail';
import { finalizeInvoicePayment } from '@/app/actions/finance';
import * as admin from 'firebase-admin';

/**
 * APN Business OS - Financial Webhook Mesh
 * Clinically verifies Stripe events and synchronizes registry state.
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

  // Orchestrate Event Types
  switch (event.type) {
    case 'checkout.session.completed':
      const session = event.data.object as any;
      const nodeType = session.metadata?.nodeType;

      if (nodeType === 'BKG_ADVANCE_DEPOSIT') {
        const bookingId = session.metadata?.bookingId;
        if (bookingId) {
          const timestamp = admin.firestore.FieldValue.serverTimestamp();
          const bookingRef = adminDb.collection('bookings').doc(bookingId);
          const bookingDoc = await bookingRef.get();

          if (bookingDoc.exists) {
            const bookingData = bookingDoc.data()!;

            // 1. Stabilize Registry with Verified Payment
            await bookingRef.update({
              paymentStatus: 'succeeded',
              status: 'ACCEPTED', // Priority nodes are accepted immediately upon deposit
              paymentIntentId: session.payment_intent,
              updatedAt: timestamp
            });

            // 2. Dispatch Success Notification to Admin Mesh
            await adminDb.collection('notifications').add({
              type: 'PAYMENT_VERIFIED',
              title: 'Priority Deposit Synchronized',
              message: `Capital node verified for ${bookingData.company || bookingData.name} (${bookingData.displayId}).`,
              resource: 'bookings',
              resourceId: bookingId,
              status: 'unread',
              severity: 'success',
              createdAt: timestamp,
              updatedAt: timestamp,
              isDeleted: false
            });

            // 3. Dispatch Branded Receipt/Confirmation
            await sendEmail(
              bookingData.email,
              'APN WebWorks: Priority Node Stabilized',
              `Greetings ${bookingData.name},\n\nYour priority deposit has been verified. Your project node (${bookingData.displayId}) is now locked for immediate execution.\n\nRegistry Status: ACCEPTED\nPayment Status: VERIFIED\n\nA senior command officer will initiate technical discovery within 12 operational hours.`
            );

            // 4. Immutable Audit Log
            await logAuditEvent({
              actorUid: 'stripe-webhook',
              actorEmail: 'billing@apn.com',
              action: 'PAYMENT_VERIFY_SUCCESS',
              resource: 'bookings',
              resourceId: bookingId,
              status: 'success',
              metadata: { sessionId: session.id, amount: session.amount_total }
            });
          }
        }
      } else if (nodeType === 'INV_PAYMENT') {
        const invoiceId = session.metadata?.invoiceId;
        if (invoiceId) {
          try {
            await finalizeInvoicePayment(invoiceId, session.id, session.payment_intent);
            
            // Dispatch Receipt to Client
            const invDoc = await adminDb.collection('invoices').doc(invoiceId).get();
            const invData = invDoc.data()!;
            const clientDoc = await adminDb.collection('clients').doc(invData.clientId).get();
            const clientData = clientDoc.data();

            if (clientData?.email) {
              await sendEmail(
                clientData.email,
                `Payment Receipt: Invoice ${invData.displayId}`,
                `Greetings,\n\nWe have successfully verified your capital stabilization of ${invData.total.toLocaleString()} USD for Invoice Node ${invData.displayId}.\n\nYour digital receipt is now available in your portal under the Documents registry.\n\nThank you for choosing APN WebWorks.`
              );
            }
          } catch (e) {
            console.error('[WEBHOOK] Invoice Finalization Failed:', e);
            // Return 500 to allow Stripe to retry the handshake
            return NextResponse.json({ error: 'Registry Synchronization Failure' }, { status: 500 });
          }
        }
      }
      break;

    case 'checkout.session.expired':
      // Handle cleanup if necessary
      break;

    default:
      console.log(`[WEBHOOK MESH] Unhandled Event Type: ${event.type}`);
  }

  return NextResponse.json({ received: true });
}
