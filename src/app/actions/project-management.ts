
'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { generateAPNId } from '@/lib/id-generator';
import { sendEmail } from '@/services/mail';
import * as admin from 'firebase-admin';
import crypto from 'crypto';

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

    // 2. Resolve Client Identity for Notifications
    const clientDoc = await adminDb.collection('clients').doc(projectData.clientId).get();
    const clientData = clientDoc.data();

    // 3. Post-Completion Automation Mesh
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:9002';
    
    // A. Notify Master Admin Node & Team
    const adminEmail = 'teqbasketcanada@gmail.com';
    await sendEmail(
      adminEmail,
      `APN OS: Project Stabilized [${projectData.displayId}]`,
      `Greetings,\n\nThe production node "${projectData.title}" has been clinically finalized and marked as COMPLETED.\n\nProduction URL: ${productionUrl}\n\nAutomated post-completion sequence initiated.`
    ).catch(e => console.warn('[PROJECT KERNEL] Owner alert failed', e));

    if (projectData.team && projectData.team.length > 0) {
      const batch = adminDb.batch();
      projectData.team.forEach((uid: string) => {
        const notifRef = adminDb.collection('notifications').doc();
        batch.set(notifRef, {
          type: 'PROJECT_COMPLETED',
          title: 'Mission Successfully Stabilized',
          message: `Mission "${projectData.title}" has been marked as COMPLETED. Final telemetry recorded.`,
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

    // B. Client Thank-You & Review Request
    if (clientData) {
      const reviewToken = crypto.randomUUID();
      const reviewLink = `${appUrl}/reviews/${reviewToken}`;

      await adminDb.collection('notifications').add({
        type: 'PROJECT_STABILIZED',
        title: 'Project Successfully Delivered',
        message: `Your mission "${projectData.title}" is now COMPLETED. We appreciate your partnership.`,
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
          `Greetings,\n\nWe are pleased to inform you that your project "${projectData.title}" has been clinically finalized.\n\nProduction URL: ${productionUrl}\n\nThank you for choosing APN WebWorks. We value your feedback on the execution mesh. Please provide a brief review of your experience:\n\n${reviewLink}\n\nTechnical Delivery Registry: ${projectData.displayId}`
        ).catch(e => console.warn('[PROJECT KERNEL] Completion Email Failed', e));
      }

      // C. Create Review Registry Placeholder (PENDING)
      const revSerial = Math.floor(Math.random() * 1000000);
      const revId = generateAPNId('REV', revSerial);
      await adminDb.collection('reviews').add({
        displayId: revId,
        projectId,
        clientId: projectData.clientId,
        clientName: clientData.company || 'Unknown',
        token: reviewToken,
        status: 'PENDING',
        isApproved: false,
        createdAt: timestamp,
        updatedAt: timestamp,
        isDeleted: false
      });
    }

    // D. Create Portfolio Draft Node
    const portSerial = Math.floor(Math.random() * 1000000);
    const portId = generateAPNId('DOC', portSerial);
    await adminDb.collection('portfolio').add({
      displayId: portId,
      projectId,
      title: projectData.title,
      clientName: clientData?.company || 'Confidential Client', // public display name
      description: projectData.description, // summary/narrative
      serviceId: projectData.serviceId || null,
      images: projectData.assets || [],
      desktopPreviewUrl: projectData.desktopPreviewUrl || null,
      mobilePreviewUrl: projectData.mobilePreviewUrl || null,
      productionUrl: productionUrl,
      category: projectData.category || 'Technical Discovery',
      completionDate: timestamp,
      isPublic: false,
      status: 'draft',
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false
    });

    const taskBatch = adminDb.batch();
    
    // Blog Task
    const blogTaskRef = adminDb.collection('tasks').doc();
    taskBatch.set(blogTaskRef, {
      displayId: generateAPNId('TSK', Math.floor(Math.random() * 1000000)),
      projectId,
      title: `Synthesize Blog Node: ${projectData.title}`,
      description: `Draft a technical article regarding the delivery of project ${projectData.displayId}.`,
      priority: 'NORMAL',
      status: 'TODO',
      assignees: projectData.team || [],
      creatorId: adminUid,
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false
    });

    // Social Media Task
    const socialTaskRef = adminDb.collection('tasks').doc();
    taskBatch.set(socialTaskRef, {
      displayId: generateAPNId('TSK', Math.floor(Math.random() * 1000000)),
      projectId,
      title: `Social Media Promotion: ${projectData.title}`,
      description: `Propagate project success to digital social channels.`,
      priority: 'NORMAL',
      status: 'TODO',
      assignees: projectData.team || [],
      creatorId: adminUid,
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false
    });

    await taskBatch.commit();

    // E. Generate Completion Report Node
    const reportSerial = Math.floor(Math.random() * 1000000);
    const reportId = generateAPNId('DOC', reportSerial);
    await adminDb.collection('documents').add({
      displayId: reportId,
      projectId,
      clientId: projectData.clientId,
      title: `Completion Report: ${projectData.title}`,
      category: 'COMPLETION_REPORT',
      url: `/dashboard/projects/${projectId}/report`, // Internal route placeholder
      fileName: `report_${projectData.displayId}.pdf`,
      mimeType: 'application/pdf',
      size: 0,
      uploadedBy: adminUid,
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false
    });

    // F. Register Production Domain (DevOps)
    if (productionUrl) {
      const domSerial = Math.floor(Math.random() * 1000000);
      const domId = generateAPNId('DOM', domSerial);
      try {
        const urlObj = new URL(productionUrl.startsWith('http') ? productionUrl : `https://${productionUrl}`);
        await adminDb.collection('domains').add({
          displayId: domId,
          projectId,
          domain: urlObj.hostname,
          url: productionUrl,
          status: 'ACTIVE',
          healthStatus: 'HEALTHY',
          lastMonitored: timestamp,
          createdAt: timestamp,
          updatedAt: timestamp,
          isDeleted: false
        });
      } catch (e) {
        console.warn('[PROJECT KERNEL] Domain registration failed: Invalid URL', productionUrl);
      }
    }

    // 4. Final Forensic Audit
    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-admin',
      action: 'PROJECT_COMPLETE_STABILIZED',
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
