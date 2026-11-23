'use server';

import { adminDb } from '@/core/firebase/admin';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { generateAPNId } from '@/lib/id-generator';
import { getVerifiedUid } from '@/core/security/server-auth';
import * as admin from 'firebase-admin';
import type { ChatRoomType } from '@/types/domain';

/**
 * APN Chat Orchestration Kernel - MISSION CONTROL v4.0
 * 
 * Orchestrates clinical stabilization of real-time communication nodes.
 * Features: Atomic Acceptance, Mission Reassignment, and Presence Monitoring.
 */

export async function initializeChatRoom(data: {
  type: ChatRoomType;
  participants: string[];
  title?: string;
  projectId?: string;
  isInternalOnly?: boolean;
}) {
  try {
    const actorUid = await getVerifiedUid();
    if (!actorUid) throw new Error('Unauthenticated');

    if (!data.participants.includes(actorUid)) {
      data.participants.push(actorUid);
    }

    const queryBase = adminDb.collection('chatRooms')
      .where('type', '==', data.type)
      .where('isDeleted', '==', false);

    if (data.type === 'DM' && data.participants.length === 2) {
      const existing = await queryBase.get();
      const match = existing.docs.find(doc => {
        const p = doc.data().participants;
        return p.length === 2 && p.includes(data.participants[0]) && p.includes(data.participants[1]);
      });

      if (match) return { success: true, roomId: match.id };
    } else if (data.type === 'PROJECT' && data.projectId && data.isInternalOnly) {
       const existing = await queryBase.where('projectId', '==', data.projectId).get();
       const match = existing.docs.find(doc => doc.data().isInternalOnly === true);
       if (match) return { success: true, roomId: match.id };
    }

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const serial = Math.floor(Math.random() * 1000000);
    const displayId = generateAPNId('DOC', serial); 

    const roomPayload = {
      ...data,
      displayId,
      title: data.title || (data.type === 'DM' ? 'Direct Message' : 'Group Channel'),
      isInternalOnly: data.isInternalOnly || false,
      unreadCounts: data.participants.reduce((acc, uid) => ({ ...acc, [uid]: 0 }), {}),
      typing: {},
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false,
    };

    const docRef = await adminDb.collection('chatRooms').add(roomPayload);

    await logAuditEvent({
      actorUid: actorUid,
      actorEmail: 'chat-kernel@apn.com',
      action: 'CHAT_ROOM_INITIALIZED',
      resource: 'chatRooms',
      resourceId: docRef.id,
      status: 'success',
      metadata: { type: data.type, displayId }
    });

    return { success: true, roomId: docRef.id };
  } catch (error: any) {
    console.error('[CHAT KERNEL] Room Initialization Failure:', error.message);
    return { success: false, error: error.message };
  }
}

/**
 * ATOMIC MISSION ACCEPTANCE
 * Utilizes a transaction to prevent multiple agents from claiming the same node.
 */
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
      if (meta.responderId) throw new Error('Mission already claimed by another agent.');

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
      content: `${staffName.toUpperCase()} JOINED THE MESH. Initializing technical discovery handshake...`,
      type: 'system'
    });

    await logAuditEvent({
      actorUid,
      actorEmail: 'staff-officer',
      action: 'VISITOR_HANDOFF_ACCEPTED',
      resource: 'chatRooms',
      resourceId: roomId,
      status: 'success',
      metadata: { staffName }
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
      content: `MISSION REASSIGNED. ${staffName.toUpperCase()} IS NOW THE PRIMARY ORCHESTRATOR.`,
      type: 'system'
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function closeMission(roomId: string) {
  try {
    const actorUid = await getVerifiedUid();
    if (!actorUid) throw new Error('Unauthenticated');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    await adminDb.collection('chatRooms').doc(roomId).update({
      'metadata.handoffStatus': 'CLOSED',
      'metadata.closedAt': timestamp,
      'metadata.closedBy': actorUid,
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
  type?: 'text' | 'system' | 'file';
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
        content: message.content,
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
    const msgDoc = await msgRef.get();
    
    if (!msgDoc.exists) throw new Error('Message node not found');
    
    const reactions = msgDoc.data()?.reactions || {};
    const uids = reactions[emoji] || [];
    
    let newUids;
    if (uids.includes(actorUid)) {
      newUids = uids.filter((id: string) => id !== actorUid);
    } else {
      newUids = [...uids, actorUid];
    }
    
    await msgRef.update({
      [`reactions.${emoji}`]: newUids,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });
    
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
