
'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { sendEmail } from '@/services/mail';
import * as admin from 'firebase-admin';

async function sendNotificationEmails(
  applicationId: string,
  applicantEmail: string,
  applicantName: string,
  jobTitle: string
) {
  const settingsDoc = await adminDb.collection('system').doc('settings').get();
  const settings = settingsDoc.data();
  const recipientEmails = settings?.notifications?.careerApps?.recipients || [];

  const applicationRef = `APN-${applicationId.substring(0, 8).toUpperCase()}`;

  try {
    await sendEmail({
      to: applicantEmail,
      subject: `Application Confirmation: ${jobTitle}`,
      html: `<p>Dear ${applicantName},</p>
             <p>Thank you for your interest in the ${jobTitle} position at APN. We have successfully received your application (Ref: ${applicationRef}).</p>
             <p>Our team will review your submission and contact you if your qualifications meet our needs.</p>
             <p>Sincerely,</p>
             <p>The APN Team</p>`,
    });
  } catch (error) {
    console.error(`[CAREER APP] Failed to send confirmation email to ${applicantEmail}`, error);
  }

  if (recipientEmails.length > 0) {
    try {
      await sendEmail({
        to: recipientEmails.join(','),
        subject: `New Application Received: ${jobTitle}`,
        html: `<p>A new application has been submitted for the ${jobTitle} position.</p>
               <p><b>Applicant:</b> ${applicantName}</p>
               <p><b>Reference:</b> ${applicationRef}</p>
               <p>Please log in to the Admin Portal to review the full application.</p>`,
      });
    } catch (error) {
      console.error(`[CAREER APP] Failed to send notification email to recipients`, error);
    }
  }
}

async function createInAppNotifications(
  applicationId: string,
  jobTitle: string,
  applicantName: string
) {
  const reviewersSnapshot = await adminDb.collection('users')
    .where('permissions', 'array-contains', APN_PERMISSIONS.RECRUITMENT_READ)
    .get();

  if (reviewersSnapshot.empty) {
    return;
  }

  const notification = {
    title: 'New Application',
    message: `A new application for ${jobTitle} from ${applicantName} is ready for review.`,
    link: `/dashboard/hr/applications/${applicationId}`,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
    read: false,
  };

  const batch = adminDb.batch();
  reviewersSnapshot.forEach(doc => {
    const userNotificationsRef = adminDb.collection('users').doc(doc.id).collection('notifications').doc();
    batch.set(userNotificationsRef, notification);
  });

  await batch.commit();
}

export async function submitApplication(applicationData: any) {
  const newApplicationRef = adminDb.collection('career-applications').doc();
  const applicationId = newApplicationRef.id;

  try {
    await newApplicationRef.set({
      ...applicationData,
      id: applicationId,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      status: 'Received',
      notificationStatus: 'pending'
    });

    await logAuditEvent('application_submitted', { applicationId, applicant: applicationData.fullName });

    await sendNotificationEmails(
      applicationId,
      applicationData.email,
      applicationData.fullName,
      applicationData.jobTitle
    );
    await createInAppNotifications(
      applicationId,
      applicationData.jobTitle,
      applicationData.fullName
    );

    await newApplicationRef.update({ notificationStatus: 'sent' });

    return { success: true, applicationId, notificationStatus: 'sent' };
  } catch (error: any) {
    console.error('[CAREER APP] Submission failed:', error);
    await newApplicationRef.update({ notificationStatus: 'failed' });
    return { success: false, error: error.message, notificationStatus: 'failed' };
  }
}

export async function retryNotifications(applicationId: string) {
    await verifyPermission(APN_PERMISSIONS.RECRUITMENT_WRITE);

    try {
        const appRef = adminDb.collection('career-applications').doc(applicationId);
        const appDoc = await appRef.get();

        if (!appDoc.exists) {
            throw new Error('Application not found');
        }

        const applicationData = appDoc.data();
        if (!applicationData) {
            throw new Error('Application data not found');
        }

        await sendNotificationEmails(
            applicationId,
            applicationData.email,
            applicationData.fullName,
            applicationData.jobTitle
        );
        await createInAppNotifications(
            applicationId,
            applicationData.jobTitle,
            applicationData.fullName
        );

        await appRef.update({ notificationStatus: 'sent' });

        return { success: true, notificationStatus: 'sent' };
    } catch (error: any) {
        console.error('[CAREER APP] Notification retry failed:', error);
        return { success: false, error: error.message, notificationStatus: 'failed' };
    }
}


export async function updateApplicationStatusAction(applicationId: string, status: string) {
    await verifyPermission(APN_PERMISSIONS.RECRUITMENT_WRITE);
    try {
        const appRef = adminDb.collection('career-applications').doc(applicationId);
        await appRef.update({ status });
        await logAuditEvent('application_status_updated', { applicationId, status });
        return { success: true };
    } catch (error: any) {
        return { success: false, error: error.message };
    }
}

export async function dispatchClarificationRequest(applicationId: string, applicantEmail: string, applicantName: string, jobTitle: string, message: string) {
    await verifyPermission(APN_PERMISSIONS.RECRUITMENT_WRITE);
    try {
        const appRef = adminDb.collection('career-applications').doc(applicationId);
        await sendEmail({
            to: applicantEmail,
            subject: `Clarification needed for your application for ${jobTitle}`,
            html: `<p>Dear ${applicantName},</p>${message}<p>Sincerely,</p><p>The APN Team</p>`,
        });
        await appRef.update({ status: 'Clarification Requested' });
        await logAuditEvent('clarification_request_sent', { applicationId });
        return { success: true };
    } catch (error: any) {
        return { success: false, error: error.message };
    }
}

export async function purgeApplicationNode(applicationId: string) {
    await verifyPermission(APN_PERMISSIONS.ADMIN);
    try {
        const appRef = adminDb.collection('career-applications').doc(applicationId);
        await appRef.delete();
        await logAuditEvent('application_purged', { applicationId });
        return { success: true };
    } catch (error: any) {
        return { success: false, error: error.message };
    }
}
