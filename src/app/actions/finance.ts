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

    // Rate limit: 20 per hour for internal invoice creation
    const rateLimit = await checkRateLimit('invoice_create', 20, 3600);
    if (!rateLimit.allowed) {
      throw new Error(`Security Protocol: Propagation threshold reached. Try again in ${rateLimit.waitSeconds}s.`);
    }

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

export async function initializeRenewalInvoice(adminUid: string, data: {
  domainId: string;
  clientId: string;
  type: 'DOMAIN' | 'HOSTING' | 'MAINTENANCE';
  amount: number;
  description: string;
}) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.INVOICES_CREATE);
    if (!isAuthorized) throw new Error('Unauthorized');

    const taxRate = 0.13; // Standard mesh tax
    const tax = data.amount * taxRate;

    const invoicePayload = {
      clientId: data.clientId,
      category: 'RENEWAL',
      dueDate: new Date(Date.now() + 7 * 86400000).toISOString(), // 7 day terminus
      amount: data.amount,
      tax,
      taxRate: 13,
      lineItems: [
        {
          description: data.description,
          quantity: 1,
          unitPrice: data.amount,
          total: data.amount
        }
      ],
      metadata: {
        nodeType: 'RENEWAL_INVOICE',
        renewalTargetId: data.domainId,
        renewalType: data.type
      }
    };

    const result = await createInvoiceNode(adminUid, invoicePayload);
    
    if (result.success) {
      await logAuditEvent({
        actorUid: adminUid,
        actorEmail: 'devops-finance',
        action: 'RENEWAL_INVOICE_INIT',
        resource: 'domains',
        resourceId: data.domainId,
        status: 'success',
        metadata: { invoiceId: result.id }
      });
    }

    return result;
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

export async function initializeInvoicePayment(invoiceId: string) {
  try {
    // 1. IP-Based Rate Limiting: 10 per hour per IP for payment initialization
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
    console.error('[FINANCE KERNEL] Payment Init Error:', error);
    return { success: false, error: error.message };
  }
}

export async function finalizeInvoicePayment(invoiceId: string, stripeSessionId: string, paymentIntentId: string) {
  try {
    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const invoiceRef = adminDb.collection('invoices').doc(invoiceId);
    const invoiceDoc = await invoiceRef.get();

    if (!invoiceDoc.exists) throw new Error('Invoice not found');
    const invoice = invoiceDoc.data()!;

    // 1. Update Invoice Registry
    await invoiceRef.update({
      status: 'PAID',
      amountPaid: invoice.total,
      balance: 0,
      stripeSessionId,
      paymentIntentId,
      updatedAt: timestamp
    });

    // 2. Automated Registry Extension (if Renewal)
    if (invoice.metadata?.nodeType === 'RENEWAL_INVOICE' && invoice.metadata?.renewalTargetId) {
      await extendDomainTerminus('system-automation', invoice.metadata.renewalTargetId, invoice.metadata.renewalType);
    }

    // 3. Propagate to Global Income Mesh
    const incomeSerial = Math.floor(Math.random() * 1000000);
    const incomeId = generateAPNId('INC', incomeSerial);

    await adminDb.collection('income').add({
      displayId: incomeId,
      invoiceId,
      projectId: invoice.projectId || null,
      amount: invoice.amount,
      taxAmount: invoice.tax,
      status: 'APPROVED',
      category: invoice.category === 'RENEWAL' ? 'Recurring Revenue' : 'Invoiced Revenue',
      description: `Payment for Invoice ${invoice.displayId}`,
      paymentMethod: 'Stripe',
      createdBy: 'stripe-webhook',
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false
    });

    // 4. Dispatch Notifications via Mesh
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

    // 5. Forensic Logging
    await logAuditEvent({
      actorUid: 'stripe-webhook',
      actorEmail: 'billing@apn.com',
      action: 'INVOICE_SETTLEMENT_SUCCESS',
      resource: 'invoices',
      resourceId: invoiceId,
      status: 'success',
      metadata: { stripeSessionId, amount: invoice.total, isRenewal: invoice.category === 'RENEWAL' }
    });

    return { success: true };
  } catch (error) {
    console.error('[FINANCE KERNEL] Finalization Failure:', error);
    throw error;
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
