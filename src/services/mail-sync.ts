
import 'server-only';
import { adminDb } from '@/core/firebase/admin';
import { decryptSecret } from '@/lib/encryption';
import * as admin from 'firebase-admin';
import { generateAPNId } from '@/lib/id-generator';
import type { EmailFolder } from '@/types/domain';
import { dispatchNotification } from '@/services/notifications/kernel';
import { logAuditEvent } from '@/core/security/audit-kernel';

/**
 * APN Mail Synchronization Service - AUDIT ENABLED v2.1
 * Orchestrates technical ingestion missions and forensic state stabilization.
 */

export async function synchronizeMailbox(mailboxId: string, limitCount: number = 20) {
  const { ImapFlow } = await import('imapflow');
  const { simpleParser } = await import('mailparser');

  const mailboxDoc = await adminDb.collection('mail_accounts').doc(mailboxId).get();
  
  if (!mailboxDoc.exists) {
    throw new Error('Target mailbox node not resolved in registry.');
  }

  const mailbox = mailboxDoc.data()!;
  if (!mailbox.imapHost || !mailbox.imapPassword) {
    throw new Error('IMAP parameters not fully stabilized for this node.');
  }

  const decryptedPassword = decryptSecret(mailbox.imapPassword);

  const client = new ImapFlow({
    host: mailbox.imapHost,
    port: parseInt(mailbox.imapPort || '993'),
    secure: mailbox.imapPort === '993' || mailbox.encryption !== 'NONE',
    auth: {
      user: mailbox.smtpUsername || mailbox.email,
      pass: decryptedPassword
    },
    logger: false,
    verifyOnly: false
  });

  try {
    await client.connect();

    const lock = await client.getMailboxLock('INBOX');
    try {
      const messages = [];
      const query = { seq: `${Math.max(1, client.mailbox.exists - limitCount + 1)}:*` };
      
      for await (const msg of client.fetch(query, { 
        source: true, 
        flags: true, 
        uid: true,
        envelope: true
      })) {
        messages.push(msg);
      }

      let newEmailsInThisCycle = 0;
      let lastSenderName = '';
      let lastSenderEmail = '';
      let lastEmailId = '';

      for (const msg of messages.reverse()) {
        const parsed = await simpleParser(msg.source);
        const messageId = (parsed as any).messageId || `uid-${msg.uid}-${mailboxId}`;
        
        const existing = await adminDb.collection('emails')
          .where('mailboxId', '==', mailboxId)
          .where('messageId', '==', messageId)
          .limit(1)
          .get();

        if (existing.empty) {
          const timestamp = (parsed as any).date ? admin.firestore.Timestamp.fromDate((parsed as any).date) : admin.firestore.FieldValue.serverTimestamp();
          
          const serial = Math.floor(Math.random() * 1000000);
          const displayId = generateAPNId('DOC', serial).replace('DOC', 'EML');

          const emailDoc = await adminDb.collection('emails').add({
            mailboxId,
            messageId,
            displayId,
            from: {
              email: (parsed as any).from?.value[0]?.address || 'unknown',
              name: (parsed as any).from?.value[0]?.name || ''
            },
            to: (parsed as any).to ? (Array.isArray((parsed as any).to) ? (parsed as any).to : [(parsed as any).to]).map((t: any) => t.value[0]?.address).filter(Boolean) : [],
            cc: (parsed as any).cc ? (Array.isArray((parsed as any).cc) ? (parsed as any).cc : [(parsed as any).cc]).map((t: any) => t.value[0]?.address).filter(Boolean) : [],
            subject: (parsed as any).subject || '(No Subject)',
            body: (parsed as any).text || (parsed as any).textAsHtml || '',
            htmlBody: (parsed as any).html || '',
            folder: 'INBOX' as EmailFolder,
            isRead: msg.flags.has('\\Seen'),
            isStarred: msg.flags.has('\\Flagged'),
            hasAttachments: (parsed as any).attachments && (parsed as any).attachments.length > 0,
            attachments: (parsed as any).attachments?.map((a: any) => ({
              fileName: a.filename || 'attachment',
              size: a.size,
              contentType: a.contentType,
              url: '#'
            })) || [],
            timestamp,
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
            updatedAt: admin.firestore.FieldValue.serverTimestamp(),
            isDeleted: false,
            imapUid: msg.uid
          });

          newEmailsInThisCycle++;
          lastSenderName = (parsed as any).from?.value[0]?.name || 'Unknown';
          lastSenderEmail = (parsed as any).from?.value[0]?.address || 'unknown';
          lastEmailId = emailDoc.id;
        }
      }

      if (newEmailsInThisCycle > 0) {
        const recipients = new Set<string>([mailbox.ownerUid, ...(mailbox.authorizedUids || [])]);
        
        for (const uid of recipients) {
          await dispatchNotification('NEW_EMAIL_RECEIVED', uid, {
            count: newEmailsInThisCycle,
            senderName: lastSenderName,
            senderEmail: lastSenderEmail,
            mailboxName: mailbox.displayName || mailbox.email,
            mailboxId: mailboxId,
            resource: 'emails',
            resourceId: newEmailsInThisCycle === 1 ? lastEmailId : 'multiple',
            severity: 'info'
          });
        }
      }

      // Background Execution Audit
      await logAuditEvent({
        actorUid: 'system-mail-sync',
        actorEmail: 'kernel@apn.com',
        action: 'MAIL_SYNC_BACKGROUND',
        resource: 'mail_accounts',
        resourceId: mailboxId,
        status: 'success',
        metadata: { newMessages: newEmailsInThisCycle }
      });

      return { success: true, count: messages.length };

    } finally {
      lock.release();
    }
  } catch (error: any) {
    console.error(`[MAIL SYNC] Synchronization Anomaly (${mailboxId}):`, error.message);
    throw error;
  } finally {
    await client.logout();
  }
}

export async function moveEmailToServerFolder(mailboxId: string, messageUid: number, targetFolder: EmailFolder) {
  const { ImapFlow } = await import('imapflow');
  
  const mailboxDoc = await adminDb.collection('mail_accounts').doc(mailboxId).get();
  if (!mailboxDoc.exists) throw new Error('Mailbox not found');
  const mailbox = mailboxDoc.data()!;
  
  const decryptedPassword = decryptSecret(mailbox.imapPassword);

  const client = new ImapFlow({
    host: mailbox.imapHost,
    port: parseInt(mailbox.imapPort || '993'),
    secure: mailbox.imapPort === '993' || mailbox.encryption !== 'NONE',
    auth: {
      user: mailbox.smtpUsername || mailbox.email,
      pass: decryptedPassword
    },
    logger: false
  });

  try {
    await client.connect();
    
    const folderMapping: Record<EmailFolder, string> = {
      'INBOX': 'INBOX',
      'SENT': 'Sent',
      'DRAFTS': 'Drafts',
      'ARCHIVE': 'Archive',
      'SPAM': 'Junk',
      'TRASH': 'Trash'
    };

    const targetPath = folderMapping[targetFolder] || targetFolder;
    const lock = await client.getMailboxLock('INBOX');
    try {
      await client.messageMove(messageUid.toString(), targetPath, { uid: true });
    } finally {
      lock.release();
    }
    
    return { success: true };
  } catch (error: any) {
    console.error('[MAIL SYNC] Remote Move Failure:', error.message);
    throw error;
  } finally {
    await client.logout();
  }
}
