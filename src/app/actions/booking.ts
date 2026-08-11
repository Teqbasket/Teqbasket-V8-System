'use server';

import { adminDb } from '@/core/firebase/admin';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { generateAPNId } from '@/lib/id-generator';
import * as admin from 'firebase-admin';

/**
 * APN Booking Management Kernel
 * Orchestrates the clinical stabilization of service requests.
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

    const docRef = await adminDb.collection('bookings').add(bookingPayload);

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
