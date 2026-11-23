'use server';

import { adminDb } from '@/core/firebase/admin';
import { getVerifiedUid } from '@/core/security/server-auth';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { checkRateLimit } from '@/lib/rate-limiter';
import * as admin from 'firebase-admin';

/**
 * APN Blog Community Actions - SECURITY HARDENED v13.0
 * Orchestrates clinical comment stabilization and reputation mesh.
 */

export async function postComment(postId: string, text: string) {
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('Authentication Required: Identity node not verified.');

    // 1. Authorization Handshake
    const isAuthorized = await verifyPermission(uid, APN_PERMISSIONS.BLOG_COMMENT_POST);
    if (!isAuthorized) throw new Error('Unauthorized Access: Your identity node lacks commenting privileges.');

    // 2. Email Verification Check (Server-side)
    const userAuth = await admin.auth().getUser(uid);
    if (!userAuth.emailVerified) {
      throw new Error('Compliance Violation: Email node must be forensicially verified before posting.');
    }

    // 3. Technical Boundary Verification
    if (text.length > 20) {
      throw new Error('Registry Constraint Violation: Narrative exceeds 20 character limit.');
    }

    // 4. Anti-Spam Handshake
    const rateLimit = await checkRateLimit('blog_comment', 5, 300, uid);
    if (!rateLimit.allowed) {
      throw new Error(`Spam Guard Active: Please wait ${rateLimit.waitSeconds}s.`);
    }

    const userDoc = await adminDb.collection('users').doc(uid).get();
    const authorName = userDoc.data()?.displayName || 'Anonymous Partner';

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    
    const commentRef = await adminDb.collection('blog_comments').add({
      postId,
      authorUid: uid,
      authorName,
      text: text.trim(),
      createdAt: timestamp,
      updatedAt: timestamp,
      likes: [],
      isDeleted: false
    });

    await logAuditEvent({
      actorUid: uid,
      actorEmail: userAuth.email || 'community-node',
      action: 'BLOG_COMMENT_STABILIZE',
      resource: 'blog_comments',
      resourceId: commentRef.id,
      status: 'success',
      metadata: { postId }
    });

    return { success: true, id: commentRef.id };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function toggleCommentLike(commentId: string) {
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(uid, APN_PERMISSIONS.BLOG_COMMENT_LIKE);
    if (!isAuthorized) throw new Error('Unauthorized');

    const commentRef = adminDb.collection('blog_comments').doc(commentId);
    
    await adminDb.runTransaction(async (transaction) => {
      const doc = await transaction.get(commentRef);
      if (!doc.exists) throw new Error('Node not resolved');
      
      const data = doc.data()!;
      const likes = data.likes || [];
      
      let newLikes;
      if (likes.includes(uid)) {
        newLikes = likes.filter((id: string) => id !== uid);
      } else {
        newLikes = [...likes, uid];
      }
      
      transaction.update(commentRef, {
        likes: newLikes,
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
