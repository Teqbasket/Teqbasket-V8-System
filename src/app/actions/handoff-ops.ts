'use server';

import { adminDb } from '@/core/firebase/admin';
import { dispatchNotification } from '@/services/notifications/kernel';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { initializeChatRoom } from './chat-ops';
import { headers } from 'next/headers';
import * as admin from 'firebase-admin';

/**
 * APN Visitor Handoff Kernel - FORENSIC CONTEXT v5.0
 * 
 * Orchestrates clinical transition of discovery sessions with deep metadata capture.
 * Captures entry page, device category, and approximate country while masking raw IP.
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

    const headerList = await headers();
    
    // 1. Forensic Metadata Extraction
    const userAgent = headerList.get('user-agent') || 'Unknown';
    const referer = headerList.get('referer') || 'Direct Entry';
    const country = headerList.get('x-vercel-ip-country') || headerList.get('cf-ipcountry') || 'Unknown';
    
    // Simple Device Classification
    const isMobile = /mobile|android|iphone|ipad|phone/i.test(userAgent);
    const deviceCategory = isMobile ? 'MOBILE' : 'DESKTOP';

    // 2. Idempotency Check
    const existingRoomSnap = await adminDb.collection('chatRooms')
      .where('metadata.visitorSessionId', '==', params.sessionId)
      .limit(1)
      .get();

    if (!existingRoomSnap.empty) {
      return { success: true, roomId: existingRoomSnap.docs[0].id };
    }

    // 3. Resolve Eligible Responder
    const staffSnap = await adminDb.collection('users')
      .where('roles', 'array-contains-any', ['SUPPORT', 'ADMIN', 'OWNER', 'SUPER_ADMIN'])
      .limit(1)
      .get();

    if (staffSnap.empty) {
      throw new Error('Mission Aborted: No technical orchestrators currently available.');
    }

    const responder = staffSnap.docs[0].id;
    const responderEmail = staffSnap.docs[0].data().email;

    // 4. Initialize Handoff Node
    const roomResult = await initializeChatRoom({
      type: 'VISITOR',
      participants: [responder],
      title: `Discovery: ${params.visitorName}`,
      isInternalOnly: false
    });

    if (!roomResult.success || !roomResult.roomId) {
      throw new Error('Technical Anomaly: Failed to initialize communication node.');
    }

    // 5. Stabilize Handoff Registry Node with Forensic Context
    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    await adminDb.collection('chatRooms').doc(roomResult.roomId).update({
      'metadata.visitorSessionId': params.sessionId,
      'metadata.visitorEmail': params.visitorEmail || null,
      'metadata.visitorPhone': params.visitorPhone || null,
      'metadata.preferredContactMethod': params.preferredContactMethod || null,
      'metadata.handoffSummary': params.summary,
      'metadata.handoffStatus': 'PENDING',
      'metadata.requestedAt': timestamp,
      'metadata.waitTerminusSeconds': 120,
      'metadata.context': {
        entryPage: referer,
        country: country,
        deviceCategory: deviceCategory,
        initializedAt: timestamp
      }
    });

    // 6. Inject Intelligence Node
    await adminDb.collection('chatRooms').doc(roomResult.roomId).collection('messages').add({
      senderId: 'system-handoff',
      senderName: 'Discovery Bot',
      content: `HUMAN HANDOVER INITIALIZED.\n\nVisitor: ${params.visitorName}\nLocation: ${country}\nDevice: ${deviceCategory}\n\nTechnical Brief:\n${params.summary}`,
      type: 'system',
      timestamp,
      readBy: [],
      createdAt: timestamp,
      isDeleted: false
    });

    // 7. Dispatch Alerts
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
      metadata: { sessionId: params.sessionId, country, deviceCategory }
    });

    return { success: true, roomId: roomResult.roomId };

  } catch (error: any) {
    console.error('[HANDOFF KERNEL] Mission failure:', error.message);
    return { success: false, error: error.message };
  }
}
