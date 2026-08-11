
'use server';

import { adminDb } from '@/core/firebase/admin';
import { dispatchNotification } from '@/services/notifications/kernel';
import { logAuditEvent } from '@/core/security/audit-kernel';
import * as admin from 'firebase-admin';
import { differenceInDays, startOfDay } from 'date-fns';

/**
 * APN Deadline & Renewal Intelligence Kernel
 * 
 * Clinically evaluates all production target dates and infrastructure expiries,
 * propagating multi-channel alerts based on a standardized priority schedule.
 */

const DEADLINE_SCHEDULE = [30, 14, 7, 3, 1, 0]; // Days before due

export async function synchronizeDeadlineMesh(adminUid: string) {
  try {
    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const now = startOfDay(new Date());

    // 1. Process Project Deadlines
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
      
      let milestone: number | 'OVERDUE' | null = null;
      if (daysRemaining < 0) {
        milestone = 'OVERDUE';
      } else if (DEADLINE_SCHEDULE.includes(daysRemaining)) {
        milestone = daysRemaining;
      }

      if (milestone !== null) {
        const alertId = `PRJ_${projectDoc.id}_${milestone}`;
        const alertRef = adminDb.collection('deadlineAlerts').doc(alertId);
        const alertDoc = await alertRef.get();

        if (!alertDoc.exists) {
          await propagateDeadlineAlert(projectDoc.id, project, milestone);
          await alertRef.set({ projectId: projectDoc.id, type: 'PROJECT', milestone, createdAt: timestamp });
          notificationCount++;
        }
      }
    }

    // 2. Process Domain & Hosting Renewals
    const domainsSnap = await adminDb.collection('domains')
      .where('isDeleted', '==', false)
      .get();

    // Resolve System Stakeholders for dispatches
    const financeStaff = await adminDb.collection('users').where('roles', 'array-contains', 'FINANCE').get();
    const owners = await adminDb.collection('users').where('roles', 'array-contains', 'OWNER').get();
    const coreInternalRecipients = new Set([...financeStaff.docs.map(d => d.id), ...owners.docs.map(d => d.id)]);

    for (const domainDoc of domainsSnap.docs) {
      const domain = domainDoc.data();
      
      // A. Check Domain Registry Expiry
      if (domain.expiryDate) {
        const expiry = (domain.expiryDate as admin.firestore.Timestamp).toDate();
        const days = differenceInDays(startOfDay(expiry), now);
        
        if (days >= 0 && DEADLINE_SCHEDULE.includes(days)) {
          const alertId = `DOM_REG_${domainDoc.id}_${days}`;
          const alertRef = adminDb.collection('deadlineAlerts').doc(alertId);
          if (!(await alertRef.get()).exists) {
            await propagateRenewalAlert('DOMAIN_RENEWAL_ALERT', domainDoc.id, domain, days, coreInternalRecipients);
            await alertRef.set({ domainId: domainDoc.id, type: 'DOMAIN_REGISTRY', milestone: days, createdAt: timestamp });
            notificationCount++;
          }
        }
      }

      // B. Check Hosting Terminus
      if (domain.hostingExpiry) {
        const expiry = (domain.hostingExpiry as admin.firestore.Timestamp).toDate();
        const days = differenceInDays(startOfDay(expiry), now);
        
        if (days >= 0 && DEADLINE_SCHEDULE.includes(days)) {
          const alertId = `DOM_HST_${domainDoc.id}_${days}`;
          const alertRef = adminDb.collection('deadlineAlerts').doc(alertId);
          if (!(await alertRef.get()).exists) {
            await propagateRenewalAlert('HOSTING_RENEWAL_ALERT', domainDoc.id, domain, days, coreInternalRecipients);
            await alertRef.set({ domainId: domainDoc.id, type: 'HOSTING_TERM', milestone: days, createdAt: timestamp });
            notificationCount++;
          }
        }
      }
    }

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-kernel',
      action: 'DEADLINE_MESH_SYNC',
      resource: 'global',
      resourceId: 'all',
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
  const recipients = new Set<string>(project.team || []);
  if (project.clientId) recipients.add(project.clientId);

  const severity = milestone === 'OVERDUE' || milestone <= 1 ? 'critical' : 'warning';
  const label = milestone === 'OVERDUE' ? 'OVERDUE' : `${milestone} days remaining`;

  for (const uid of recipients) {
    await dispatchNotification('DEADLINE_ALERT', uid, {
      title: project.title,
      displayId: project.displayId,
      label,
      resource: 'projects',
      resourceId: projectId,
      severity
    });
  }
}

async function propagateRenewalAlert(
  event: 'DOMAIN_RENEWAL_ALERT' | 'HOSTING_RENEWAL_ALERT', 
  domainId: string, 
  domain: any, 
  days: number,
  internalStaff: Set<string>
) {
  const recipients = new Set<string>(internalStaff);
  if (domain.clientId) recipients.add(domain.clientId);

  const severity = days <= 3 ? 'critical' : days <= 7 ? 'warning' : 'info';
  const label = days === 0 ? 'TODAY' : `${days} days`;

  for (const uid of recipients) {
    await dispatchNotification(event, uid, {
      domain: domain.domain,
      displayId: domain.displayId,
      label,
      resource: 'domains',
      resourceId: domainId,
      severity
    });
  }
}
