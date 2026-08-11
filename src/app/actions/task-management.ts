
'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { generateAPNId } from '@/lib/id-generator';
import * as admin from 'firebase-admin';
import type { TaskStatus } from '@/types/domain';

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

export async function updateTaskStatus(actorUid: string, taskId: string, status: TaskStatus) {
  try {
    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const taskRef = adminDb.collection('tasks').doc(taskId);
    const taskDoc = await taskRef.get();

    if (!taskDoc.exists) throw new Error('Task node not found');

    const oldStatus = taskDoc.data()?.status;

    await taskRef.update({
      status,
      updatedAt: timestamp
    });

    await logAuditEvent({
      actorUid,
      actorEmail: 'system-user',
      action: 'TASK_STATUS_UPDATE',
      resource: 'tasks',
      resourceId: taskId,
      status: 'success',
      payload: { before: { status: oldStatus }, after: { status } }
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function reviewTask(
  adminUid: string, 
  taskId: string, 
  decision: 'approve' | 'request_changes', 
  feedback: string
) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.TASKS_REVIEW);
    if (!isAuthorized) throw new Error('Insufficient privilege for mission adjudication.');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const taskRef = adminDb.collection('tasks').doc(taskId);
    const taskDoc = await taskRef.get();

    if (!taskDoc.exists) throw new Error('Task node not found');
    const taskData = taskDoc.data()!;

    const status: TaskStatus = decision === 'approve' ? 'APPROVED' : 'CHANGES_REQUESTED';
    const reviewState = decision === 'approve' ? 'APPROVED' : 'CHANGES_REQUESTED';

    const batch = adminDb.batch();

    // 1. Update Task Registry
    batch.update(taskRef, {
      status,
      reviewState,
      reviewFeedback: feedback,
      reviewedBy: adminUid,
      reviewedAt: timestamp,
      updatedAt: timestamp
    });

    // 2. Propagate Decision to Assignee Mesh
    if (taskData.assignees && taskData.assignees.length > 0) {
      taskData.assignees.forEach((uid: string) => {
        const notifRef = adminDb.collection('notifications').doc();
        batch.set(notifRef, {
          type: 'TASK_REVIEW_DECISION',
          title: decision === 'approve' ? 'Mission Approved' : 'Refinement Required',
          message: `Decision recorded for ${taskData.displayId}: ${decision === 'approve' ? 'Node stabilized.' : 'Review feedback node injected.'}`,
          resource: 'tasks',
          resourceId: taskId,
          recipientUid: uid,
          status: 'unread',
          severity: decision === 'approve' ? 'success' : 'warning',
          createdAt: timestamp,
          updatedAt: timestamp,
          isDeleted: false
        });
      });
    }

    await batch.commit();

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-admin',
      action: `TASK_REVIEW_${decision.toUpperCase()}`,
      resource: 'tasks',
      resourceId: taskId,
      status: 'success',
      metadata: { feedback }
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
