
'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { generateAPNId } from '@/lib/id-generator';
import * as admin from 'firebase-admin';
import type { FinancialStatus, InvoiceStatus } from '@/types/domain';

/**
 * APN Finance Intelligence Kernel
 * Orchestrates clinical stabilization of capital nodes.
 */

export async function createFinancialEntry(actorUid: string, data: any) {
  try {
    const isAuthorized = await verifyPermission(actorUid, APN_PERMISSIONS.FINANCE_CREATE);
    if (!isAuthorized) throw new Error('Unauthorized Access Attempt: Finance Entry');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const type = data.type as 'INCOME' | 'EXPENSE';
    const collection = type === 'INCOME' ? 'income' : 'expenses';
    const idType = type === 'INCOME' ? 'INC' : 'EXP';

    const serial = Math.floor(Math.random() * 1000000);
    const displayId = generateAPNId(idType, serial);

    const payload = {
      ...data,
      displayId,
      amount: parseFloat(data.amount) || 0,
      taxAmount: parseFloat(data.taxAmount) || 0,
      status: data.status || 'PENDING',
      createdBy: actorUid,
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false
    };

    const docRef = await adminDb.collection(collection).add(payload);

    await logAuditEvent({
      actorUid,
      actorEmail: 'system-agent',
      action: `${type}_CREATE`,
      resource: collection,
      resourceId: docRef.id,
      status: 'success',
      metadata: { displayId, amount: payload.amount, category: payload.category }
    });

    return { success: true, id: docRef.id, displayId };
  } catch (error: any) {
    console.error('[FINANCE KERNEL] Initiation Error:', error);
    return { success: false, error: error.message };
  }
}

export async function createInvoiceNode(adminUid: string, data: any) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.INVOICES_CREATE);
    if (!isAuthorized) throw new Error('Unauthorized privilege level for invoice generation.');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const serial = Math.floor(Math.random() * 1000000);
    const displayId = generateAPNId('INV', serial);

    const amount = parseFloat(data.amount) || 0;
    const tax = parseFloat(data.tax) || 0;

    const payload = {
      ...data,
      displayId,
      amount,
      tax,
      total: amount + tax,
      amountPaid: 0,
      balance: amount + tax,
      status: 'DRAFT',
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false
    };

    const docRef = await adminDb.collection('invoices').add(payload);

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-finance',
      action: 'INVOICE_CREATE',
      resource: 'invoices',
      resourceId: docRef.id,
      status: 'success',
      metadata: { displayId, clientId: data.clientId, total: payload.total }
    });

    return { success: true, id: docRef.id, displayId };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function updateInvoiceStatus(adminUid: string, invoiceId: string, status: InvoiceStatus) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.INVOICES_SEND);
    if (!isAuthorized) throw new Error('Unauthorized');

    await adminDb.collection('invoices').doc(invoiceId).update({
      status,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function adjudicateFinancialEntry(
  adminUid: string, 
  id: string, 
  type: 'INCOME' | 'EXPENSE', 
  decision: 'APPROVED' | 'REJECTED',
  notes: string = ''
) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.FINANCE_APPROVE);
    if (!isAuthorized) throw new Error('Insufficient privilege level for financial adjudication.');

    const collection = type === 'INCOME' ? 'income' : 'expenses';
    const timestamp = admin.firestore.FieldValue.serverTimestamp();

    await adminDb.collection(collection).doc(id).update({
      status: decision,
      approvedBy: adminUid,
      approvedAt: timestamp,
      updatedAt: timestamp,
      reviewNotes: notes
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
