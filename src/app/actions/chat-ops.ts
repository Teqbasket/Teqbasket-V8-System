
'use server';

import { adminDb } from '@/core/firebase/admin';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { generateAPNId } from '@/lib/id-generator';
import { getVerifiedUid } from '@/core/security/server-auth';
import { dispatchNotification } from '@/services/notifications/kernel';
import { processVisitorQuery } from '@/ai/flows/visitor-chat-flow';
import * as admin from 'firebase-admin';
import type { ChatRoomType } from '@/types/domain';

/**
 * APN Chat Orchestration Kernel - MISSION COMMAND v9.0
 * 
 * Orchestrates clinical stabilization of real-time communication nodes.
 * Features: Atomic Acceptance, Mission Transfer, and Visitor Real-time Sync.
 * UPDATED: Sanitized error handling for AI connectivity anomalies.
 */

export async function initializeChatRoom(data: {
  type: ChatRoomType;
  participants: string[];
  title?: string;
  projectId?: string;
  isInternalOnly?: boolean;
  visitorSessionId?: string;
}) {
  try {
    const actorUid = await getVerifiedUid();
    
    // Identity Guard: Only enforce participants if not a visitor session
    const participants = [...(data.participants || [])];
    if (actorUid && !participants.includes(actorUid)) {
      participants.push(actorUid);
    }

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const serial = Math.floor(Math.random() * 1000000);
    const displayId = generateAPNId('DOC', serial); 

    const roomPayload: any = {
      ...data,
      displayId,
      participants,
      title: data.title || (data.type === 'DM' ? 'Direct Message' : (data.type === 'VISITOR' ? 'Visitor Discovery' : 'Group Channel')),
      isInternalOnly: data.isInternalOnly || false,
      unreadCounts: participants.reduce((acc, uid) => ({ ...acc, [uid]: 0 }), {}),
      typing: {},
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false,
    };

    if (data.type === 'VISITOR' && data.visitorSessionId) {
      roomPayload.metadata = {
        visitorSessionId: data.visitorSessionId,
        handoffStatus: 'AI_ORCHESTRATION',
        requestedAt: timestamp
      };
    }

    const docRef = await adminDb.collection('chatRooms').add(roomPayload);

    await logAuditEvent({
      actorUid: actorUid || 'visitor-node',
      actorEmail: 'chat-kernel@apnwebworks.ca',
      action: 'CHAT_ROOM_INITIALIZED',
      resource: 'chatRooms',
      resourceId: docRef.id,
      status: 'success',
      metadata: { type: data.type, displayId }
    });

    return { success: true, roomId: docRef.id };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

/**
 * REAL-TIME VISITOR MESSAGE HANDSHAKE
 * Clinically stabilizes the user message and triggers the AI intelligence mesh.
 */
export async function sendVisitorMessage(params: {
  roomId: string;
  sessionId: string;
  content: string;
  history: { role: 'user' | 'model'; content: string }[];
}) {
  try {
    if (!adminDb) throw new Error('Registry Gateway Offline');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const roomRef = adminDb.collection('chatRooms').doc(params.roomId);

    // 1. Stabilize User Node in Registry
    await roomRef.collection('messages').add({
      senderId: 'visitor',
      senderName: 'Visitor',
      content: params.content,
      type: 'text',
      timestamp,
      readBy: [],
      createdAt: timestamp,
      isDeleted: false
    });

    // 2. Intelligence Handshake (AI Flow)
    const aiResult = await processVisitorQuery({
      userInput: params.content,
      history: params.history.map(m => ({ 
        role: m.role === 'model' ? 'model' : 'user', 
        content: m.content 
      }))
    });

    // 3. Stabilize AI Node in Registry
    await roomRef.collection('messages').add({
      senderId: 'apn-assistant',
      senderName: 'APN Assistant',
      content: aiResult.response,
      type: 'text',
      timestamp: admin.firestore.FieldValue.serverTimestamp(),
      readBy: [],
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      isDeleted: false
    });

    // 4. Update Room Metadata for Discovery
    const roomUpdate: any = {
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      lastMessage: {
        content: aiResult.response,
        senderId: 'apn-assistant',
        senderName: 'APN Assistant',
        timestamp: admin.firestore.FieldValue.serverTimestamp()
      }
    };

    if (aiResult.suggestedAction === 'TALK') {
      roomUpdate['metadata.handoffSummary'] = aiResult.handoffSummary || "Visitor reached a technical dead-end in AI discovery or requested human assistance.";
      roomUpdate['metadata.handoffStatus'] = 'PENDING';
    }

    if (aiResult.bookingDraft) {
      roomUpdate['metadata.bookingDraft'] = aiResult.bookingDraft;
    }

    await roomRef.update(roomUpdate);

    return { 
      success: true, 
      suggestedAction: aiResult.suggestedAction,
      handoffSummary: aiResult.handoffSummary,
      bookingDraft: aiResult.bookingDraft
    };

  } catch (error: any) {
    console.error('[CHAT KERNEL] Visitor Message Failure:', error.message);
    
    // SANITIZED FALLBACK: Ensure the registry remains stable even on critical AI failure
    const fallbackMsg = "The technical assistant is currently experiencing an anomaly. Please request a human orchestrator for immediate discovery.";
    
    try {
      const roomRef = adminDb.collection('chatRooms').doc(params.roomId);
      await roomRef.collection('messages').add({
        senderId: 'apn-assistant',
        senderName: 'APN Assistant',
        content: fallbackMsg,
        type: 'text',
        timestamp: admin.firestore.FieldValue.serverTimestamp(),
        readBy: [],
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        isDeleted: false
      });
      await roomRef.update({ 'metadata.handoffStatus': 'PENDING' });
    } catch (e) {}

    return { 
      success: false, 
      error: fallbackMsg,
      suggestedAction: 'TALK'
    };
  }
}

export async function acceptHandoffMission(roomId: string) {
  try {
    const actorUid = await getVerifiedUid();
    if (!actorUid) throw new Error('Unauthenticated');

    const roomRef = adminDb.collection('chatRooms').doc(roomId);
    const staffDoc = await adminDb.collection('staff_members').doc(actorUid).get();
    const staffName = staffDoc.data()?.name || 'A technical orchestrator';
    const timestamp = admin.firestore.FieldValue.serverTimestamp();

    await adminDb.runTransaction(async (transaction) => {
      const doc = await transaction.get(roomRef);
      if (!doc.exists) throw new Error('Node not found.');
      
      const meta = doc.data()?.metadata || {};
      if (meta.responderId) throw new Error('Mission already claimed.');

      transaction.update(roomRef, {
        'metadata.handoffStatus': 'ACCEPTED',
        'metadata.acceptedAt': timestamp,
        'metadata.responderId': actorUid,
        'participants': admin.firestore.FieldValue.arrayUnion(actorUid),
        updatedAt: timestamp
      });
    });

    await sendMessage(roomId, {
      senderName: 'System',
      content: `${staffName.toUpperCase()} JOINED THE MESH.`,
      type: 'system'
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function initiateChatTransfer(roomId: string, targetUid: string, contextNote: string) {
  try {
    const actorUid = await getVerifiedUid();
    if (!actorUid) throw new Error('Unauthenticated');

    const roomRef = adminDb.collection('chatRooms').doc(roomId);
    const timestamp = admin.firestore.FieldValue.serverTimestamp();

    // STABILIZATION: Add target to participants so they can resolve the room node immediately
    await roomRef.update({
      'participants': admin.firestore.FieldValue.arrayUnion(targetUid),
      'metadata.transfer': {
        targetUid,
        originUid: actorUid,
        contextNote,
        status: 'PENDING',
        initializedAt: timestamp
      },
      updatedAt: timestamp
    });

    await dispatchNotification('CHAT_MESSAGE', targetUid, {
      senderName: 'System',
      channelName: 'Incoming Mission Transfer',
      resource: 'chatRooms',
      resourceId: roomId,
      severity: 'critical'
    });

    await logAuditEvent({
      actorUid: actorUid,
      actorEmail: 'staff-officer',
      action: 'CHAT_TRANSFER_INITIATED',
      resource: 'chatRooms',
      resourceId: roomId,
      status: 'success',
      metadata: { targetUid }
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function acceptChatTransfer(roomId: string) {
  try {
    const actorUid = await getVerifiedUid();
    if (!actorUid) throw new Error('Unauthenticated');

    const roomRef = adminDb.collection('chatRooms').doc(roomId);
    const staffDoc = await adminDb.collection('staff_members').doc(actorUid).get();
    const staffName = staffDoc.data()?.name || 'New Orchestrator';
    const timestamp = admin.firestore.FieldValue.serverTimestamp();

    await adminDb.runTransaction(async (transaction) => {
      const doc = await transaction.get(roomRef);
      if (!doc.exists) throw new Error('Node not found.');
      const data = doc.data()!;
      const transfer = data.metadata?.transfer;

      if (!transfer || transfer.targetUid !== actorUid) {
        throw new Error('Transfer node not resolved for current identity.');
      }

      transaction.update(roomRef, {
        'metadata.responderId': actorUid,
        'metadata.transfer.status': 'ACCEPTED',
        'metadata.transfer.acceptedAt': timestamp,
        'participants': admin.firestore.FieldValue.arrayUnion(actorUid),
        updatedAt: timestamp
      });
    });

    await sendMessage(roomId, {
      senderName: 'System',
      content: `MISSION TRANSFERRED. ${staffName.toUpperCase()} IS NOW THE PRIMARY ORCHESTRATOR.`,
      type: 'system'
    });

    await logAuditEvent({
      actorUid: actorUid,
      actorEmail: 'staff-officer',
      action: 'CHAT_TRANSFER_ACCEPTED',
      resource: 'chatRooms',
      resourceId: roomId,
      status: 'success'
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function declineChatTransfer(roomId: string) {
  try {
    const actorUid = await getVerifiedUid();
    if (!actorUid) throw new Error('Unauthenticated');

    const roomRef = adminDb.collection('chatRooms').doc(roomId);
    const roomDoc = await roomRef.get();
    const transfer = roomDoc.data()?.metadata?.transfer;

    if (!transfer) throw new Error('No transfer node resolved.');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();

    await roomRef.update({
      'metadata.transfer.status': 'DECLINED',
      'metadata.transfer.declinedAt': timestamp,
      updatedAt: timestamp
    });

    await dispatchNotification('CHAT_MESSAGE', transfer.originUid, {
      senderName: 'System',
      channelName: 'Transfer Declined',
      resource: 'chatRooms',
      resourceId: roomId,
      severity: 'warning'
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

/**
 * MISSION TERMINUS ARCHITECT
 * Archive discovery node and initialize post-closure feedback mesh.
 */
export async function closeMission(roomId: string, closedByVisitor = false) {
  try {
    const actorUid = await getVerifiedUid();
    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const roomRef = adminDb.collection('chatRooms').doc(roomId);
    
    const roomDoc = await roomRef.get();
    if (!roomDoc.exists) throw new Error('Mission node not resolved.');
    const roomData = roomDoc.data()!;

    if (roomData.metadata?.handoffStatus === 'CLOSED') {
      return { success: true, message: 'Registry node already stabilized.' };
    }

    await roomRef.update({
      'metadata.handoffStatus': 'CLOSED',
      'metadata.closedAt': timestamp,
      'metadata.closedBy': actorUid || 'visitor',
      updatedAt: timestamp
    });

    await sendMessage(roomId, {
      senderName: 'System',
      content: `MISSION REACHED TERMINUS. DISCOVERY SESSION CLOSED.`,
      type: 'system'
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function reassignMission(roomId: string, targetUid: string) {
  try {
    const actorUid = await getVerifiedUid();
    if (!actorUid) throw new Error('Unauthenticated');

    const roomRef = adminDb.collection('chatRooms').doc(roomId);
    const staffDoc = await adminDb.collection('staff_members').doc(targetUid).get();
    if (!staffDoc.exists) throw new Error('Target personnel node not found.');
    
    const staffName = staffDoc.data()?.name;
    const timestamp = admin.firestore.FieldValue.serverTimestamp();

    await roomRef.update({
      'metadata.responderId': targetUid,
      'metadata.reassignedAt': timestamp,
      'metadata.reassignedBy': actorUid,
      'participants': admin.firestore.FieldValue.arrayUnion(targetUid),
      updatedAt: timestamp
    });

    await sendMessage(roomId, {
      senderName: 'System',
      content: `ADMIN REASSIGNMENT: ${staffName.toUpperCase()} IS NOW THE PRIMARY ORCHESTRATOR.`,
      type: 'system'
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function recordRoomView(roomId: string) {
  try {
    const actorUid = await getVerifiedUid();
    if (!actorUid) return;

    await adminDb.collection('chatRooms').doc(roomId).update({
      'metadata.viewingUids': admin.firestore.FieldValue.arrayUnion(actorUid)
    });
  } catch (e) {}
}

export async function stopRoomView(roomId: string) {
  try {
    const actorUid = await getVerifiedUid();
    if (!actorUid) return;

    await adminDb.collection('chatRooms').doc(roomId).update({
      'metadata.viewingUids': admin.firestore.FieldValue.arrayRemove(actorUid)
    });
  } catch (e) {}
}

export async function sendMessage(roomId: string, message: {
  senderName: string;
  content: string;
  type?: 'text' | 'system' | 'file' | 'audio';
  fileUrl?: string;
  fileName?: string;
  replyTo?: string;
}) {
  try {
    const actorUid = await getVerifiedUid();
    if (!actorUid && message.type !== 'system') throw new Error('Unauthenticated');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const roomRef = adminDb.collection('chatRooms').doc(roomId);
    const roomDoc = await roomRef.get();

    if (!roomDoc.exists) throw new Error('Target room node not found.');
    const roomData = roomDoc.data()!;

    const msgRef = await roomRef.collection('messages').add({
      ...message,
      senderId: actorUid || 'system',
      type: message.type || 'text',
      timestamp,
      readBy: actorUid ? [actorUid] : [],
      reactions: {},
      isPinned: false,
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false
    });

    const unreadUpdate: Record<string, any> = {};
    if (roomData.participants) {
      roomData.participants.forEach((uid: string) => {
        if (uid !== actorUid) {
          unreadUpdate[`unreadCounts.${uid}`] = admin.firestore.FieldValue.increment(1);
        }
      });
    }

    await roomRef.update({
      ...unreadUpdate,
      updatedAt: timestamp,
      lastMessage: {
        content: message.type === 'audio' ? '🎤 Voice Message' : message.content,
        senderId: actorUid || 'system',
        senderName: message.senderName,
        timestamp
      }
    });

    return { success: true, messageId: msgRef.id };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function markRoomAsRead(roomId: string) {
  try {
    const actorUid = await getVerifiedUid();
    if (!actorUid) return { success: false };

    await adminDb.collection('chatRooms').doc(roomId).update({
      [`unreadCounts.${actorUid}`]: 0
    });
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function setTypingStatus(roomId: string, isTyping: boolean) {
  try {
    const actorUid = await getVerifiedUid();
    if (!actorUid) return { success: false };

    await adminDb.collection('chatRooms').doc(roomId).update({
      [`typing.${actorUid}`]: isTyping
    });
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function addReaction(roomId: string, messageId: string, emoji: string) {
  try {
    const actorUid = await getVerifiedUid();
    if (!actorUid) throw new Error('Unauthenticated');

    const msgRef = adminDb.collection('chatRooms').doc(roomId).collection('messages').doc(messageId);
    
    await adminDb.runTransaction(async (transaction) => {
      const doc = await transaction.get(msgRef);
      if (!doc.exists) throw new Error('Node not found');
      
      const reactions = doc.data()?.reactions || {};
      const uids = reactions[emoji] || [];
      
      let newUids;
      if (uids.includes(actorUid)) {
        newUids = uids.filter((id: string) => id !== actorUid);
      } else {
        newUids = [...uids, actorUid];
      }
      
      transaction.update(msgRef, {
        [`reactions.${emoji}`]: newUids,
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });
    });
    
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
