
'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { getVerifiedUid } from '@/core/security/server-auth';
import { generateAPNId } from '@/lib/id-generator';
import { dispatchNotification } from '@/services/notifications/kernel';
import { createProjectNode } from '@/app/actions/project-management';
import * as admin from 'firebase-admin';
import { format, subHours, isBefore, isAfter } from 'date-fns';
import type { TeamAppointment, AppointmentStatus, Reminder } from '@/types/domain';

/**
 * APN Team Appointment Orchestration Kernel - FOLLOW-UP ENABLED v5.0
 * 
 * High-fidelity management of internal-only team meetings and client syncs.
 * Integrated with Temporal Collision Guard, 24h/1h Reminders, and Mission Conversion.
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
 */
async function propagateAppointmentNotifications(appointmentId: string, eventType: 'CONFIRMED' | 'UPDATED' | 'CANCELLED') {
  try {
    const ref = adminDb.collection('team_appointments').doc(appointmentId);
    const doc = await ref.get();
    if (!doc.exists) return;

    const data = doc.data() as TeamAppointment;
    const start = (data.startTime as admin.firestore.Timestamp).toDate();
    const organizerDoc = await adminDb.collection('staff_members').doc(data.organizerId).get();
    const hostName = organizerDoc.data()?.name || 'APN Technical Orchestrator';

    const event = `APPOINTMENT_${eventType}` as any;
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
      severity: eventType === 'CANCELLED' ? 'warning' : 'success'
    };

    const status: any = data.notificationStatus || {};

    // 1. External Handshake (Client)
    if (data.clientEmail) {
      try {
        await dispatchNotification(event, 'visitor-node', { ...payload, recipientEmail: data.clientEmail });
        status[`${eventType.toLowerCase()}_email`] = { status: 'SENT', sentAt: admin.firestore.FieldValue.serverTimestamp() };
      } catch (e: any) {
        status[`${eventType.toLowerCase()}_email`] = { status: 'FAILED', lastError: e.message };
      }
    }

    // 2. Internal Mesh (Attendees)
    if (data.participantIds) {
      for (const uid of data.participantIds) {
        try {
          await dispatchNotification(event, uid, payload);
        } catch (e: any) {
          console.warn(`[APPOINTMENT KERNEL] Internal alert failed for ${uid}`);
        }
      }
    }

    await ref.update({ notificationStatus: status });

  } catch (error: any) {
    console.error('[APPOINTMENT KERNEL] Propagation Mesh Failure:', error.message);
  }
}

/**
 * REMINDER ARCHITECT: Schedules 24h and 1h reminders in the registry.
 */
async function initializeAppointmentReminders(appointmentId: string, startTime: Date) {
  try {
    const ref = adminDb.collection('team_appointments').doc(appointmentId);
    const doc = await ref.get();
    if (!doc.exists) return;
    const data = doc.data() as TeamAppointment;

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const now = new Date();

    const milestones = [
      { hours: 24, label: '24-hour' },
      { hours: 1, label: '1-hour' }
    ];

    const batch = adminDb.batch();

    for (const milestone of milestones) {
      const reminderTime = subHours(startTime, milestone.hours);
      
      if (isBefore(reminderTime, now)) continue;

      const reminderId = `REM_${appointmentId}_${milestone.hours}H`;
      const reminderRef = adminDb.collection('reminders').doc(reminderId);

      const serial = Math.floor(Math.random() * 1000000);
      const displayId = generateAPNId('DOC', serial).replace('DOC', 'REM');

      batch.set(reminderRef, {
        id: reminderId,
        displayId,
        userId: data.organizerId,
        title: `Reminder: ${data.title} (${milestone.label})`,
        description: `This is a clinical reminder for your discovery session: "${data.title}" starting in ${milestone.label}.`,
        scheduledTime: admin.firestore.Timestamp.fromDate(reminderTime),
        nextOccurrence: admin.firestore.Timestamp.fromDate(reminderTime),
        status: 'PENDING',
        type: 'ONE_TIME',
        isSeriesMaster: false,
        channels: ['EMAIL', 'IN_APP', 'SMS'],
        participants: data.participantIds,
        clientId: 'NONE', 
        metadata: {
           appointmentId,
           clientEmail: data.clientEmail,
           clientName: data.clientName,
           location: data.location,
           isAppointmentReminder: true
        },
        visibility: 'PUBLIC', 
        createdAt: timestamp,
        updatedAt: timestamp,
        isDeleted: false
      });
    }

    await batch.commit();
  } catch (error: any) {
    console.error('[APPOINTMENT KERNEL] Reminder Initialization Failure:', error.message);
  }
}

/**
 * REMINDER PURGE: Cancels all pending reminders for an appointment.
 */
async function purgeAppointmentReminders(appointmentId: string) {
  try {
    const snap = await adminDb.collection('reminders')
      .where('metadata.appointmentId', '==', appointmentId)
      .where('status', '==', 'PENDING')
      .get();

    if (snap.empty) return;

    const batch = adminDb.batch();
    snap.docs.forEach(doc => {
      batch.update(doc.ref, { 
        status: 'CANCELLED', 
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        isDeleted: true 
      });
    });
    
    await batch.commit();
  } catch (error) {
    console.error('[APPOINTMENT KERNEL] Reminder Purge Failure:', error);
  }
}

