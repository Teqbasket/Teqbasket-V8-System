
'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { generateAPNId } from '@/lib/id-generator';
import * as admin from 'firebase-admin';

/**
 * APN Task Management Kernel
 * Orchestrates the clinical stabilization and propagation of mission-critical tasks.
 */

export async function createTaskNode(actorUid: string, data: any) {
  try {
    const isAuthorized = await verifyPermission(actorUid, APN_PERMISSIONS.TASKS_CREATE);
    if (!isAuthorized) throw new Error('Unauthorized Access Attempt: Task Creation');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const serial = Math.floor(Math.random() * 1000000);
    const displayId = generateAPNId('TSK', serial);

    const taskPayload = {
      ...data,
      displayId,
      creatorId: actorUid,
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false,
    };

    // 1. Stabilize Task Registry
    const docRef = await adminDb.collection('tasks').add(taskPayload);

    // 2. Propagate Notifications to Assignee Mesh
    if (data.assignees && data.assignees.length > 0) {
      const batch = adminDb.batch();
      data.assignees.forEach((uid: string) => {
        const notifRef = adminDb.collection('notifications').doc();
        batch.set(notifRef, {
          type: 'TASK_ASSIGNMENT',
          title: data.priority === 'URGENT' ? 'URGENT MISSION ASSIGNMENT' : 'New Mission Task',
          message: `You have been assigned to task: ${data.title} [${displayId}] within Project: ${data.projectTitle}`,
          resource: 'tasks',
          resourceId: docRef.id,
          recipientUid: uid,
          status: 'unread',
          severity: ['URGENT', 'CRITICAL', 'HIGH'].includes(data.priority) ? 'critical' : 'info',
          createdAt: timestamp,
          updatedAt: timestamp,
          isDeleted: false
        });
      });
      await batch.commit();
    }

    // 3. Forensic Logging
    await logAuditEvent({
      actorUid: actorUid,
      actorEmail: 'system-agent',
      action: 'TASK_CREATE',
      resource: 'tasks',
      resourceId: docRef.id,
      status: 'success',
      metadata: { displayId, projectId: data.projectId, title: data.title, priority: data.priority }
    });

    return { success: true, id: docRef.id, displayId };
  } catch (error: any) {
    console.error('[TASK KERNEL] Initiation Error:', error);
    return { success: false, error: error.message };
  }
}
