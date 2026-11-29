'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { getVerifiedUid } from '@/core/security/server-auth';
import { generateAPNId } from '@/lib/id-generator';
import { dispatchNotification } from '@/services/notifications/kernel';
import * as admin from 'firebase-admin';
import { format } from 'date-fns';
import type { TeamAppointment, AppointmentStatus } from '@/types/domain';

/**
 * APN Team Appointment Orchestration Kernel - STABILIZED v3.0
 * 
 * High-fidelity management of internal-only team meetings and client syncs.
 * Integrated with Temporal Collision Guard and Multi-Channel Dispatch Mesh.
 */

/**
 * TECHNICAL SENTINEL: Detects temporal overlaps for all participants.
 */
export async function checkAppointmentCollisions(params: {
  id?: string;
  startTime: Date;
  endTime: Date;
  participantIds: string[];
}) {
  try {
    if (!adminDb) return { hasConflict: false };

    const start = admin.firestore.Timestamp.fromDate(params.startTime);
    const end = admin.firestore.Timestamp.fromDate(params.endTime);

    // Registry Query Mesh: Any non-deleted, scheduled meeting for THESE participants
    const snap = await adminDb.collection('team_appointments')
      .where('status', '==', 'SCHEDULED')
      .where('isDeleted', '==', false)
      .where('participantIds', 'array-contains-any', params.participantIds)
      .get();

    const conflicts = snap.docs
      .map(doc => ({ id: doc.id, ...doc.data() }))
      .filter(apt => {
        if (params.id && apt.id === params.id) return false;
        
        const aptStart = (apt.startTime as admin.firestore.Timestamp).toDate();
        const aptEnd = (apt.endTime as admin.firestore.Timestamp).toDate();

        // LOGIC NODE: Overlap exists if (StartA < EndB) AND (EndA > StartB)
        return (params.startTime < aptEnd) && (params.endTime > aptStart);
      });

    return {
      hasConflict: conflicts.length > 0,
      conflicts: conflicts.map(c => ({
        id: c.id,
        title: c.title,
        startTime: (c.startTime as admin.firestore.Timestamp).toDate().toISOString(),
        participantIds: c.participantIds
      }))
    };
  } catch (error: any) {
    console.error('[APPOINTMENT KERNEL] Collision Check Failure:', error.message);
    return { hasConflict: false };
  }
}

/**
 * MISSION DISPATCHER: Orchestrates external and internal notifications.
 * Enforces idempotency via registry status tracking.
 */
async function propagateAppointmentNotifications(appointmentId: string, isUpdate: boolean = false) {
  try {
    const ref = adminDb.collection('team_appointments').doc(appointmentId);
    const doc = await ref.get();
    if (!doc.exists) return;

    const data = doc.data() as TeamAppointment;
    const start = (data.startTime as admin.firestore.Timestamp).toDate();
    const organizerDoc = await adminDb.collection('staff_members').doc(data.organizerId).get();
    const hostName = organizerDoc.data()?.name || 'APN Technical Orchestrator';

    const event = isUpdate ? 'APPOINTMENT_UPDATED' : 'APPOINTMENT_CONFIRMED';
    const payload = {
      title: data.title,
      clientName: data.clientName || 'Valued Partner',
      date: format(start, 'MMMM dd, yyyy'),
      time: format(start, 'HH:mm'),
      timezone: data.timezone || 'America/Toronto',
      hostName,
      location: data.location || 'Distributed Mesh',
      resource: 'team_appointments',
      resourceId: appointmentId,
      severity: 'success'
    };

    const status: any = data.notificationStatus || {};

    // 1. External Handshake (Client)
    if (data.clientEmail && (!status.email || status.email.status === 'FAILED')) {
      try {
        await dispatchNotification(event, 'visitor-node', { ...payload, recipientEmail: data.clientEmail });
        status.email = { status: 'SENT', sentAt: admin.firestore.FieldValue.serverTimestamp() };
      } catch (e: any) {
        status.email = { status: 'FAILED', lastError: e.message };
      }
    }

    // 2. Internal Mesh (Attendees)
    if (data.participantIds) {
      for (const uid of data.participantIds) {
        const pKey = `attendee_${uid}`;
        if (!status[pKey] || status[pKey].status === 'FAILED') {
          try {
            await dispatchNotification('CHAT_MESSAGE', uid, {
              senderName: 'System Scheduler',
              channelName: 'New Appointment',
              ...payload
            });
            status[pKey] = { status: 'SENT', sentAt: admin.firestore.FieldValue.serverTimestamp() };
          } catch (e: any) {
            status[pKey] = { status: 'FAILED', lastError: e.message };
          }
        }
      }
    }

    await ref.update({ notificationStatus: status });

  } catch (error: any) {
    console.error('[APPOINTMENT KERNEL] Propagation Mesh Failure:', error.message);
  }
}

export async function retryAppointmentNotification(appointmentId: string) {
  try {
    const actorUid = await getVerifiedUid();
    if (!actorUid) throw new Error('Unauthenticated');
    await propagateAppointmentNotifications(appointmentId, true);
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function stabilizeAppointmentNode(data: Partial<TeamAppointment>, forceOverride: boolean = false) {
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
      ? data.startTime 
      : typeof data.startTime === 'string' 
        ? new Date(data.startTime)
        : (data.startTime as admin.firestore.Timestamp).toDate();

    const endTime = data.endTime instanceof Date 
      ? data.endTime 
      : typeof data.endTime === 'string' 
        ? new Date(data.endTime)
        : (data.endTime as admin.firestore.Timestamp).toDate();

    // --- TEMPORAL COLLISION GUARD ---
    if (!forceOverride) {
      const collisionCheck = await checkAppointmentCollisions({
        id: docId,
        startTime,
        endTime,
        participantIds: data.participantIds || []
      });

      if (collisionCheck.hasConflict) {
        return { 
          success: false, 
          conflictError: true, 
          conflicts: collisionCheck.conflicts,
          error: 'Temporal Collision Detected: One or more participants are already stabilized for this window.' 
        };
      }
    }

    const firestoreStart = admin.firestore.Timestamp.fromDate(startTime);
    const firestoreEnd = admin.firestore.Timestamp.fromDate(endTime);

    const payload: any = {
      ...data,
      id: docId,
      organizerId: data.organizerId || actorUid,
      status: data.status || 'SCHEDULED',
      startTime: firestoreStart,
      endTime: firestoreEnd,
      updatedAt: timestamp,
      isDeleted: false,
    };

    if (isNew) {
      const serial = Math.floor(Math.random() * 1000000);
      payload.displayId = generateAPNId('DOC', serial).replace('DOC', 'APT');
      payload.createdAt = timestamp;
      payload.notificationStatus = {};
      await ref.set(payload);
    } else {
      await ref.update(payload);
    }

    // --- MISSION PROPAGATION ---
    // Background dispatch of confirmation alerts
    await propagateAppointmentNotifications(docId, !isNew);

    await logAuditEvent({
      actorUid: actorUid,
      actorEmail: 'system-scheduler',
      action: isNew ? 'APPOINTMENT_INITIALIZE' : 'APPOINTMENT_UPDATE',
      resource: 'team_appointments',
      resourceId: docId,
      status: 'success',
      metadata: { title: data.title, type: data.type, forcedOverride: forceOverride }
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