export async function stabilizeAppointmentNode(data: Partial<TeamAppointment>, forceOverride: boolean = false) {
  try {
    const actorUid = await getVerifiedUid();
    if (!actorUid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(actorUid, APN_PERMISSIONS.APPOINTMENTS_MANAGE);
    if (!isAuthorized) throw new Error('Unauthorized');

    const userDoc = await adminDb.collection('users').doc(actorUid).get();
    const actorEmail = userDoc.data()?.email || 'orchestrator@apn.com';

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const docId = data.id || adminDb.collection('team_appointments').doc().id;
    const ref = adminDb.collection('team_appointments').doc(docId);

    const isNew = !data.id;
    let existingData: TeamAppointment | null = null;
    
    if (!isNew) {
       const existingDoc = await ref.get();
       if (existingDoc.exists) existingData = existingDoc.data() as TeamAppointment;
    }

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

    if (!forceOverride && isNew) {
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
          error: 'Temporal Collision Detected.' 
        };
      }
    }

    const firestoreStart = admin.firestore.Timestamp.fromDate(startTime);
    const firestoreEnd = admin.firestore.Timestamp.fromDate(endTime);

    const historyEntry = !isNew && existingData ? {
      timestamp: admin.firestore.Timestamp.now(),
      actorUid,
      actorEmail,
      changes: `Registry Calibration: Time shifted to ${format(startTime, 'HH:mm')} on ${format(startTime, 'yyyy-MM-dd')}.`
    } : null;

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
      payload.changeHistory = [];
      await ref.set(payload);
    } else {
      if (historyEntry) {
         payload.changeHistory = admin.firestore.FieldValue.arrayUnion(historyEntry);
      }
      await ref.update(payload);
      
      const oldStart = (existingData?.startTime as admin.firestore.Timestamp)?.toDate();
      if (oldStart && oldStart.getTime() !== startTime.getTime()) {
         await purgeAppointmentReminders(docId);
      }
    }

    await propagateAppointmentNotifications(docId, isNew ? 'CONFIRMED' : 'UPDATED');
    await initializeAppointmentReminders(docId, startTime);

    return { success: true, id: docId };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

/**
 * FOLLOW-UP ARCHITECT: Stabilizes meeting outcome and documentation.
 */
export async function saveAppointmentFollowUp(id: string, data: {
  status: AppointmentStatus;
  meetingNotes: string;
  nextSteps: string;
}) {
  try {
    const actorUid = await getVerifiedUid();
    if (!actorUid) throw new Error('Unauthenticated');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const ref = adminDb.collection('team_appointments').doc(id);
    
    await ref.update({
      ...data,
      updatedAt: timestamp
    });

    if (data.status === 'CANCELLED') {
       await purgeAppointmentReminders(id);
       await propagateAppointmentNotifications(id, 'CANCELLED');
    }

    await logAuditEvent({
      actorUid,
      actorEmail: 'staff-officer',
      action: 'APPOINTMENT_FOLLOW_UP',
      resource: 'team_appointments',
      resourceId: id,
      status: 'success',
      metadata: { newStatus: data.status }
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

/**
 * MISSION CONVERSION: Transition contact node to production project.
 */
export async function convertAppointmentToProject(appointmentId: string, projectPayload: any) {
  try {
    const actorUid = await getVerifiedUid();
    if (!actorUid) throw new Error('Unauthenticated');

    const aptRef = adminDb.collection('team_appointments').doc(appointmentId);
    const aptDoc = await aptRef.get();
    if (!aptDoc.exists) throw new Error('Appointment not found.');
    const apt = aptDoc.data() as TeamAppointment;

    // 1. Resolve Identity Node (Client)
    let clientId = projectPayload.clientId;
    
    if (!clientId && apt.clientEmail) {
       const clientSnap = await adminDb.collection('clients')
         .where('email', '==', apt.clientEmail.toLowerCase())
         .limit(1)
         .get();
       
       if (!clientSnap.empty) {
          clientId = clientSnap.docs[0].id;
       } else {
          // Initialize New Client Node
          const serial = Math.floor(Math.random() * 1000000);
          const displayId = generateAPNId('CL', serial);
          const clientRes = await adminDb.collection('clients').add({
            name: apt.clientName || 'New Liaison',
            company: projectPayload.companyName || apt.clientName || 'New Entity',
            email: apt.clientEmail.toLowerCase(),
            phone: apt.clientPhone || '',
            status: 'ACTIVE',
            displayId,
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
            updatedAt: admin.firestore.FieldValue.serverTimestamp(),
            isDeleted: false
          });
          clientId = clientRes.id;
       }
    }

    if (!clientId) throw new Error('Identity resolution failed. Email node required.');

    // 2. Initialize Production Mission
    const projectResult = await createProjectNode({
      ...projectPayload,
      clientId,
      status: 'PLANNING'
    });

    if (!projectResult.success) throw new Error(projectResult.error);

    // 3. Finalize Appointment Hub
    await aptRef.update({
       status: 'COMPLETED',
       convertedProjectId: projectResult.id,
       updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    return { success: true, projectId: projectResult.id };

  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function retryAppointmentNotification(appointmentId: string) {
  try {
    const actorUid = await getVerifiedUid();
    if (!actorUid) throw new Error('Unauthenticated');
    await propagateAppointmentNotifications(appointmentId, 'UPDATED');
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function updateAppointmentStatus(id: string, status: AppointmentStatus) {
  try {
    const actorUid = await getVerifiedUid();
    if (!actorUid) throw new Error('Unauthenticated');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const ref = adminDb.collection('team_appointments').doc(id);
    
    await ref.update({
      status,
      updatedAt: timestamp
    });

    if (status === 'CANCELLED') {
       await purgeAppointmentReminders(id);
       await propagateAppointmentNotifications(id, 'CANCELLED');
    }

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function purgeAppointmentNode(id: string) {
  try {
    const actorUid = await getVerifiedUid();
    if (!actorUid) throw new Error('Unauthenticated');

    await purgeAppointmentReminders(id);
    
    await adminDb.collection('team_appointments').doc(id).update({
      isDeleted: true,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
