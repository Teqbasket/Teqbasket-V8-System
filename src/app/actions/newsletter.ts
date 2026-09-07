'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { generateAPNId } from '@/lib/id-generator';
import { processNewsletterAutomation } from './newsletter-automations';
import * as admin from 'firebase-admin';
import type { NewsletterSegment, NewsletterStatus } from '@/types/domain';

/**
 * APN Newsletter Orchestration Kernel - REAL-TIME SYNC v5.0
 * Handles compliant subscriber management and suppression meshes with real Firestore persistence.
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
    const cleanEmail = data.email.toLowerCase().trim();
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
    };

    if (!existing.exists) {
      const serial = Math.floor(Math.random() * 1000000);
      payload.displayId = generateAPNId('DOC', serial).replace('DOC', 'CON');
      payload.createdAt = timestamp;
      payload.isDeleted = false;
      await contactRef.set(payload);
      
      // TRIGGER: New Subscriber Automation Mesh
      await processNewsletterAutomation('NEW_SUBSCRIBER', payload);
    } else {
      const existingData = existing.data()!;
      await contactRef.update(payload);

      // TRIGGER: Tag Added Automation Mesh
      const newTags = payload.tags.filter((t: string) => !existingData.tags?.includes(t));
      if (newTags.length > 0) {
        for (const tag of newTags) {
          await processNewsletterAutomation('TAG_ADDED', { ...payload, tags: [tag] });
        }
      }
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
    console.error('[NEWSLETTER ACTION] Stabilization Error:', error.message);
    return { success: false, error: error.message };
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
