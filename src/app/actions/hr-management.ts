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
 */

export async function stabilizeHREmployeeProfile(uid: string, userData: any) {
  try {
    const hrRef = adminDb.collection('hr_employees').doc(uid);
    const existing = await hrRef.get();
    
    if (existing.exists) return { success: true, message: 'HR Profile already stabilized.' };

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const serial = Math.floor(Math.random() * 1000000);
    const employeeId = generateAPNId('CL', serial).replace('CL', 'EMP'); // Custom EMP prefix

    const payload: Partial<HREmployeeProfile> = {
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
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false
    };

    await hrRef.set(payload);

    await logAuditEvent({
      actorUid: 'system-hr',
      actorEmail: 'hr@apn.com',
      action: 'HR_PROFILE_INITIALIZED',
      resource: 'hr_employees',
      resourceId: uid,
      status: 'success',
      metadata: { employeeId }
    });

    return { success: true, id: uid };
  } catch (error: any) {
    console.error('[HR KERNEL] Stabilization Failure:', error);
    return { success: false, error: error.message };
  }
}

export async function updateHRParameters(targetUid: string, data: Partial<HREmployeeProfile>) {
  try {
    const actorUid = await getVerifiedUid();
    if (!actorUid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(actorUid, APN_PERMISSIONS.USERS_UPDATE);
    if (!isAuthorized) throw new Error('Unauthorized HR access.');

    // Security: Filter out compensation data if user doesn't have finance/exec perms
    const hasFinancePerm = await verifyPermission(actorUid, APN_PERMISSIONS.FINANCE_READ);
    if (data.compensation && !hasFinancePerm) {
      delete data.compensation;
    }

    await adminDb.collection('hr_employees').doc(targetUid).update({
      ...data,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    await logAuditEvent({
      actorUid: actorUid,
      actorEmail: 'hr-admin',
      action: 'HR_PROFILE_UPDATE',
      resource: 'hr_employees',
      resourceId: targetUid,
      status: 'success'
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
