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
 */

export async function createTaskNode(data: any) {
  try {
    const actorUid = await getVerifiedUid();
    if (!actorUid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(actorUid, APN_PERMISSIONS.TASKS_CREATE);
    if (!isAuthorized) throw new Error('Unauthorized');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const serial = Math.floor(Math.random() * 1000000);
    const displayId = generateAPNId('TSK', serial);

    const docRef = await adminDb.collection('tasks').add({
      ...data,
      displayId,
      creatorId: actorUid,
      reviewState: 'PENDING',
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false,
    });

    if (data.assignees?.length > 0) {
      for (const uid of data.assignees) {
        await dispatchNotification('TASK_ASSIGNMENT', uid, {
          title: data.title,
          displayId,
          priority: data.priority,
          resource: 'tasks',
          resourceId: docRef.id
        });
      }
    }

    return { success: true, id: docRef.id };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function submitTaskForReview(taskId: string) {
  try {
    const actorUid = await getVerifiedUid();
    if (!actorUid) throw new Error('Unauthenticated');

    const taskRef = adminDb.collection('tasks').doc(taskId);
    const taskDoc = await taskRef.get();
    if (!taskDoc.exists) throw new Error('Task not found');

    await taskRef.update({
      status: 'SUBMITTED',
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function reviewTask(taskId: string, decision: 'approve' | 'request_changes', feedback: string) {
  try {
    const adminUid = await getVerifiedUid();
    if (!adminUid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.TASKS_REVIEW);
    if (!isAuthorized) throw new Error('Unauthorized');

    const status: TaskStatus = decision === 'approve' ? 'APPROVED' : 'CHANGES_REQUESTED';
    
    await adminDb.collection('tasks').doc(taskId).update({
      status,
      reviewState: decision === 'approve' ? 'APPROVED' : 'CHANGES_REQUESTED',
      reviewFeedback: feedback,
      reviewedBy: adminUid,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
