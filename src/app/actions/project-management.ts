'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { generateAPNId } from '@/lib/id-generator';
import { dispatchNotification } from '@/services/notifications/kernel';
import { initializeChatRoom } from '@/app/actions/chat-ops';
import { processAutomationTrigger } from '@/app/actions/automation-kernel';
import { getVerifiedUid } from '@/core/security/server-auth';
import * as admin from 'firebase-admin';
import crypto from 'crypto';

/**
 * APN Project Management Kernel
 * Orchestrates the clinical stabilization and propagation of production nodes.
 */

export async function createProjectNode(data: any) {
  try {
    const adminUid = await getVerifiedUid();
    if (!adminUid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.PROJECTS_CREATE);
    if (!isAuthorized) throw new Error('Unauthorized Access Attempt: Project Creation');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const serial = Math.floor(Math.random() * 1000000);
    const displayId = generateAPNId('PRJ', serial);

    const projectPayload = {
      ...data,
      displayId,
      status: data.status || 'PLANNING',
      progress: 0,
      cost: parseFloat(data.cost) || 0,
      budget: parseFloat(data.budget) || 0,
      startDate: data.startDate ? admin.firestore.Timestamp.fromDate(new Date(data.startDate)) : null,
      targetDate: data.targetDate ? admin.firestore.Timestamp.fromDate(new Date(data.targetDate)) : null,
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false,
    };

    const docRef = await adminDb.collection('projects').add(projectPayload);

    await processAutomationTrigger('PROJECT_CREATED', 'projects', docRef.id, {
      title: data.title,
      clientId: data.clientId,
      userId: adminUid
    });

    await initializeChatRoom({
      type: 'INTERNAL',
      participants: [...(data.team || []), adminUid],
      title: `Team Sync: ${data.title}`,
      projectId: docRef.id,
      isInternalOnly: true
    });

    if (data.team && data.team.length > 0) {
      for (const uid of data.team) {
        await dispatchNotification('PROJECT_ASSIGNMENT', uid, {
          title: data.title,
          displayId,
          resource: 'projects',
          resourceId: docRef.id
        });
      }
    }

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-admin',
      action: 'PROJECT_CREATE',
      resource: 'projects',
      resourceId: docRef.id,
      status: 'success',
      metadata: { displayId, clientId: data.clientId, title: data.title, teamSize: data.team?.length }
    });

    return { success: true, id: docRef.id, displayId };
  } catch (error: any) {
    console.error('[PROJECT KERNEL] Initiation Error:', error);
    return { success: false, error: error.message };
  }
}

export async function activateProjectNode(projectId: string) {
  try {
    const adminUid = await getVerifiedUid();
    if (!adminUid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.PROJECTS_ACTIVATE);
    if (!isAuthorized) throw new Error('Insufficient privilege level for Project Activation.');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const projectRef = adminDb.collection('projects').doc(projectId);
    const projectDoc = await projectRef.get();
    
    if (!projectDoc.exists) throw new Error('Project node not found in registry.');
    
    const projectData = projectDoc.data()!;

    await projectRef.update({
      status: 'ACTIVE',
      activatedAt: timestamp,
      updatedAt: timestamp
    });

    await processAutomationTrigger('PROJECT_ACTIVATED', 'projects', projectId, {
      title: projectData.title,
      clientId: projectData.clientId,
      userId: adminUid
    });

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-admin',
      action: 'PROJECT_ACTIVATE',
      resource: 'projects',
      resourceId: projectId,
      status: 'success',
      metadata: { displayId: projectData.displayId, title: projectData.title }
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function completeProjectNode(projectId: string, productionUrl: string) {
  try {
    const adminUid = await getVerifiedUid();
    if (!adminUid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.PROJECTS_COMPLETE);
    if (!isAuthorized) throw new Error('Unauthorized privilege level for project completion.');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const projectRef = adminDb.collection('projects').doc(projectId);
    const projectDoc = await projectRef.get();
    
    if (!projectDoc.exists) throw new Error('Project node not found');
    const projectData = projectDoc.data()!;

    await projectRef.update({
      status: 'COMPLETED',
      progress: 100,
      actualCompletionDate: timestamp,
      productionUrl,
      updatedAt: timestamp
    });

    // 1. Generate Completion Report Artifact
    const reportSerial = Math.floor(Math.random() * 1000000);
    const reportId = generateAPNId('DOC', reportSerial);
    
    await adminDb.collection('documents').add({
      displayId: reportId,
      title: `Completion Report: ${projectData.title}`,
      category: 'COMPLETION_REPORT',
      url: `/dashboard/projects/${projectId}/report`,
      projectId,
      clientId: projectData.clientId,
      uploadedBy: adminUid,
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false
    });

    // 2. Initialize Reputation Token (Review Request)
    const reviewToken = crypto.randomBytes(32).toString('hex');
    const reviewSerial = Math.floor(Math.random() * 1000000);
    const reviewId = generateAPNId('REV', reviewSerial);

    const clientDoc = await adminDb.collection('clients').doc(projectData.clientId).get();
    const clientData = clientDoc.data();

    await adminDb.collection('reviews').add({
      displayId: reviewId,
      token: reviewToken,
      projectId,
      projectTitle: projectData.title,
      clientId: projectData.clientId,
      clientName: clientData?.name || 'Valued Partner',
      companyName: clientData?.company || 'Corporate Node',
      rating: 0,
      content: '',
      status: 'PENDING',
      isApproved: false,
      consentToPublish: false,
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false
    });

    // 3. Initialize DevOps Node
    let hostname = 'unknown-node';
    try {
      hostname = new URL(productionUrl).hostname;
    } catch (e) {
      console.warn('[PROJECT KERNEL] Malformed production URL node.');
    }

    await adminDb.collection('domains').add({
      domain: hostname,
      productionUrl,
      clientId: projectData.clientId,
      projectId,
      monitoringStatus: 'ACTIVE',
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false
    });

    await processAutomationTrigger('PROJECT_COMPLETED', 'projects', projectId, {
      title: projectData.title,
      clientId: projectData.clientId,
      productionUrl,
      reviewLink: `/reviews/${reviewToken}`,
      userId: adminUid
    });

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-admin',
      action: 'PROJECT_COMPLETE_STABILIZED',
      resource: 'projects',
      resourceId: projectId,
      status: 'success',
      metadata: { productionUrl, reviewToken }
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function publishProjectNode(projectId: string) {
  try {
    const adminUid = await getVerifiedUid();
    if (!adminUid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.PROJECTS_PUBLISH);
    if (!isAuthorized) throw new Error('Unauthorized privilege level for public propagation.');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const projectRef = adminDb.collection('projects').doc(projectId);
    const projectDoc = await projectRef.get();
    
    if (!projectDoc.exists) throw new Error('Project node not found');
    const projectData = projectDoc.data()!;

    if (projectData.status !== 'COMPLETED') {
      throw new Error('Mission must be in COMPLETED state before public propagation.');
    }

    await projectRef.update({
      status: 'PUBLISHED',
      publishedAt: timestamp,
      updatedAt: timestamp
    });

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-admin',
      action: 'PROJECT_PUBLISHED',
      resource: 'projects',
      resourceId: projectId,
      status: 'success'
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function updateProjectTeam(projectId: string, team: string[]) {
  try {
    const adminUid = await getVerifiedUid();
    if (!adminUid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.PROJECTS_UPDATE);
    if (!isAuthorized) throw new Error('Unauthorized');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    await adminDb.collection('projects').doc(projectId).update({
      team,
      updatedAt: timestamp
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
