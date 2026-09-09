
'use server';

import { adminDb } from '@/core/firebase/admin';
import { dispatchNotification } from '@/services/notifications/kernel';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { getDeadlineMilestone } from '@/lib/date-utils';
import * as admin from 'firebase-admin';

/**
 * APN Deadline & Renewal Intelligence Kernel
 */

const DEADLINE_SCHEDULE = [30, 14, 7, 3, 1, 0];

export async function synchronizeDeadlineMesh(adminUid: string) {
  try {
    if (!adminDb) return { success: true, notificationCount: 0 };

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const now = new Date();

    const projectsSnap = await adminDb.collection('projects')
      .where('status', 'not-in', ['COMPLETED', 'PUBLISHED', 'CANCELLED', 'ARCHIVED'])
      .where('isDeleted', '==', false)
      .get();

    let notificationCount = 0;

    for (const projectDoc of projectsSnap.docs) {
      const project = projectDoc.data();
      if (!project.targetDate) continue;

      const targetDate = (project.targetDate as admin.firestore.Timestamp).toDate();
      const milestone = getDeadlineMilestone(targetDate, now, DEADLINE_SCHEDULE);

      if (milestone !== null) {
        const alertId = `PRJ_${projectDoc.id}_${milestone}`;
        const alertRef = adminDb.collection('deadlineAlerts').doc(alertId);
        if (!(await alertRef.get()).exists) {
          await propagateDeadlineAlert(projectDoc.id, project, milestone);
          await alertRef.set({ projectId: projectDoc.id, type: 'PROJECT', milestone, createdAt: timestamp });
          notificationCount++;
        }
      }
    }

    const domainsSnap = await adminDb.collection('domains')
      .where('isDeleted', '==', false)
      .get();

    const financeStaff = await adminDb.collection('users').where('roles', 'array-contains', 'FINANCE').get();
    const owners = await adminDb.collection('users').where('roles', 'array-contains', 'OWNER').get();
    const coreInternalRecipients = new Set([...financeStaff.docs.map(d => d.id), ...owners.docs.map(d => d.id)]);

    for (const domainDoc of domainsSnap.docs) {
      const domain = domainDoc.data();
      
      if (domain.expiryDate) {
        const milestone = getDeadlineMilestone(domain.expiryDate.toDate(), now, DEADLINE_SCHEDULE);
        if (milestone !== null && milestone !== 'OVERDUE') {
          const alertId = `DOM_REG_${domainDoc.id}_${milestone}`;
          if (!(await adminDb.collection('deadlineAlerts').doc(alertId).get()).exists) {
            await propagateRenewalAlert('DOMAIN_RENEWAL_ALERT', domainDoc.id, domain, milestone as number, coreInternalRecipients);
            await adminDb.collection('deadlineAlerts').doc(alertId).set({ domainId: domainDoc.id, type: 'DOMAIN_REGISTRY', milestone, createdAt: timestamp });
            notificationCount++;
          }
        }
      }

      if (domain.hostingExpiry) {
        const milestone = getDeadlineMilestone(domain.hostingExpiry.toDate(), now, DEADLINE_SCHEDULE);
        if (milestone !== null && milestone !== 'OVERDUE') {
          const alertId = `DOM_HOST_${domainDoc.id}_${milestone}`;
          if (!(await adminDb.collection('deadlineAlerts').doc(alertId).get()).exists) {
            await propagateRenewalAlert('HOSTING_RENEWAL_ALERT', domainDoc.id, domain, milestone as number, coreInternalRecipients);
            await adminDb.collection('deadlineAlerts').doc(alertId).set({ domainId: domainDoc.id, type: 'DOMAIN_HOSTING', milestone, createdAt: timestamp });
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
