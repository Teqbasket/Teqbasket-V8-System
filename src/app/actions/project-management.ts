
'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { generateAPNId } from '@/lib/id-generator';
import { dispatchNotification } from '@/services/notifications/kernel';
import { initializeChatRoom } from '@/app/actions/chat-ops';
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

    // 1. Initialize Internal Team Chat Room
    await initializeChatRoom({
      type: 'INTERNAL',
      participants: [...(data.team || []), adminUid],
      title: `Team Sync: ${data.title}`,
      projectId: docRef.id,
      isInternalOnly: true
    });

    // 2. Notify Team Members of Assignment via Notification Mesh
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

    // 2. Sync Chat Room Participants (Internal & Public)
    const roomsSnap = await adminDb.collection('chatRooms').where('projectId', '==', projectId).get();
    for (const roomDoc of roomsSnap.docs) {
      const room = roomDoc.data();
      const currentParticipants = room.participants || [];
      const updatedParticipants = Array.from(new Set([...currentParticipants, ...teamUids]));
      await roomDoc.ref.update({ participants: updatedParticipants });
    }

    // 3. Notify NEW Team Members via Mesh
    if (newMembers.length > 0) {
      for (const uid of newMembers) {
        await dispatchNotification('PROJECT_ASSIGNMENT', uid, {
          title: projectData.title,
          displayId: projectData.displayId,
          resource: 'projects',
          resourceId: projectId
        });
      }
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

    // 1. Promote status to ACTIVE (Makes it client-visible)
    await projectRef.update({
      status: 'ACTIVE',
      activatedAt: timestamp,
      updatedAt: timestamp
    });

    // 2. Notify Assigned Team Mesh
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

    // 3. Notify Client Node
    if (projectData.clientId) {
      await dispatchNotification('PROJECT_INITIALIZED', projectData.clientId, {
        title: projectData.title,
        displayId: projectData.displayId,
        resource: 'projects',
        resourceId: projectId
      });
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

    // 3. DevOps Integration: Create/Update Domain Asset & Enable Monitoring
    if (productionUrl) {
      try {
        const urlObj = new URL(productionUrl.startsWith('http') ? productionUrl : `https://${productionUrl}`);
        const hostname = urlObj.hostname;
        
        // Check for existing domain node to synchronize
        const domainSnap = await adminDb.collection('domains')
          .where('domain', '==', hostname)
          .where('isDeleted', '==', false)
          .limit(1)
          .get();

        if (domainSnap.empty) {
          // Initialize New Domain Asset
          const domSerial = Math.floor(Math.random() * 1000000);
          const domId = generateAPNId('DOM', domSerial);
          await adminDb.collection('domains').add({
            displayId: domId,
            projectId,
            clientId: projectData.clientId,
            domain: hostname,
            productionUrl,
            monitoringStatus: 'ACTIVE',
            healthStatus: 'HEALTHY',
            lastMonitored: timestamp,
            hostingProvider: projectData.hostingProvider || 'APN Cloud',
            registrar: projectData.registrar || 'System Managed',
            createdAt: timestamp,
            updatedAt: timestamp,
            isDeleted: false
          });
        } else {
          // Update Existing Node
          await domainSnap.docs[0].ref.update({
            projectId,
            clientId: projectData.clientId,
            productionUrl,
            monitoringStatus: 'ACTIVE',
            updatedAt: timestamp
          });
        }
      } catch (e) {
        console.warn('[PROJECT KERNEL] DevOps Handshake Failed: Invalid Production URL', productionUrl);
      }
    }

    // 4. Post-Completion Automation Mesh
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:9002';
    
    // A. Notify Master Admin Node & Team via Mesh
    const adminEmail = 'teqbasketcanada@gmail.com';
    const masterAdminSnap = await adminDb.collection('users').where('email', '==', adminEmail).limit(1).get();
    if (!masterAdminSnap.empty) {
      await dispatchNotification('PROJECT_STABILIZED', masterAdminSnap.docs[0].id, {
        title: projectData.title,
        displayId: projectData.displayId,
        resource: 'projects',
        resourceId: projectId,
        severity: 'success'
      });
    }

    if (projectData.team && projectData.team.length > 0) {
      for (const uid of projectData.team) {
        await dispatchNotification('PROJECT_STABILIZED', uid, {
          title: projectData.title,
          displayId: projectData.displayId,
          resource: 'projects',
          resourceId: projectId,
          severity: 'success'
        });
      }
    }

    // B. Client Thank-You & Review Request
    if (projectData.clientId) {
      const reviewToken = crypto.randomUUID();
      const reviewLink = `${appUrl}/reviews/${reviewToken}`;

      await dispatchNotification('PROJECT_STABILIZED', projectData.clientId, {
        title: projectData.title,
        displayId: projectData.displayId,
        resource: 'projects',
        resourceId: projectId,
        reviewLink,
        severity: 'success'
      });
      
      // C. Create Review Registry Placeholder (PENDING)
      const revSerial = Math.floor(Math.random() * 1000000);
      const revId = generateAPNId('REV', revSerial);
      await adminDb.collection('reviews').add({
        displayId: revId,
        projectId,
        clientId: projectData.clientId,
        clientName: clientData?.company || 'Unknown',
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

    // 5. Final Forensic Audit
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
