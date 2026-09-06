'use server';

import { synchronizeMailbox } from '@/services/mail-sync';
import { getVerifiedUid } from '@/core/security/server-auth';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { adminDb } from '@/core/firebase/admin';

/**
 * APN Mail Synchronization Action
 * 
 * Clinical gateway to trigger background IMAP sync missions.
 * Enforces identity authorization before establishing remote handshakes.
 */

export async function syncMailboxAction(mailboxId: string) {
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(uid, APN_PERMISSIONS.MAIL_READ);
    if (!isAuthorized) throw new Error('Unauthorized');

    // Double check mailbox ownership or role sharing
    const mailboxDoc = await adminDb.collection('mail_accounts').doc(mailboxId).get();
    if (!mailboxDoc.exists) throw new Error('Mailbox node not found');
    
    const data = mailboxDoc.data()!;
    const userDoc = await adminDb.collection('users').doc(uid).get();
    const roles = userDoc.data()?.roles || [];

    const isOwner = data.ownerUid === uid;
    const isShared = data.authorizedRoles?.some((r: string) => roles.includes(r));

    if (!isOwner && !isShared) {
      throw new Error('Access Denied: Identity not permitted to resolve this mailbox.');
    }

    const result = await synchronizeMailbox(mailboxId);
    return result;

  } catch (error: any) {
    console.error('[MAIL ACTION] Sync Failure:', error.message);
    return { success: false, error: error.message };
  }
}
