'use client';
/**
 * Error: This file was incorrectly marked 'use client' but contains server-side admin logic.
 * Correcting to 'use server' and hardening serialization.
 */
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
 * APN Mail Account Management Kernel
 * Orchestrates multi-context mailbox propagation with strict zero-trust verification.
 */

/**
 * AUTHORITATIVE ACCESS VERIFIER
 * Clinical server-side check to ensure an identity has current rights to a mailbox node.
 */
export async function verifyMailboxAccess(uid: string, mailboxId: string): Promise<boolean> {
  if (!uid || !mailboxId) return false;

  try {
    const [userDoc, mailboxDoc] = await Promise.all([
      adminDb.collection('users').doc(uid).get(),
      adminDb.collection('mail_accounts').doc(mailboxId).get()
    ]);

    if (!userDoc.exists || !mailboxDoc.exists) return false;
    
    const userData = userDoc.data()!;
    const mailboxData = mailboxDoc.data()!;

    if (mailboxData.isDeleted) return false;

    // 1. Owner Handshake
    if (mailboxData.ownerUid === uid) return true;

    // 2. Explicit User Authorization
    if (mailboxData.authorizedUids?.includes(uid)) return true;

    // 3. Role-Based Authorization Mesh
    const userRoles = userData.roles || [];
    const mailboxRoles = mailboxData.authorizedRoles || [];
    if (userRoles.some((r: string) => mailboxRoles.includes(r))) return true;

    // 4. Master Override (Executive Control)
    if (userRoles.includes('SUPER_ADMIN') || userRoles.includes('OWNER')) return true;

    return false;
  } catch (e) {
    console.error('[MAIL SECURITY] Authorization Handshake Error:', e);
    return false;
  }
}

export async function getAuthorizedMailboxes(uid: string) {
  try {
    if (!adminDb) throw new Error('Registry gateway offline.');

    // 1. Resolve Identity Profile for Mesh Filtering
    const userDoc = await adminDb.collection('users').doc(uid).get();
    if (!userDoc.exists) throw new Error('Identity not resolved.');
    
    const userData = userDoc.data()!;
    const roles = userData.roles || [];

    // 2. Query Global Mailbox Registry
    const snap = await adminDb.collection('mail_accounts')
      .where('isDeleted', '==', false)
      .get();
    
    // 3. Clinical Access Resolution
    const filtered = snap.docs.filter(doc => {
      const data = doc.data();
      const isOwner = data.ownerUid === uid;
      const isUserAuthorized = data.authorizedUids?.includes(uid);
      const isRoleAuthorized = data.authorizedRoles?.some((r: string) => roles.includes(r));
      const isMaster = roles.includes('SUPER_ADMIN') || roles.includes('OWNER');
      return isOwner || isUserAuthorized || isRoleAuthorized || isMaster;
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
        // SERIALIZATION: Convert Timestamps to ISO Strings
        createdAt: data.createdAt instanceof admin.firestore.Timestamp ? data.createdAt.toDate().toISOString() : null,
        updatedAt: data.updatedAt instanceof admin.firestore.Timestamp ? data.updatedAt.toDate().toISOString() : null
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

export async function testMailConnectionAction(adminUid: string, data: any) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.MAIL_SEND);
    if (!isAuthorized) throw new Error('Unauthorized');

    let smtpPassword = data.smtpPassword;
    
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
      // SECURITY HANDSHAKE: Ensure modifier has current rights to the node
      const isPermitted = await verifyMailboxAccess(adminUid, docId);
      if (!isPermitted) throw new Error('Access Denied: Identity not authorized to modify this node.');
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
      (payload as any).displayId = generateAPNId('DOC', serial).replace('DOC', 'EML');
      (payload as any).createdAt = timestamp;
      await accountRef.set(payload);
    } else {
      await accountRef.update(payload);
    }

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'mail-admin',
      action: 'MAIL_ACCOUNT_STABILIZE',
      resource: 'mail_accounts',
      resourceId: docId,
      status: 'success',
      metadata: { email: data.email, type: payload.type }
    });

    return { success: true, id: docId };
  } catch (error: any) {
    console.error('[MAIL SETTINGS] Stabilization Failure:', error);
    return { success: false, error: error.message };
  }
}