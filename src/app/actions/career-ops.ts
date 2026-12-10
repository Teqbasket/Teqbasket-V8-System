'use server';

import { adminDb } from '@/core/firebase/admin';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { generateAPNId } from '@/lib/id-generator';
import { checkRateLimit } from '@/lib/rate-limiter';
import { dispatchNotification } from '@/services/notifications/kernel';
import { sendEmail } from '@/services/mail';
import { getLegalFooterHtml } from '@/lib/legal-mesh';
import { getVerifiedUid } from '@/core/security/server-auth';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import * as admin from 'firebase-admin';
import crypto from 'crypto';
import type { JobApplication, ApplicationStatus, ApplicationActivity } from '@/types/domain';

/**
 * APN Career Operations Kernel - STABILIZED v3.0
 * 
 * Orchestrates clinical ingestion and management of candidate nodes.
 * Features: Rate Limiting, Registry Stabilization, Multi-channel Dispatch, 
 * and Administrative Audit Mesh.
 */

export async function submitJobApplication(data: any) {
  try {
    // 1. Logic Node: Security Throttling
    const rateLimit = await checkRateLimit('career_application', 3, 3600);
    if (!rateLimit.allowed) {
      throw new Error(`Security Sentinel: Request threshold reached. Please retry in ${rateLimit.waitSeconds}s.`);
    }

    if (!adminDb) throw new Error('Registry gateway offline.');

    // 2. Logic Node: Verification of Mandatory Registry Links
    if (!data.vacancyId) throw new Error('Identity Mesh Violation: Missing target vacancy link.');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const serial = Math.floor(Math.random() * 1000000);
    const displayId = generateAPNId('DOC', serial).replace('DOC', 'APP'); // APP for Application

    const initialActivity: ApplicationActivity = {
      id: crypto.randomUUID(),
      action: 'APPLICATION_SUBMITTED',
      status: 'PENDING',
      timestamp: admin.firestore.Timestamp.now(),
      actorUid: 'guest-candidate',
      actorEmail: data.email,
      note: 'Candidate initialized technical ingestion mesh.'
    };

    // 3. Registry Stabilization
    const applicationPayload: any = {
      vacancyId: data.vacancyId,
      vacancyTitle: data.vacancyTitle,
      name: data.name,
      email: data.email?.toLowerCase().trim(),
      phone: data.phone,
      location: data.location,
      workMode: data.workMode,
      experience: data.experience,
      skills: Array.isArray(data.skills) ? data.skills : (data.skills?.split(',').map((s: string) => s.trim()).filter(Boolean) || []),
      history: data.history,
      education: data.education,
      links: {
        portfolio: data.portfolioUrl || null,
        github: data.githubUrl || null,
        linkedin: data.linkedinUrl || null
      },
      resumeUrl: data.resumeUrl,
      resumeName: data.resumeName || 'resume.pdf',
      coverLetter: data.coverLetter || '',
      responses: data.responses || {},
      screeningResponses: data.screeningResponses || {},
      screeningResult: {
        passed: data.screeningPassed ?? true,
        timestamp
      },
      consent: {
        ...data.consent,
        timestamp
      },
      displayId,
      status: 'PENDING',
      activity: [initialActivity],
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false
    };

    const docRef = await adminDb.collection('job_applications').add(applicationPayload);

    // 4. Secondary Propagation (Internal Alerts)
    const adminsSnap = await adminDb.collection('users')
      .where('roles', 'array-contains-any', ['OWNER', 'SUPER_ADMIN', 'ADMIN', 'COO'])
      .limit(5)
      .get();

    const alertPromises = adminsSnap.docs.map(doc => 
      dispatchNotification('CHAT_MESSAGE', doc.id, {
        title: 'New Career Application',
        senderName: 'Recruitment Mesh',
        channelName: 'APN Careers',
        message: `New candidate node (${displayId}) stabilized for role: ${data.vacancyTitle}.`,
        resource: 'job_applications',
        resourceId: docRef.id,
        severity: 'info'
      })
    );

    // 5. Branded Handshake Dispatch (Candidate)
    const legalFooter = await getLegalFooterHtml();
    const emailBody = `
      <div style="background-color: #F8FAFC; padding: 40px; font-family: sans-serif;">
        <div style="max-width: 600px; margin: 0 auto; background-color: #FFFFFF; border-radius: 24px; overflow: hidden; border: 1px solid #E2E8F0; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">
          <div style="background-color: #082A52; padding: 32px; text-align: center;">
            <h1 style="color: #FFFFFF; margin: 0; font-size: 20px; text-transform: uppercase; letter-spacing: 0.1em;">APN WebWorks</h1>
          </div>
          <div style="padding: 40px;">
            <p style="color: #0DAFBE; font-size: 10px; font-weight: 900; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 8px;">Technical Ingestion Verified</p>
            <h2 style="color: #082A52; font-size: 22px; margin-top: 0;">Application Stabilized</h2>
            <p style="color: #475569; font-size: 16px; line-height: 1.6;">Greetings ${data.name}, your technical profile for <strong>${data.vacancyTitle}</strong> has been forensicially synchronized with our recruitment registry.</p>
            
            <div style="background-color: #F1F5F9; border-radius: 16px; padding: 24px; margin: 32px 0;">
               <p style="color: #64748B; font-size: 10px; font-weight: 800; text-transform: uppercase; margin: 0 0 4px 0;">Registry Node ID</p>
               <p style="color: #082A52; font-family: monospace; font-size: 14px; font-weight: 700; margin: 0;">${displayId}</p>
            </div>

            <p style="color: #64748B; font-size: 13px;">Our orchestrators will review your professional history. You will receive an update once the review node reaches its terminus.</p>
          </div>
          <div style="padding: 32px; border-top: 1px solid #E2E8F0; background-color: #F8FAFC; text-align: center;">
             ${legalFooter}
          </div>
        </div>
      </div>
    `;

    await sendEmail(data.email, `Application Stabilized: ${data.vacancyTitle}`, `Greetings ${data.name}, your application has been received. Registry ID: ${displayId}`, emailBody);

    // 6. Forensic Audit
    await logAuditEvent({
      actorUid: 'guest-candidate',
      actorEmail: data.email,
      action: 'CAREER_APPLICATION_SUBMIT',
      resource: 'job_applications',
      resourceId: docRef.id,
      status: 'success',
      metadata: { displayId, vacancyId: data.vacancyId, screeningPassed: data.screeningPassed }
    });

    await Promise.all(alertPromises);

    return { success: true, displayId };
  } catch (error: any) {
    console.error('[CAREER KERNEL] Submission failure:', error.message);
    return { success: false, error: error.message };
  }
}

