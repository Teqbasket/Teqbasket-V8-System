
'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { sendEmail } from '@/services/mail';
import * as admin from 'firebase-admin';
import crypto from 'crypto';

/**
 * APN Client Management Kernel
 * Orchestrates clinical transitions within the enterprise relationship mesh.
 */

export async function promoteClientToActive(clientId: string, adminUid: string) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.CLIENTS_ACTIVATE);
    if (!isAuthorized) throw new Error('Unauthorized Access Attempt: Client Activation');

    const clientRef = adminDb.collection('clients').doc(clientId);
    const clientDoc = await clientRef.get();

    if (!clientDoc.exists) throw new Error('Client node not found in registry.');

    const clientData = clientDoc.data()!;
    if (clientData.status === 'ACTIVE') return { success: true, message: 'Node already stabilized as ACTIVE.' };

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const token = crypto.randomUUID();
    const expiry = new Date();
    expiry.setHours(expiry.getHours() + 48); // 48-hour window

    // 1. Create Secure Invitation Token
    await adminDb.collection('invitations').doc(token).set({
      email: clientData.email,
      name: clientData.company, // Using company name for client branding
      roles: ['CLIENT'],
      token,
      expiresAt: admin.firestore.Timestamp.fromDate(expiry),
      status: 'pending',
      invitedBy: adminUid,
      createdAt: timestamp,
      isDeleted: false,
    });

    // 2. Initialize Identity Mesh Placeholder
    // Note: The actual user UID will be created during the accept-invite flow
    
    // 3. Update Client Registry
    await clientRef.update({
      status: 'ACTIVE',
      activatedAt: timestamp,
      updatedAt: timestamp,
      activatedBy: adminUid,
      invitationToken: token
    });

    // 4. Dispatch Branded Welcome Handshake
    const inviteLink = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:9002'}/auth/accept-invite?token=${token}`;
    
    await sendEmail(
      clientData.email,
      'Welcome to APN WebWorks: Portal Activation Required',
      `Greetings,\n\nYour account with APN WebWorks has been stabilized and is ready for portal access.\n\nTo initialize your identity and secure your node, please click the link below:\n${inviteLink}\n\nThis activation link will expire in 48 hours for your security.`
    );

    // 5. High-Fidelity Audit
    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-admin',
      action: 'CLIENT_PROMOTE_ACTIVE',
      resource: 'clients',
      resourceId: clientId,
      status: 'success',
      metadata: { 
        company: clientData.company,
        email: clientData.email,
        invitationToken: token 
      }
    });

    return { success: true };
  } catch (error: any) {
    console.error('[CLIENT OPS] Promotion Error:', error);
    return { success: false, error: error.message };
  }
}

export async function updateClientStatus(
  clientId: string, 
  adminUid: string, 
  status: 'PLANNED' | 'ACTIVE' | 'INACTIVE' | 'ARCHIVED'
) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.CLIENTS_ACTIVATE);
    if (!isAuthorized) throw new Error('Unauthorized Access Attempt: Registry Modification');

    const clientRef = adminDb.collection('clients').doc(clientId);
    const clientDoc = await clientRef.get();

    if (!clientDoc.exists) throw new Error('Client node not found');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const oldStatus = clientDoc.data()?.status;

    await clientRef.update({
      status,
      updatedAt: timestamp
    });

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-admin',
      action: 'CLIENT_STATUS_UPDATE',
      resource: 'clients',
      resourceId: clientId,
      status: 'success',
      payload: { before: { status: oldStatus }, after: { status } }
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
