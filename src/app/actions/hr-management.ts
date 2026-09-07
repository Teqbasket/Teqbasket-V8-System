'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { getVerifiedUid } from '@/core/security/server-auth';
import { generateAPNId } from '@/lib/id-generator';
import * as admin from 'firebase-admin';
import type { HREmployeeProfile, SocialMesh, StaffProfile } from '@/types/domain';

/**
 * APN HR Orchestration Kernel - PRIVACY HARDENED v15.0
 * 
 * Orchestrates clinical synchronization across three database layers:
 * 1. hr_employees: Authoritative Private Ledger (Master).
 * 2. staff_members: Sanitized Public Profile (Subset).
 * 3. users: Identity & Permission Mesh.
 */

export async function stabilizeHREmployeeProfile(uid: string, userData: any) {
  try {
    if (!uid) return { success: false, error: 'ID is required to save HR info.' };
    
    const hrRef = adminDb.collection('hr_employees').doc(uid);
    const existing = await hrRef.get();
    const existingData = existing.data();
    
    if (existing.exists && existingData?.onboardingStatus === 'COMPLETED') {
      return { success: true, message: 'HR Profile already stabilized.' };
    }

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const serial = Math.floor(Math.random() * 1000000);
    const employeeId = existingData?.employeeId || generateAPNId('EMP', serial);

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
      officialEmail: userData.email,
      department: userData.department || 'GENERAL_OPS',
      role: userData.designation || 'AGENT',
      rank: userData.rank || 'OFFICER',
      employmentType: userData.employmentType || 'FULL_TIME',
      startDate: timestamp,
      contractStatus: 'ACTIVE',
      isActive: true,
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
      leaveBalances: { ANNUAL: 20, SICK: 10, PERSONAL: 5 },
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false
    };

    await hrRef.set(payload, { merge: true });

    await logAuditEvent({
      actorUid: 'system-hr',
      actorEmail: 'hr-kernel@apnwebworks.ca',
      action: 'HR_PROFILE_INITIALIZED',
      resource: 'hr_employees',
      resourceId: uid,
      status: 'success',
      metadata: { employeeId, email: userData.email }
    });

    return { success: true, id: uid };
  } catch (error: any) {
    console.error('[HR KERNEL] Initiation Failure:', error.message);
    return { success: false, error: error.message };
  }
}

/**
 * MASTER SYNCHRONIZATION NODE
 * Updates HR, Staff, and User collections atomically.
 * ENFORCEMENT: Strictly isolates private contact/capital data from the staff_members collection.
 */
export async function updateHRParameters(targetUid: string, data: Partial<HREmployeeProfile>) {
  try {
    const actorUid = await getVerifiedUid();
    if (!actorUid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(actorUid, APN_PERMISSIONS.USERS_UPDATE);
    if (!isAuthorized) throw new Error('Unauthorized Access: Registry Modification Restricted.');

    const batch = adminDb.batch();
    const timestamp = admin.firestore.FieldValue.serverTimestamp();

    // 1. Resolve Authoritative Master Record
    const current = await adminDb.collection('hr_employees').doc(targetUid).get();
    if (!current.exists) throw new Error('Registry Anomaly: Target node not found.');
    const masterData = current.data() as HREmployeeProfile;

    // --- LOGIC: Name Synthesis ---
    if (data.firstName || data.lastName) {
      data.name = `${data.firstName || masterData.firstName} ${data.lastName || masterData.lastName}`.trim();
    }

    // --- LOGIC: Private Data Scrubbing ---
    // Ensure compensation remains isolated in the HR ledger
    const hasFinancePerm = await verifyPermission(actorUid, APN_PERMISSIONS.FINANCE_READ);
    if (data.compensation && !hasPermission(actorUid, APN_PERMISSIONS.FINANCE_READ)) {
      delete data.compensation;
    }

    // A. Update Private Master (hr_employees)
    batch.set(adminDb.collection('hr_employees').doc(targetUid), {
      ...data,
      updatedAt: timestamp
    }, { merge: true });

    // B. Synchronize Public Operational Node (staff_members)
    // ONLY allowed public attributes are projected here.
    const publicUpdate: Partial<StaffProfile> = {
      updatedAt: timestamp as any
    };

    if (data.name) publicUpdate.name = data.name;
    if (data.role) publicUpdate.designation = data.role;
    if (data.photoURL !== undefined) publicUpdate.photoURL = data.photoURL;
    if (data.bio !== undefined) publicUpdate.bio = data.bio;
    if (data.isActive !== undefined) publicUpdate.status = data.isActive ? 'active' : 'offline';

    // --- SOCIAL MESH PRIVACY FILTER ---
    // We only project social links to the public registry if isVisible is TRUE
    if (data.socialMesh) {
      const publicSocialMesh: SocialMesh = {};
      Object.entries(data.socialMesh).forEach(([key, link]: [string, any]) => {
        if (link?.isVisible && link?.url) {
          publicSocialMesh[key as keyof SocialMesh] = link;
        }
      });
      publicUpdate.socialMesh = publicSocialMesh;
    }

    if (Object.keys(publicUpdate).length > 1) {
      batch.set(adminDb.collection('staff_members').doc(targetUid), publicUpdate, { merge: true });
    }

    // C. Synchronize Core Identity Node (users)
    const userUpdate: any = { updatedAt: timestamp };
    if (data.name) userUpdate.displayName = data.name;
    if (data.photoURL !== undefined) userUpdate.photoURL = data.photoURL;

    batch.set(adminDb.collection('users').doc(targetUid), userUpdate, { merge: true });

    await batch.commit();

    await logAuditEvent({
      actorUid: actorUid,
      actorEmail: 'hr-admin',
      action: 'MASTER_PROFILE_SYNC',
      resource: 'hr_employees',
      resourceId: targetUid,
      status: 'success',
      metadata: { fields: Object.keys(data) }
    });

    return { success: true };
  } catch (error: any) {
    console.error('[HR KERNEL] Sync Failure:', error.message);
    return { success: false, error: error.message };
  }
}
