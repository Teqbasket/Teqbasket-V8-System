
'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { generateAPNId } from '@/lib/id-generator';
import * as admin from 'firebase-admin';
import type { NewsletterSegment, NewsletterStatus } from '@/types/domain';

/**
 * APN Newsletter Orchestration Kernel
 * Handles compliant subscriber management and suppression meshes.
 */

export async function stabilizeNewsletterContact(adminUid: string, data: {
  email: string;
  name: string;
  segment: NewsletterSegment;
  tags?: string[];
  source?: string;
}) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.CMS_MANAGE);
    if (!isAuthorized) throw new Error('Unauthorized privilege level for audience management.');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const contactRef = adminDb.collection('newsletter_contacts').doc(data.email.toLowerCase());
    const existing = await contactRef.get();

    // 1. Check if suppressed
    const suppression = await adminDb.collection('newsletter_suppressions').doc(data.email.toLowerCase()).get();
    if (suppression.exists) {
      return { success: false, error: 'Identity node is currently in the clinical suppression ledger.' };
    }

    const payload = {
      ...data,
      email: data.email.toLowerCase(),
      status: 'active' as NewsletterStatus,
      updatedAt: timestamp,
    };

    if (!existing.exists) {
      const serial = Math.floor(Math.random() * 1000000);
      (payload as any).displayId = generateAPNId('DOC', serial);
      (payload as any).createdAt = timestamp;
      (payload as any).isDeleted = false;
      (payload as any).source = data.source || 'manual';
      await contactRef.set(payload);
    } else {
      await contactRef.update(payload);
    }

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-cms',
      action: 'NEWSLETTER_CONTACT_STABILIZE',
      resource: 'newsletter_contacts',
      resourceId: data.email,
      status: 'success',
      metadata: { segment: data.segment }
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function unsubscribeContact(email: string, reason: string = 'manual') {
  try {
    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const cleanEmail = email.toLowerCase();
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
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.CMS_MANAGE);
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
