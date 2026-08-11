
'use server';

import { adminDb } from '@/core/firebase/admin';
import * as admin from 'firebase-admin';

/**
 * APN Review Management Kernel
 * Orchestrates clinical public feedback stabilization.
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

    // Prevent double submission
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
    const snap = await adminDb.collection('reviews')
      .where('token', '==', token)
      .limit(1)
      .get();

    if (snap.empty) throw new Error('Invalid Registry Token');
    
    const reviewDoc = snap.docs[0];
    const timestamp = admin.firestore.FieldValue.serverTimestamp();

    await reviewDoc.ref.update({
      ...payload,
      status: 'pending',
      updatedAt: timestamp
    });

    return { success: true };
  } catch (error: any) {
    console.error('[REVIEWS] Submission Error:', error);
    return { success: false, error: error.message };
  }
}
