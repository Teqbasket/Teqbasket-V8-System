
'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { getVerifiedUid } from '@/core/security/server-auth';
import { generateAPNId } from '@/lib/id-generator';
import { dispatchNotification } from '@/services/notifications/kernel';
import * as admin from 'firebase-admin';
import type { TeamAppointment, AppointmentStatus } from '@/types/domain';

/**
 * APN Team Appointment Orchestration Kernel
 * 
 * High-fidelity management of internal-only team meetings and client syncs.
 */

export async function stabilizeAppointmentNode(data: Partial<TeamAppointment>) {
  try {
    const actorUid = await getVerifiedUid();
    if (!actorUid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(actorUid, APN_PERMISSIONS.APPOINTMENTS_MANAGE);
    if (!isAuthorized) throw new Error('Unauthorized privilege level for scheduling.');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const docId = data.id || adminDb.collection('team_appointments').doc().id;
    const ref = adminDb.collection('team_appointments').doc(docId);

    const isNew = !data.id;
    
    // Process dates for Firestore
    const startTime = data.startTime instanceof Date 
      ? admin.firestore.Timestamp.fromDate(data.startTime)
      : typeof data.startTime === 'string' 
        ? admin.firestore.Timestamp.fromDate(new Date(data.startTime))
        : data.startTime;

    const endTime = data.endTime instanceof Date 
      ? admin.firestore.Timestamp.fromDate(data.endTime)
      : typeof data.endTime === 'string' 
        ? admin.firestore.Timestamp.fromDate(new Date(data.endTime))
        : data.endTime;

    const payload: any = {
      ...data,
      id: docId,
      organizerId: data.organizerId || actorUid,
      status: data.status || 'SCHEDULED',
      startTime,
      endTime,
      updatedAt: timestamp,
      isDeleted: false,
    };

    if (isNew) {
      const serial = Math.floor(Math.random() * 1000000);
      payload.displayId = generateAPNId('DOC', serial).replace('DOC', 'APT');
      payload.createdAt = timestamp;
      await ref.set(payload);
      
      // Notify Participants
      if (data.participantIds && data.participantIds.length > 0) {
        for (const uid of data.participantIds) {
          if (uid === actorUid) continue;
          await dispatchNotification('CHAT_MESSAGE', uid, {
            senderName: 'System Scheduler',
            channelName: 'New Appointment',
            resource: 'team_appointments',
            resourceId: docId,
            severity: 'info'
          });
        }
      }
    } else {
      await ref.update(payload);
    }

    await logAuditEvent({
      actorUid: actorUid,
      actorEmail: 'system-scheduler',
      action: isNew ? 'APPOINTMENT_INITIALIZE' : 'APPOINTMENT_UPDATE',
      resource: 'team_appointments',
      resourceId: docId,
      status: 'success',
      metadata: { title: data.title, type: data.type }
    });

    return { success: true, id: docId };
  } catch (error: any) {
    console.error('[APPOINTMENT KERNEL] Stabilization Failure:', error);
    return { success: false, error: error.message };
  }
}

export async function updateAppointmentStatus(id: string, status: AppointmentStatus) {
  try {
    const actorUid = await getVerifiedUid();
    if (!actorUid) throw new Error('Unauthenticated');

    await adminDb.collection('team_appointments').doc(id).update({
      status,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function purgeAppointmentNode(id: string) {
  try {
    const actorUid = await getVerifiedUid();
    if (!actorUid) throw new Error('Unauthenticated');

    await adminDb.collection('team_appointments').doc(id).update({
      isDeleted: true,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
