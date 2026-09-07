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
import { format } from 'date-fns';

/**
 * APN Business OS - Event-Driven Alert Kernel
 * 
 * Orchestrates clinical propagation of system alerts across multiple channels.
 * Respects global quiet hours and administrative escalation policies.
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
    const kernelLimit = await checkRateLimit('notification_kernel', 100, 3600, recipientUid);
    if (!kernelLimit.allowed) {
      console.warn(`[ALERT KERNEL] Throttling active for user ${recipientUid}.`);
      return;
    }

    // 2. Resolve User Profile & Preferences
    const userDoc = await adminDb.collection('users').doc(recipientUid).get();
    if (!userDoc.exists) return;

    const profile = userDoc.data()!;
    const prefs = profile.notificationPreferences || { email: true, inApp: true, sms: false };
    const roles = (profile.roles || []) as string[];
    const isClient = roles.includes('CLIENT');

    // 3. Resolve Global System Configuration
    const globalConfigSnap = await adminDb.collection('managed_content').doc('notification-configuration').get();
    const globalConfig = globalConfigSnap.exists ? globalConfigSnap.data() : { quietHoursEnabled: false };

    // 4. Quiet Hours Protocol
    // Non-critical alerts are suppressed if quiet hours are enabled.
    if (globalConfig?.quietHoursEnabled && payload.severity !== 'critical') {
      const now = new Date();
      const currentTime = format(now, 'HH:mm');
      const { quietHoursStart, quietHoursEnd } = globalConfig;
      
      const isQuiet = quietHoursStart < quietHoursEnd 
        ? (currentTime >= quietHoursStart && currentTime <= quietHoursEnd)
        : (currentTime >= quietHoursStart || currentTime <= quietHoursEnd);

      if (isQuiet) {
        console.log(`[ALERT KERNEL] Quiet hours active. Suppressing non-critical dispatch for ${recipientUid}.`);
        return;
      }
    }

    // 5. Synthesize Secure Deep-Link
    if (!payload.secure_link && payload.resource && payload.resourceId) {
      let portalType: PortalType = 'ROOT';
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
        portalType = 'CORETEAM';
      }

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

    // 6. Resolve Narrative Template
    let title = '';
    let message = '';

    const templateSnap = await adminDb.collection('notificationTemplates').doc(event).get();
    if (templateSnap.exists && templateSnap.data()?.isActive) {
      const t = templateSnap.data()!;
      title = parseTemplate(t.titleTemplate, payload);
      message = parseTemplate(t.messageTemplate, payload);
    } else {
      const templateFn = NOTIFICATION_TEMPLATES[event];
      if (!templateFn) return;
      const staticContent = templateFn(payload);
      title = staticContent.title;
      message = staticContent.message;
    }

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const dispatchMesh: Promise<any>[] = [];

    // A. System App Alert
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

    // B. Email Dispatch
    if (prefs.email && profile.email) {
      const emailLimit = await checkRateLimit('email_dispatch', 20, 3600, recipientUid);
      if (emailLimit.allowed) {
        const emailBody = payload.secure_link 
          ? `${message}\n\nSecure Access: ${payload.secure_link}`
          : message;

        dispatchMesh.push(sendEmail(
          profile.email, 
          `${globalConfig?.emailSenderName || 'APN OS'}: ${title}`, 
          emailBody
        ).catch(e => console.warn(`[ALERT KERNEL] Email failed for ${profile.email}`, e.message)));
      }
    }

    // C. Mobile Text (SMS)
    if (prefs.sms && profile.phone && globalConfig?.smsEnabled) {
      const smsLimit = await checkRateLimit('sms_dispatch', 10, 3600, recipientUid);
      if (smsLimit.allowed) {
        let smsEvent: SmsEvent = 'GENERAL_NOTIFICATION';
        if (event === 'DEADLINE_ALERT') smsEvent = 'CRITICAL_PROJECT_ALERT';
        if (event === 'PAYMENT_RECEIVED') smsEvent = 'TRANSACTIONAL';
        
        dispatchMesh.push(dispatchSms(recipientUid, smsEvent, {
          ...payload,
          title
        }).catch(e => console.warn(`[ALERT KERNEL] SMS failed for ${recipientUid}`, e.message)));
      }
    }

    await Promise.all(dispatchMesh);

  } catch (error: any) {
    console.error('[ALERT KERNEL] Critical Propagation Failure:', error.message);
  }
}
