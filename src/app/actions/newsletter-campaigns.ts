
'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { generateAPNId } from '@/lib/id-generator';
import * as admin from 'firebase-admin';
import type { NewsletterCampaign, CampaignStatus } from '@/types/domain';

/**
 * APN Newsletter Campaign Orchestration Kernel
 */

export async function stabilizeCampaignNode(adminUid: string, data: any) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.CMS_MANAGE);
    if (!isAuthorized) throw new Error('Unauthorized privilege level for campaign orchestration.');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const docId = data.id || adminDb.collection('newsletter_campaigns').doc().id;
    const campaignRef = adminDb.collection('newsletter_campaigns').doc(docId);

    const isNew = !data.id;
    
    const payload = {
      ...data,
      id: docId,
      updatedAt: timestamp,
      isDeleted: false,
      metrics: data.metrics || { sent: 0, opened: 0, clicked: 0, bounced: 0 }
    };

    if (isNew) {
      const serial = Math.floor(Math.random() * 1000000);
      payload.displayId = generateAPNId('DOC', serial);
      payload.createdAt = timestamp;
      payload.status = 'DRAFT';
      await campaignRef.set(payload);
    } else {
      await campaignRef.update(payload);
    }

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-cms',
      action: 'NEWSLETTER_CAMPAIGN_STABILIZE',
      resource: 'newsletter_campaigns',
      resourceId: docId,
      status: 'success',
      metadata: { subject: data.subject }
    });

    return { success: true, id: docId };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function updateCampaignStatus(adminUid: string, campaignId: string, status: CampaignStatus) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.CMS_MANAGE);
    if (!isAuthorized) throw new Error('Unauthorized');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const updateData: any = { 
      status, 
      updatedAt: timestamp 
    };

    if (status === 'COMPLETED') {
      updateData.sentAt = timestamp;
    }

    await adminDb.collection('newsletter_campaigns').doc(campaignId).update(updateData);

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-cms',
      action: 'NEWSLETTER_CAMPAIGN_STATUS_UPDATE',
      resource: 'newsletter_campaigns',
      resourceId: campaignId,
      status: 'success',
      metadata: { newStatus: status }
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function purgeCampaignNode(adminUid: string, id: string) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.CMS_MANAGE);
    if (!isAuthorized) throw new Error('Unauthorized');

    await adminDb.collection('newsletter_campaigns').doc(id).update({
      isDeleted: true,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
