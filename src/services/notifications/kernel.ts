import 'server-only';
import { adminDb } from '@/core/firebase/admin';
import { sendEmail } from '@/services/mail';
import { dispatchSms } from '@/services/sms/kernel';
import { checkRateLimit } from '@/lib/rate-limiter';
import { NOTIFICATION_TEMPLATES } from './templates';
import { parseTemplate } from '@/lib/template-parser';
import type { NotificationEvent, NotificationChannel, NotificationSeverity, SmsEvent } from '@/types/domain';
import * as admin from 'firebase-admin';

/**
 * APN Business OS - Event-Driven Notification Kernel
 * 
 * Orchestrates clinical propagation of system alerts across multiple channels.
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
    // 1. Unified Dispatch Rate Limiting: 50 per hour per recipient identity node
    const rateLimit = await checkRateLimit('dispatch_notification', 50, 3600, recipientUid);
    if (!rateLimit.allowed) {
      console.warn(`[NOTIFICATION KERNEL] Propagation throttled for identity ${recipientUid}.`);
      return;
    }

    // 2. Resolve Identity Profile & Preferences
    const userDoc = await adminDb.collection('users').doc(recipientUid).get();
    if (!userDoc.exists) {
      console.warn(`[NOTIFICATION KERNEL] Target identity node ${recipientUid} not resolved.`);
      return;
    }

    const profile = userDoc.data()!;
    const prefs = profile.notificationPreferences || { email: true, inApp: true, sms: false };

    // 3. Synthesize Secure Deep-Link if missing
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:9002';
    if (!payload.secure_link && payload.resource && payload.resourceId) {
      let path = '/dashboard';
      if (payload.resource === 'projects') path = `/dashboard/projects/${payload.resourceId}`;
      else if (payload.resource === 'invoices') path = `/dashboard/finances/invoices/${payload.resourceId}`;
      else if (payload.resource === 'agreements') path = `/dashboard/agreements/${payload.resourceId}`;
      else if (payload.resource === 'tasks' && payload.projectId) path = `/dashboard/projects/${payload.projectId}`;
      else if (payload.resource === 'bookings') path = `/dashboard/bookings`;
      
      payload.secure_link = `${appUrl}${path}`;
    }

    // 4. Resolve Template (Dynamic DB Registry -> Static Fallback)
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

    // A. IN-APP REGISTRY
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
      const emailBody = payload.secure_link 
        ? `${message}\n\nSecure Access Node: ${payload.secure_link}`
        : message;

      channelsUsed.push('EMAIL');
      dispatchMesh.push(sendEmail(
        profile.email, 
        `APN OS: ${title}`, 
        emailBody
      ).catch(e => console.warn(`[NOTIFICATION KERNEL] Email dispatch failed for ${profile.email}`, e)));
    }

    // C. SMS NODE
    if (prefs.sms && profile.phone) {
      let smsEvent: SmsEvent = 'GENERAL_NOTIFICATION';
      if (event === 'DEADLINE_ALERT') smsEvent = 'CRITICAL_PROJECT_ALERT';
      if (event === 'PAYMENT_RECEIVED') smsEvent = 'TRANSACTIONAL';
      
      channelsUsed.push('SMS');
      dispatchMesh.push(dispatchSms(recipientUid, smsEvent, {
        ...payload,
        title
      }).catch(e => console.warn(`[NOTIFICATION KERNEL] SMS dispatch failed for ${recipientUid}`, e)));
    }

    await Promise.all(dispatchMesh);
    console.log(`[NOTIFICATION KERNEL] Event ${event} stabilized across: ${channelsUsed.join(', ')}`);

  } catch (error) {
    console.error('[NOTIFICATION KERNEL] Critical Propagation Failure:', error);
  }
}
