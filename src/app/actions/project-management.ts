'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { generateAPNId } from '@/lib/id-generator';
import { dispatchNotification } from '@/services/notifications/kernel';
import { getVerifiedUid } from '@/core/security/server-auth';
import * as admin from 'firebase-admin';
import crypto from 'crypto';
import type { ProjectShowcaseMetadata, OnboardingChecklistStatus } from '@/types/domain';

/**
 * APN Project Management Kernel
 * Orchestrates clinical project lifecycles with authoritative partner linking.
 */

export async function createProjectNode(data: any) {
  try {
    const adminUid = await getVerifiedUid();
    if (!adminUid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.PROJECTS_CREATE);
    if (!isAuthorized) throw new Error('Unauthorized');

    // --- STRATEGIC PARTNER LINKING PROTOCOL ---
    // Validate the partner link against the authoritative registry node
    const clientDoc = await adminDb.collection('clients').doc(data.clientId).get();
    if (!clientDoc.exists) throw new Error('Client node not resolved in registry.');
    const clientData = clientDoc.data()!;

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const serial = Math.floor(Math.random() * 1000000);
    const displayId = generateAPNId('PRJ', serial);

    const payload = {
      ...data,
      displayId,
      clientName: clientData.company, // Denormalized for high-performance discovery
      status: 'PLANNING',
      progress: 0,
      cost: parseFloat(data.cost) || 0,
      budget: parseFloat(data.budget) || 0,
      internalEstimatedCost: parseFloat(data.internalEstimatedCost) || 0,
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false,
      onboardingChecklist: {
        business_info: 'PENDING',
        branding_assets: 'PENDING',
        infrastructure: 'PENDING',
        required_access: 'PENDING',
        content: 'PENDING',
        requirements: 'PENDING'
      },
      showcaseMetadata: {
        isEnabled: false,
        isApproved: false,
        displayOrder: 0,
        linkType: 'PRODUCTION_URL',
        ...data.showcaseMetadata
      }
    };

    const docRef = await adminDb.collection('projects').add(payload);

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-admin',
      action: 'PROJECT_CREATE',
      resource: 'projects',
      resourceId: docRef.id,
      status: 'success',
      metadata: { displayId, title: data.title, clientId: data.clientId }
    });

    return { success: true, id: docRef.id, displayId };
  } catch (error: any) {
    console.error('[PROJECT KERNEL] Creation Failure:', error.message);
    return { success: false, error: error.message };
  }
}

export async function updateProjectNode(projectId: string, data: any) {
  try {
    const adminUid = await getVerifiedUid();
    if (!adminUid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.PROJECTS_UPDATE);
    if (!isAuthorized) throw new Error('Unauthorized');

    // --- PARTNER LINK VALIDATION ---
    const clientDoc = await adminDb.collection('clients').doc(data.clientId).get();
    if (!clientDoc.exists) throw new Error('Target client identity node not found.');
    const clientData = clientDoc.data()!;

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    
    const payload = {
      ...data,
      clientName: clientData.company, // Refresh denormalized identity
      cost: parseFloat(data.cost) || 0,
      budget: parseFloat(data.budget) || 0,
      internalEstimatedCost: parseFloat(data.internalEstimatedCost) || 0,
      budgetWarningThreshold: parseFloat(data.budgetWarningThreshold) || 0.8,
      updatedAt: timestamp
    };

    if (payload.id) delete payload.id;

    await adminDb.collection('projects').doc(projectId).update(payload);

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-admin',
      action: 'PROJECT_UPDATE',
      resource: 'projects',
      resourceId: projectId,
      status: 'success',
      metadata: { title: data.title, clientId: data.clientId }
    });

    return { success: true };
  } catch (error: any) {
    console.error('[PROJECT KERNEL] Update Failure:', error.message);
    return { success: false, error: error.message };
  }
}

