'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { checkRateLimit } from '@/lib/rate-limiter';
import * as admin from 'firebase-admin';
import type { ReviewStatus } from '@/types/domain';

/**
 * APN Review Management Kernel
 * Orchestrates clinical public feedback stabilization and moderation.
 */

export async function getReviewByToken(token: string) {
  try {
    const snap = await adminDb.collection('reviews')
      .where('token', '==', token)
      .where('isDeleted', '==', false)
      .limit(1)
      .get();

    if (snap.empty) return { success: false, error: 'Identity token invalid or expired.' };

    const doc = snap.docs[0];
    const data = doc.data();

    // Prevent double submission if already has a rating
    if (data.rating > 0) return { success: false, error: 'Feedback has already been stabilized for this node.' };

    return { 
      success: true, 
      id: doc.id,
      clientName: data.clientName,
      projectName: data.projectTitle || 'Your Project' 
    };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function submitPublicReview(token: string, payload: {
  rating: number;
  content: string;
  displayName: string;
  companyName?: string;
  consentToPublish: boolean;
}) {
  try {
    // 1. IP-Based Rate Limiting: 5 per hour
    const rateLimit = await checkRateLimit('public_review', 5, 3600);
    if (!rateLimit.allowed) {
      throw new Error(`Security Protocol: Submission threshold reached. Try again in ${rateLimit.waitSeconds}s.`);
    }

    const snap = await adminDb.collection('reviews')
      .where('token', '==', token)
      .limit(1)
      .get();

    if (snap.empty) throw new Error('Invalid Registry Token');
    
    const reviewDoc = snap.docs[0];
    const timestamp = admin.firestore.FieldValue.serverTimestamp();

    // Clinical update with PENDING status for moderation
    await reviewDoc.ref.update({
      ...payload,
      status: 'PENDING',
      isApproved: false,
      updatedAt: timestamp
    });

    return { success: true };
  } catch (error: any) {
    console.error('[REVIEWS] Submission Error:', error);
    return { success: false, error: error.message };
  }
}

export async function moderateReview(adminUid: string, reviewId: string, status: ReviewStatus) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.CMS_MANAGE);
    if (!isAuthorized) throw new Error('Unauthorized Access: CMS Moderation restricted.');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const reviewRef = adminDb.collection('reviews').doc(reviewId);

    await reviewRef.update({
      status,
      isApproved: status === 'APPROVED',
      updatedAt: timestamp
    });

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-cms',
      action: `REVIEW_MODERATION_${status}`,
      resource: 'reviews',
      resourceId: reviewId,
      status: 'success',
      metadata: { newStatus: status }
    });

    return { success: true };
  } catch (error: any) {
    console.error('[REVIEWS] Moderation Error:', error);
    return { success: false, error: error.message };
  }
}
