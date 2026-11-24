'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { getVerifiedUid } from '@/core/security/server-auth';
import { generateAPNId } from '@/lib/id-generator';
import { dispatchNotification } from '@/services/notifications/kernel';
import * as admin from 'firebase-admin';
import { format, addWeeks } from 'date-fns';
import type { Shift, ShiftStatus, ShiftChangeRequest, ShiftChangeStatus } from '@/types/domain';

/**
 * APN Shift Management Kernel - STABILIZED v1.0
 * Orchestrates clinical personnel scheduling with collision prevention mesh.
 */

/**
 * Validates temporal overlaps for a specific identity node.
 */
async function checkShiftCollision(staffId: string, date: string, startTime: string, endTime: string, excludeId?: string) {
  const shiftsSnap = await adminDb.collection('shifts')
    .where('staffId', '==', staffId)
    .where('date', '==', date)
    .where('isDeleted', '==', false)
    .where('status', '==', 'SCHEDULED')
    .get();

  const colliding = shiftsSnap.docs.find(doc => {
    if (doc.id === excludeId) return false;
    const d = doc.data();
    // Logic Node: (StartA < EndB) and (EndA > StartB)
    return (startTime < d.endTime) && (endTime > d.startTime);
  });

  return colliding ? { id: colliding.id, title: colliding.data().title } : null;
}

