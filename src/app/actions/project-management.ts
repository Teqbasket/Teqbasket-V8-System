'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { generateAPNId } from '@/lib/id-generator';
import { dispatchNotification } from '@/services/notifications/kernel';
import { getVerifiedUid } from '@/core/security/server-auth';
import { getSystemSettings } from './system-settings';
import { promoteEntitlementToReady } from '@/services/license-kernel';
import { initializeAgreementFromProject } from './agreement-management';
import * as admin from 'firebase-admin';
import crypto from 'crypto';
import type { ProjectShowcaseMetadata, OnboardingChecklistStatus } from '@/types/domain';

/**
 * APN Project Management Kernel - COMPLIANCE HARDENED v14.1
 * Orchestrates project lifecycles with authoritative partner linking and legal gates.
 * UPDATED: completeProjectNode now forensicially stabilizes the final image/logo node.
 */

export async function createProjectNode(data: any) {
  try {
    const adminUid = await getVerifiedUid();
    if (!adminUid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.PROJECTS_CREATE);
    if (!isAuthorized) throw new Error('Unauthorized');

    if (!adminDb) throw new Error('Database connection unavailable.');

    const settingsRes = await getSystemSettings();
    const settings = settingsRes.data;

    const clientDoc = await adminDb.collection('clients').doc(data.clientId).get();
    if (!clientDoc.exists) throw new Error('Client not found.');
    const clientData = clientDoc.data()!;

    let requiresLicense = false;
    if (data.serviceId) {
      const serviceDoc = await adminDb.collection('managed_content').doc(data.serviceId).get();
      if (serviceDoc.exists) {
        requiresLicense = serviceDoc.data()?.metadata?.licenseRequired === true;
      }
    }

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const serial = Math.floor(Math.random() * 1000000);
    const displayId = generateAPNId('PRJ', serial);

    const payload = {
      ...data,
      displayId,
      clientName: clientData.company,
      clientEmail: clientData.email,
      status: data.status || settings?.defaultProjectStatus || 'PLANNING',
      progress: 0,
      cost: parseFloat(data.cost) || 0,
      budget: parseFloat(data.budget) || 0,
      internalEstimatedCost: parseFloat(data.internalEstimatedCost) || 0,
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false,
      requiresLicense,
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

    // --- AUTOMATIC AGREEMENT PROPAGATION ---
    await initializeAgreementFromProject(docRef.id, adminUid);

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-admin',
      action: 'PROJECT_CREATE',
      resource: 'projects',
      resourceId: docRef.id,
      status: 'success',
      metadata: { displayId, title: data.title, requiresLicense }
    });

    return { success: true, id: docRef.id, displayId };
  } catch (error: any) {
    console.error('[PROJECT] Creation Failure:', error.message);
    return { success: false, error: error.message };
  }
}

export async function updateProjectNode(projectId: string, data: any) {
  try {
    const adminUid = await getVerifiedUid();
    if (!adminUid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.PROJECTS_UPDATE);
    if (!isAuthorized) throw new Error('Unauthorized');

    if (!adminDb) throw new Error('Database connection unavailable.');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    
    const payload = {
      ...data,
      cost: parseFloat(data.cost) || 0,
      budget: parseFloat(data.budget) || 0,
      internalEstimatedCost: parseFloat(data.internalEstimatedCost) || 0,
      updatedAt: timestamp
    };

    if (payload.id) delete payload.id;

    await adminDb.collection('projects').doc(projectId).update(payload);

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function updateProjectOnboardingChecklist(projectId: string, nodeKey: string, status: OnboardingChecklistStatus) {
  try {
    const adminUid = await getVerifiedUid();
    if (!adminUid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.PROJECTS_UPDATE);
    if (!isAuthorized) throw new Error('Unauthorized');

    if (!adminDb) throw new Error('Database connection unavailable.');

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
        content: 'Project Content',
        requirements: 'Requirements Sync'
      };

      await dispatchNotification('ONBOARDING_NODE_COMPLETED', projectData.clientId, {
        title: projectData.title,
        displayId: projectData.displayId,
        nodeLabel: nodeLabels[nodeKey] || nodeKey,
        resource: 'projects',
        resourceId: projectId,
        severity: 'success'
      });

      const checklist = projectData.onboardingChecklist || {};
      const allCompleted = Object.values(checklist).every(v => v === 'COMPLETED');
      
      if (allCompleted && projectData.status === 'PLANNING') {
        await projectRef.update({
          status: 'READINESS',
          updatedAt: timestamp
        });
      }
    }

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

    if (!adminDb) throw new Error('Database connection unavailable.');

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

    if (!adminDb) throw new Error('Database connection unavailable.');

    const projectRef = adminDb.collection('projects').doc(projectId);
    const projectDoc = await projectRef.get();

    if (!projectDoc.exists) throw new Error('Project not found.');
    const projectData = projectDoc.data()!;

    const agreementSnap = await adminDb.collection('agreements')
      .where('projectId', '==', projectId)
      .where('status', '==', 'COMPLETED')
      .where('isDeleted', '==', false)
      .limit(1)
      .get();

    if (agreementSnap.empty) {
      throw new Error('Compliance Violation: Activation blocked. No signed agreement node resolved in registry.');
    }

    const timestamp = admin.firestore.FieldValue.serverTimestamp();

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

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function completeProjectNode(projectId: string, productionUrl: string, imageUrl?: string) {
  try {
    const adminUid = await getVerifiedUid();
    if (!adminUid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.PROJECTS_COMPLETE);
    if (!isAuthorized) throw new Error('Unauthorized');

    if (!adminDb) throw new Error('Database connection unavailable.');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const projectRef = adminDb.collection('projects').doc(projectId);
    const projectDoc = await projectRef.get();
    
    if (!projectDoc.exists) throw new Error('Project not found');
    const projectData = projectDoc.data()!;

    const updatePayload: any = {
      status: 'COMPLETED',
      progress: 100,
      actualCompletionDate: timestamp,
      productionUrl,
      updatedAt: timestamp
    };

    if (imageUrl) {
      updatePayload.image = imageUrl;
    }

    await projectRef.update(updatePayload);

    if (projectData.requiresLicense === true) {
      await promoteEntitlementToReady(projectId);
    }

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

    if (!adminDb) throw new Error('Database connection unavailable.');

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

    if (!adminDb) throw new Error('Database connection unavailable.');

    await adminDb.collection('projects').doc(projectId).update({
      team,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
