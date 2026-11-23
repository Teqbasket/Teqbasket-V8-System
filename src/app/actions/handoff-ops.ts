'use server';

import { adminDb } from '@/core/firebase/admin';
import { dispatchNotification } from '@/services/notifications/kernel';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { initializeChatRoom } from './chat-ops';
import { generateAPNId } from '@/lib/id-generator';
import * as admin from 'firebase-admin';

/**
 * APN Visitor Handoff Kernel - TEMPORAL SYNC v4.0
 * 
 * Orchestrates clinical transition of public discovery sessions to human responders.
 * Implements a 120-second wait protocol with server-tracked timestamps.
 */

export async function initiateVisitorHandoff(params: {
  sessionId: string;
  visitorName: string;
  visitorEmail?: string;
  visitorPhone?: string;
  preferredContactMethod?: string;
  summary: string;
}) {
  try {
    if (!adminDb) throw new Error('Registry gateway offline.');

    // 1. Idempotency Check: Verify if a mission node already exists for this session
    const existingRoomSnap = await adminDb.collection('chatRooms')
      .where('metadata.visitorSessionId', '==', params.sessionId)
      .limit(1)
      .get();

    if (!existingRoomSnap.empty) {
      console.log(`[HANDOFF] Mission already initialized for session ${params.sessionId}.`);
      return { success: true, roomId: existingRoomSnap.docs[0].id };
    }

    // 2. Resolve Eligible Responder
    const staffSnap = await adminDb.collection('users')
      .where('roles', 'array-contains-any', ['SUPPORT', 'ADMIN', 'OWNER', 'SUPER_ADMIN'])
      .limit(1)
      .get();

    if (staffSnap.empty) {
      throw new Error('Mission Aborted: No technical orchestrators currently available.');
    }

    const responder = staffSnap.docs[0].id;
    const responderEmail = staffSnap.docs[0].data().email;

    // 3. Initialize Handoff Node (VISITOR Chat Room)
    const roomResult = await initializeChatRoom({
      type: 'VISITOR',
      participants: [responder],
      title: `Discovery: ${params.visitorName}`,
      isInternalOnly: false
    });

    if (!roomResult.success || !roomResult.roomId) {
      throw new Error('Technical Anomaly: Failed to initialize communication node.');
    }

    // 4. Stabilize Handoff Registry Node
    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    await adminDb.collection('chatRooms').doc(roomResult.roomId).update({
      'metadata.visitorSessionId': params.sessionId,
      'metadata.visitorEmail': params.visitorEmail || null,
      'metadata.visitorPhone': params.visitorPhone || null,
      'metadata.preferredContactMethod': params.preferredContactMethod || null,
      'metadata.handoffSummary': params.summary,
      'metadata.handoffStatus': 'PENDING',
      'metadata.requestedAt': timestamp,
      'metadata.waitTerminusSeconds': 120
    });

    // 5. Inject Initial Intelligence Node into chat
    await adminDb.collection('chatRooms').doc(roomResult.roomId).collection('messages').add({
      senderId: 'system-handoff',
      senderName: 'Discovery Bot',
      content: `HUMAN HANDOVER INITIALIZED.\n\nVisitor: ${params.visitorName}\nEmail: ${params.visitorEmail || 'N/A'}\n\nTechnical Brief:\n${params.summary}`,
      type: 'system',
      timestamp,
      readBy: [],
      createdAt: timestamp,
      isDeleted: false
    });

    // 6. Dispatch Alerts (Email + Portal)
    await dispatchNotification('CHAT_MESSAGE', responder, {
      senderName: 'Visitor Discovery',
      channelName: `Discovery: ${params.visitorName}`,
      resource: 'chatRooms',
      resourceId: roomResult.roomId,
      severity: 'critical'
    });

    await logAuditEvent({
      actorUid: 'system-handoff',
      actorEmail: 'handoff-kernel@apnwebworks.ca',
      action: 'VISITOR_HANDOVER_INITIALIZED',
      resource: 'chatRooms',
      resourceId: roomResult.roomId,
      status: 'success',
      metadata: { sessionId: params.sessionId, responder: responderEmail }
    });

    return { success: true, roomId: roomResult.roomId };

  } catch (error: any) {
    console.error('[HANDOFF KERNEL] Mission initialization failure:', error.message);
    return { success: false, error: error.message };
  }
}
