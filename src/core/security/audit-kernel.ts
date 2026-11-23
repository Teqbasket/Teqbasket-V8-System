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
    let ip = 'unknown';
    let userAgent = 'unknown';

    // DYNAMIC IMPORT MESH: Prevents compilation anomalies in deep utility trees
    try {
      const { headers } = await import('next/headers');
      const headerList = await headers();
      ip = headerList.get('x-forwarded-for')?.split(',')[0] || 'unknown';
      userAgent = headerList.get('user-agent') || 'unknown';
    } catch (e) {
      // Defer to params metadata if headers() is unreachable
      if (params.metadata?.ip) ip = params.metadata.ip;
      if (params.metadata?.userAgent) userAgent = params.metadata.userAgent;
    }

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

    // --- CLINICAL SECRET SCRUBBING MESH ---
    const sensitiveKeys = [
      'password', 'secret', 'token', 'otp', 'hash', 
      'recoveryCodes', 'key', 'credential', 'internalReferenceToken'
    ];
    
    const cleanData = (obj: any): any => {
      if (!obj || typeof obj !== 'object') return obj;
      if (Array.isArray(obj)) return obj.map(item => cleanData(item));
      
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

    if (auditEntry.metadata) {
      auditEntry.metadata = cleanData(auditEntry.metadata);
    }
    
    if (auditEntry.payload) {
      auditEntry.payload.before = cleanData(auditEntry.payload.before);
      auditEntry.payload.after = cleanData(auditEntry.payload.after);
    }

    if (adminDb) {
      await adminDb.collection('auditLogs').add(auditEntry);
    }
  } catch (error) {
    console.error('[AUDIT KERNEL] Critical Failure:', error);
  }
}
