'use server';

import { adminDb } from '@/core/firebase/admin';
import { sendEmailFromAccount } from '@/services/mail';
import { moveEmailToServerFolder } from '@/services/mail-sync';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { generateAPNId } from '@/lib/id-generator';
import { getVerifiedUid } from '@/core/security/server-auth';
import { verifyMailboxAccess } from './mail-settings';
import { getLegalFooterText } from '@/lib/legal-mesh';
import * as admin from 'firebase-admin';
import type { EmailFolder } from '@/types/domain';

/**
 * APN Mail Operations Kernel - SECURITY HARDENED v7.0
 * Orchestrates clinical dispatches and registry synchronization with strict authorization handshakes.
 * ENFORCEMENT: All outbound dispatches automatically append the Legal Compliance Footer.
 */

/**
 * Captures UI-driven mail events for forensic auditing.
 */
export async function recordMailAudit(params: {
  action: 'EMAIL_OPEN' | 'ATTACHMENT_DOWNLOAD' | 'MAILBOX_SELECT' | 'EMAIL_COMPOSE_INIT';
  mailboxId: string;
  messageId?: string;
  metadata?: any;
}) {
  const uid = await getVerifiedUid();
  if (!uid) return;

  // Authorization Check
  const isPermitted = await verifyMailboxAccess(uid, params.mailboxId);
  if (!isPermitted) {
    console.warn(`[MAIL SECURITY] Unauthorized audit attempt for mailbox ${params.mailboxId} by ${uid}`);
    return;
  }

  const userDoc = await adminDb.collection('users').doc(uid).get();
  const userData = userDoc.data();
  const roles = userData?.roles || [];

  await logAuditEvent({
    actorUid: uid,
    actorEmail: userData?.email || 'unknown',
    action: params.action,
    resource: 'emails',
    resourceId: params.messageId || params.mailboxId,
    status: 'success',
    metadata: {
      mailboxId: params.mailboxId,
      roles,
      ...params.metadata
    }
  });
}

export async function sendEmailAction(data: {
  mailboxId: string;
  to: string;
  cc?: string;
  bcc?: string;
  subject: string;
  body: string;
  projectId?: string;
  clientId?: string;
  draftId?: string; 
}) {
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('Unauthenticated: Access Key Missing');

    // 1. Authorization Handshake
    const isPermitted = await verifyMailboxAccess(uid, data.mailboxId);
    if (!isPermitted) throw new Error('Access Denied: Identity not authorized for this mailbox node.');

    const userDoc = await adminDb.collection('users').doc(uid).get();
    const roles = userDoc.data()?.roles || [];

    // 2. Resolve Account Attributes
    const mailboxDoc = await adminDb.collection('mail_accounts').doc(data.mailboxId).get();
    if (!mailboxDoc.exists) throw new Error('Mailbox node not resolved in registry.');
    const mailbox = mailboxDoc.data()!;

    // 3. COMPLIANCE MESH: Append Legal Footer
    const legalFooter = await getLegalFooterText();
    const finalBody = `${data.body}${legalFooter}`;

    // 4. Execute SMTP Handshake
    const result = await sendEmailFromAccount({
      accountId: data.mailboxId,
      to: data.to.split(',').map(e => e.trim()).filter(Boolean),
      cc: data.cc ? data.cc.split(',').map(e => e.trim()).filter(Boolean) : undefined,
      bcc: data.bcc ? data.bcc.split(',').map(e => e.trim()).filter(Boolean) : undefined,
      subject: data.subject,
      body: finalBody
    });

    if (!result.success) throw new Error(result.error);

    // 5. Stabilize SENT record in registry
    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const serial = Math.floor(Math.random() * 1000000);
    const displayId = generateAPNId('DOC', serial).replace('DOC', 'EML');

    const emailDoc = {
      mailboxId: data.mailboxId,
      from: { 
        email: mailbox.email, 
        name: mailbox.fromName || mailbox.displayName || 'APN Officer' 
      },
      to: data.to.split(',').map(e => e.trim()).filter(Boolean),
      cc: data.cc ? data.cc.split(',').map(e => e.trim()).filter(Boolean) : [],
      bcc: data.bcc ? data.bcc.split(',').map(e => e.trim()).filter(Boolean) : [],
      subject: data.subject,
      body: data.body, // Store original body in registry, send finalBody
      folder: 'SENT' as EmailFolder,
      isRead: true,
      isStarred: false,
      hasAttachments: false,
      timestamp,
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false,
      displayId,
      clientId: data.clientId || null,
      projectId: data.projectId || null
    };

    await adminDb.collection('emails').add(emailDoc);

    // 6. Clean up Draft Node if applicable
    if (data.draftId) {
      await adminDb.collection('emails').doc(data.draftId).update({
        isDeleted: true,
        updatedAt: timestamp
      });
    }

    // 7. Forensic Audit
    await logAuditEvent({
      actorUid: uid,
      actorEmail: mailbox.email,
      action: 'EMAIL_SEND',
      resource: 'emails',
      resourceId: displayId,
      status: 'success',
      metadata: { 
        to: data.to, 
        subject: data.subject,
        mailboxId: data.mailboxId,
        roles
      }
    });

    return { success: true };
  } catch (error: any) {
    console.error('[MAIL ACTION] Transmission Failure:', error.message);
    return { success: false, error: error.message };
  }
}

