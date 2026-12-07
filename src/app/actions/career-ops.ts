
'use server';

import { adminDb } from '@/core/firebase/admin';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { generateAPNId } from '@/lib/id-generator';
import { checkRateLimit } from '@/lib/rate-limiter';
import { dispatchNotification } from '@/services/notifications/kernel';
import { sendEmail } from '@/services/mail';
import { getLegalFooterHtml } from '@/lib/legal-mesh';
import * as admin from 'firebase-admin';
import type { JobApplication } from '@/types/domain';

/**
 * APN Career Operations Kernel - STABILIZED v2.0
 * 
 * Orchestrates clinical ingestion of candidate nodes into Firestore.
 * Features: Rate Limiting, Registry Stabilization, and Multi-channel Dispatch.
 * HARDENED: Secured for private artifact storage and executive review.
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

    // 3. Registry Stabilization
    // Capturing vacancy ID, applicant details, answers, screening results, file metadata, consent, and status.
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
