
'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { encryptSecret, decryptSecret } from '@/lib/encryption';
import { generateAPNId } from '@/lib/id-generator';
import * as admin from 'firebase-admin';

/**
 * APN Mail Account Management Kernel
 * Orchestrates multi-context mailbox propagation with shared access.
 */

export async function getAuthorizedMailboxes(uid: string) {
  try {
    const snap = await adminDb.collection('mail_accounts')
      .where('authorizedUids', 'array-contains', uid)
      .get();
    
    return {
      success: true,
      data: snap.docs.map(doc => {
        const data = doc.data();
        return {
          ...data,
          id: doc.id,
          smtpPassword: data.smtpPassword ? '••••••••' : '',
          imapPassword: data.imapPassword ? '••••••••' : '',
          isSmtpConfigured: !!data.smtpPassword,
          isImapConfigured: !!data.imapPassword,
          createdAt: data.createdAt?.toDate(),
          updatedAt: data.updatedAt?.toDate()
        };
      })
    };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function stabilizeMailAccount(adminUid: string, data: any) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.MAIL_SEND);
    if (!isAuthorized) throw new Error('Unauthorized privilege level for mail configuration.');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const docId = data.id || adminUid; // Default to personal ID if no ID provided
    const accountRef = adminDb.collection('mail_accounts').doc(docId);
    const existingDoc = await accountRef.get();

    if (existingDoc.exists) {
      const existingData = existingDoc.data()!;
      // Verify authorization to update
      if (existingData.ownerUid !== adminUid && !existingData.authorizedUids.includes(adminUid)) {
        throw new Error('Identity not authorized for this mailbox node.');
      }
    }

    // Clinical processing of secrets
    const smtpPassword = data.smtpPassword && data.smtpPassword !== '••••••••' 
      ? encryptSecret(data.smtpPassword) 
      : (existingDoc.exists ? existingDoc.data()?.smtpPassword : null);

    const imapPassword = data.imapPassword && data.imapPassword !== '••••••••' 
      ? encryptSecret(data.imapPassword) 
      : (existingDoc.exists ? existingDoc.data()?.imapPassword : null);

    const payload = {
      ownerUid: existingDoc.exists ? existingDoc.data()?.ownerUid : adminUid,
      authorizedUids: existingDoc.exists ? existingDoc.data()?.authorizedUids : [adminUid],
      type: data.type || 'PERSONAL',
      category: data.category || 'GENERAL',
      displayName: data.displayName,
      email: data.email,
      smtpHost: data.smtpHost,
      smtpPort: parseInt(data.smtpPort),
      smtpUsername: data.smtpUsername,
      smtpPassword,
      encryption: data.encryption,
      imapHost: data.imapHost,
      imapPort: parseInt(data.imapPort),
      imapPassword,
      updatedAt: timestamp,
      isDeleted: false
    };

    if (!existingDoc.exists) {
      const serial = Math.floor(Math.random() * 1000000);
      (payload as any).displayId = generateAPNId('DOC', serial);
      (payload as any).createdAt = timestamp;
      await accountRef.set(payload);
    } else {
      await accountRef.update(payload);
    }

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-mail',
      action: 'MAIL_ACCOUNT_STABILIZE',
      resource: 'mail_accounts',
      resourceId: docId,
      status: 'success',
      metadata: { email: data.email, type: payload.type, category: payload.category }
    });

    return { success: true, id: docId };
  } catch (error: any) {
    console.error('[MAIL SETTINGS] Stabilization Failure:', error);
    return { success: false, error: error.message };
  }
}
