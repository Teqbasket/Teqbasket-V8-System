
'use server';

import { adminDb } from '@/core/firebase/admin';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { generateAPNId } from '@/lib/id-generator';
import { sendEmail } from '@/services/mail';
import { createBookingCheckoutSession } from '@/services/billing';
import * as admin from 'firebase-admin';

/**
 * APN Booking Management Kernel
 * Orchestrates the clinical stabilization and propagation of service requests.
 */

export async function stabilizeBooking(data: any, actorUid?: string) {
  try {
    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const serial = Math.floor(Math.random() * 1000000);
    const displayId = generateAPNId('BKG', serial);

    const bookingPayload = {
      ...data,
      displayId,
      status: data.status || 'SUBMITTED',
      paymentStatus: data.advancePayment ? 'pending' : 'none',
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false,
    };

    // 1. Create Booking Record
    const docRef = await adminDb.collection('bookings').add(bookingPayload);

    // 2. Initialize Optional Payment Handshake
    let checkoutUrl = null;
    if (data.advancePayment) {
      const session = await createBookingCheckoutSession({
        bookingId: docRef.id,
        customerEmail: data.email,
        amount: 500, // Priority deposit
        description: `Project Initiation: ${data.company || data.name}`
      });
      
      if (session) {
        checkoutUrl = session.url;
        await docRef.update({ stripeSessionId: session.id });
      }
    }

    // 3. Create In-App Notification for Admin Mesh
    await adminDb.collection('notifications').add({
      type: 'BOOKING_SUBMITTED',
      title: 'New Service Request Initialized',
      message: `A new intake node (${displayId}) has been propagated by ${data.company || data.name}. ${data.advancePayment ? '[PRIORITY DEPOSIT PENDING]' : ''}`,
      resource: 'bookings',
      resourceId: docRef.id,
      status: 'unread',
      severity: data.advancePayment ? 'critical' : 'info',
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false
    });

    // 4. Dispatch Branded Email Notifications
    const adminEmail = 'teqbasketcanada@gmail.com'; 
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:9002';

    await sendEmail(
      adminEmail,
      `APN OS: New Booking Propagation [${displayId}]`,
      `Greetings,\n\nA new clinical service request has been initialized.\n\nEntity: ${data.company || 'N/A'}\nLiaison: ${data.name}\nPriority: ${data.advancePayment ? 'YES' : 'NORMAL'}\n\nReview Registry Node: ${appUrl}/dashboard/bookings`
    ).catch(e => console.warn('[BOOKING KERNEL] Admin Alert Failed', e));

    if (data.email && !data.advancePayment) {
      // Send standard acknowledgment only if not redirecting to Stripe
      await sendEmail(
        data.email,
        'APN WebWorks: Service Request Synchronized',
        `Greetings ${data.name},\n\nYour project initiation request (${displayId}) has been propagated to the APN Security Kernel.\n\nOur execution mesh is currently reviewing your parameters.`
      ).catch(e => console.warn('[BOOKING KERNEL] Client Acknowledgment Failed', e));
    }

    // 5. Forensic Logging
    await logAuditEvent({
      actorUid: actorUid || 'anonymous-lead',
      actorEmail: data.email || 'guest',
      action: 'BOOKING_CREATE',
      resource: 'bookings',
      resourceId: docRef.id,
      status: 'success',
      metadata: { displayId, advancePayment: data.advancePayment }
    });

    return { success: true, id: docRef.id, displayId, checkoutUrl };
  } catch (error: any) {
    console.error('[BOOKING KERNEL] Stabilization Error:', error);
    return { success: false, error: error.message };
  }
}
