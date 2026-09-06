'use server';

import { adminDb } from '@/core/firebase/admin';
import { sendEmailFromAccount } from '@/services/mail';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { generateAPNId } from '@/lib/id-generator';
import { getVerifiedUid } from '@/core/security/server-auth';
import * as admin from 'firebase-admin';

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
      to: data.to.split(',').map(e => e.trim()),
      cc: data.cc ? data.cc.split(',').map(e => e.trim()) : undefined,
      bcc: data.bcc ? data.bcc.split(',').map(e => e.trim()) : undefined,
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
      to: data.to.split(',').map(e => e.trim()),
      cc: data.cc ? data.cc.split(',').map(e => e.trim()) : [],
      bcc: data.bcc ? data.bcc.split(',').map(e => e.trim()) : [],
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

    // 4. Forensic Audit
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
