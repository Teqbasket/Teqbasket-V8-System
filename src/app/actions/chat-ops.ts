
'use server';

import { adminDb } from '@/core/firebase/admin';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { generateAPNId } from '@/lib/id-generator';
import * as admin from 'firebase-admin';
import type { ChatRoomType } from '@/types/domain';

/**
 * APN Chat Orchestration Kernel
 */

export async function initializeChatRoom(data: {
  type: ChatRoomType;
  participants: string[];
  title?: string;
  projectId?: string;
  isInternalOnly?: boolean;
}) {
  try {
    // Prevent duplicate DMs or Internal Project rooms
    const queryBase = adminDb.collection('chatRooms')
      .where('type', '==', data.type)
      .where('projectId', '==', data.projectId || null);

    if (data.type === 'DM' || (data.type === 'INTERNAL' && data.projectId)) {
      const existing = await queryBase.get();
      const match = existing.docs.find(doc => {
        const p = doc.data().participants;
        if (data.type === 'DM') {
          return p.length === 2 && p.includes(data.participants[0]) && p.includes(data.participants[1]);
        }
        return doc.data().isInternalOnly === data.isInternalOnly;
      });

      if (match) return { success: true, roomId: match.id };
    }

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const serial = Math.floor(Math.random() * 1000000);
    const displayId = generateAPNId('DOC', serial); 

    const roomPayload = {
      ...data,
      displayId,
      isInternalOnly: data.isInternalOnly || false,
      unreadCounts: data.participants.reduce((acc, uid) => ({ ...acc, [uid]: 0 }), {}),
      typing: {},
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false,
    };

    const docRef = await adminDb.collection('chatRooms').add(roomPayload);

    // Timeline Integration: Log the initialization of significant rooms
    if (data.projectId) {
      await logAuditEvent({
        actorUid: 'system-chat',
        actorEmail: 'chat-kernel@apn.com',
        action: data.isInternalOnly ? 'INTERNAL_CHAT_INITIALIZED' : 'PROJECT_CHAT_INITIALIZED',
        resource: 'projects',
        resourceId: data.projectId,
        status: 'success',
        metadata: { roomId: docRef.id, displayId }
      });
    }

    return { success: true, roomId: docRef.id };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function sendMessage(roomId: string, message: {
  senderId: string;
  senderName: string;
  content: string;
  type?: 'text' | 'system' | 'file';
  fileUrl?: string;
  fileName?: string;
  replyTo?: string;
}) {
  try {
    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const roomRef = adminDb.collection('chatRooms').doc(roomId);
    const roomDoc = await roomRef.get();

    if (!roomDoc.exists) throw new Error('Target room node not found.');
    const roomData = roomDoc.data()!;

    // 1. Add Message Node
    const msgRef = await roomRef.collection('messages').add({
      ...message,
      type: message.type || 'text',
      timestamp,
      readBy: [message.senderId],
      reactions: {},
      isPinned: false,
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false
    });

    // 2. Update Room Preview Metadata & Unread Counts
    const unreadUpdate: Record<string, any> = {};
    roomData.participants.forEach((uid: string) => {
      if (uid !== message.senderId) {
        unreadUpdate[`unreadCounts.${uid}`] = admin.firestore.FieldValue.increment(1);
      }
    });

    await roomRef.update({
      ...unreadUpdate,
      updatedAt: timestamp,
      lastMessage: {
        content: message.content,
        senderId: message.senderId,
        senderName: message.senderName,
        timestamp
      }
    });

    // Timeline Link: Only log high-priority event activity, not every message
    if (message.type === 'file' && roomData.projectId) {
      await logAuditEvent({
        actorUid: message.senderId,
        actorEmail: message.senderName,
        action: 'TECHNICAL_ARTIFACT_SHARED',
        resource: 'projects',
        resourceId: roomData.projectId,
        status: 'success',
        metadata: { roomId, fileName: message.fileName }
      });
    }

    return { success: true, messageId: msgRef.id };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function markRoomAsRead(roomId: string, userId: string) {
  try {
    await adminDb.collection('chatRooms').doc(roomId).update({
      [`unreadCounts.${userId}`]: 0
    });
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function setTypingStatus(roomId: string, userId: string, isTyping: boolean) {
  try {
    await adminDb.collection('chatRooms').doc(roomId).update({
      [`typing.${userId}`]: isTyping
    });
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function togglePinMessage(roomId: string, messageId: string, pin: boolean) {
  try {
    await adminDb.collection('chatRooms').doc(roomId).collection('messages').doc(messageId).update({
      isPinned: pin,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function addReaction(roomId: string, messageId: string, userId: string, emoji: string) {
  try {
    const msgRef = adminDb.collection('chatRooms').doc(roomId).collection('messages').doc(messageId);
    const msgDoc = await msgRef.get();
    
    if (!msgDoc.exists) throw new Error('Message node not found');
    
    const reactions = msgDoc.data()?.reactions || {};
    const uids = reactions[emoji] || [];
    
    let newUids;
    if (uids.includes(userId)) {
      newUids = uids.filter((id: string) => id !== userId);
    } else {
      newUids = [...uids, userId];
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
