'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { generateAPNId } from '@/lib/id-generator';
import * as admin from 'firebase-admin';
import type { NewsletterSegment, NewsletterStatus } from '@/types/domain';

/**
 * APN Newsletter Orchestration Kernel - REAL-TIME SYNC v5.1
 * Handles compliant subscriber management and suppression meshes with real Firestore persistence.
 * Hardened for direct document ID mapping to prevent duplicate records.
 */

export async function stabilizeNewsletterContact(adminUid: string, data: {
  email: string;
  name: string;
  segment: NewsletterSegment;
  status?: NewsletterStatus;
  tags?: string[];
  source?: string;
  notes?: string;
}) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.NEWSLETTER_CONTACTS_MANAGE);
    if (!isAuthorized) throw new Error('Unauthorized privilege level for audience management.');

    // --- IDENTITY NORMALIZATION MESH ---
    // Strictly normalize email to prevent duplicate nodes (Case sensitivity / whitespace)
    const cleanEmail = data.email.toLowerCase().trim();
    if (!cleanEmail || !cleanEmail.includes('@')) throw new Error('Identity Mesh Violation: Malformed email node.');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const contactRef = adminDb.collection('newsletter_contacts').doc(cleanEmail);
    const existing = await contactRef.get();

    // 1. Compliance Handshake: Check if suppressed
    const suppression = await adminDb.collection('newsletter_suppressions').doc(cleanEmail).get();
    if (suppression.exists) {
      return { success: false, error: 'Identity node is currently in the clinical suppression ledger.' };
    }

    const payload: any = {
      email: cleanEmail,
      name: data.name,
      segment: data.segment,
      status: data.status || 'active',
      tags: Array.from(new Set(data.tags || [])).map(t => t.trim().toUpperCase()).filter(Boolean), // ENFORCED: Unique clinical tags
      source: data.source || 'manual',
      notes: data.notes || '',
      updatedAt: timestamp,
      isDeleted: false
    };

    if (!existing.exists) {
      const serial = Math.floor(Math.random() * 1000000);
      payload.displayId = generateAPNId('DOC', serial).replace('DOC', 'CON');
      payload.createdAt = timestamp;
      await contactRef.set(payload);
    } else {
      await contactRef.update(payload);
    }

    // 2. Forensic Auditing
    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-cms',
      action: existing.exists ? 'NEWSLETTER_CONTACT_UPDATE' : 'NEWSLETTER_CONTACT_ADD',
      resource: 'newsletter_contacts',
      resourceId: cleanEmail,
      status: 'success',
      metadata: { segment: data.segment, contactStatus: payload.status, tagCount: payload.tags.length }
    });

    return { success: true };
  } catch (error: any) {
    // --- SAFE ERROR LOGGING ---
    // Scrub PII and technical tokens from the error narrative before commit
    const safeError = (error.message || 'Ecosystem synchronization failure')
      .replace(data.email, '[SCRUBBED_EMAIL]')
      .replace(/[a-f0-9]{32,}/gi, '[SCRUBBED_TOKEN]');
      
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
      // Terminate active node status
      await contactRef.update({
        status: 'unsubscribed',
        unsubscribedAt: timestamp,
        updatedAt: timestamp
      });
    }

    // 2. Propagate to Suppression Mesh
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
