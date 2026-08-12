'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { getVerifiedUid } from '@/core/security/server-auth';
import { generateAPNId } from '@/lib/id-generator';
import * as admin from 'firebase-admin';
import type { HREmployeeProfile } from '@/types/domain';

/**
 * APN HR Orchestration Kernel
 * Orchestrates clinical stabilization of human capital records.
 */

export async function stabilizeHREmployeeProfile(uid: string, userData: any) {
  try {
    if (!uid) return { success: false, error: 'UID is required for HR stabilization.' };
    
    const hrRef = adminDb.collection('hr_employees').doc(uid);
    const existing = await hrRef.get();
    
    if (existing.exists && existing.data()?.onboardingStatus === 'COMPLETED') {
      console.log(`[HR KERNEL] Profile already stabilized for ${uid}. Skipping initialization.`);
      return { success: true, message: 'HR Profile already stabilized.' };
    }

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const serial = Math.floor(Math.random() * 1000000);
    const employeeId = generateAPNId('DOC', serial).replace('DOC', 'EMP'); 

    const payload: Partial<HREmployeeProfile> = {
      id: uid,
      displayId: employeeId,
      linkedUserId: uid,
      employeeId,
      name: userData.name || userData.displayName || 'Unnamed Officer',
      officialEmail: userData.email,
      department: 'GENERAL_OPS',
      role: userData.designation || 'AGENT',
      employmentType: 'FULL_TIME',
      startDate: timestamp,
      contractStatus: 'ACTIVE',
      leavePolicyId: 'STANDARD_V1',
      workingHoursPerWeek: 40,
      onboardingStatus: 'IN_PROGRESS',
      hrDocuments: [],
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

    // Use SET with MERGE to avoid 5 NOT_FOUND errors
    // This allows the doc to be created if missing or patched if present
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
    console.error('[HR KERNEL] Stabilization Failure:', error.message);
    return { success: false, error: `HR Registry Error: ${error.message}` };
  }
}

export async function updateHRParameters(targetUid: string, data: Partial<HREmployeeProfile>) {
  try {
    const actorUid = await getVerifiedUid();
    if (!actorUid) throw new Error('Unauthenticated identity node.');

    // Only allow USERS_UPDATE permission holders to modify HR data
    const isAuthorized = await verifyPermission(actorUid, APN_PERMISSIONS.USERS_UPDATE);
    if (!isAuthorized) throw new Error('Unauthorized HR access attempt.');

    // Security Mesh: Strictly filter out compensation data if user doesn't have finance/exec perms
    const hasFinancePerm = await verifyPermission(actorUid, APN_PERMISSIONS.FINANCE_READ);
    if (data.compensation && !hasFinancePerm) {
      console.warn(`[HR KERNEL] Unauthorized compensation update attempt by ${actorUid} on ${targetUid}`);
      delete data.compensation;
    }

    const updatePayload = {
      ...data,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    };

    // Using set with merge to ensure the document exists
    await adminDb.collection('hr_employees').doc(targetUid).set(updatePayload, { merge: true });

    await logAuditEvent({
      actorUid: actorUid,
      actorEmail: 'hr-admin',
      action: 'HR_PROFILE_UPDATE',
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
