
'use server';

import { adminDb } from '@/core/firebase/admin';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { generateAPNId } from '@/lib/id-generator';
import { checkRateLimit } from '@/lib/rate-limiter';
import { dispatchNotification } from '@/services/notifications/kernel';
import { createBookingCheckoutSession } from '@/services/billing';
import { sendEmail } from '@/services/mail';
import { resolvePackagePriceServer } from '@/services/pricing-service';
import { getLegalFooterText, getLegalFooterHtml } from '@/lib/legal-mesh';
import { createProjectNode } from '@/app/actions/project-management';
import { getVerifiedUid } from '@/core/security/server-auth';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { getLicenseMapping } from '@/services/license-mapping-service';
import * as admin from 'firebase-admin';
import { format } from 'date-fns';

/**
 * APN Booking Management - STABILIZED v9.1
 * 
 * Orchestrates the clinical intake of project missions with branded notifications.
 * UPDATED: Forensic resolution of Add-On price overrides during stabilization.
 */

export async function saveBookingRequest(data: any, actorUid?: string) {
  try {
    // 1. Rate Limiting Check
    const rateLimit = await checkRateLimit('service_booking', 5, 3600);
    if (!rateLimit.allowed) {
      throw new Error(`Security Sentinel: Please wait ${rateLimit.waitSeconds}s before initializing another request.`);
    }

    if (!adminDb) throw new Error('Registry gateway offline.');

    // 2. COMPLIANCE SENTINEL: Enforce mandatory legal consent mesh
    if (!data.consent?.agreement || !data.consent?.privacy || !data.consent?.terms || !data.consent?.cookies) {
      throw new Error('Compliance Violation: All mandatory legal consents must be established before mission stabilization.');
    }

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const serial = Math.floor(Math.random() * 1000000);
    const displayId = generateAPNId('BKG', serial);

    // 3. Validate Price & Service Identity
    let confirmedCurrency = 'USD';
    let packageName = 'Custom Architecture';
    let pkgData: any = null;
    let basePriceResolved = 0;

    if (data.packageId) {
      const pkgDoc = await adminDb.collection('managed_content').doc(data.packageId).get();
      if (pkgDoc.exists) {
        pkgData = pkgDoc.data() as any;
        packageName = pkgData.title;
        
        const resolved = await resolvePackagePriceServer(
          pkgData, 
          data.selectedCurrency || 'USD'
        );

        basePriceResolved = resolved.amount;
        confirmedCurrency = resolved.currency;
      }
    }

    // --- ADD-ON CAPITAL RESOLUTION ---
    let addOnsTotal = 0;
    const resolvedAddOns: any[] = [];

    if (data.selectedAddOnIds && data.selectedAddOnIds.length > 0) {
       // Batch fetch all selected addon registry nodes
       const addOnSnap = await adminDb.collection('managed_content')
         .where(admin.firestore.FieldPath.documentId(), 'in', data.selectedAddOnIds)
         .get();
       
       addOnSnap.docs.forEach(doc => {
          const addonData = doc.data();
          const override = pkgData?.metadata?.addOnPriceOverrides?.[doc.id];
          const price = override ? parseFloat(override.toString()) : (parseFloat(addonData.metadata?.basePrice?.toString() || '0') || 0);
          
          addOnsTotal += price;
          resolvedAddOns.push({
             id: doc.id,
             title: addonData.title,
             stabilizedPrice: price
          });
       });
    }

    const totalProjectValue = basePriceResolved + addOnsTotal;
    const depositAmount = Math.min(500, totalProjectValue); 

    const bookingPayload = {
      ...data,
      displayId,
      packageName,
      status: data.status || 'SUBMITTED',
      paymentStatus: data.advancePayment ? 'pending' : 'none',
      authoritativeAmount: depositAmount, // The amount for Stripe
      authoritativeCurrency: confirmedCurrency,
      authoritativeTotal: totalProjectValue, // Dynamic Total
      resolvedAddOns, // Archived for forensic ledger
      legalConsent: {
        ...data.consent,
        stabilizedAt: timestamp,
        schemaVersion: '1.0'
      },
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false,
    };

    // 4. Stabilize in Registry
    const docRef = await adminDb.collection('bookings').add(bookingPayload);

    // 5. Secondary Propagation (Optional Payment & Notifications)
    let checkoutUrl = null;
    try {
      if (data.advancePayment) {
        // Resolve License Metadata if applicable
        const mapping = getLicenseMapping(data.packageId);
        const licenseMetadata = mapping ? {
          productId: data.packageId,
          licenseType: data.licenseType || mapping.defaultLicenseType,
          plan: data.plan || mapping.defaultPlan,
          billingPeriod: data.licenseType === 'yearly' ? 'yearly' : 'monthly'
        } : undefined;

        const session = await createBookingCheckoutSession({
          bookingId: docRef.id,
          customerEmail: data.email,
          amount: depositAmount,
          currency: confirmedCurrency,
          description: `Mission Priority Node [${packageName}]: ${data.company || data.name}`,
          licenseMetadata
        });
        
        if (session) {
          checkoutUrl = session.url;
          await docRef.update({ 
            stripeSessionId: session.id,
            authoritativeDeposit: depositAmount 
          });
        }
      }

      // 6. Team Notification Handshake (Admins/Owners)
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

      // 7. Branded Customer Acknowledgment Dispatch
      const legalFooterHtml = await getLegalFooterHtml();
      const brandingDoc = await adminDb.collection('managed_content').doc('branding-configuration').get();
      const branding = brandingDoc.data();
      const logoUrl = branding?.logoPrimary || null;

      const emailHtml = `
        <div style="background-color: #F8FAFC; padding: 40px; font-family: sans-serif;">
          <div style="max-width: 600px; margin: 0 auto; background-color: #FFFFFF; border-radius: 24px; overflow: hidden; border: 1px solid #E2E8F0; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">
            <div style="background-color: #082A52; padding: 32px; text-align: center;">
              ${logoUrl ? `<img src="${logoUrl}" height="40" alt="APN" />` : '<h1 style="color: #FFFFFF; margin: 0; font-size: 24px;">APN WebWorks</h1>'}
            </div>
            <div style="padding: 40px;">
              <p style="color: #0DAFBE; font-size: 12px; font-weight: 900; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 8px;">Project Discovery Initialized</p>
              <h2 style="color: #082A52; font-size: 24px; margin-top: 0;">Greetings ${data.name},</h2>
              <p style="color: #475569; font-size: 16px; line-height: 1.6;">Your technical discovery request has been successfully stabilized in our registry. Our orchestrators are reviewing your requirements to engineer the optimal production path.</p>
              
              <div style="background-color: #F1F5F9; border-radius: 16px; padding: 24px; margin: 32px 0;">
                <table style="width: 100%; border-collapse: collapse;">
                  <tr>
                    <td style="color: #64748B; font-size: 10px; font-weight: 800; text-transform: uppercase; padding-bottom: 4px;">Registry ID</td>
                    <td style="color: #64748B; font-size: 10px; font-weight: 800; text-transform: uppercase; padding-bottom: 4px; text-align: right;">Status</td>
                  </tr>
                  <tr>
                    <td style="color: #082A52; font-weight: 700; font-family: monospace;">${displayId}</td>
                    <td style="color: #0dafbe; font-weight: 700; text-align: right;">SUBMITTED</td>
                  </tr>
                </table>
              </div>
            </div>
            <div style="padding: 32px; border-top: 1px solid #E2E8F0; background-color: #F8FAFC;">
              ${legalFooterHtml}
            </div>
          </div>
        </div>
      `;

      await Promise.all(notificationPromises);

    } catch (propagationError: any) {
      console.warn('[BOOKING] Propagation Warning:', propagationError.message);
    }

    // 8. Forensic Audit
    await logAuditEvent({
      actorUid: actorUid || 'guest',
      actorEmail: data.email || 'guest',
      action: 'BOOKING_STABILIZE',
      resource: 'bookings',
      resourceId: docRef.id,
      status: 'success',
      metadata: { displayId, packageName, totalValue: totalProjectValue, deposit: depositAmount }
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

    // 2. Initialize Project Node
    const projectResult = await createProjectNode({
      title: `${booking.packageName || 'New Project'}: ${booking.company}`,
      description: booking.requirements || `New project mission initiated from intake node ${booking.displayId}`,
      clientId,
      serviceId: booking.serviceId || '',
      status: 'PLANNING',
      budget: parseFloat(booking.budget) || 0,
      cost: booking.authoritativeTotal || 0, // Transfer full agreed value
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
