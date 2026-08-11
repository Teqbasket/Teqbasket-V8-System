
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
    // Prevent duplicate DMs
    if (data.type === 'DM') {
      const existing = await adminDb.collection('chatRooms')
        .where('type', '==', 'DM')
        .where('participants', 'array-contains', data.participants[0])
        .get();
      
      const dm = existing.docs.find(doc => {
        const p = doc.data().participants;
        return p.length === 2 && p.includes(data.participants[1]);
      });

      if (dm) return { success: true, roomId: dm.id };
    }

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const serial = Math.floor(Math.random() * 1000000);
    const displayId = generateAPNId('DOC', serial); // General doc type for internal logic

    const roomPayload = {
      ...data,
      displayId,
      isInternalOnly: data.isInternalOnly || false,
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false,
    };

    const docRef = await adminDb.collection('chatRooms').add(roomPayload);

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
}) {
  try {
    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    
    // 1. Add Message Node
    const msgRef = await adminDb.collection('chatRooms').doc(roomId).collection('messages').add({
      ...message,
      type: message.type || 'text',
      timestamp,
      readBy: [message.senderId],
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false
    });

    // 2. Update Room Preview Metadata
    await adminDb.collection('chatRooms').doc(roomId).update({
      updatedAt: timestamp,
      lastMessage: {
        content: message.content,
        senderId: message.senderId,
        senderName: message.senderName,
        timestamp
      }
    });

    return { success: true, messageId: msgRef.id };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
