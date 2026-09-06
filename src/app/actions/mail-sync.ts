'use server';

import { synchronizeMailbox } from '@/services/mail-sync';
import { getVerifiedUid } from '@/core/security/server-auth';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { adminDb } from '@/core/firebase/admin';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { verifyMailboxAccess } from './mail-settings';

/**
 * APN Mail Synchronization Action - SECURITY & SESSION HARDENED v3.0
 * 
 * Clinical gateway to trigger background IMAP sync missions.
 * Enforces zero-trust authorization handshakes before establishing remote connections.
 */

export async function syncMailboxAction(mailboxId: string) {
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('Unauthenticated: Identity key invalid or expired.');

    const isAuthorized = await verifyPermission(uid, APN_PERMISSIONS.MAIL_READ);
    if (!isAuthorized) throw new Error('Unauthorized: Permission mesh violation.');

    // 1. Forensic Authorization Handshake
    // Ensures the session UID has current rights to the specific mailbox node
    const isPermitted = await verifyMailboxAccess(uid, mailboxId);
    if (!isPermitted) {
      throw new Error('Access Denied: Identity not permitted to resolve this mailbox node.');
    }

    const userDoc = await adminDb.collection('users').doc(uid).get();
    const roles = userDoc.data()?.roles || [];

    // 2. Execute Technical Synchronization
    const result = await synchronizeMailbox(mailboxId);

    // 3. Forensic Audit
    await logAuditEvent({
      actorUid: uid,
      actorEmail: userDoc.data()?.email || 'unknown',
      action: 'MAIL_SYNC_MANUAL',
      resource: 'mail_accounts',
      resourceId: mailboxId,
      status: 'success',
      metadata: { roles, count: result.count }
    });

    return result;

  } catch (error: any) {
    console.error('[MAIL ACTION] Sync Failure:', error.message);
    return { success: false, error: error.message };
  }
}
