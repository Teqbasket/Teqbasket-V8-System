
'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { generateAPNId } from '@/lib/id-generator';
import { sendEmail } from '@/services/mail';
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

    // 1. Notify Team Members of Assignment
    if (data.team && data.team.length > 0) {
      const batch = adminDb.batch();
      data.team.forEach((uid: string) => {
        const notifRef = adminDb.collection('notifications').doc();
        batch.set(notifRef, {
          type: 'PROJECT_ASSIGNMENT',
          title: 'New Mission Assignment',
          message: `You have been assigned to project: ${data.title} (${displayId})`,
          resource: 'projects',
          resourceId: docRef.id,
          recipientUid: uid,
          status: 'unread',
          severity: 'info',
          createdAt: timestamp,
          updatedAt: timestamp,
          isDeleted: false
        });
      });
      await batch.commit();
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

export async function updateProjectTeam(adminUid: string, projectId: string, teamUids: string[]) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.PROJECTS_UPDATE);
    if (!isAuthorized) throw new Error('Unauthorized');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const projectRef = adminDb.collection('projects').doc(projectId);
    const projectDoc = await projectRef.get();

    if (!projectDoc.exists) throw new Error('Project node not found');

    const projectData = projectDoc.data()!;
    const oldTeam = projectData.team || [];
    const newMembers = teamUids.filter(uid => !oldTeam.includes(uid));

    // 1. Update Project Registry
    await projectRef.update({
      team: teamUids,
      updatedAt: timestamp
    });

    // 2. Notify NEW Team Members
    if (newMembers.length > 0) {
      const batch = adminDb.batch();
      newMembers.forEach(uid => {
        const notifRef = adminDb.collection('notifications').doc();
        batch.set(notifRef, {
          type: 'PROJECT_ASSIGNMENT',
          title: 'New Mission Assignment',
          message: `You have been assigned to project: ${projectData.title} (${projectData.displayId})`,
          resource: 'projects',
          resourceId: projectId,
          recipientUid: uid,
          status: 'unread',
          severity: 'info',
          createdAt: timestamp,
          updatedAt: timestamp,
          isDeleted: false
        });
      });
      await batch.commit();
    }

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-admin',
      action: 'PROJECT_TEAM_UPDATE',
      resource: 'projects',
      resourceId: projectId,
      status: 'success',
      payload: { before: { team: oldTeam }, after: { team: teamUids } }
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function updateProjectStatus(adminUid: string, projectId: string, status: string) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.PROJECTS_UPDATE);
    if (!isAuthorized) throw new Error('Unauthorized');

    await adminDb.collection('projects').doc(projectId).update({
      status,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    return { success: true };
  } catch (error: any) {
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
    const clientDoc = await adminDb.collection('clients').doc(projectData.clientId).get();
    const clientData = clientDoc.data();

    // 1. Promote status to ACTIVE (Makes it client-visible)
    await projectRef.update({
      status: 'ACTIVE',
      activatedAt: timestamp,
      updatedAt: timestamp
    });

    // 2. Notify Assigned Team Mesh
    if (projectData.team && projectData.team.length > 0) {
      const batch = adminDb.batch();
      projectData.team.forEach((uid: string) => {
        const notifRef = adminDb.collection('notifications').doc();
        batch.set(notifRef, {
          type: 'PROJECT_ACTIVATED',
          title: 'Project Live Propagation',
          message: `Mission "${projectData.title}" is now ACTIVE and visible to the client node.`,
          resource: 'projects',
          resourceId: projectId,
          recipientUid: uid,
          status: 'unread',
          severity: 'success',
          createdAt: timestamp,
          updatedAt: timestamp,
          isDeleted: false
        });
      });
      await batch.commit();
    }

    // 3. Notify Client Node
    if (clientData) {
      await adminDb.collection('notifications').add({
        type: 'PROJECT_INITIALIZED',
        title: 'Project Node Online',
        message: `Your project "${projectData.title}" has been clinically activated. Production telemetry is now available in your portal.`,
        resource: 'projects',
        resourceId: projectId,
        recipientUid: projectData.clientId, // Assumes clientId is the user UID for the portal
        status: 'unread',
        severity: 'info',
        createdAt: timestamp,
        updatedAt: timestamp,
        isDeleted: false
      });

      if (clientData.email) {
        await sendEmail(
          clientData.email,
          `APN OS: Project Activation [${projectData.displayId}]`,
          `Greetings,\n\nYour project node "${projectData.title}" has been successfully activated within the APN WebWorks mesh.\n\nProduction status, blueprints, and timeline events are now visible in your secure portal.\n\nRegistry Node: ${projectData.displayId}`
        ).catch(e => console.warn('[PROJECT KERNEL] Client Alert Failed', e));
      }
    }

    // 4. Forensic Logging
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

    // 1. Stabilize Project Registry
    await projectRef.update({
      status: 'COMPLETED',
      progress: 100,
      actualCompletionDate: timestamp,
      productionUrl,
      updatedAt: timestamp
    });

    // 2. Notify Client Mesh
    const clientDoc = await adminDb.collection('clients').doc(projectData.clientId).get();
    const clientData = clientDoc.data();

    if (clientData) {
      await adminDb.collection('notifications').add({
        type: 'PROJECT_COMPLETED',
        title: 'Project Successfully Stabilized',
        message: `Your mission "${projectData.title}" has been marked as COMPLETED. Production URL recorded.`,
        resource: 'projects',
        resourceId: projectId,
        recipientUid: projectData.clientId,
        status: 'unread',
        severity: 'success',
        createdAt: timestamp,
        updatedAt: timestamp,
        isDeleted: false
      });
      
      if (clientData.email) {
        await sendEmail(
          clientData.email,
          `APN WebWorks: Mission Accomplished [${projectData.displayId}]`,
          `Greetings,\n\nWe are pleased to inform you that your project "${projectData.title}" has been clinically finalized and marked as COMPLETED.\n\nProduction URL: ${productionUrl}\n\nThank you for choosing APN WebWorks.`
        ).catch(e => console.warn('[PROJECT KERNEL] Completion Email Failed', e));
      }
    }

    // 3. Forensic Audit
    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-admin',
      action: 'PROJECT_COMPLETE',
      resource: 'projects',
      resourceId: projectId,
      status: 'success',
      metadata: { displayId: projectData.displayId, productionUrl }
    });

    return { success: true };
  } catch (error: any) {
    console.error('[PROJECT KERNEL] Completion Error:', error);
    return { success: false, error: error.message };
  }
}
