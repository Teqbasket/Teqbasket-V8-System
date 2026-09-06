'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { sendEmail } from '@/services/mail';
import { getInviteLink } from '@/lib/portal-urls';
import { generateAPNId } from '@/lib/id-generator';
import { processNewsletterAutomation } from './newsletter-automations';
import * as admin from 'firebase-admin';
import crypto from 'crypto';
import type { ClientStatus } from '@/types/domain';

/**
 * APN Client Management Kernel
 * Orchestrates clinical transitions within the enterprise relationship mesh.
 */

/**
 * Stabilizes a client node in the registry.
 * Enforces server-side validation and forensic audit logging.
 */
export async function stabilizeClientNode(adminUid: string, data: any) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.CLIENTS_CREATE);
    if (!isAuthorized) throw new Error('Unauthorized Access Attempt: Registry Modification');

    // --- SERVER-SIDE VALIDATION MESH ---
    const email = data.email?.trim().toLowerCase();
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    
    if (!email || !emailRegex.test(email)) {
      throw new Error('Identity Mesh Violation: Invalid email syntax detected.');
    }

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const docId = data.id || adminDb.collection('clients').doc().id;
    const clientRef = adminDb.collection('clients').doc(docId);

    const isNew = !data.id;
    
    const payload = {
      ...data,
      email,
      updatedAt: timestamp,
      isDeleted: false
    };

    // Remove ID if present in payload to avoid duplicate keys in doc body
    if (payload.id) delete payload.id;

    if (isNew) {
      const serial = Math.floor(Math.random() * 1000000);
      payload.displayId = generateAPNId('CL', serial);
      payload.createdAt = timestamp;
      payload.createdBy = adminUid;
      await clientRef.set(payload);
    } else {
      const existing = await clientRef.get();
      const existingData = existing.data()!;
      await clientRef.update(payload);

      // TRIGGER: Client Status Change Automation
      if (payload.status && payload.status !== existingData.status) {
        await processNewsletterAutomation('CLIENT_STATUS_CHANGE', {
          email: payload.email,
          name: payload.name || payload.company,
          status: payload.status
        });
      }
    }

    // Forensic Logging
    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-crm',
      action: isNew ? 'CLIENT_CREATE' : 'CLIENT_UPDATE',
      resource: 'clients',
      resourceId: docId,
      status: 'success',
      metadata: { company: data.company, email }
    });

    return { success: true, id: docId, displayId: payload.displayId };
  } catch (error: any) {
    console.error('[CLIENT KERNEL] Stabilization Failure:', error);
    return { success: false, error: error.message };
  }
}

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
    // Use 32-byte hex for higher entropy public invitation nodes
    const token = crypto.randomBytes(32).toString('hex');
    const expiry = new Date();
    expiry.setHours(expiry.getHours() + 48); // 48-hour clinical window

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

    // 2. Update Client Registry
    await clientRef.update({
      status: 'ACTIVE',
      activatedAt: timestamp,
      updatedAt: timestamp,
      activatedBy: adminUid,
      invitationToken: token
    });

    // 3. Dispatch Branded Welcome Handshake
    const inviteLink = getInviteLink(token);
    
    await sendEmail(
      clientData.email,
      'Welcome to APN WebWorks: Portal Activation Required',
      `Greetings,\n\nYour account with APN WebWorks has been stabilized and is ready for portal access.\n\nTo initialize your identity and secure your node, please click the link below:\n${inviteLink}\n\nThis activation link will expire in 48 hours for your security.`
    );

    // 4. High-Fidelity Audit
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
  status: ClientStatus
) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.CLIENTS_ACTIVATE);
    if (!isAuthorized) throw new Error('Unauthorized Access Attempt: Registry Modification');

    const clientRef = adminDb.collection('clients').doc(clientId);
    const clientDoc = await clientRef.get();

    if (!clientDoc.exists) throw new Error('Client node not found');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const oldStatus = clientDoc.data()?.status;
    const email = clientDoc.data()?.email;

    await clientRef.update({
      status,
      updatedAt: timestamp
    });

    // TRIGGER: Automation Mesh
    if (status !== oldStatus && email) {
      await processNewsletterAutomation('CLIENT_STATUS_CHANGE', {
        email,
        name: clientDoc.data()?.name || clientDoc.data()?.company,
        status: status
      });
    }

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
