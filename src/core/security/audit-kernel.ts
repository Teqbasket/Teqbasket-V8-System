import 'server-only';
import { headers } from 'next/headers';
import { adminDb } from '@/core/firebase/admin';
import { generateAPNId } from '@/lib/id-generator';
import * as admin from 'firebase-admin';
import type { AuditEvent } from '@/types/domain';

/**
 * APN Audit Kernel - Immutable Telemetry Infrastructure
 * 
 * Enforces a clinical, centralized pattern for logging sensitive operations.
 * Automatically captures Edge metadata and prevents secret leakage.
 */

export interface LogAuditParams {
  actorUid: string;
  actorEmail: string;
  action: string;
  resource: string;
  resourceId: string;
  status: 'success' | 'failure';
  metadata?: Record<string, any>;
  payload?: {
    before?: any;
    after?: any;
  };
}

export async function logAuditEvent(params: LogAuditParams) {
  try {
    const headerList = await headers();
    const ip = headerList.get('x-forwarded-for') || 'unknown';
    const userAgent = headerList.get('user-agent') || 'unknown';

    const serial = Math.floor(Math.random() * 1000000);
    const displayId = generateAPNId('DOC', serial);
    const timestamp = admin.firestore.FieldValue.serverTimestamp();

    const auditEntry: Partial<AuditEvent> = {
      displayId,
      actorUid: params.actorUid,
      actorEmail: params.actorEmail,
      action: params.action,
      resource: params.resource,
      resourceId: params.resourceId,
      status: params.status,
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false,
      metadata: {
        ip,
        userAgent,
        ...params.metadata,
      },
      payload: params.payload,
    };

    // Clean sensitive data from payload if any slipped in
    if (auditEntry.payload) {
      const sensitiveKeys = ['password', 'secret', 'token', 'otp', 'hash', 'recoveryCodes'];
      const cleanData = (obj: any) => {
        if (!obj || typeof obj !== 'object') return obj;
        const newObj = { ...obj };
        for (const key of Object.keys(newObj)) {
          if (sensitiveKeys.some(s => key.toLowerCase().includes(s))) {
            newObj[key] = '[REDACTED]';
          } else if (typeof newObj[key] === 'object') {
            newObj[key] = cleanData(newObj[key]);
          }
        }
        return newObj;
      };
      auditEntry.payload.before = cleanData(auditEntry.payload.before);
      auditEntry.payload.after = cleanData(auditEntry.payload.after);
    }

    await adminDb.collection('auditLogs').add(auditEntry);
  } catch (error) {
    // Fail silent on logging to prevent blocking main business logic, 
    // but record to server console for monitoring.
    console.error('[AUDIT KERNEL] Critical Failure:', error);
  }
}
