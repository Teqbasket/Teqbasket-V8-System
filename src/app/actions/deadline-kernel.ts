
'use server';

import { adminDb } from '@/core/firebase/admin';
import { sendEmail } from '@/services/mail';
import { logAuditEvent } from '@/core/security/audit-kernel';
import * as admin from 'firebase-admin';
import { differenceInDays, startOfDay } from 'date-fns';

/**
 * APN Deadline Intelligence Kernel
 * 
 * Clinically evaluates all production target dates and propagates 
 * multi-channel alerts based on a standardized priority schedule.
 */

const DEADLINE_SCHEDULE = [14, 7, 3, 1, 0]; // Days before due

export async function synchronizeDeadlineMesh(adminUid: string) {
  try {
    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const now = startOfDay(new Date());

    // 1. Fetch all Active production nodes
    const projectsSnap = await adminDb.collection('projects')
      .where('status', 'not-in', ['COMPLETED', 'PUBLISHED', 'CANCELLED', 'ARCHIVED'])
      .where('isDeleted', '==', false)
      .get();

    let notificationCount = 0;

    for (const projectDoc of projectsSnap.docs) {
      const project = projectDoc.data();
      if (!project.targetDate) continue;

      const targetDate = (project.targetDate as admin.firestore.Timestamp).toDate();
      const daysRemaining = differenceInDays(startOfDay(targetDate), now);
      
      // Determine Milestone
      let milestone: number | 'OVERDUE' | null = null;
      if (daysRemaining < 0) {
        milestone = 'OVERDUE';
      } else if (DEADLINE_SCHEDULE.includes(daysRemaining)) {
        milestone = daysRemaining;
      }

      if (milestone !== null) {
        // Check if milestone has already been propagated
        const alertId = `${projectDoc.id}_${milestone}`;
        const alertRef = adminDb.collection('deadlineAlerts').doc(alertId);
        const alertDoc = await alertRef.get();

        if (!alertDoc.exists) {
          // Propagate Milestone
          await propagateDeadlineAlert(projectDoc.id, project, milestone);
          
          // Log completion to prevent duplicates
          await alertRef.set({
            projectId: projectDoc.id,
            milestone,
            createdAt: timestamp
          });
          
          notificationCount++;
        }
      }
    }

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-kernel',
      action: 'DEADLINE_MESH_SYNC',
      resource: 'projects',
      resourceId: 'global',
      status: 'success',
      metadata: { notificationCount }
    });

    return { success: true, notificationCount };
  } catch (error: any) {
    console.error('[DEADLINE KERNEL] Sync Failure:', error);
    return { success: false, error: error.message };
  }
}

async function propagateDeadlineAlert(projectId: string, project: any, milestone: number | 'OVERDUE') {
  const timestamp = admin.firestore.FieldValue.serverTimestamp();
  
  // 1. Resolve Recipient Mesh (Team + Client)
  const recipients = new Set<string>(project.team || []);
  if (project.clientId) recipients.add(project.clientId);

  const severity = milestone === 'OVERDUE' || milestone <= 1 ? 'critical' : 'warning';
  const label = milestone === 'OVERDUE' ? 'OVERDUE' : `${milestone} days remaining`;
  
  const title = `Deadline Alert: ${project.title}`;
  const message = `Production node ${project.displayId} has reached the ${label} milestone. Operational attention required.`;

  for (const uid of recipients) {
    const userDoc = await adminDb.collection('users').doc(uid).get();
    if (!userDoc.exists) continue;
    
    const profile = userDoc.data()!;
    const prefs = profile.notificationPreferences || { email: true, inApp: true };

    // A. In-App Propagation
    if (prefs.inApp) {
      await adminDb.collection('notifications').add({
        type: 'DEADLINE_ALERT',
        title,
        message,
        resource: 'projects',
        resourceId: projectId,
        recipientUid: uid,
        status: 'unread',
        severity,
        createdAt: timestamp,
        updatedAt: timestamp,
        isDeleted: false
      });
    }

    // B. Email Propagation
    if (prefs.email && profile.email) {
      await sendEmail(
        profile.email,
        `APN OS: ${title} [${label}]`,
        `Greetings,\n\nThis is an automated intelligence alert from the APN Business OS.\n\nProject: ${project.title}\nID: ${project.displayId}\nMilestone: ${label}\n\nPlease review your production telemetry in the dashboard.`
      ).catch(e => console.warn(`[DEADLINE KERNEL] Email failed for ${uid}`, e));
    }
  }
}
