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
 * APN Booking Management - STABILIZED v3.0
 * 
 * Orchestrates the clinical intake of project missions.
 * Status Mesh: DRAFT, SUBMITTED, UNDER_REVIEW, QUOTED, ACCEPTED, REJECTED, CONVERTED
 */

export async function saveBookingRequest(data: any, actorUid?: string) {
  try {
    // 1. Rate Limiting Check
    const rateLimit = await checkRateLimit('service_booking', 5, 3600);
    if (!rateLimit.allowed) {
      throw new Error(`Security Sentinel: Please wait ${rateLimit.waitSeconds}s before initializing another request.`);
    }

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const serial = Math.floor(Math.random() * 1000000);
    const displayId = generateAPNId('BKG', serial);

    // 2. Validate Price & Service Identity
    let depositAmount = 500; 
    let confirmedCurrency = 'USD';
    let packageName = 'Custom Architecture';

    if (data.packageId) {
      const pkgDoc = await adminDb.collection('managed_content').doc(data.packageId).get();
      if (pkgDoc.exists) {
        const pkgData = pkgDoc.data() as any;
        packageName = pkgData.title;
        
        const resolved = await resolvePackagePriceServer(
          pkgData, 
          data.selectedCurrency || 'USD'
        );

        // Cap deposit at 500 or the total package price if lower
        depositAmount = Math.min(500, resolved.amount);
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

    // 3. Stabilize in Registry
    const docRef = await adminDb.collection('bookings').add(bookingPayload);

    // 4. Secondary Propagation (Optional Payment & Notifications)
    let checkoutUrl = null;
    try {
      if (data.advancePayment) {
        const session = await createBookingCheckoutSession({
          bookingId: docRef.id,
          customerEmail: data.email,
          amount: depositAmount,
          currency: confirmedCurrency,
          description: `Mission Priority Node [${packageName}]: ${data.company || data.name}`
        });
        
        if (session) {
          checkoutUrl = session.url;
          await docRef.update({ 
            stripeSessionId: session.id,
            authoritativeDeposit: depositAmount 
          });
        }
      }

      // 5. Team Notification Handshake
      const adminsSnap = await adminDb.collection('users')
        .where('roles', 'array-contains-any', ['OWNER', 'SUPER_ADMIN', 'COO', 'ADMIN'])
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

      // 6. Dispatch Email Artifact
      const legalFooter = await getLegalFooterText();
      notificationPromises.push(sendEmail(
        data.email,
        'APN WebWorks: Project Mission Initialized',
        `Greetings ${data.name},\n\nYour technical discovery request (${displayId}) has been successfully stabilized in our registry.\n\nMission: ${packageName}\nStatus: SUBMITTED\n\nA technical orchestrator will review your requirements and initialize contact within 12 business hours.${legalFooter}`
      ).catch(e => console.error('[BOOKING] Email failed:', e.message)));

      await Promise.all(notificationPromises);

    } catch (propagationError: any) {
      console.warn('[BOOKING] Propagation Warning:', propagationError.message);
    }

    // 7. Forensic Audit
    await logAuditEvent({
      actorUid: actorUid || 'guest',
      actorEmail: data.email || 'guest',
      action: 'BOOKING_STABILIZE',
      resource: 'bookings',
      resourceId: docRef.id,
      status: 'success',
      metadata: { displayId, packageName, amount: depositAmount }
    });

    return { success: true, id: docRef.id, displayId, checkoutUrl };
  } catch (error: any) {
    console.error('[BOOKING KERNEL] Critical Failure:', error.message);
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
    if (!isAuthorized) throw new Error('Unauthorized Access: Permission node PROJECTS_CREATE required.');

    const bookingRef = adminDb.collection('bookings').doc(bookingId);
    const bookingDoc = await bookingRef.get();
    if (!bookingDoc.exists) throw new Error('Booking node not resolved in registry.');
    const booking = bookingDoc.data()!;

    if (booking.status === 'CONVERTED') {
      throw new Error('This booking node has already reached its conversion terminus.');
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
          status: 'ACTIVE',
          notes: `Initialized from booking ${booking.displayId}`,
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
          updatedAt: admin.firestore.FieldValue.serverTimestamp(),
          isDeleted: false,
          displayId: generateAPNId('CL', Math.floor(Math.random() * 1000000))
        });
        clientId = clientRes.id;
      }
    }

    // 2. Initialize Project Node with 8-step context
    const projectResult = await createProjectNode({
      title: `${booking.packageName || 'New Project'}: ${booking.company}`,
      description: booking.requirements || `New project mission initiated from intake node ${booking.displayId}`,
      clientId,
      serviceId: booking.serviceId || '',
      status: 'PLANNING',
      budget: parseFloat(booking.budget) || 0,
      cost: booking.authoritativeAmount || 0,
      onboardingChecklist: {
        business_info: 'COMPLETED',
        branding_assets: booking.brandingStatus === 'ready' ? 'COMPLETED' : 'PENDING',
        infrastructure: booking.existingWebsite ? 'COMPLETED' : 'PENDING',
        required_access: 'PENDING',
        content: 'PENDING',
        requirements: 'COMPLETED'
      }
    });

    if (!projectResult.success) throw new Error(projectResult.error);

    // 3. Finalize Booking Node
    await bookingRef.update({
      status: 'CONVERTED',
      projectId: projectResult.id,
      clientId,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-admin',
      action: 'BOOKING_CONVERSION',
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

export async function updateBookingStatus(id: string, status: string, note?: string) {
  try {
    const adminUid = await getVerifiedUid();
    if (!adminUid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.PROJECTS_CREATE);
    if (!isAuthorized) throw new Error('Unauthorized');

    await adminDb.collection('bookings').doc(id).update({
      status,
      adminNote: note || null,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
