'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { checkRateLimit } from '@/lib/rate-limiter';
import { generateAPNId } from '@/lib/id-generator';
import { dispatchNotification } from '@/services/notifications/kernel';
import { createInvoiceCheckoutSession } from '@/services/billing';
import { extendDomainTerminus } from '@/app/actions/domain-management';
import { calculateInvoiceTotals } from '@/lib/finance-utils';
import { getVerifiedUid } from '@/core/security/server-auth';
import * as admin from 'firebase-admin';
import { format } from 'date-fns';
import type { FinancialStatus, InvoiceStatus } from '@/types/domain';

/**
 * APN Finance Intelligence Kernel
 * Orchestrates clinical stabilization of capital nodes.
 */

export async function createFinancialEntry(data: any) {
  try {
    const actorUid = await getVerifiedUid();
    if (!actorUid) throw new Error('Unauthenticated');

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
      actorUid: actorUid,
      actorEmail: 'system-agent',
      action: `${type}_CREATE`,
      resource: collection,
      resourceId: docRef.id,
      status: 'success',
      metadata: { displayId, amount: payload.amount, category: payload.category }
    });

    return { success: true, id: docRef.id, displayId };
  } catch (error: any) {
    console.error('[FINANCE KERNEL] Initiation Error:', error.message);
    return { success: false, error: error.message };
  }
}

