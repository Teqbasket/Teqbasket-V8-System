'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { encryptSecret, decryptSecret } from '@/lib/encryption';
import { generateAPNId } from '@/lib/id-generator';
import { verifyMailConnection } from '@/services/mail';
import * as admin from 'firebase-admin';

/**
 * APN Mail Account Management Kernel - MULTI-NODE ENHANCED v2.0
 * Orchestrates multi-context mailbox propagation with shared access based on UID and Role.
 */

export async function getAuthorizedMailboxes(uid: string) {
  try {
    if (!adminDb) throw new Error('Registry gateway offline.');

    // 1. Resolve Identity Roles for Mesh Filtering
    const userDoc = await adminDb.collection('users').doc(uid).get();
    if (!userDoc.exists) throw new Error('Identity not resolved.');
    
    const userData = userDoc.data()!;
    const roles = userData.roles || [];

    // 2. Query Global Mailbox Registry
    const snap = await adminDb.collection('mail_accounts')
      .where('isDeleted', '==', false)
      .get();
    
    // 3. Clinical Access Resolution
    // A node is authorized if the user is owner, explicitly named, or has an authorized role.
    const filtered = snap.docs.filter(doc => {
      const data = doc.data();
      const isOwner = data.ownerUid === uid;
      const isUserAuthorized = data.authorizedUids?.includes(uid);
      const isRoleAuthorized = data.authorizedRoles?.some((r: string) => roles.includes(r));
      return isOwner || isUserAuthorized || isRoleAuthorized;
    }).map(doc => {
      const data = doc.data();
      return {
        ...data,
        id: doc.id,
        // Scrub secrets from the transport payload
        smtpPassword: data.smtpPassword ? '••••••••' : '',
        imapPassword: data.imapPassword ? '••••••••' : '',
        isSmtpConfigured: !!data.smtpPassword,
        isImapConfigured: !!data.imapPassword,
        createdAt: data.createdAt?.toDate(),
        updatedAt: data.updatedAt?.toDate()
      };
    });
    
    return {
      success: true,
      data: filtered
    };
  } catch (error: any) {
    console.error('[MAIL SETTINGS] Resolution Failure:', error.message);
    return { success: false, error: error.message };
  }
}

/**
 * Executes a clinical connection test for the provided mail parameters.
 * Decrypts existing secrets if a partial update is detected.
 */
export async function testMailConnectionAction(adminUid: string, data: any) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.MAIL_SEND);
    if (!isAuthorized) throw new Error('Unauthorized');

    let smtpPassword = data.smtpPassword;
    
    // If testing an existing account and password wasn't changed
    if (data.id && smtpPassword === '••••••••') {
      const existing = await adminDb.collection('mail_accounts').doc(data.id).get();
      if (existing.exists) {
        smtpPassword = decryptSecret(existing.data()?.smtpPassword);
      }
    }

    const result = await verifyMailConnection({
      ...data,
      smtpPassword
    });

    return { success: true, message: 'Handshake successful. Gateway stabilized.' };
  } catch (error: any) {
    console.error('[MAIL SETTINGS] Connection Test Failure:', error.message);
    return { success: false, error: error.message || 'Gateway unreachable.' };
  }
}

export async function stabilizeMailAccount(adminUid: string, data: any) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.MAIL_SEND);
    if (!isAuthorized) throw new Error('Unauthorized privilege level for mail configuration.');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const docId = data.id || adminDb.collection('mail_accounts').doc().id;
    const accountRef = adminDb.collection('mail_accounts').doc(docId);
    const existingDoc = await accountRef.get();

    if (existingDoc.exists) {
      const existingData = existingDoc.data()!;
      if (existingData.ownerUid !== adminUid && !existingData.authorizedUids?.includes(adminUid)) {
        // Broaden check for admins/execs
        const isExec = await verifyPermission(adminUid, APN_PERMISSIONS.MAIL_READ);
        if (!isExec) throw new Error('Identity not authorized for this mailbox node.');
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
      authorizedUids: existingDoc.exists ? (existingDoc.data()?.authorizedUids || [adminUid]) : [adminUid],
      authorizedRoles: data.authorizedRoles || [],
      type: data.type || 'PERSONAL',
      category: data.category || 'GENERAL',
      displayName: data.displayName, 
      fromName: data.fromName || data.displayName, 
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
