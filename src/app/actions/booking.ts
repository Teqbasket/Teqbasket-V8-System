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
 * Handles the saving and processing of service requests.
 */

export async function saveBookingRequest(data: any, actorUid?: string) {
  try {
    // 1. IP-Based Rate Limiting: 3 bookings per hour
    const rateLimit = await checkRateLimit('service_booking', 3, 3600);
    if (!rateLimit.allowed) {
      throw new Error(`System Alert: Too many requests. Try again in ${rateLimit.waitSeconds}s.`);
    }

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const serial = Math.floor(Math.random() * 1000000);
    const displayId = generateAPNId('BKG', serial);

    // 2. PRICE VALIDATION
    let depositAmount = 500; 
    let confirmedCurrency = 'USD';
    let packageName = 'Custom Plan';

    if (data.packageId) {
      const pkgDoc = await adminDb.collection('managed_content').doc(data.packageId).get();
      if (pkgDoc.exists) {
        const pkgData = pkgDoc.data() as any;
        packageName = pkgData.title;
        
        const resolved = await resolvePackagePriceServer(
          pkgData, 
          data.selectedCurrency || 'USD'
        );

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

    // 3. Save to Database
    const docRef = await adminDb.collection('bookings').add(bookingPayload);

    // 4. SECONDARY UPDATES
    let checkoutUrl = null;
    try {
      if (data.advancePayment) {
        const session = await createBookingCheckoutSession({
          bookingId: docRef.id,
          customerEmail: data.email,
          amount: depositAmount,
          currency: confirmedCurrency,
          description: `Project Start [${packageName}]: ${data.company || data.name}`
        });
        
        if (session) {
          checkoutUrl = session.url;
          await docRef.update({ 
            stripeSessionId: session.id,
            authoritativeDeposit: depositAmount 
          });
        }
      }

      // 5. Notify Admins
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

      // 6. Send Confirmation Email
      const legalFooter = await getLegalFooterText();
      notificationPromises.push(sendEmail(
        data.email,
        'APN WebWorks: Project Request Received',
        `Hello ${data.name},\n\nYour project request (${displayId}) for ${data.company || 'your business'} has been received.\n\nWe will review your details and get back to you within 12 hours.\n\nID: ${displayId}\nStatus: RECEIVED${legalFooter}`
      ).catch(e => console.error('[BOOKING] Client email failed:', e.message)));

      await Promise.all(notificationPromises);

    } catch (propagationError: any) {
      console.warn('[BOOKING] Update Anomaly:', propagationError.message);
    }

    // 7. Audit Log
    await logAuditEvent({
      actorUid: actorUid || 'guest',
      actorEmail: data.email || 'guest',
      action: 'BOOKING_CREATE',
      resource: 'bookings',
      resourceId: docRef.id,
      status: 'success',
      metadata: { displayId, packageName, amount: depositAmount }
    });

    return { success: true, id: docRef.id, displayId, checkoutUrl };
  } catch (error: any) {
    console.error('[BOOKING] Error:', error);
    return { success: false, error: error.message };
  }
}