export async function createInvoiceNode(data: any) {
  try {
    const adminUid = await getVerifiedUid();
    if (!adminUid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.INVOICES_CREATE);
    if (!isAuthorized) throw new Error('Unauthorized privilege level for invoice generation.');

    const rateLimit = await checkRateLimit('invoice_create', 20, 3600);
    if (!rateLimit.allowed) {
      throw new Error(`Security Protocol: Propagation threshold reached. Try again in ${rateLimit.waitSeconds}s.`);
    }

    const totals = calculateInvoiceTotals(parseFloat(data.amount) || 0, parseFloat(data.taxRate) || 0);
    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const serial = Math.floor(Math.random() * 1000000);
    const displayId = generateAPNId('INV', serial);

    const payload = {
      ...data,
      displayId,
      amount: totals.amount,
      tax: totals.tax,
      total: totals.total,
      amountPaid: 0,
      balance: totals.total,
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

export async function initializeRenewalInvoice(data: {
  domainId: string;
  clientId: string;
  type: 'DOMAIN' | 'HOSTING' | 'MAINTENANCE';
  amount: number;
  description: string;
}) {
  try {
    const adminUid = await getVerifiedUid();
    if (!adminUid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.INVOICES_CREATE);
    if (!isAuthorized) throw new Error('Unauthorized');

    const serial = Math.floor(Math.random() * 1000000);
    const displayId = generateAPNId('INV', serial);
    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 7);

    const payload = {
      clientId: data.clientId,
      displayId,
      amount: data.amount,
      tax: 0,
      total: data.amount,
      amountPaid: 0,
      balance: data.amount,
      status: 'SENT',
      dueDate: format(dueDate, 'yyyy-MM-dd'),
      lineItems: [{
        description: data.description,
        quantity: 1,
        unitPrice: data.amount,
        total: data.amount
      }],
      metadata: {
        nodeType: 'RENEWAL_INVOICE',
        renewalTargetId: data.domainId,
        renewalType: data.type
      },
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false
    };

    const docRef = await adminDb.collection('invoices').add(payload);

    await dispatchNotification('PAYMENT_REMINDER' as any, data.clientId, {
      displayId,
      amount: `$${data.amount}`,
      due_date: format(dueDate, 'MMM dd, yyyy'),
      resource: 'invoices',
      resourceId: docRef.id,
      severity: 'critical'
    });

    return { success: true, id: docRef.id };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function adjudicateFinancialEntry(
  id: string, 
  type: 'INCOME' | 'EXPENSE', 
  decision: 'APPROVED' | 'REJECTED',
  notes: string = ''
) {
  try {
    const adminUid = await getVerifiedUid();
    if (!adminUid) throw new Error('Unauthenticated');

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

export async function finalizeInvoicePayment(invoiceId: string, stripeSessionId: string, paymentIntentId: string) {
  try {
    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const invoiceRef = adminDb.collection('invoices').doc(invoiceId);
    
    const result = await adminDb.runTransaction(async (transaction) => {
      const invoiceDoc = await transaction.get(invoiceRef);
      if (!invoiceDoc.exists) throw new Error('Invoice not found');
      
      const invoice = invoiceDoc.data()!;
      if (invoice.status === 'PAID') return { alreadyPaid: true };

      transaction.update(invoiceRef, {
        status: 'PAID',
        amountPaid: invoice.total,
        balance: 0,
        stripeSessionId,
        paymentIntentId,
        updatedAt: timestamp
      });

      const incomeSerial = Math.floor(Math.random() * 1000000);
      const incomeId = generateAPNId('INC', incomeSerial);
      const incomeRef = adminDb.collection('income').doc();

      transaction.set(incomeRef, {
        displayId: incomeId,
        invoiceId,
        projectId: invoice.projectId || null,
        clientId: invoice.clientId,
        amount: invoice.amount,
        taxAmount: invoice.tax,
        status: 'APPROVED',
        category: invoice.metadata?.nodeType === 'RENEWAL_INVOICE' ? 'Recurring Revenue' : 'Invoiced Revenue',
        description: `Payment for Invoice ${invoice.displayId}`,
        paymentMethod: 'Stripe',
        createdBy: 'stripe-webhook',
        createdAt: timestamp,
        updatedAt: timestamp,
        isDeleted: false
      });

      return { alreadyPaid: false, invoice };
    });

    if (result.alreadyPaid) return { success: true };

    const invoice = result.invoice!;
    
    // 1. Handle Domain Extensions if applicable
    if (invoice.metadata?.nodeType === 'RENEWAL_INVOICE' && invoice.metadata?.renewalTargetId) {
      await extendDomainTerminus('system-automation', invoice.metadata.renewalTargetId, invoice.metadata.renewalType);
    }

    // 2. Dispatch Internal Intelligence Notification
    const adminEmail = 'teqbasketcanada@gmail.com'; 
    const adminSnap = await adminDb.collection('users').where('email', '==', adminEmail).limit(1).get();
    if (!adminSnap.empty) {
      await dispatchNotification('PAYMENT_RECEIVED', adminSnap.docs[0].id, {
        displayId: invoice.displayId,
        total: invoice.total,
        resource: 'invoices',
        resourceId: invoiceId,
        severity: 'success'
      });
    }

    // 3. Log Forensic Audit
    await logAuditEvent({
      actorUid: 'stripe-webhook',
      actorEmail: 'billing@apn.com',
      action: 'INVOICE_SETTLEMENT_SUCCESS',
      resource: 'invoices',
      resourceId: invoiceId,
      status: 'success',
      metadata: { stripeSessionId, total: invoice.total }
    });

    return { success: true };
  } catch (error) {
    console.error('[FINANCE KERNEL] Finalization Failure:', error);
    throw error;
  }
}

export async function initializeInvoicePayment(invoiceId: string) {
  try {
    const rateLimit = await checkRateLimit('payment_init', 10, 3600);
    if (!rateLimit.allowed) {
      throw new Error(`Security Protocol: Capital gateway threshold reached. Try again in ${rateLimit.waitSeconds}s.`);
    }

    const invoiceDoc = await adminDb.collection('invoices').doc(invoiceId).get();
    if (!invoiceDoc.exists) throw new Error('Invoice node not found.');

    const invoice = invoiceDoc.data()!;
    const clientDoc = await adminDb.collection('clients').doc(invoice.clientId).get();
    const client = clientDoc.data();

    if (!client) throw new Error('Client identity not synchronized.');

    const session = await createInvoiceCheckoutSession({
      invoiceId,
      displayId: invoice.displayId,
      customerEmail: client.email,
      amount: invoice.balance,
      companyName: client.company
    });

    if (!session) throw new Error('Stripe initialization failed.');

    return { success: true, url: session.url };
  } catch (error: any) {
    console.error('[FINANCE KERNEL] Payment Init Error:', error.message);
    return { success: false, error: error.message };
  }
}