export async function stabilizeShiftNode(adminUid: string, data: Partial<Shift>) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.SHIFTS_MANAGE);
    if (!isAuthorized) throw new Error('Unauthorized privilege level for scheduling.');

    if (!data.staffId || !data.date || !data.startTime || !data.endTime) {
      throw new Error('Mission Parameters Incomplete: Staff, Date, and Time are mandatory.');
    }

    // 1. Collision Mesh Handshake
    const collision = await checkShiftCollision(data.staffId, data.date, data.startTime, data.endTime, data.id);
    if (collision) {
      throw new Error(`Temporal Anomaly: Staff member already assigned to shift [${collision.title}] during this window.`);
    }

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const isNew = !data.id;
    const docId = data.id || adminDb.collection('shifts').doc().id;
    const ref = adminDb.collection('shifts').doc(docId);

    const payload: any = {
      ...data,
      id: docId,
      status: data.status || 'SCHEDULED',
      updatedAt: timestamp,
      isDeleted: false
    };

    if (isNew) {
      const serial = Math.floor(Math.random() * 1000000);
      payload.displayId = generateAPNId('DOC', serial).replace('DOC', 'SHF');
      payload.createdAt = timestamp;
      await ref.set(payload);

      // Notification Propagation
      await dispatchNotification('SHIFT_ASSIGNED', data.staffId, {
        date: data.date,
        startTime: data.startTime,
        endTime: data.endTime,
        location: data.location,
        resource: 'shifts',
        resourceId: docId,
        severity: 'info'
      });
    } else {
      await ref.update(payload);
    }

    // RECURRENCE PROPAGATION (Simplified MVP: 4 weeks ahead)
    if (isNew && data.isRecurring) {
      const weeksToPropagate = 4;
      for (let i = 1; i <= weeksToPropagate; i++) {
        const nextDate = format(addWeeks(new Date(data.date), i), 'yyyy-MM-dd');
        const nextDocId = adminDb.collection('shifts').doc().id;
        const nextSerial = Math.floor(Math.random() * 1000000);
        
        await adminDb.collection('shifts').doc(nextDocId).set({
          ...payload,
          id: nextDocId,
          displayId: generateAPNId('DOC', nextSerial).replace('DOC', 'SHF'),
          date: nextDate,
          recurrenceId: docId,
          createdAt: timestamp,
          updatedAt: timestamp
        });
      }
    }

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-scheduler',
      action: isNew ? 'SHIFT_INITIALIZE' : 'SHIFT_UPDATE',
      resource: 'shifts',
      resourceId: docId,
      status: 'success',
      metadata: { staffId: data.staffId, date: data.date }
    });

    return { success: true, id: docId };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function submitShiftChangeRequest(staffUid: string, data: {
  shiftId: string;
  type: 'SWAP' | 'TIME_CHANGE' | 'UNAVAILABLE';
  reason: string;
  proposedStartTime?: string;
  proposedEndTime?: string;
  proposedDate?: string;
}) {
  try {
    const verifiedUid = await getVerifiedUid();
    if (!verifiedUid || verifiedUid !== staffUid) throw new Error('Identity Mesh Mismatch');

    const shiftDoc = await adminDb.collection('shifts').doc(data.shiftId).get();
    if (!shiftDoc.exists) throw new Error('Source shift node not resolved.');
    const shiftData = shiftDoc.data()!;

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const serial = Math.floor(Math.random() * 1000000);
    const displayId = generateAPNId('DOC', serial).replace('DOC', 'REQ');

    const payload: Partial<ShiftChangeRequest> = {
      displayId,
      shiftId: data.shiftId,
      staffId: staffUid,
      staffName: shiftData.staffName,
      type: data.type,
      reason: data.reason,
      status: 'PENDING',
      proposedStartTime: data.proposedStartTime,
      proposedEndTime: data.proposedEndTime,
      proposedDate: data.proposedDate,
      requestedAt: timestamp,
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false
    };

    const docRef = await adminDb.collection('shift_change_requests').add(payload);

    // Notify Management (Target: Department Leads or Admins)
    const adminSnap = await adminDb.collection('users')
      .where('roles', 'array-contains-any', ['SUPER_ADMIN', 'ADMIN', 'COO', 'CTO'])
      .limit(5)
      .get();

    for (const adminDoc of adminSnap.docs) {
      await dispatchNotification('SHIFT_CHANGE_REQUESTED', adminDoc.id, {
        staffName: shiftData.staffName,
        type: data.type,
        resource: 'shift_change_requests',
        resourceId: docRef.id,
        severity: 'warning'
      });
    }

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function adjudicateShiftChange(adminUid: string, requestId: string, decision: 'APPROVE' | 'REJECT', note: string = '') {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.SHIFTS_MANAGE);
    if (!isAuthorized) throw new Error('Unauthorized adjudication attempt.');

    const requestRef = adminDb.collection('shift_change_requests').doc(requestId);
    const timestamp = admin.firestore.FieldValue.serverTimestamp();

    await adminDb.runTransaction(async (transaction) => {
      const requestDoc = await transaction.get(requestRef);
      if (!requestDoc.exists) throw new Error('Request node not resolved.');
      const requestData = requestDoc.data() as ShiftChangeRequest;

      const shiftRef = adminDb.collection('shifts').doc(requestData.shiftId);
      const shiftDoc = await transaction.get(shiftRef);

      const status: ShiftChangeStatus = decision === 'APPROVE' ? 'APPROVED' : 'REJECTED';

      if (decision === 'APPROVE' && shiftDoc.exists) {
        const updateData: any = {};
        if (requestData.type === 'TIME_CHANGE') {
          updateData.startTime = requestData.proposedStartTime;
          updateData.endTime = requestData.proposedEndTime;
          if (requestData.proposedDate) updateData.date = requestData.proposedDate;
        } else if (requestData.type === 'UNAVAILABLE') {
          updateData.status = 'CANCELLED';
        }
        transaction.update(shiftRef, { ...updateData, updatedAt: timestamp });
      }

      transaction.update(requestRef, {
        status,
        adjudicatedBy: adminUid,
        adjudicatedAt: timestamp,
        managerNote: note,
        updatedAt: timestamp
      });

      return requestData;
    }).then(async (requestData) => {
      // Notify Personnel
      await dispatchNotification('SHIFT_CHANGE_DECISION', requestData.staffId, {
        status: decision,
        reason: note,
        resource: 'shifts',
        resourceId: requestData.shiftId,
        severity: decision === 'APPROVE' ? 'success' : 'critical'
      });
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function purgeShiftNode(adminUid: string, shiftId: string) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.SHIFTS_MANAGE);
    if (!isAuthorized) throw new Error('Unauthorized');

    await adminDb.collection('shifts').doc(shiftId).update({
      isDeleted: true,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
