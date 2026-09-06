'use server';

import { adminDb } from '@/core/firebase/admin';
import { sendEmailFromAccount } from '@/services/mail';
import { moveEmailToServerFolder } from '@/services/mail-sync';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { generateAPNId } from '@/lib/id-generator';
import { getVerifiedUid } from '@/core/security/server-auth';
import * as admin from 'firebase-admin';
import type { EmailFolder } from '@/types/domain';

/**
 * APN Mail Operations Kernel
 * Orchestrates clinical dispatches and registry synchronization.
 */

export async function sendEmailAction(data: {
  mailboxId: string;
  to: string;
  cc?: string;
  bcc?: string;
  subject: string;
  body: string;
  projectId?: string;
  clientId?: string;
  draftId?: string; // Optional ID to purge after sending
}) {
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('Unauthenticated');

    // 1. Resolve Account Attributes
    const mailboxDoc = await adminDb.collection('mail_accounts').doc(data.mailboxId).get();
    if (!mailboxDoc.exists) throw new Error('Mailbox node not found');
    const mailbox = mailboxDoc.data()!;

    // 2. Execute SMTP Handshake
    const result = await sendEmailFromAccount({
      accountId: data.mailboxId,
      to: data.to.split(',').map(e => e.trim()).filter(Boolean),
      cc: data.cc ? data.cc.split(',').map(e => e.trim()).filter(Boolean) : undefined,
      bcc: data.bcc ? data.bcc.split(',').map(e => e.trim()).filter(Boolean) : undefined,
      subject: data.subject,
      body: data.body
    });

    if (!result.success) throw new Error(result.error);

    // 3. Stabilize SENT record in registry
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
      body: data.body,
      folder: 'SENT',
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

    // 4. Clean up Draft Node if applicable
    if (data.draftId) {
      await adminDb.collection('emails').doc(data.draftId).update({
        isDeleted: true,
        updatedAt: timestamp
      });
    }

    // 5. Forensic Audit
    await logAuditEvent({
      actorUid: uid,
      actorEmail: mailbox.email,
      action: 'EMAIL_DISPATCH_SUCCESS',
      resource: 'emails',
      resourceId: displayId,
      status: 'success',
      metadata: { to: data.to, subject: data.subject }
    });

    return { success: true };
  } catch (error: any) {
    console.error('[MAIL ACTION] Transmission Failure:', error.message);
    return { success: false, error: error.message };
  }
}

/**
 * Stabilizes a draft node in the registry.
 */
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
      folder: 'DRAFTS',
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

/**
 * Clinically purges an email node from the registry.
 */
export async function purgeEmailAction(emailId: string) {
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('Unauthenticated');

    await adminDb.collection('emails').doc(emailId).update({
      isDeleted: true,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

/**
 * Relocates a dispatch to a different folder and synchronizes with server.
 */
export async function moveEmailToFolderAction(emailId: string, targetFolder: EmailFolder) {
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('Unauthenticated');

    const emailRef = adminDb.collection('emails').doc(emailId);
    const emailDoc = await emailRef.get();
    
    if (!emailDoc.exists) throw new Error('Email node not resolved.');
    const data = emailDoc.data()!;

    // 1. Synchronize with Remote IMAP Server if possible
    if (data.imapUid && data.mailboxId) {
      try {
        await moveEmailToServerFolder(data.mailboxId, data.imapUid, targetFolder);
      } catch (e) {
        console.warn('[MAIL ACTION] Remote folder move failed. Updating local registry only.', e);
      }
    }

    // 2. Stabilize Registry Transition
    await emailRef.update({
      folder: targetFolder,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
