'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { getVerifiedUid } from '@/core/security/server-auth';
import { generateAPNId } from '@/lib/id-generator';
import { dispatchNotification } from '@/services/notifications/kernel';
import * as admin from 'firebase-admin';
import type { LeaveType, LeaveStatus } from '@/types/domain';

/**
 * APN Leave Management Kernel
 * Orchestrates clinical stabilization of personnel availability nodes.
 */

export async function submitLeaveRequest(data: {
  type: LeaveType;
  startDate: string;
  endDate: string;
  totalDays: number;
  reason: string;
}) {
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('Unauthenticated');

    if (!adminDb.firestore) {
      throw new Error('Proper gating failed. Registry gateway offline. Database services unavailable. Please verify technical credentials.');
    }

    const hrRef = adminDb.collection('hr_employees').doc(uid);
    const hrDoc = await hrRef.get();
    if (!hrDoc.exists) throw new Error('HR Profile not found for identity node.');

    const hrData = hrDoc.data()!;
    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const serial = Math.floor(Math.random() * 1000000);
    const displayId = generateAPNId('DOC', serial).replace('DOC', 'LEV');

    const leavePayload = {
      displayId,
      employeeId: uid,
      employeeName: hrData.name,
      type: data.type,
      startDate: admin.firestore.Timestamp.fromDate(new Date(data.startDate)),
      endDate: admin.firestore.Timestamp.fromDate(new Date(data.endDate)),
      totalDays: data.totalDays,
      reason: data.reason,
      status: 'PENDING' as LeaveStatus,
      managerId: hrData.managerId || null,
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false
    };

    const docRef = await adminDb.collection('leave_requests').add(leavePayload);

    // Notify Manager
    if (hrData.managerId) {
      await dispatchNotification('LEAVE_REQUESTED', hrData.managerId, {
        name: hrData.name,
        displayId,
        type: data.type,
        totalDays: data.totalDays,
        resource: 'leave_requests',
        resourceId: docRef.id,
        severity: 'info'
      });
    }

    await logAuditEvent({
      actorUid: uid,
      actorEmail: hrData.officialEmail,
      action: 'LEAVE_REQUEST_SUBMITTED',
      resource: 'leave_requests',
      resourceId: docRef.id,
      status: 'success',
      metadata: { displayId, type: data.type, totalDays: data.totalDays }
    });

    return { success: true, id: docRef.id };
  } catch (error: any) {
    console.error('[LEAVE KERNEL] Submission Error:', error);
    return { success: false, error: error.message };
  }
}

export async function adjudicateLeaveRequest(
  requestId: string, 
  decision: 'APPROVE' | 'REJECT', 
  note: string = ''
) {
  try {
    const adminUid = await getVerifiedUid();
    if (!adminUid) throw new Error('Unauthenticated');

    if (!adminDb.firestore) {
      throw new Error('Proper gating failed. Registry gateway offline. Database services unavailable.');
    }

    // Only allow USERS_UPDATE (HR Admin) or specific managers to adjudicate
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.USERS_UPDATE);
    if (!isAuthorized) throw new Error('Unauthorized adjudication attempt.');

    const requestRef = adminDb.collection('leave_requests').doc(requestId);
    const timestamp = admin.firestore.FieldValue.serverTimestamp();

    const result = await adminDb.runTransaction(async (transaction) => {
      const requestDoc = await transaction.get(requestRef);
      if (!requestDoc.exists) throw new Error('Leave request node not resolved.');

      const requestData = requestDoc.data()!;
      if (requestData.status !== 'PENDING') throw new Error('Request already stabilized.');

      const hrRef = adminDb.collection('hr_employees').doc(requestData.employeeId);
      const hrDoc = await transaction.get(hrRef);
      if (!hrDoc.exists) throw new Error('Employee HR profile not resolved.');

      const hrData = hrDoc.data()!;
      const status: LeaveStatus = decision === 'APPROVE' ? 'APPROVED' : 'REJECTED';

      // Atomic Balance Deduction if Approved and not Unpaid
      if (decision === 'APPROVE' && requestData.type !== 'UNPAID') {
        const currentBalance = hrData.leaveBalances?.[requestData.type] || 0;
        if (currentBalance < requestData.totalDays) {
          throw new Error(`Insufficient ${requestData.type} balance node. Remaining: ${currentBalance}`);
        }

        transaction.update(hrRef, {
          [`leaveBalances.${requestData.type}`]: admin.firestore.FieldValue.increment(-requestData.totalDays),
          updatedAt: timestamp
        });
      }

      transaction.update(requestRef, {
        status,
        reviewNote: note,
        reviewedBy: adminUid,
        reviewedAt: timestamp,
        updatedAt: timestamp
      });

      return { requestData, status };
    });

    // Notify Employee
    await dispatchNotification(
      result.status === 'APPROVED' ? 'LEAVE_APPROVED' : 'LEAVE_REJECTED',
      result.requestData.employeeId,
      {
        displayId: result.requestData.displayId,
        reviewNote: note,
        resource: 'leave_requests',
        resourceId: requestId,
        severity: result.status === 'APPROVED' ? 'success' : 'critical'
      }
    );

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'hr-command',
      action: `LEAVE_REQUEST_${result.status}`,
      resource: 'leave_requests',
      resourceId: requestId,
      status: 'success',
      metadata: { employeeId: result.requestData.employeeId, decision }
    });

    return { success: true };
  } catch (error: any) {
    console.error('[LEAVE KERNEL] Adjudication Error:', error);
    return { success: false, error: error.message };
  }
}

export async function cancelLeaveRequest(requestId: string) {
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('Unauthenticated');

    if (!adminDb.firestore) {
      throw new Error('Proper gating failed. Registry gateway offline. Database services unavailable.');
    }

    const requestRef = adminDb.collection('leave_requests').doc(requestId);
    const timestamp = admin.firestore.FieldValue.serverTimestamp();

    await adminDb.runTransaction(async (transaction) => {
      const doc = await transaction.get(requestRef);
      if (!doc.exists) throw new Error('Request not found');

      const data = doc.data()!;
      if (data.employeeId !== uid) throw new Error('Identity mismatch.');
      if (data.status === 'CANCELLED') return;

      // If approved, we must clinically restore the balance
      if (data.status === 'APPROVED' && data.type !== 'UNPAID') {
        const hrRef = adminDb.collection('hr_employees').doc(uid);
        transaction.update(hrRef, {
          [`leaveBalances.${data.type}`]: admin.firestore.FieldValue.increment(data.totalDays),
          updatedAt: timestamp
        });
      }

      transaction.update(requestRef, {
        status: 'CANCELLED',
        updatedAt: timestamp
      });
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