export async function stabilizeDraftAction(data: {
  id?: string;
  mailboxId: string;
  to?: string;
  cc?: string;
  bcc?: string;
  subject?: string;
  body?: string;
  projectId?: string;
  clientId?: string;
}) {
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('Unauthenticated');

    // 1. Authorization Handshake
    const isPermitted = await verifyMailboxAccess(uid, data.mailboxId);
    if (!isPermitted) throw new Error('Access Denied: Identity not permitted to access this node.');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const isNew = !data.id;
    const docId = data.id || adminDb.collection('emails').doc().id;
    const ref = adminDb.collection('emails').doc(docId);

    const mailboxDoc = await adminDb.collection('mail_accounts').doc(data.mailboxId).get();
    const mailbox = mailboxDoc.data() || { email: 'unknown' };

    const payload: any = {
      mailboxId: data.mailboxId,
      from: { 
        email: mailbox.email, 
        name: mailbox.fromName || mailbox.displayName || 'APN Officer' 
      },
      to: data.to ? data.to.split(',').map(e => e.trim()).filter(Boolean) : [],
      cc: data.cc ? data.cc.split(',').map(e => e.trim()).filter(Boolean) : [],
      bcc: data.bcc ? data.bcc.split(',').map(e => e.trim()).filter(Boolean) : [],
      subject: data.subject || '(No Subject)',
      body: data.body || '',
      folder: 'DRAFTS' as EmailFolder,
      isRead: true,
      isStarred: false,
      updatedAt: timestamp,
      isDeleted: false,
      clientId: data.clientId || null,
      projectId: data.projectId || null
    };

    if (isNew) {
      const serial = Math.floor(Math.random() * 1000000);
      payload.displayId = generateAPNId('DOC', serial).replace('DOC', 'DRF');
      payload.createdAt = timestamp;
      payload.timestamp = timestamp;
      await ref.set(payload);
    } else {
      await ref.update(payload);
    }

    return { success: true, id: docId };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function purgeEmailAction(emailId: string) {
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('Unauthenticated');

    const emailRef = adminDb.collection('emails').doc(emailId);
    const emailDoc = await emailRef.get();
    if (!emailDoc.exists) throw new Error('Email node not resolved.');
    const data = emailDoc.data()!;

    // 1. Authorization Handshake
    const isPermitted = await verifyMailboxAccess(uid, data.mailboxId);
    if (!isPermitted) throw new Error('Access Denied: Identity not authorized for this node.');

    const userDoc = await adminDb.collection('users').doc(uid).get();
    const roles = userDoc.data()?.roles || [];

    await emailRef.update({
      isDeleted: true,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    await logAuditEvent({
      actorUid: uid,
      actorEmail: userDoc.data()?.email || 'unknown',
      action: 'EMAIL_PURGE',
      resource: 'emails',
      resourceId: data.displayId || emailId,
      status: 'success',
      metadata: { mailboxId: data.mailboxId, roles }
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function moveEmailToFolderAction(emailId: string, targetFolder: EmailFolder) {
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('Unauthenticated');

    const emailRef = adminDb.collection('emails').doc(emailId);
    const emailDoc = await emailRef.get();
    if (!emailDoc.exists) throw new Error('Email node not resolved.');
    const data = emailDoc.data()!;

    // 1. Authorization Handshake
    const isPermitted = await verifyMailboxAccess(uid, data.mailboxId);
    if (!isPermitted) throw new Error('Access Denied: Identity not permitted to modify this node.');

    const userDoc = await adminDb.collection('users').doc(uid).get();
    const roles = userDoc.data()?.roles || [];

    // 2. Synchronize with Remote IMAP Server if possible
    if (data.imapUid && data.mailboxId) {
      try {
        await moveEmailToServerFolder(data.mailboxId, data.imapUid, targetFolder);
      } catch (e) {
        console.warn('[MAIL ACTION] Remote folder move failed. Updating local registry only.', e);
      }
    }

    // 3. Stabilize Registry Transition
    await emailRef.update({
      folder: targetFolder,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    // 4. Forensic Audit
    await logAuditEvent({
      actorUid: uid,
      actorEmail: userDoc.data()?.email || 'unknown',
      action: 'EMAIL_RELOCATE',
      resource: 'emails',
      resourceId: data.displayId || emailId,
      status: 'success',
      metadata: { 
        mailboxId: data.mailboxId, 
        targetFolder,
        roles 
      }
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
