
import 'server-only';
import { adminDb } from '@/core/firebase/admin';
import { sendEmail } from '@/services/mail';
import { dispatchSms } from '@/services/sms/kernel';
import { checkRateLimit } from '@/lib/rate-limiter';
import { NOTIFICATION_TEMPLATES } from './templates';
import { parseTemplate } from '@/lib/template-parser';
import { getAbsolutePortalUrl } from '@/lib/portal-urls';
import type { NotificationEvent, NotificationChannel, NotificationSeverity, SmsEvent } from '@/types/domain';
import type { PortalType } from '@/core/config/portals';
import * as admin from 'firebase-admin';

/**
 * APN Business OS - Event-Driven Notification Kernel
 * 
 * Orchestrates clinical propagation of system alerts across multiple channels.
 * Deep-links are synthesized to role-specific portal nodes (admin, cfo, coreteam, client).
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
    // 1. Unified Dispatch Rate Limiting
    // We maintain a loose throttle for the kernel to prevent catastrophic flooding,
    // but separate logic below handles noisy channel-specific rate limits.
    const kernelLimit = await checkRateLimit('notification_kernel', 100, 3600, recipientUid);
    if (!kernelLimit.allowed) {
      console.warn(`[NOTIFICATION KERNEL] Critical throttling active for identity ${recipientUid}.`);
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
    const roles = (profile.roles || []) as string[];
    const isClient = roles.includes('CLIENT');

    // 3. Synthesize Secure Deep-Link if missing
    if (!payload.secure_link && payload.resource && payload.resourceId) {
      let portalType: PortalType = 'ROOT';
      
      // A. Portal Selection Logic
      if (isClient) {
        portalType = 'CLIENT';
      } else if (['invoices', 'income', 'expenses'].includes(payload.resource)) {
        portalType = (roles.includes('CFO') || roles.includes('FINANCE') || roles.includes('OWNER') || roles.includes('SUPER_ADMIN')) ? 'CFO' : 'ADMIN';
      } else if (['projects', 'tasks'].includes(payload.resource)) {
        portalType = 'CORETEAM';
      } else if (payload.resource === 'emails') {
        portalType = 'CORETEAM';
      } else if (['securityEvents', 'auditLogs', 'global', 'sessions'].includes(payload.resource)) {
        portalType = 'ADMIN';
      } else if (['clients', 'bookings', 'leads'].includes(payload.resource)) {
        portalType = 'COO';
      } else if (['reports'].includes(payload.resource)) {
        portalType = 'CEO';
      } else if (roles.includes('SUPER_ADMIN') || roles.includes('OWNER')) {
        portalType = 'ADMIN';
      } else {
        portalType = 'CORETEAM'; // General staff fallback
      }

      // B. Path Resolution Logic
      let path = '/dashboard';
      const r = payload.resource;
      const rid = payload.resourceId;

      if (r === 'projects') path = `/dashboard/projects/${rid}`;
      else if (r === 'invoices') path = `/dashboard/finances/invoices/${rid}`;
      else if (r === 'agreements') path = `/dashboard/agreements/${rid}`;
      else if (r === 'tasks') path = `/dashboard/projects/${payload.projectId || ''}`;
      else if (r === 'bookings') path = `/dashboard/bookings`;
      else if (r === 'reports') path = `/dashboard/reports`;
      else if (r === 'managed_content') path = `/dashboard/cms`;
      else if (r === 'emails') path = `/dashboard/mail?mailboxId=${payload.mailboxId}&emailId=${rid}`;
      else if (['staff_members', 'users', 'invitations'].includes(r)) path = `/dashboard/settings`;
      else if (['securityEvents', 'auditLogs', 'sessions'].includes(r)) path = `/dashboard/security`;

      payload.secure_link = getAbsolutePortalUrl(portalType, path);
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
    const dispatchMesh: Promise<any>[] = [];

    // A. IN-APP REGISTRY (Prioritized: Always dispatch if under kernel limit)
    if (prefs.inApp) {
      dispatchMesh.push(adminDb.collection('notifications').add({
        type: event,
        title,
        message,
        recipientUid,
        status: 'unread',
        severity: payload.severity || 'info',
        resource: payload.resource || null,
        resourceId: payload.resourceId || null,
        secure_link: payload.secure_link || null,
        createdAt: timestamp,
        updatedAt: timestamp,
        isDeleted: false
      }));
    }

    // B. EMAIL NODE (Expensive: Aggressive Rate Control)
    if (prefs.email && profile.email) {
      const emailLimit = await checkRateLimit('email_dispatch', 20, 3600, recipientUid);
      if (emailLimit.allowed) {
        const emailBody = payload.secure_link 
          ? `${message}\n\nSecure Access Node: ${payload.secure_link}`
          : message;

        dispatchMesh.push(sendEmail(
          profile.email, 
          `APN OS: ${title}`, 
          emailBody
        ).catch(e => console.warn(`[NOTIFICATION KERNEL] Email dispatch failed for ${profile.email}`, e.message)));
      }
    }

    // C. SMS NODE (High-Priority: Strict Rate Control)
    if (prefs.sms && profile.phone) {
      const smsLimit = await checkRateLimit('sms_dispatch', 10, 3600, recipientUid);
      if (smsLimit.allowed) {
        let smsEvent: SmsEvent = 'GENERAL_NOTIFICATION';
        if (event === 'DEADLINE_ALERT') smsEvent = 'CRITICAL_PROJECT_ALERT';
        if (event === 'PAYMENT_RECEIVED') smsEvent = 'TRANSACTIONAL';
        
        dispatchMesh.push(dispatchSms(recipientUid, smsEvent, {
          ...payload,
          title
        }).catch(e => console.warn(`[NOTIFICATION KERNEL] SMS dispatch failed for ${recipientUid}`, e.message)));
      }
    }

    await Promise.all(dispatchMesh);

  } catch (error: any) {
    console.error('[NOTIFICATION KERNEL] Critical Propagation Failure:', error.message);
  }
}
