import 'server-only';
import { adminDb } from '@/core/firebase/admin';
import { decryptSecret } from '@/lib/encryption';
import * as admin from 'firebase-admin';
import { generateAPNId } from '@/lib/id-generator';
import type { EmailFolder } from '@/types/domain';
import { dispatchNotification } from '@/services/notifications/kernel';

/**
 * APN Mail Synchronization Service
 * 
 * Orchestrates clinical IMAP handshakes to ingest real email dispatches.
 * Utilizes dynamic imports for Node-only modules to satisfy Next.js 15 bundler constraints.
 */

export async function synchronizeMailbox(mailboxId: string, limitCount: number = 20) {
  // --- DYNAMIC MODULE HANDSHAKE ---
  // We utilize dynamic imports to ensure Node.js built-ins (net, tls) are only resolved on the server.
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

    // Select the primary ingest node
    const lock = await client.getMailboxLock('INBOX');
    try {
      // Fetch recent messages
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

      console.log(`[MAIL SYNC] Fetched ${messages.length} messages for ${mailbox.email}`);

      // Process in reverse (newest first)
      for (const msg of messages.reverse()) {
        const parsed = await simpleParser(msg.source);
        const messageId = (parsed as any).messageId || `uid-${msg.uid}-${mailboxId}`;
        
        // 1. Idempotency Check: Verify if node already exists
        const existing = await adminDb.collection('emails')
          .where('mailboxId', '==', mailboxId)
          .where('messageId', '==', messageId)
          .limit(1)
          .get();

        if (existing.empty) {
          const timestamp = (parsed as any).date ? admin.firestore.Timestamp.fromDate((parsed as any).date) : admin.firestore.FieldValue.serverTimestamp();
          
          const serial = Math.floor(Math.random() * 1000000);
          const displayId = generateAPNId('DOC', serial).replace('DOC', 'EML');

          // 2. Registry Stabilization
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
            folder: 'INBOX',
            isRead: msg.flags.has('\\Seen'),
            isStarred: msg.flags.has('\\Flagged'),
            hasAttachments: (parsed as any).attachments && (parsed as any).attachments.length > 0,
            attachments: (parsed as any).attachments?.map((a: any) => ({
              fileName: a.filename || 'attachment',
              size: a.size,
              contentType: a.contentType,
              url: '#' // Logic for actual storage URL would go here
            })) || [],
            timestamp,
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
            updatedAt: admin.firestore.FieldValue.serverTimestamp(),
            isDeleted: false,
            imapUid: msg.uid // Store UID for future move/delete actions
          });

          // 3. Dispatch Notification to authorized identity nodes
          const recipients = new Set<string>([mailbox.ownerUid, ...(mailbox.authorizedUids || [])]);
          
          for (const uid of recipients) {
            await dispatchNotification('NEW_EMAIL_RECEIVED', uid, {
              senderName: (parsed as any).from?.value[0]?.name || 'Unknown',
              senderEmail: (parsed as any).from?.value[0]?.address || 'unknown',
              mailboxName: mailbox.displayName || mailbox.email,
              mailboxId: mailboxId,
              resource: 'emails',
              resourceId: emailDoc.id,
              severity: 'info'
            });
          }
        } else {
          // Update flags if necessary (e.g. Read/Unread sync)
          const docId = existing.docs[0].id;
          const currentRead = existing.docs[0].data().isRead;
          const serverRead = msg.flags.has('\\Seen');
          
          if (currentRead !== serverRead) {
            await adminDb.collection('emails').doc(docId).update({
              isRead: serverRead,
              updatedAt: admin.firestore.FieldValue.serverTimestamp()
            });
          }
        }
      }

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

/**
 * Moves a message on the actual IMAP server.
 */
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
    
    // Most IMAP servers use specific path names
    const folderMapping: Record<EmailFolder, string> = {
      'INBOX': 'INBOX',
      'SENT': 'Sent',
      'DRAFTS': 'Drafts',
      'ARCHIVE': 'Archive',
      'SPAM': 'Junk',
      'TRASH': 'Trash'
    };

    const targetPath = folderMapping[targetFolder] || targetFolder;

    // We assume the message is being moved FROM Inbox for this implementation
    const lock = await client.getMailboxLock('INBOX');
    try {
      await client.messageMove(messageUid.toString(), targetPath, { uid: true });
      console.log(`[MAIL SYNC] Moved UID ${messageUid} to ${targetPath} on server.`);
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
