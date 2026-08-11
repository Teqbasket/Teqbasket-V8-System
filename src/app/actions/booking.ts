
'use server';

import { adminDb } from '@/core/firebase/admin';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { generateAPNId } from '@/lib/id-generator';
import { sendEmail } from '@/services/mail';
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
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false,
    };

    // 1. Create Booking Record
    const docRef = await adminDb.collection('bookings').add(bookingPayload);

    // 2. Create In-App Notification for Admin Mesh
    await adminDb.collection('notifications').add({
      type: 'BOOKING_SUBMITTED',
      title: 'New Service Request Initialized',
      message: `A new intake node (${displayId}) has been propagated by ${data.company || data.name}.`,
      resource: 'bookings',
      resourceId: docRef.id,
      status: 'unread',
      severity: 'info',
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false
    });

    // 3. Dispatch Branded Email Notifications
    const adminEmail = 'teqbasketcanada@gmail.com'; // Master Admin Node
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:9002';

    // A. Notify Ecosystem Owners
    await sendEmail(
      adminEmail,
      `APN OS: New Booking Propagation [${displayId}]`,
      `Greetings,\n\nA new clinical service request has been initialized in the ecosystem.\n\nEntity: ${data.company || 'N/A'}\nLiaison: ${data.name}\nService ID: ${data.serviceId || 'N/A'}\n\nAccess the Command Center to review this node: ${appUrl}/dashboard/bookings`
    ).catch(e => console.warn('[BOOKING KERNEL] Admin Email Alert Failed', e));

    // B. Branded Acknowledgment to Customer
    if (data.email) {
      await sendEmail(
        data.email,
        'APN WebWorks: Service Request Synchronized',
        `Greetings ${data.name},\n\nYour project initiation request has been successfully propagated to the APN Security Kernel.\n\nRegistry ID: ${displayId}\nStatus: SUBMITTED\n\nOur execution mesh is currently reviewing your parameters. A command officer will initiate a handshake within 24 operational hours.`
      ).catch(e => console.warn('[BOOKING KERNEL] Client Acknowledgment Failed', e));
    }

    // 4. High-Fidelity Forensic Logging
    await logAuditEvent({
      actorUid: actorUid || 'anonymous-lead',
      actorEmail: data.email || 'guest',
      action: 'BOOKING_CREATE',
      resource: 'bookings',
      resourceId: docRef.id,
      status: 'success',
      metadata: { displayId, company: data.company }
    });

    return { success: true, id: docRef.id, displayId };
  } catch (error: any) {
    console.error('[BOOKING KERNEL] Stabilization Error:', error);
    return { success: false, error: error.message };
  }
}
