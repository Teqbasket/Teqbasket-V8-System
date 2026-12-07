'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { generateAPNId } from '@/lib/id-generator';
import * as admin from 'firebase-admin';
import type { NewsletterSegment, NewsletterStatus } from '@/types/domain';

/**
 * APN Newsletter Orchestration Kernel - REAL-TIME SYNC v6.0
 * Handles compliant subscriber management and suppression meshes.
 * RECALIBRATED: Support for secure public self-signups without administrative privileges.
 */

export async function stabilizeNewsletterContact(actorUid: string, data: {
  email: string;
  name: string;
  segment: NewsletterSegment;
  status?: NewsletterStatus;
  tags?: string[];
  source?: string;
  notes?: string;
}) {
  try {
    // --- IDENTITY NORMALIZATION MESH ---
    const cleanEmail = data.email.toLowerCase().trim();
    if (!cleanEmail || !cleanEmail.includes('@')) throw new Error('Identity Mesh Violation: Malformed email node.');

    // 1. Authorization Handshake
    // We allow a specific 'public-signup' bypass for self-registration.
    // This node enforces strict data constriction for security.
    const isPublicSignup = actorUid === 'public-signup';
    
    if (!isPublicSignup) {
      const isAuthorized = await verifyPermission(actorUid, APN_PERMISSIONS.NEWSLETTER_CONTACTS_MANAGE);
      if (!isAuthorized) throw new Error('Unauthorized privilege level for audience management.');
    }

    if (!adminDb) throw new Error('Registry Gateway Offline.');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const contactRef = adminDb.collection('newsletter_contacts').doc(cleanEmail);
    const existing = await contactRef.get();

    // 2. Compliance Handshake: Check if suppressed
    const suppression = await adminDb.collection('newsletter_suppressions').doc(cleanEmail).get();
    if (suppression.exists) {
      return { success: false, error: 'Identity node is currently in the clinical suppression ledger.' };
    }

    // --- SECURITY CONSTRICION MESH ---
    // If public signup, we force specific fields to prevent registry injection
    const payload: any = {
      email: cleanEmail,
      name: data.name,
      segment: isPublicSignup ? 'SUBSCRIBER' : data.segment,
      status: isPublicSignup ? 'active' : (data.status || 'active'),
      tags: Array.from(new Set(data.tags || [])).map(t => t.trim().toUpperCase()).filter(Boolean),
      source: data.source || (isPublicSignup ? 'public_signup' : 'manual'),
      notes: isPublicSignup ? '' : (data.notes || ''),
      updatedAt: timestamp,
      isDeleted: false
    };

    if (!existing.exists) {
      const serial = Math.floor(Math.random() * 1000000);
      payload.displayId = generateAPNId('DOC', serial).replace('DOC', 'CON');
      payload.createdAt = timestamp;
      await contactRef.set(payload);
    } else {
      // Prevent public signups from overwriting internal notes or sensitive metadata
      if (isPublicSignup) {
         delete payload.notes;
         delete payload.segment; 
      }
      await contactRef.update(payload);
    }

    // 3. Forensic Auditing
    await logAuditEvent({
      actorUid: isPublicSignup ? 'guest-node' : actorUid,
      actorEmail: isPublicSignup ? 'public-registry' : 'system-cms',
      action: isPublicSignup ? 'NEWSLETTER_SELF_SIGNUP' : (existing.exists ? 'NEWSLETTER_CONTACT_UPDATE' : 'NEWSLETTER_CONTACT_ADD'),
      resource: 'newsletter_contacts',
      resourceId: cleanEmail,
      status: 'success',
      metadata: { segment: payload.segment, contactStatus: payload.status, isPublic: isPublicSignup }
    });

    return { success: true };
  } catch (error: any) {
    const safeError = (error.message || 'Ecosystem synchronization failure')
      .replace(data.email, '[SCRUBBED_EMAIL]');
      
    console.error('[NEWSLETTER ACTION] Stabilization Error:', safeError);
    return { success: false, error: safeError };
  }
}

export async function unsubscribeContact(email: string, reason: string = 'manual') {
  try {
    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const cleanEmail = email.toLowerCase().trim();
    const contactRef = adminDb.collection('newsletter_contacts').doc(cleanEmail);
    const contactDoc = await contactRef.get();

    let originalSegment: NewsletterSegment = 'CUSTOM';
    if (contactDoc.exists) {
      originalSegment = contactDoc.data()?.segment || 'CUSTOM';
      await contactRef.update({
        status: 'unsubscribed',
        unsubscribedAt: timestamp,
        updatedAt: timestamp
      });
    }

    await adminDb.collection('newsletter_suppressions').doc(cleanEmail).set({
      email: cleanEmail,
      reason,
      originalSegment,
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false
    });

    await logAuditEvent({
      actorUid: 'system-compliance',
      actorEmail: 'legal@apn.com',
      action: 'NEWSLETTER_UNSUBSCRIBE',
      resource: 'newsletter_suppressions',
      resourceId: cleanEmail,
      status: 'success',
      metadata: { reason }
    });

    return { success: true };
  } catch (error: any) {
    console.error('[NEWSLETTER ACTION] Unsubscribe Error:', error.message);
    return { success: false, error: error.message };
  }
}

export async function purgeNewsletterContact(adminUid: string, email: string) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.NEWSLETTER_CONTACTS_MANAGE);
    if (!isAuthorized) throw new Error('Unauthorized');

    await adminDb.collection('newsletter_contacts').doc(email.toLowerCase()).update({
      isDeleted: true,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
