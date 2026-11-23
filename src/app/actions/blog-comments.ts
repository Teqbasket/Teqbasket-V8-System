'use server';

import { adminDb } from '@/core/firebase/admin';
import { getVerifiedUid } from '@/core/security/server-auth';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { checkRateLimit } from '@/lib/rate-limiter';
import { headers } from 'next/headers';
import * as admin from 'firebase-admin';

/**
 * APN Blog Community Actions - SECURITY HARDENED v17.0
 * Orchestrates clinical comment stabilization with server-side metadata capture.
 */

async function checkUserStanding(uid: string) {
  const userDoc = await adminDb.collection('users').doc(uid).get();
  if (!userDoc.exists) return true; // Fail safe
  const data = userDoc.data()!;
  
  if (data.status === 'suspended') {
    const lockedUntil = data.lockedUntil ? (data.lockedUntil as admin.firestore.Timestamp).toDate() : null;
    if (!lockedUntil || lockedUntil > new Date()) {
       throw new Error(`Your account has been suspended by an administrator. Reason: ${data.lockReason || 'Unspecified'}`);
    }
  }
  return true;
}

export async function postComment(postId: string, text: string) {
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('Authentication Required.');

    // 0. standing mesh check
    await checkUserStanding(uid);

    // 1. Authorization Handshake
    const isAuthorized = await verifyPermission(uid, APN_PERMISSIONS.BLOG_COMMENT_POST);
    if (!isAuthorized) throw new Error('Unauthorized Access.');

    // 2. Email Verification Check
    const userAuth = await admin.auth().getUser(uid);
    if (!userAuth.emailVerified) {
      throw new Error('Verification Required: Please verify your email node.');
    }

    // 3. Technical Boundary Verification
    if (text.length > 20) {
      throw new Error('Registry Constraint Violation: Max 20 characters.');
    }

    // 4. Anti-Spam Handshake
    const rateLimit = await checkRateLimit('blog_comment', 5, 300, uid);
    if (!rateLimit.allowed) {
      throw new Error(`Spam Guard: Please wait ${rateLimit.waitSeconds}s.`);
    }

    // 5. SERVER-SIDE METADATA CAPTURE
    const headerList = await headers();
    const ip = headerList.get('x-forwarded-for')?.split(',')[0] || '127.0.0.1';
    const userAgent = headerList.get('user-agent') || 'unknown';
    const country = headerList.get('x-vercel-ip-country') || 'unknown';

    const userDoc = await adminDb.collection('users').doc(uid).get();
    const authorName = userDoc.data()?.displayName || 'Anonymous Partner';

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    
    // 6. Primary Registry Stabilization
    const commentRef = await adminDb.collection('blog_comments').add({
      postId,
      authorUid: uid,
      authorName,
      text: text.trim(),
      status: 'approved',
      createdAt: timestamp,
      updatedAt: timestamp,
      likes: [],
      isDeleted: false
    });

    // 7. SENSITIVE METADATA ISOLATION
    // Stored in a sub-collection with restricted rules for privacy compliance.
    await commentRef.collection('technical_metadata').doc('mesh').set({
      ip,
      userAgent,
      approximateLocation: country,
      retentionTerminus: '90_DAYS',
      capturedAt: timestamp,
      identityNode: uid
    });

    await logAuditEvent({
      actorUid: uid,
      actorEmail: userAuth.email || 'community-node',
      action: 'BLOG_COMMENT_STABILIZE',
      resource: 'blog_comments',
      resourceId: commentRef.id,
      status: 'success',
      metadata: { postId, ip }
    });

    return { success: true, id: commentRef.id };
  } catch (error: any) {
    console.error('[COMMENT KERNEL] Post failure:', error.message);
    return { success: false, error: error.message };
  }
}

/**
 * ADMINISTRATIVE MISSION: Get Metadata
 * Forensicially retrieves technical metadata for a specific comment.
 * STRICTLY STAFF ONLY.
 */
export async function getCommentMetadata(commentId: string) {
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(uid, APN_PERMISSIONS.CMS_MANAGE);
    if (!isAuthorized) throw new Error('Unauthorized');

    const snap = await adminDb.collection('blog_comments')
      .doc(commentId)
      .collection('technical_metadata')
      .doc('mesh')
      .get();

    if (!snap.exists) return { success: false, error: 'Metadata node not resolved.' };

    return { success: true, data: snap.data() };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function toggleCommentLike(commentId: string) {
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('Unauthenticated');

    await checkUserStanding(uid);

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

export async function adminReplyToComment(commentId: string, text: string) {
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(uid, APN_PERMISSIONS.CMS_MANAGE);
    if (!isAuthorized) throw new Error('Unauthorized');

    const userDoc = await adminDb.collection('users').doc(uid).get();
    const hrDoc = await adminDb.collection('hr_employees').doc(uid).get();
    
    const authorName = userDoc.data()?.displayName || 'APN Officer';
    const authorDept = hrDoc.data()?.department || 'Engineering';

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    
    await adminDb.collection('blog_comments').doc(commentId).update({
      teamReply: {
        text: text.trim(),
        authorName,
        authorDept,
        createdAt: admin.firestore.Timestamp.now(),
        authorUid: uid
      },
      updatedAt: timestamp
    });

    await logAuditEvent({
      actorUid: uid,
      actorEmail: userDoc.data()?.email || 'admin-node',
      action: 'BLOG_COMMENT_TEAM_REPLY',
      resource: 'blog_comments',
      resourceId: commentId,
      status: 'success'
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function moderateComment(commentId: string, status: 'approved' | 'hidden' | 'pending') {
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(uid, APN_PERMISSIONS.CMS_MANAGE);
    if (!isAuthorized) throw new Error('Unauthorized');

    await adminDb.collection('blog_comments').doc(commentId).update({
      status,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    await logAuditEvent({
      actorUid: uid,
      actorEmail: 'system-moderator',
      action: `BLOG_COMMENT_MODERATE_${status.toUpperCase()}`,
      resource: 'blog_comments',
      resourceId: commentId,
      status: 'success',
      metadata: { newStatus: status }
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function purgeCommentNode(commentId: string) {
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(uid, APN_PERMISSIONS.ADMIN);
    if (!isAuthorized) throw new Error('Insufficient clearance.');

    await adminDb.collection('blog_comments').doc(commentId).update({
      isDeleted: true,
      purgedBy: uid,
      purgedAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    await logAuditEvent({
      actorUid: uid,
      actorEmail: 'system-admin',
      action: 'BLOG_COMMENT_PURGE',
      resource: 'blog_comments',
      resourceId: commentId,
      status: 'success'
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function restoreCommentNode(commentId: string) {
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(uid, APN_PERMISSIONS.ADMIN);
    if (!isAuthorized) throw new Error('Unauthorized');

    await adminDb.collection('blog_comments').doc(commentId).update({
      isDeleted: false,
      restoredBy: uid,
      restoredAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    await logAuditEvent({
      actorUid: uid,
      actorEmail: 'system-admin',
      action: 'BLOG_COMMENT_RESTORE',
      resource: 'blog_comments',
      resourceId: commentId,
      status: 'success'
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
