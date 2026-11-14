'use server';

import { adminDb } from '@/core/firebase/admin';
import { dispatchNotification } from '@/services/notifications/kernel';
import { sendEmail } from '@/services/mail';
import { dispatchSms } from '@/services/sms/kernel';
import { createTaskNode } from '@/app/actions/task-management';
import { logAuditEvent } from '@/core/security/audit-kernel';
import * as admin from 'firebase-admin';
import { generateAPNId } from '@/lib/id-generator';
import type { AutomationTrigger, AutomationRule, AutomationActionType, AutomationLogStatus } from '@/types/domain';

/**
 * APN Automation Intelligence Kernel
 * Orchestrates clinical event-driven responses across the ecosystem.
 */

export async function processAutomationTrigger(trigger: AutomationTrigger, resource: string, resourceId: string, context: any) {
  try {
    if (!adminDb) return;

    // 1. Synchronize Active Rules for this Trigger
    const rulesSnap = await adminDb.collection('automationRules')
      .where('trigger', '==', trigger)
      .where('isActive', '==', true)
      .where('isDeleted', '==', false)
      .get();

    if (rulesSnap.empty) return;

    for (const ruleDoc of rulesSnap.docs) {
      const rule = ruleDoc.data() as AutomationRule;
      await executeAutomationRule(rule, resource, resourceId, context);
    }
  } catch (error) {
    console.error('[AUTOMATION KERNEL] Trigger Process Failure:', error);
  }
}

async function executeAutomationRule(rule: AutomationRule, resource: string, resourceId: string, context: any) {
  if (!adminDb) return;

  const startTime = admin.firestore.Timestamp.now();
  const logId = adminDb.collection('automationLogs').doc().id;
  const actionsPerformed: any[] = [];
  let executionStatus: AutomationLogStatus = 'SUCCESS';
  let errorSummary = '';

  const actions = rule.actions || [];
  
  for (const action of actions) {
    try {
      switch (action.type) {
        case 'CREATE_NOTIFICATION':
          await dispatchNotification(action.params.event, action.params.recipientUid || context.userId, {
            ...action.params,
            resource,
            resourceId,
            ...context
          });
          break;

        case 'SEND_EMAIL':
          await sendEmail(
            action.params.to || context.email,
            action.params.subject,
            action.params.body
          );
          break;

        case 'SEND_SMS':
          await dispatchSms(
            action.params.recipientUid || context.userId,
            action.params.event,
            { ...action.params, ...context }
          );
          break;

        case 'CREATE_TASK':
          await createTaskNode({
            ...action.params,
            projectId: context.projectId || resourceId,
            status: 'TODO',
            priority: action.params.priority || 'NORMAL'
          });
          break;

        case 'UPDATE_STATUS':
          await adminDb.collection(resource).doc(resourceId).update({
            status: action.params.status,
            updatedAt: admin.firestore.FieldValue.serverTimestamp()
          });
          break;

        case 'CREATE_DOCUMENT':
          await adminDb.collection('documents').add({
            title: action.params.title,
            category: action.params.category || 'OTHER',
            url: action.params.url,
            clientId: context.clientId,
            projectId: context.projectId,
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
            updatedAt: admin.firestore.FieldValue.serverTimestamp(),
            isDeleted: false
          });
          break;
      }
      actionsPerformed.push({ type: action.type, status: 'SUCCESS' });
    } catch (e: any) {
      console.warn(`[AUTOMATION] Action ${action.type} failed in rule ${rule.displayId}`, e);
      executionStatus = 'PARTIAL';
      errorSummary += `Action ${action.type} failed: ${e.message}. `;
      actionsPerformed.push({ type: action.type, status: 'FAILURE', error: e.message });
    }
  }

  // 1. Final Status Resolution
  const finalStatus = errorSummary ? (actionsPerformed.every(a => a.status === 'FAILURE') ? 'FAILURE' : 'PARTIAL') : 'SUCCESS';

  // 2. Stabilize Forensic Log
  const endTime = admin.firestore.Timestamp.now();
  const serial = Math.floor(Math.random() * 1000000);
  const displayId = generateAPNId('DOC', serial);

  await adminDb.collection('automationLogs').doc(logId).set({
    id: logId,
    displayId,
    ruleId: rule.id,
    ruleName: rule.name,
    trigger: rule.trigger,
    resource,
    resourceId,
    startTime,
    endTime,
    status: finalStatus,
    errorSummary: errorSummary || null,
    actionsPerformed,
    retryCount: 0,
    createdAt: startTime,
    updatedAt: endTime,
    isDeleted: false
  });

  // 3. Forensic Audit
  await logAuditEvent({
    actorUid: 'system-automation',
    actorEmail: 'kernel@apn.com',
    action: 'AUTOMATION_RULE_EXECUTED',
    resource: 'automationRules',
    resourceId: rule.id,
    status: finalStatus === 'SUCCESS' ? 'success' : 'failure',
    metadata: { trigger: rule.trigger, targetResource: resource, targetId: resourceId, logId }
  });
}

export async function stabilizeAutomationRule(adminUid: string, data: any) {
  try {
    if (!adminDb) throw new Error('Database offline.');
    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const docId = data.id || adminDb.collection('automationRules').doc().id;
    const ruleRef = adminDb.collection('automationRules').doc(docId);

    const isNew = !data.id;
    
    // Scrub internal ID from the data spread to prevent collision
    const { id, ...cleanData } = data;

    const payload = {
      ...cleanData,
      id: docId,
      updatedAt: timestamp,
      isDeleted: false
    };

    if (isNew) {
      const serial = Math.floor(Math.random() * 1000000);
      payload.displayId = generateAPNId('DOC', serial);
      payload.createdAt = timestamp;
      await ruleRef.set(payload);
    } else {
      await ruleRef.update(payload);
    }

    // Forensic Logging
    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-admin',
      action: isNew ? 'AUTOMATION_RULE_CREATE' : 'AUTOMATION_RULE_UPDATE',
      resource: 'automationRules',
      resourceId: docId,
      status: 'success',
      metadata: { name: payload.name, trigger: payload.trigger }
    });

    return { success: true, id: docId };
  } catch (error: any) {
    console.error('[AUTOMATION KERNEL] Stabilization Failure:', error);
    return { success: false, error: error.message };
  }
}