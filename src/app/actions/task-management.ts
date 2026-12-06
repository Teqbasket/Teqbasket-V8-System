
'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { generateAPNId } from '@/lib/id-generator';
import { dispatchNotification } from '@/services/notifications/kernel';
import { getVerifiedUid } from '@/core/security/server-auth';
import * as admin from 'firebase-admin';
import type { TaskStatus, Task, ChecklistItem, TaskComment } from '@/types/domain';

/**
 * APN Task Management Kernel - STABILIZED v2.1
 * Orchestrates clinical task lifecycles with intelligent entity resolution and forensic logging.
 * Updated: Hardened assignment notifications for both creation and update nodes.
 */

export async function createTaskNode(data: Partial<Task>) {
  try {
    const actorUid = await getVerifiedUid();
    if (!actorUid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(actorUid, APN_PERMISSIONS.TASKS_CREATE);
    if (!isAuthorized) throw new Error('Unauthorized privilege level for task injection.');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const serial = Math.floor(Math.random() * 1000000);
    const displayId = generateAPNId('TSK', serial);

    // --- REGISTRY STABILIZATION MESH ---
    const docRef = await adminDb.collection('tasks').add({
      ...data,
      displayId,
      creatorId: actorUid,
      status: data.status || 'TODO',
      reviewState: 'PENDING',
      progress: 0,
      trackedHours: 0,
      estimatedHours: parseFloat(data.estimatedHours?.toString() || '0') || 0,
      startDate: data.startDate || null,
      dueDate: data.dueDate || null,
      systemId: data.systemId || null,
      checklist: data.checklist || [],
      attachments: data.attachments || [],
      projectId: data.projectId, 
      clientId: data.clientId, 
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false,
    });

    // Multi-Channel Propagation for Assignees
    if (data.assignees && data.assignees.length > 0) {
      for (const uid of data.assignees) {
        await dispatchNotification('TASK_ASSIGNMENT', uid, {
          title: data.title,
          displayId,
          priority: data.priority,
          resource: 'tasks',
          resourceId: docRef.id,
          projectId: data.projectId,
          projectTitle: data.projectTitle
        });
      }
    }

    await logAuditEvent({
      actorUid: actorUid,
      actorEmail: 'system-agent',
      action: 'TASK_CREATE',
      resource: 'tasks',
      resourceId: docRef.id,
      status: 'success',
      metadata: { displayId, title: data.title, projectId: data.projectId, clientId: data.clientId }
    });

    return { success: true, id: docRef.id, displayId };
  } catch (error: any) {
    console.error('[TASK KERNEL] Creation Failure:', error);
    return { success: false, error: error.message };
  }
}

export async function updateTaskNode(taskId: string, data: Partial<Task>) {
  try {
    const actorUid = await getVerifiedUid();
    if (!actorUid) throw new Error('Unauthenticated');

    const taskRef = adminDb.collection('tasks').doc(taskId);
    const existingDoc = await taskRef.get();
    if (!existingDoc.exists) throw new Error('Task not found');
    const oldData = existingDoc.data()!;

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    await taskRef.update({
      ...data,
      updatedAt: timestamp
    });

    // --- NOTIFICATION HANDSHAKE: Detect New Assignees ---
    const newAssignees = data.assignees?.filter(uid => !oldData.assignees?.includes(uid)) || [];
    if (newAssignees.length > 0) {
      for (const uid of newAssignees) {
        await dispatchNotification('TASK_ASSIGNMENT', uid, {
          title: data.title || oldData.title,
          displayId: oldData.displayId,
          priority: data.priority || oldData.priority,
          resource: 'tasks',
          resourceId: taskId,
          projectId: oldData.projectId,
          projectTitle: oldData.projectTitle
        });
      }
    }

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

/**
 * Transitions a task node to the SUBMITTED state with a technical report.
 */
export async function submitTaskForReview(taskId: string, report: string) {
  try {
    const actorUid = await getVerifiedUid();
    if (!actorUid) throw new Error('Unauthenticated');

    const taskRef = adminDb.collection('tasks').doc(taskId);
    const taskDoc = await taskRef.get();
    if (!taskDoc.exists) throw new Error('Task node not found');

    const taskData = taskDoc.data()!;
    const timestamp = admin.firestore.FieldValue.serverTimestamp();

    await taskRef.update({
      status: 'SUBMITTED',
      submissionReport: report,
      updatedAt: timestamp
    });

    // Log Transition
    await logAuditEvent({
      actorUid,
      actorEmail: 'production-node',
      action: 'TASK_SUBMITTED',
      resource: 'tasks',
      resourceId: taskId,
      status: 'success',
      metadata: { displayId: taskData.displayId }
    });

    // Target relevant executive mesh
    const adminsSnap = await adminDb.collection('users')
      .where('roles', 'array-contains-any', ['OWNER', 'SUPER_ADMIN', 'COO'])
      .limit(5)
      .get();

    for (const adminDoc of adminsSnap.docs) {
      await dispatchNotification('TASK_REVIEW_DECISION', adminDoc.id, {
        displayId: taskData.displayId,
        title: taskData.title,
        decision: 'pending_review',
        resource: 'tasks',
        resourceId: taskId,
        severity: 'info'
      });
    }

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

/**
 * Adjudicates a submitted task node.
 */
export async function reviewTaskDecision(taskId: string, decision: 'approve' | 'request_changes', feedback: string) {
  try {
    const adminUid = await getVerifiedUid();
    if (!adminUid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.TASKS_REVIEW);
    if (!isAuthorized) throw new Error('Unauthorized');

    const status: TaskStatus = decision === 'approve' ? 'APPROVED' : 'CHANGES_REQUESTED';
    const timestamp = admin.firestore.FieldValue.serverTimestamp();

    const taskRef = adminDb.collection('tasks').doc(taskId);
    const taskDoc = await taskRef.get();
    if (!taskDoc.exists) throw new Error('Task node not resolved.');
    const taskData = taskDoc.data()!;

    await taskRef.update({
      status,
      reviewState: decision === 'approve' ? 'APPROVED' : 'CHANGES_REQUESTED',
      reviewFeedback: feedback,
      reviewedBy: adminUid,
      reviewedAt: timestamp,
      updatedAt: timestamp
    });

    // Log Transition
    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'review-node',
      action: decision === 'approve' ? 'TASK_APPROVED' : 'TASK_CHANGES_REQUESTED',
      resource: 'tasks',
      resourceId: taskId,
      status: 'success',
      metadata: { displayId: taskData.displayId, feedback }
    });

    // Activity Log Entry
    await adminDb.collection('tasks').doc(taskId).collection('activity').add({
      type: 'REVIEW_DECISION',
      content: `Task ${decision === 'approve' ? 'Approved' : 'Changes Requested'}. Feedback: ${feedback}`,
      actorUid: adminUid,
      createdAt: timestamp
    });

    if (taskData.assignees) {
      for (const uid of taskData.assignees) {
        await dispatchNotification('TASK_REVIEW_DECISION', uid, {
          displayId: taskData.displayId,
          title: taskData.title,
          decision,
          feedback,
          resource: 'tasks',
          resourceId: taskId,
          severity: decision === 'approve' ? 'success' : 'warning'
        });
      }
    }

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function addTaskComment(taskId: string, content: string, isInternal: boolean = false, file?: { url: string, name: string }) {
  try {
    const actorUid = await getVerifiedUid();
    if (!actorUid) throw new Error('Unauthenticated identity node.');

    const userDoc = await adminDb.collection('users').doc(actorUid).get();
    const authorName = userDoc.data()?.displayName || 'Unknown Officer';

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    
    const commentPayload: Partial<TaskComment> = {
      authorUid: actorUid,
      authorName,
      content,
      isInternal,
      fileUrl: file?.url || null,
      fileName: file?.name || null,
      readBy: [actorUid],
      createdAt: timestamp
    };

    await adminDb.collection('tasks').doc(taskId).collection('comments').add(commentPayload);

    await adminDb.collection('tasks').doc(taskId).update({
      updatedAt: timestamp
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function markTaskCommentsRead(taskId: string) {
  try {
    const uid = await getVerifiedUid();
    if (!uid) return { success: false };

    const commentsSnap = await adminDb.collection('tasks').doc(taskId).collection('comments')
      .where('readBy', 'not-in', [uid])
      .limit(50)
      .get();

    if (commentsSnap.empty) return { success: true };

    const batch = adminDb.batch();
    commentsSnap.docs.forEach(doc => {
      batch.update(doc.ref, {
        readBy: admin.firestore.FieldValue.arrayUnion(uid)
      });
    });

    await batch.commit();
    return { success: true };
  } catch (error) {
    return { success: false };
  }
}

export async function toggleChecklistItem(taskId: string, itemId: string, completed: boolean) {
  try {
    const actorUid = await getVerifiedUid();
    if (!actorUid) throw new Error('Unauthenticated');

    const taskRef = adminDb.collection('tasks').doc(taskId);
    const taskDoc = await taskRef.get();
    if (!taskDoc.exists) throw new Error('Task not found');

    const checklist: ChecklistItem[] = taskDoc.data()?.checklist || [];
    const updatedChecklist = checklist.map(item => {
      if (item.id === itemId) {
        return {
          ...item,
          completed,
          completedBy: completed ? actorUid : null,
          completedAt: completed ? admin.firestore.FieldValue.serverTimestamp() : null
        };
      }
      return item;
    });

    await taskRef.update({
      checklist: updatedChecklist,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
