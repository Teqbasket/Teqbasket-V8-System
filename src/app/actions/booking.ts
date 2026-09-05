'use server';

import { adminDb } from '@/core/firebase/admin';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { generateAPNId } from '@/lib/id-generator';
import { checkRateLimit } from '@/lib/rate-limiter';
import { dispatchNotification } from '@/services/notifications/kernel';
import { createBookingCheckoutSession } from '@/services/billing';
import { sendEmail } from '@/services/mail';
import { resolvePackagePriceServer } from '@/services/pricing-service';
import { getLegalFooterText } from '@/lib/legal-mesh';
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

    // 2. AUTHORITATIVE PRICE VALIDATION (Zero-Trust)
    // We do not trust the amount from the browser. We resolve it strictly on the server.
    let depositAmount = 500; // Baseline priority deposit (Global fallback)
    let confirmedCurrency = 'USD';
    let packageName = 'Custom Discovery';

    if (data.packageId) {
      const pkgDoc = await adminDb.collection('managed_content').doc(data.packageId).get();
      if (pkgDoc.exists) {
        const pkgData = pkgDoc.data() as any;
        packageName = pkgData.title;
        
        // Resolve the authoritative price for the requested currency/region
        const resolved = await resolvePackagePriceServer(
          pkgData, 
          data.selectedCurrency || 'USD'
        );

        // Standard Discovery Deposit Protocol:
        // In this V8 Mesh, the deposit is fixed at 500 (or resolved equivalent)
        // Future: Could be a % of resolved.amount
        depositAmount = resolved.amount > 500 ? 500 : resolved.amount;
        confirmedCurrency = resolved.currency;
      }
    }

    const bookingPayload = {
      ...data,
      displayId,
      packageName,
      status: data.status || 'SUBMITTED',
      paymentStatus: data.advancePayment ? 'pending' : 'none',
      authoritativeAmount: depositAmount,
      authoritativeCurrency: confirmedCurrency,
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false,
    };

    // 3. CORE STABILIZATION: Create Booking Registry Record
    const docRef = await adminDb.collection('bookings').add(bookingPayload);

    // 4. SECONDARY PROPAGATION: These nodes are non-blocking to the core record
    let checkoutUrl = null;
    try {
      if (data.advancePayment) {
        const session = await createBookingCheckoutSession({
          bookingId: docRef.id,
          customerEmail: data.email,
          amount: depositAmount,
          currency: confirmedCurrency,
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
      const legalFooter = await getLegalFooterText();
      notificationPromises.push(sendEmail(
        data.email,
        'APN WebWorks: Project Initiation Node Stabilized',
        `Greetings ${data.name},\n\nYour service request (${displayId}) for ${data.company || 'your entity'} using the ${packageName} tier has been clinically stabilized in the APN Business OS registry.\n\nTechnical discovery will initiate within 12 operational hours.\n\nRegistry ID: ${displayId}\nStatus: SUBMITTED${legalFooter}`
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
      metadata: { displayId, packageName, authoritativeCurrency: confirmedCurrency, amount: depositAmount }
    });

    return { success: true, id: docRef.id, displayId, checkoutUrl };
  } catch (error: any) {
    console.error('[BOOKING KERNEL] Critical Stabilization Error:', error);
    return { success: false, error: error.message };
  }
}
