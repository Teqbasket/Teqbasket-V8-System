
import 'server-only';
import { adminDb } from '@/core/firebase/admin';
import { sendEmail } from '@/services/mail';
import { NOTIFICATION_TEMPLATES } from './templates';
import { parseTemplate } from '@/lib/template-parser';
import type { NotificationEvent, NotificationChannel, NotificationSeverity } from '@/types/domain';
import * as admin from 'firebase-admin';

/**
 * APN Business OS - Event-Driven Notification Kernel
 * 
 * Orchestrates clinical propagation of system alerts across multiple channels.
 * Abstraction layer ensures primary business flows remain agnostic of delivery logic.
 */

export interface NotificationPayload extends Record<string, any> {
  severity?: NotificationSeverity;
  resource?: string;
  resourceId?: string;
}

export async function dispatchNotification(
  event: NotificationEvent,
  recipientUid: string,
  payload: NotificationPayload
) {
  try {
    // 1. Resolve Identity Profile & Preferences
    const userDoc = await adminDb.collection('users').doc(recipientUid).get();
    if (!userDoc.exists) {
      console.warn(`[NOTIFICATION KERNEL] Target identity node ${recipientUid} not resolved.`);
      return;
    }

    const profile = userDoc.data()!;
    const prefs = profile.notificationPreferences || { email: true, inApp: true, sms: false };

    // 2. Resolve Template (Dynamic DB Registry -> Static Fallback)
    let title = '';
    let message = '';

    const templateSnap = await adminDb.collection('notificationTemplates').doc(event).get();
    
    if (templateSnap.exists && templateSnap.data()?.isActive) {
      const t = templateSnap.data()!;
      title = parseTemplate(t.titleTemplate, payload);
      message = parseTemplate(t.messageTemplate, payload);
    } else {
      const templateFn = NOTIFICATION_TEMPLATES[event];
      if (!templateFn) {
        console.error(`[NOTIFICATION KERNEL] Unhandled event type: ${event}`);
        return;
      }
      const staticContent = templateFn(payload);
      title = staticContent.title;
      message = staticContent.message;
    }

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const channelsUsed: NotificationChannel[] = [];

    const dispatchMesh: Promise<any>[] = [];

    // A. IN-APP REGISTRY (Primary History)
    if (prefs.inApp) {
      channelsUsed.push('IN_APP');
      dispatchMesh.push(adminDb.collection('notifications').add({
        type: event,
        title,
        message,
        recipientUid,
        status: 'unread',
        severity: payload.severity || 'info',
        resource: payload.resource || null,
        resourceId: payload.resourceId || null,
        createdAt: timestamp,
        updatedAt: timestamp,
        isDeleted: false
      }));
    }

    // B. EMAIL NODE
    if (prefs.email && profile.email) {
      channelsUsed.push('EMAIL');
      dispatchMesh.push(sendEmail(
        profile.email, 
        `APN OS: ${title}`, 
        message
      ).catch(e => console.warn(`[NOTIFICATION KERNEL] Email dispatch failed for ${profile.email}`, e)));
    }

    // C. SMS NODE (Infrastructure Placeholder)
    if (prefs.sms && profile.phone) {
      channelsUsed.push('SMS');
      console.log(`[SMS DISPATCH] To: ${profile.phone}, Message: ${message}`);
    }

    await Promise.all(dispatchMesh);

    console.log(`[NOTIFICATION KERNEL] Event ${event} stabilized across: ${channelsUsed.join(', ')}`);

  } catch (error) {
    console.error('[NOTIFICATION KERNEL] Critical Propagation Failure:', error);
  }
}