export async function updateProjectOnboardingChecklist(projectId: string, nodeKey: string, status: OnboardingChecklistStatus) {
  try {
    const adminUid = await getVerifiedUid();
    if (!adminUid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.PROJECTS_UPDATE);
    if (!isAuthorized) throw new Error('Unauthorized');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const updatePath = `onboardingChecklist.${nodeKey}`;

    const projectRef = adminDb.collection('projects').doc(projectId);
    await projectRef.update({
      [updatePath]: status,
      updatedAt: timestamp
    });

    const projectDoc = await projectRef.get();
    const projectData = projectDoc.data();

    if (projectData && status === 'COMPLETED') {
      const nodeLabels: Record<string, string> = {
        business_info: 'Business Profile',
        branding_assets: 'Brand Assets',
        infrastructure: 'Infrastructure',
        required_access: 'Security Access',
        content: 'Technical Content',
        requirements: 'Requirements Sync'
      };

      // 1. Dispatch High-Fidelity Alert
      await dispatchNotification('ONBOARDING_NODE_COMPLETED', projectData.clientId, {
        title: projectData.title,
        displayId: projectData.displayId,
        nodeLabel: nodeLabels[nodeKey] || nodeKey,
        resource: 'projects',
        resourceId: projectId,
        severity: 'success'
      });

      // 2. Automated Lifecycle Sentinel
      // Transition to READINESS if all technical nodes are forensicially stabilized
      const checklist = projectData.onboardingChecklist || {};
      const allCompleted = Object.values(checklist).every(v => v === 'COMPLETED');
      
      if (allCompleted && projectData.status === 'PLANNING') {
        await projectRef.update({
          status: 'READINESS',
          updatedAt: timestamp
        });
      }
    }

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'onboarding-officer',
      action: 'PROJECT_ONBOARDING_UPDATE',
      resource: 'projects',
      resourceId: projectId,
      status: 'success',
      metadata: { nodeKey, status }
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function updateProjectShowcase(projectId: string, metadata: Partial<ProjectShowcaseMetadata>) {
  try {
    const adminUid = await getVerifiedUid();
    if (!adminUid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.PROJECTS_UPDATE);
    if (!isAuthorized) throw new Error('Unauthorized');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    
    const updatePayload: any = {
      'showcaseMetadata': metadata,
      updatedAt: timestamp
    };

    if (metadata.isApproved === true) {
      updatePayload['showcaseMetadata.approvedBy'] = adminUid;
      updatePayload['showcaseMetadata.approvedAt'] = timestamp;
    }

    await adminDb.collection('projects').doc(projectId).update(updatePayload);

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-admin',
      action: 'PROJECT_SHOWCASE_UPDATE',
      resource: 'projects',
      resourceId: projectId,
      status: 'success',
      metadata: { isApproved: metadata.isApproved, isEnabled: metadata.isEnabled }
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function activateProjectNode(projectId: string) {
  try {
    const adminUid = await getVerifiedUid();
    if (!adminUid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.PROJECTS_ACTIVATE);
    if (!isAuthorized) throw new Error('Unauthorized');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const projectRef = adminDb.collection('projects').doc(projectId);
    const projectDoc = await projectRef.get();

    if (!projectDoc.exists) throw new Error('Project node not found.');
    const projectData = projectDoc.data()!;

    await projectRef.update({
      status: 'ACTIVE',
      progress: 10,
      activatedAt: timestamp,
      updatedAt: timestamp
    });

    if (projectData.clientId) {
      await dispatchNotification('PROJECT_ACTIVATED', projectData.clientId, {
        title: projectData.title,
        displayId: projectData.displayId,
        resource: 'projects',
        resourceId: projectId,
        severity: 'success'
      });
    }

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-admin',
      action: 'PROJECT_ACTIVATE',
      resource: 'projects',
      resourceId: projectId,
      status: 'success'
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
    if (!isAuthorized) throw new Error('Unauthorized');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const projectRef = adminDb.collection('projects').doc(projectId);
    const projectDoc = await projectRef.get();
    
    if (!projectDoc.exists) throw new Error('Project not found');
    const projectData = projectDoc.data()!;

    await projectRef.update({
      status: 'COMPLETED',
      progress: 100,
      actualCompletionDate: timestamp,
      productionUrl,
      updatedAt: timestamp,
      'showcaseMetadata.isEnabled': false,
      'showcaseMetadata.isApproved': false
    });

    const reportSerial = Math.floor(Math.random() * 1000000);
    const reportId = generateAPNId('DOC', reportSerial);
    
    await adminDb.collection('documents').add({
      displayId: reportId,
      title: `Completion Report: ${projectData.title}`,
      category: 'COMPLETION_REPORT',
      url: `/dashboard/projects/${projectId}/report`,
      projectId,
      clientId: projectData.clientId,
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false
    });

    const reviewToken = crypto.randomBytes(32).toString('hex');
    const reviewSerial = Math.floor(Math.random() * 1000000);
    const reviewId = generateAPNId('REV', reviewSerial);

    await adminDb.collection('reviews').add({
      displayId: reviewId,
      token: reviewToken,
      projectId,
      projectTitle: projectData.title,
      clientId: projectData.clientId,
      status: 'PENDING',
      rating: 0,
      content: '',
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false
    });

    await dispatchNotification('PROJECT_STABILIZED', projectData.clientId, {
      title: projectData.title,
      displayId: projectData.displayId,
      reviewLink: `/reviews/${reviewToken}`,
      resource: 'projects',
      resourceId: projectId,
      severity: 'success'
    });

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'production-admin',
      action: 'PROJECT_STABILIZED',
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

export async function publishProjectNode(projectId: string) {
  try {
    const adminUid = await getVerifiedUid();
    if (!adminUid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.PROJECTS_PUBLISH);
    if (!isAuthorized) throw new Error('Unauthorized');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();

    await adminDb.collection('projects').doc(projectId).update({
      status: 'PUBLISHED',
      'showcaseMetadata.isEnabled': true,
      'showcaseMetadata.isApproved': true,
      'showcaseMetadata.approvedBy': adminUid,
      'showcaseMetadata.approvedAt': timestamp,
      publishedAt: timestamp,
      updatedAt: timestamp
    });

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-admin',
      action: 'PROJECT_PUBLISH',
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
    await adminDb.collection('projects').doc(projectId).update({
      team,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
