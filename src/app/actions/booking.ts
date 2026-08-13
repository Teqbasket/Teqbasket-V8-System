'use server';

import { adminDb } from '@/core/firebase/admin';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { generateAPNId } from '@/lib/id-generator';
import { checkRateLimit } from '@/lib/rate-limiter';
import { dispatchNotification } from '@/services/notifications/kernel';
import { createBookingCheckoutSession } from '@/services/billing';
import { sendEmail } from '@/services/mail';
import * as admin from 'firebase-admin';

/**
 * APN Booking Management Kernel
 * Orchestrates the clinical stabilization and propagation of service requests.
 * Enforces server-side price validation for all package nodes.
 */

export async function stabilizeBooking(data: any, actorUid?: string) {
  try {
    // 1. IP-Based Rate Limiting: 3 bookings per hour to prevent intake mesh spam
    const rateLimit = await checkRateLimit('service_booking', 3, 3600);
    if (!rateLimit.allowed) {
      throw new Error(`Security Protocol: Intake threshold reached. Try again in ${rateLimit.waitSeconds}s.`);
    }

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const serial = Math.floor(Math.random() * 1000000);
    const displayId = generateAPNId('BKG', serial);

    // 2. Authoritative Price Validation
    // Never trust browser-supplied pricing. We retrieve the deposit node from the registry.
    let depositAmount = 500; // Baseline priority deposit
    let packageName = 'Custom Discovery';

    if (data.packageId) {
      const pkgDoc = await adminDb.collection('packages').doc(data.packageId).get();
      if (pkgDoc.exists) {
        const pkgData = pkgDoc.data()!;
        packageName = pkgData.name;
        // In a complex tiered system, the deposit might be a percentage of pkgData.price
        // For current V8 mesh, we maintain a clinical 500 USD discovery deposit.
      }
    }

    const bookingPayload = {
      ...data,
      displayId,
      packageName,
      status: data.status || 'SUBMITTED',
      paymentStatus: data.advancePayment ? 'pending' : 'none',
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false,
    };

    // 3. CORE STABILIZATION: Create Booking Record
    const docRef = await adminDb.collection('bookings').add(bookingPayload);

    // 4. SECONDARY PROPAGATION: These nodes are non-blocking to the core record
    let checkoutUrl = null;
    try {
      if (data.advancePayment) {
        const session = await createBookingCheckoutSession({
          bookingId: docRef.id,
          customerEmail: data.email,
          amount: depositAmount,
          description: `Project Initiation [${packageName}]: ${data.company || data.name}`
        });
        
        if (session) {
          checkoutUrl = session.url;
          await docRef.update({ 
            stripeSessionId: session.id,
            authoritativeDeposit: depositAmount 
          });
        }
      }

      // 5. Resolve Executive Mesh for Internal Alerts
      const adminsSnap = await adminDb.collection('users')
        .where('roles', 'array-contains-any', ['OWNER', 'SUPER_ADMIN', 'COO'])
        .limit(10)
        .get();
      
      const notificationPromises = adminsSnap.docs.map(doc => 
        dispatchNotification('BOOKING_SUBMITTED', doc.id, {
          displayId,
          company: data.company,
          name: data.name,
          packageName,
          advancePayment: data.advancePayment,
          resource: 'bookings',
          resourceId: docRef.id,
          severity: data.advancePayment ? 'critical' : 'info'
        })
      );

      // 6. Client Handshake Confirmation Email
      notificationPromises.push(sendEmail(
        data.email,
        'APN WebWorks: Project Initiation Node Stabilized',
        `Greetings ${data.name},\n\nYour service request (${displayId}) for ${data.company || 'your entity'} using the ${packageName} tier has been clinically stabilized in the APN Business OS registry.\n\nTechnical discovery will initiate within 12 operational hours.\n\nRegistry ID: ${displayId}\nStatus: SUBMITTED`
      ).catch(e => console.error('[BOOKING KERNEL] Client email failed:', e.message)));

      await Promise.all(notificationPromises);

    } catch (propagationError: any) {
      console.warn('[BOOKING KERNEL] Secondary Propagation Anomaly:', propagationError.message);
    }

    // 7. Forensic Logging
    await logAuditEvent({
      actorUid: actorUid || 'anonymous-lead',
      actorEmail: data.email || 'guest',
      action: 'BOOKING_CREATE',
      resource: 'bookings',
      resourceId: docRef.id,
      status: 'success',
      metadata: { displayId, packageName, advancePayment: data.advancePayment }
    });

    return { success: true, id: docRef.id, displayId, checkoutUrl };
  } catch (error: any) {
    console.error('[BOOKING KERNEL] Critical Stabilization Error:', error);
    return { success: false, error: error.message };
  }
}
