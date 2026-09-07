'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { getVerifiedUid } from '@/core/security/server-auth';
import { generateAPNId } from '@/lib/id-generator';
import * as admin from 'firebase-admin';
import type { HREmployeeProfile, SocialMesh } from '@/types/domain';

/**
 * APN HR Orchestration Kernel
 * Orchestrates clinical stabilization of human capital records.
 */

export async function stabilizeHREmployeeProfile(uid: string, userData: any) {
  try {
    if (!uid) return { success: false, error: 'ID is required to save HR info.' };
    
    const hrRef = adminDb.collection('hr_employees').doc(uid);
    
    // Check for existing profile only to avoid overwriting completed status
    const existing = await hrRef.get();
    const existingData = existing.data();
    
    if (existing.exists && existingData?.onboardingStatus === 'COMPLETED') {
      return { success: true, message: 'HR Profile already saved.' };
    }

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const serial = Math.floor(Math.random() * 1000000);
    
    // Maintain the employeeId if it was already generated in a previous node
    const employeeId = existingData?.employeeId || generateAPNId('EMP', serial);

    // Split name into first/last for the master registry
    const nameParts = (userData.name || userData.displayName || 'Unnamed User').split(' ');
    const firstName = nameParts[0] || 'Unnamed';
    const lastName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : 'User';

    const payload: Partial<HREmployeeProfile> = {
      id: uid,
      displayId: employeeId,
      linkedUserId: uid,
      employeeId,
      firstName,
      lastName,
      name: userData.name || userData.displayName || 'Unnamed User',
      displayName: userData.displayName || userData.name || 'Unnamed User',
      officialEmail: userData.email,
      department: userData.department || 'GENERAL_OPS',
      role: userData.designation || 'AGENT',
      rank: userData.rank || 'OFFICER',
      employmentType: userData.employmentType || 'FULL_TIME',
      startDate: timestamp,
      contractStatus: 'ACTIVE',
      isActive: true,
      leavePolicyId: 'STANDARD_V1',
      workingHoursPerWeek: 40,
      onboardingStatus: 'IN_PROGRESS',
      skills: userData.skills || [],
      bio: userData.bio || '',
      compensation: {
        baseSalary: 0,
        currency: 'USD',
        payFrequency: 'MONTHLY',
        bonuses: [],
        equityNodes: []
      },
      leaveBalances: {
        ANNUAL: 20,
        SICK: 10,
        PERSONAL: 5
      },
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false
    };

    /**
     * ATOMIC STABILIZATION: Using set with merge prevents errors 
     * when initializing a new HR node.
     */
    await hrRef.set(payload, { merge: true });

    await logAuditEvent({
      actorUid: 'system-hr',
      actorEmail: 'hr-kernel@apn.com',
      action: 'HR_PROFILE_INITIALIZED',
      resource: 'hr_employees',
      resourceId: uid,
      status: 'success',
      metadata: { employeeId, email: userData.email }
    });

    return { success: true, id: uid };
  } catch (error: any) {
    console.error('[HR KERNEL] Save Failure:', error.message);
    return { success: false, error: `Database Error: ${error.message}` };
  }
}

/**
 * Updates clinical HR parameters.
 * MASTER SYNC NODE: Updates HR, Staff, and User collections atomically.
 * Synchronizes new Social Mesh with visibility logic.
 */
export async function updateHRParameters(targetUid: string, data: Partial<HREmployeeProfile>) {
  try {
    const actorUid = await getVerifiedUid();
    if (!actorUid) throw new Error('You must be signed in.');

    const isAuthorized = await verifyPermission(actorUid, APN_PERMISSIONS.USERS_UPDATE);
    if (!isAuthorized) throw new Error('You do not have permission to edit team members.');

    const batch = adminDb.batch();
    const timestamp = admin.firestore.FieldValue.serverTimestamp();

    // 1. Resolve current state for name synchronization
    const current = await adminDb.collection('hr_employees').doc(targetUid).get();
    const existingData = current.data() as HREmployeeProfile;
    
    if (data.firstName || data.lastName) {
      data.name = `${data.firstName || existingData.firstName} ${data.lastName || existingData.lastName}`.trim();
    }

    // --- COMPENSATION GUARD ---
    // Clinically scrub compensation data if actor lacks FINANCE_READ rights
    const hasFinancePerm = await verifyPermission(actorUid, APN_PERMISSIONS.FINANCE_READ);
    if (data.compensation && !hasFinancePerm) {
      delete data.compensation;
    }

    const updatePayload = {
      ...data,
      updatedAt: timestamp
    };

    // A. Update HR Profile
    batch.set(adminDb.collection('hr_employees').doc(targetUid), updatePayload, { merge: true });

    // B. MASTER SYNC: Propagate name, photo, and job title to other registries
    const meshUpdate: any = { updatedAt: timestamp };
    if (data.photoURL !== undefined) meshUpdate.photoURL = data.photoURL;
    if (data.name) {
      meshUpdate.name = data.name;
      meshUpdate.displayName = data.name;
    }
    if (data.role) {
      meshUpdate.designation = data.role;
    }
    if (data.bio !== undefined) {
      meshUpdate.bio = data.bio;
    }

    // --- SOCIAL SYNC NODE ---
    // If socialMesh is updated, we propagate only visible links to staff_members
    if (data.socialMesh) {
      const publicSocialMesh: any = {};
      Object.entries(data.socialMesh).forEach(([key, link]: [string, any]) => {
        if (link.isVisible) {
          publicSocialMesh[key] = link;
        }
      });
      meshUpdate.socialMesh = publicSocialMesh;
    }

    if (Object.keys(meshUpdate).length > 1) {
      // Identity Mesh
      batch.set(adminDb.collection('users').doc(targetUid), {
        displayName: meshUpdate.displayName || existingData.name,
        photoURL: meshUpdate.photoURL !== undefined ? meshUpdate.photoURL : (existingData.photoURL || ''),
        updatedAt: timestamp
      }, { merge: true });

      // Staff Registry (Public Info)
      batch.set(adminDb.collection('staff_members').doc(targetUid), {
        name: meshUpdate.name || existingData.name,
        photoURL: meshUpdate.photoURL !== undefined ? meshUpdate.photoURL : (existingData.photoURL || ''),
        designation: meshUpdate.designation || existingData.role,
        bio: meshUpdate.bio !== undefined ? meshUpdate.bio : (existingData.bio || ''),
        socialMesh: meshUpdate.socialMesh || existingData.socialMesh || {},
        updatedAt: timestamp
      }, { merge: true });
    }

    await batch.commit();

    await logAuditEvent({
      actorUid: actorUid,
      actorEmail: 'hr-admin',
      action: 'TEAM_PROFILE_UPDATE',
      resource: 'hr_employees',
      resourceId: targetUid,
      status: 'success',
      metadata: { updatedFields: Object.keys(data) }
    });

    return { success: true };
  } catch (error: any) {
    console.error('[HR KERNEL] Update Failure:', error.message);
    return { success: false, error: error.message };
  }
}