/**
 * ADMINISTRATIVE OPS: Update Application Status
 * Orchestrates clinical state transitions and archives the action in the activity ledger.
 */
export async function updateApplicationStatusAction(applicationId: string, status: ApplicationStatus, note?: string) {
  try {
    const adminUid = await getVerifiedUid();
    if (!adminUid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.CMS_MANAGE);
    if (!isAuthorized) throw new Error('Unauthorized');

    const adminUser = await adminDb.collection('users').doc(adminUid).get();
    const adminEmail = adminUser.data()?.email || 'system-admin';

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const now = admin.firestore.Timestamp.now();

    const activity: ApplicationActivity = {
      id: crypto.randomUUID(),
      action: `STATUS_UPDATE_${status}`,
      status,
      timestamp: now,
      actorUid: adminUid,
      actorEmail: adminEmail,
      note: note || `Status transitioned to ${status}.`
    };

    await adminDb.collection('job_applications').doc(applicationId).update({
      status,
      activity: admin.firestore.FieldValue.arrayUnion(activity),
      updatedAt: timestamp
    });

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: adminEmail,
      action: 'CAREER_APPLICATION_STATUS_UPDATE',
      resource: 'job_applications',
      resourceId: applicationId,
      status: 'success',
      metadata: { newStatus: status }
    });

    return { success: true };
  } catch (error: any) {
    console.error('[CAREER KERNEL] Status Update failure:', error.message);
    return { success: false, error: error.message };
  }
}

/**
 * ADMINISTRATIVE OPS: Dispatch Clarification Request
 */
export async function dispatchClarificationRequest(applicationId: string, message: string) {
  try {
    const adminUid = await getVerifiedUid();
    if (!adminUid) throw new Error('Unauthenticated');

    const appRef = adminDb.collection('job_applications').doc(applicationId);
    const appDoc = await appRef.get();
    if (!appDoc.exists) throw new Error('Application node not found.');
    const app = appDoc.data() as JobApplication;

    const adminUser = await adminDb.collection('users').doc(adminUid).get();
    const adminEmail = adminUser.data()?.email || 'system-admin';

    const timestamp = admin.firestore.FieldValue.serverTimestamp();

    // 1. Update Activity Ledger
    const activity: ApplicationActivity = {
      id: crypto.randomUUID(),
      action: 'CLARIFICATION_REQUESTED',
      status: app.status,
      timestamp: admin.firestore.Timestamp.now(),
      actorUid: adminUid,
      actorEmail: adminEmail,
      note: `Inquiry dispatched: ${message}`
    };

    await appRef.update({
      activity: admin.firestore.FieldValue.arrayUnion(activity),
      updatedAt: timestamp
    });

    // 2. Dispatch Handshake (Email)
    const legalFooter = await getLegalFooterHtml();
    const emailBody = `
      <div style="font-family: sans-serif; padding: 20px; line-height: 1.6;">
        <h2 style="color: #082A52;">Inquiry: ${app.vacancyTitle}</h2>
        <p>Greetings ${app.name},</p>
        <p>Our orchestrators are reviewing your profile (${app.displayId}) and require additional technical context:</p>
        <div style="background-color: #F1F5F9; padding: 20px; border-radius: 12px; margin: 20px 0; border-left: 4px solid #0DAFBE;">
           <p style="margin: 0; font-weight: 500;">${message}</p>
        </div>
        <p>Please reply to this email node to provide the requested details.</p>
        ${legalFooter}
      </div>
    `;

    await sendEmail(app.email, `Inquiry: Your Application for ${app.vacancyTitle}`, `Greetings ${app.name}, our team has a question regarding your application.`, emailBody);

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function purgeApplicationNode(id: string) {
  try {
    const adminUid = await getVerifiedUid();
    if (!adminUid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.CMS_MANAGE);
    if (!isAuthorized) throw new Error('Unauthorized');

    await adminDb.collection('job_applications').doc(id).update({
      isDeleted: true,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
