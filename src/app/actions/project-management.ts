'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { generateAPNId } from '@/lib/id-generator';
import { dispatchNotification } from '@/services/notifications/kernel';
import { initializeChatRoom } from '@/app/actions/chat-ops';
import { processAutomationTrigger } from '@/app/actions/automation-kernel';
import * as admin from 'firebase-admin';

/**
 * APN Project Management Kernel
 * Orchestrates the clinical stabilization and propagation of production nodes.
 */

export async function createProjectNode(adminUid: string, data: any) {
  try {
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

    // 1. Trigger Automation Mesh
    await processAutomationTrigger('PROJECT_CREATED', 'projects', docRef.id, {
      title: data.title,
      clientId: data.clientId,
      userId: adminUid
    });

    // 2. Initialize Internal Team Chat Room
    await initializeChatRoom({
      type: 'INTERNAL',
      participants: [...(data.team || []), adminUid],
      title: `Team Sync: ${data.title}`,
      projectId: docRef.id,
      isInternalOnly: true
    });

    // 3. Notify Team Members of Assignment via Notification Mesh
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

export async function activateProjectNode(adminUid: string, projectId: string) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.PROJECTS_ACTIVATE);
    if (!isAuthorized) throw new Error('Insufficient privilege level for Project Activation.');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const projectRef = adminDb.collection('projects').doc(projectId);
    const projectDoc = await projectRef.get();
    
    if (!projectDoc.exists) throw new Error('Project node not found in registry.');
    
    const projectData = projectDoc.data()!;

    // 1. Promote status to ACTIVE (Makes it client-visible)
    await projectRef.update({
      status: 'ACTIVE',
      activatedAt: timestamp,
      updatedAt: timestamp
    });

    // 2. Trigger Automation Mesh
    await processAutomationTrigger('PROJECT_ACTIVATED', 'projects', projectId, {
      title: projectData.title,
      clientId: projectData.clientId,
      userId: adminUid
    });

    // 3. Notify Assigned Team Mesh
    if (projectData.team && projectData.team.length > 0) {
      for (const uid of projectData.team) {
        await dispatchNotification('PROJECT_ACTIVATED', uid, {
          title: projectData.title,
          displayId: projectData.displayId,
          resource: 'projects',
          resourceId: projectId,
          severity: 'success'
        });
      }
    }

    // 4. Notify Client Node
    if (projectData.clientId) {
      await dispatchNotification('PROJECT_INITIALIZED', projectData.clientId, {
        title: projectData.title,
        displayId: projectData.displayId,
        resource: 'projects',
        resourceId: projectId
      });
    }

    // 5. Forensic Logging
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
    console.error('[PROJECT KERNEL] Activation Error:', error);
    return { success: false, error: error.message };
  }
}

export async function completeProjectNode(adminUid: string, projectId: string, productionUrl: string) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.PROJECTS_COMPLETE);
    if (!isAuthorized) throw new Error('Unauthorized privilege level for project completion.');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const projectRef = adminDb.collection('projects').doc(projectId);
    const projectDoc = await projectRef.get();
    
    if (!projectDoc.exists) throw new Error('Project node not found');
    const projectData = projectDoc.data()!;

    // 1. Trigger Automation Mesh (Pre-stabilization)
    await processAutomationTrigger('PROJECT_COMPLETED', 'projects', projectId, {
      title: projectData.title,
      clientId: projectData.clientId,
      productionUrl,
      userId: adminUid
    });

    // 2. Stabilize Project Registry
    await projectRef.update({
      status: 'COMPLETED',
      progress: 100,
      actualCompletionDate: timestamp,
      productionUrl,
      updatedAt: timestamp
    });

    // 3. Initialize Domain Monitoring Node
    let hostname = 'unknown-node';
    try {
      hostname = new URL(productionUrl).hostname;
    } catch (e) {
      console.warn('[PROJECT KERNEL] Malformed production URL node. Using fallback hostname.');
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

    // 4. Synthesize Completion Report Document
    const serial = Math.floor(Math.random() * 1000000);
    const displayId = generateAPNId('DOC', serial);
    
    await adminDb.collection('documents').add({
      displayId,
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

    // 5. Dispatch Completion Handshakes
    if (projectData.clientId) {
      await dispatchNotification('PROJECT_STABILIZED', projectData.clientId, {
        title: projectData.title,
        displayId: projectData.displayId,
        resource: 'projects',
        resourceId: projectId,
        severity: 'success'
      });
    }

    // 6. High-Fidelity Audit
    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-admin',
      action: 'PROJECT_COMPLETE_STABILIZED',
      resource: 'projects',
      resourceId: projectId,
      status: 'success',
      metadata: { productionUrl }
    });

    return { success: true };
  } catch (error: any) {
    console.error('[PROJECT KERNEL] Completion Error:', error);
    return { success: false, error: error.message };
  }
}

export async function updateProjectTeam(adminUid: string, projectId: string, team: string[]) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.PROJECTS_UPDATE);
    if (!isAuthorized) throw new Error('Unauthorized');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    await adminDb.collection('projects').doc(projectId).update({
      team,
      updatedAt: timestamp
    });

    // Notify new members
    for (const uid of team) {
      await dispatchNotification('PROJECT_ASSIGNMENT', uid, {
        resource: 'projects',
        resourceId: projectId
      });
    }

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
