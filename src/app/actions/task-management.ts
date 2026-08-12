
'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { generateAPNId } from '@/lib/id-generator';
import { dispatchNotification } from '@/services/notifications/kernel';
import { getVerifiedUid } from '@/core/security/server-auth';
import * as admin from 'firebase-admin';
import type { TaskStatus } from '@/types/domain';

/**
 * APN Task Management Kernel
 * Orchestrates the clinical stabilization and propagation of mission-critical tasks.
 */

export async function createTaskNode(data: any) {
  try {
    const actorUid = await getVerifiedUid();
    if (!actorUid) throw new Error('Unauthenticated');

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

    // 2. Propagate Notifications via Mesh
    if (data.assignees && data.assignees.length > 0) {
      for (const uid of data.assignees) {
        await dispatchNotification('TASK_ASSIGNMENT', uid, {
          title: data.title,
          displayId,
          projectTitle: data.projectTitle,
          priority: data.priority,
          resource: 'tasks',
          resourceId: docRef.id,
          severity: ['URGENT', 'CRITICAL', 'HIGH'].includes(data.priority) ? 'critical' : 'info'
        });
      }
    }

    // 3. Forensic Logging
    await logAuditEvent({
      actorUid,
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

export async function submitTaskForReview(taskId: string) {
  try {
    const actorUid = await getVerifiedUid();
    if (!actorUid) throw new Error('Unauthenticated');

    const taskRef = adminDb.collection('tasks').doc(taskId);
    const taskDoc = await taskRef.get();
    
    if (!taskDoc.exists) throw new Error('Task node not found.');
    const taskData = taskDoc.data()!;

    if (!taskData.assignees?.includes(actorUid)) {
      throw new Error('Identity not assigned to this mission node.');
    }

    await taskRef.update({
      status: 'SUBMITTED',
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    // Notify Project Team / Admins
    const projectDoc = await adminDb.collection('projects').doc(taskData.projectId).get();
    const projectData = projectDoc.data();
    
    if (projectData?.team) {
       // Filter for project managers or admins in a real scenario
       for (const uid of projectData.team) {
         if (uid !== actorUid) {
           await dispatchNotification('TASK_REVIEW_DECISION', uid, {
             decision: 'submitted',
             displayId: taskData.displayId,
             resource: 'tasks',
             resourceId: taskId,
             severity: 'info'
           });
         }
       }
    }

    await logAuditEvent({
      actorUid,
      actorEmail: 'system-user',
      action: 'TASK_SUBMIT_REVIEW',
      resource: 'tasks',
      resourceId: taskId,
      status: 'success'
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function reviewTask(
  taskId: string, 
  decision: 'approve' | 'request_changes', 
  feedback: string
) {
  try {
    const adminUid = await getVerifiedUid();
    if (!adminUid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.TASKS_REVIEW);
    if (!isAuthorized) throw new Error('Insufficient privilege for mission adjudication.');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const taskRef = adminDb.collection('tasks').doc(taskId);
    const taskDoc = await taskRef.get();

    if (!taskDoc.exists) throw new Error('Task node not found');
    const taskData = taskDoc.data()!;

    const status: TaskStatus = decision === 'approve' ? 'APPROVED' : 'CHANGES_REQUESTED';
    const reviewState = decision === 'approve' ? 'APPROVED' : 'CHANGES_REQUESTED';

    await taskRef.update({
      status,
      reviewState,
      reviewFeedback: feedback,
      reviewedBy: adminUid,
      reviewedAt: timestamp,
      updatedAt: timestamp
    });

    // 2. Propagate Decision via Notification Mesh to Assignees
    if (taskData.assignees && taskData.assignees.length > 0) {
      for (const uid of taskData.assignees) {
        await dispatchNotification('TASK_REVIEW_DECISION', uid, {
          decision,
          displayId: taskData.displayId,
          resource: 'tasks',
          resourceId: taskId,
          severity: decision === 'approve' ? 'success' : 'warning'
        });
      }
    }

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

export async function updateTaskStatus(taskId: string, status: TaskStatus) {
  try {
    const actorUid = await getVerifiedUid();
    if (!actorUid) throw new Error('Unauthenticated');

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
