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
import { createProjectNode } from '@/app/actions/project-management';
import { getVerifiedUid } from '@/core/security/server-auth';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import * as admin from 'firebase-admin';

/**
 * APN Booking Management - STABILIZED v2.5
 * Handles saving, processing, and transitioning service requests into project nodes.
 */

export async function saveBookingRequest(data: any, actorUid?: string) {
  try {
    // 1. Rate Limiting Check
    const rateLimit = await checkRateLimit('service_booking', 3, 3600);
    if (!rateLimit.allowed) {
      throw new Error(`Please wait ${rateLimit.waitSeconds}s before sending another request.`);
    }

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const serial = Math.floor(Math.random() * 1000000);
    const displayId = generateAPNId('BKG', serial);

    // 2. Validate Price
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

    // 4. Secondary Updates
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

      // 5. Notify Team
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

      // 6. Send Email Confirmation
      const legalFooter = await getLegalFooterText();
      notificationPromises.push(sendEmail(
        data.email,
        'APN WebWorks: Request Received',
        `Hello ${data.name},\n\nYour request (${displayId}) for ${data.company || 'your business'} has been received.\n\nWe will review your details and get back to you soon.\n\nID: ${displayId}\nStatus: RECEIVED${legalFooter}`
      ).catch(e => console.error('[BOOKING] Email failed:', e.message)));

      await Promise.all(notificationPromises);

    } catch (propagationError: any) {
      console.warn('[BOOKING] Sync Warning:', propagationError.message);
    }

    // 7. Log Action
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

/**
 * Authoritative Mission Transition Node
 * Clinically converts an intake booking into an active project node.
 */
export async function acceptBookingMission(bookingId: string) {
  try {
    const adminUid = await getVerifiedUid();
    if (!adminUid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.PROJECTS_CREATE);
    if (!isAuthorized) throw new Error('Unauthorized Access: Permission node USERS_CREATE required.');

    const bookingRef = adminDb.collection('bookings').doc(bookingId);
    const bookingDoc = await bookingRef.get();
    if (!bookingDoc.exists) throw new Error('Booking node not resolved in registry.');
    const booking = bookingDoc.data()!;

    if (booking.status === 'PROCESSED') {
      throw new Error('This booking node has already been transitioned to a project.');
    }

    // 1. Resolve or Initialize Client Node
    let clientId = booking.clientId;
    if (!clientId) {
      const clientSnap = await adminDb.collection('clients')
        .where('email', '==', booking.email.toLowerCase())
        .limit(1)
        .get();
      
      if (!clientSnap.empty) {
        clientId = clientSnap.docs[0].id;
      } else {
        // Create new client node from booking data
        const clientRes = await adminDb.collection('clients').add({
          name: booking.name,
          company: booking.company,
          email: booking.email.toLowerCase(),
          phone: booking.phone || '',
          status: 'PLANNED',
          notes: `Initialized from booking ${booking.displayId}`,
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
          updatedAt: admin.firestore.FieldValue.serverTimestamp(),
          isDeleted: false,
          displayId: generateAPNId('CL', Math.floor(Math.random() * 1000000))
        });
        clientId = clientRes.id;
      }
    }

    // 2. Initialize Project Node
    const projectResult = await createProjectNode({
      title: `${booking.packageName || 'New Project'}: ${booking.company}`,
      description: booking.requirements || `New project mission initiated from intake node ${booking.displayId}`,
      clientId,
      serviceId: booking.serviceId || '',
      status: 'PLANNING',
      budget: parseFloat(booking.budget) || 0,
      cost: booking.authoritativeAmount || 0,
      onboardingChecklist: {
        business_info: 'COMPLETED', // We have this from the booking
        branding_assets: 'PENDING',
        infrastructure: 'PENDING',
        required_access: 'PENDING',
        content: 'PENDING',
        requirements: 'COMPLETED'
      }
    });

    if (!projectResult.success) throw new Error(projectResult.error);

    // 3. Finalize Booking Node
    await bookingRef.update({
      status: 'PROCESSED',
      projectId: projectResult.id,
      clientId,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-admin',
      action: 'BOOKING_MISSION_ACCEPTED',
      resource: 'bookings',
      resourceId: bookingId,
      status: 'success',
      metadata: { projectId: projectResult.id, displayId: booking.displayId }
    });

    return { success: true, projectId: projectResult.id };
  } catch (error: any) {
    console.error('[BOOKING KERNEL] Accept Failure:', error.message);
    return { success: false, error: error.message };
  }
}
