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
import { sendEmail } from '@/services/mail';
import * as admin from 'firebase-admin';
import { format } from 'date-fns';
import type { Invoice, InvoiceStatus, InvoiceLineItem, InvoiceSendHistory } from '@/types/domain';

/**
 * APN Finance Intelligence Kernel
 */

export async function createFinancialEntry(data: any) {
  try {
    const actorUid = await getVerifiedUid();
    if (!actorUid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(actorUid, APN_PERMISSIONS.FINANCE_CREATE);
    if (!isAuthorized) throw new Error('Unauthorized');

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
      metadata: { displayId, amount: payload.amount }
    });

    return { success: true, id: docRef.id };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function adjudicateFinancialEntry(id: string, type: 'INCOME' | 'EXPENSE', status: 'APPROVED' | 'REJECTED') {
  try {
    const actorUid = await getVerifiedUid();
    if (!actorUid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(actorUid, APN_PERMISSIONS.FINANCE_APPROVE);
    if (!isAuthorized) throw new Error('Unauthorized');

    const collection = type === 'INCOME' ? 'income' : 'expenses';
    const timestamp = admin.firestore.FieldValue.serverTimestamp();

    await adminDb.collection(collection).doc(id).update({
      status,
      adjudicatedBy: actorUid,
      adjudicatedAt: timestamp,
      updatedAt: timestamp
    });

    await logAuditEvent({
      actorUid,
      actorEmail: 'finance-admin',
      action: `${type}_ADJUDICATE_${status}`,
      resource: collection,
      resourceId: id,
      status: 'success'
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function createInvoiceNode(data: Partial<Invoice>) {
  try {
    const adminUid = await getVerifiedUid();
    if (!adminUid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.INVOICES_CREATE);
    if (!isAuthorized) throw new Error('Unauthorized');

    const discount = parseFloat(data.discount?.toString() || '0') || 0;
    const subtotal = parseFloat(data.amount?.toString() || '0') || 0;
    const baseForTax = subtotal - discount;
    const totals = calculateInvoiceTotals(baseForTax, parseFloat(data.taxRate?.toString() || '0'));
    
    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const serial = Math.floor(Math.random() * 1000000);
    const displayId = generateAPNId('INV', serial);

    const payload = {
      ...data,
      displayId,
      issueDate: data.issueDate || format(new Date(), 'yyyy-MM-dd'),
      amount: subtotal, // Subtotal before discount
      discount,
      tax: totals.tax,
      total: totals.total,
      amountPaid: 0,
      balance: totals.total,
      status: 'DRAFT',
      currency: data.currency || 'USD',
      sendHistory: [],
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
      metadata: { displayId, total: payload.total }
    });

    return { success: true, id: docRef.id, displayId };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function updateInvoiceNode(id: string, data: Partial<Invoice>) {
  try {
    const adminUid = await getVerifiedUid();
    if (!adminUid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.INVOICES_CREATE);
    if (!isAuthorized) throw new Error('Unauthorized');

    const invoiceRef = adminDb.collection('invoices').doc(id);
    const invoiceDoc = await invoiceRef.get();
    if (!invoiceDoc.exists) throw new Error('Invoice not found');

    const currentData = invoiceDoc.data()!;
    if (currentData.status === 'PAID') throw new Error('Cannot modify stabilized (PAID) invoice node.');

    const discount = parseFloat(data.discount?.toString() || currentData.discount || '0') || 0;
    const subtotal = parseFloat(data.amount?.toString() || currentData.amount || '0') || 0;
    const baseForTax = subtotal - discount;
    
    const totals = calculateInvoiceTotals(baseForTax, parseFloat(data.taxRate?.toString() || currentData.taxRate));

    await invoiceRef.update({
      ...data,
      amount: subtotal,
      discount,
      tax: totals.tax,
      total: totals.total,
      balance: totals.total - (currentData.amountPaid || 0),
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-finance',
      action: 'INVOICE_UPDATE',
      resource: 'invoices',
      resourceId: id,
      status: 'success'
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function sendInvoiceToClient(invoiceId: string) {
  try {
    const adminUid = await getVerifiedUid();
    if (!adminUid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.INVOICES_SEND);
    if (!isAuthorized) throw new Error('Unauthorized');

    const invoiceRef = adminDb.collection('invoices').doc(invoiceId);
    const invoiceDoc = await invoiceRef.get();
    if (!invoiceDoc.exists) throw new Error('Invoice not resolved');

    const invoice = invoiceDoc.data() as Invoice;
    const clientDoc = await adminDb.collection('clients').doc(invoice.clientId).get();
    if (!clientDoc.exists) throw new Error('Client node not resolved');
    const client = clientDoc.data()!;

    const adminUser = await adminDb.collection('users').doc(adminUid).get();
    const senderName = adminUser.data()?.displayName || 'APN Finance Officer';
    const senderEmail = adminUser.data()?.email || 'finance@apn.com';

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const sendRecord: InvoiceSendHistory = {
      sentAt: timestamp,
      sentBy: adminUid,
      sentByEmail: senderEmail,
      recipient: client.email
    };

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:9002';
    const payLink = `${appUrl}/dashboard/finances/invoices/${invoiceId}`;

    // 1. Dispatch Email
    await sendEmail(
      client.email,
      `APN WebWorks: Invoice Node ${invoice.displayId} Initialized`,
      `Greetings ${client.name},\n\nA new capital stabilization node (${invoice.displayId}) has been generated for ${client.company}.\n\nTotal Value: ${invoice.currency} ${invoice.total.toLocaleString()}\nDue Date: ${format(new Date(invoice.dueDate), 'MMM dd, yyyy')}\n\nSecure Access Node: ${payLink}`
    );

    // 2. Update Registry
    await invoiceRef.update({
      status: 'SENT',
      sendHistory: admin.firestore.FieldValue.arrayUnion(sendRecord),
      updatedAt: timestamp
    });

    // 3. Dispatch Notification
    await dispatchNotification('PAYMENT_REMINDER' as any, invoice.clientId, {
      displayId: invoice.displayId,
      amount: `${invoice.currency} ${invoice.total.toLocaleString()}`,
      due_date: format(new Date(invoice.dueDate), 'MMM dd, yyyy'),
      resource: 'invoices',
      resourceId: invoiceId,
      severity: 'critical'
    });

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: senderEmail,
      action: 'INVOICE_SENT',
      resource: 'invoices',
      resourceId: invoiceId,
      status: 'success',
      metadata: { recipient: client.email }
    });

    return { success: true };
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
      issueDate: format(new Date(), 'yyyy-MM-dd'),
      amount: data.amount,
      discount: 0,
      tax: 0,
      total: data.amount,
      amountPaid: 0,
      balance: data.amount,
      status: 'SENT',
      currency: 'USD',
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
      amount: `USD ${data.amount}`,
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

export async function finalizeInvoicePayment(invoiceId: string, stripeSessionId: string, paymentIntentId: string) {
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

    const incomeRef = adminDb.collection('income').doc();
    const serial = Math.floor(Math.random() * 1000000);
    const displayId = generateAPNId('INC', serial);

    transaction.set(incomeRef, {
      displayId,
      invoiceId,
      clientId: invoice.clientId,
      amount: invoice.amount,
      taxAmount: invoice.tax,
      status: 'APPROVED',
      category: invoice.metadata?.nodeType === 'RENEWAL_INVOICE' ? 'Recurring Revenue' : 'Invoiced Revenue',
      description: `Payment for Invoice ${invoice.displayId}`,
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false
    });

    return { alreadyPaid: false, invoice };
  });

  if (result.alreadyPaid) return { success: true };

  const invoice = result.invoice!;
  
  if (invoice.metadata?.nodeType === 'RENEWAL_INVOICE' && invoice.metadata?.renewalTargetId) {
    await extendDomainTerminus('system-automation', invoice.metadata.renewalTargetId, invoice.metadata.renewalType);
  }

  const adminSnap = await adminDb.collection('users').where('roles', 'array-contains-any', ['OWNER', 'SUPER_ADMIN']).limit(1).get();
  if (!adminSnap.empty) {
    await dispatchNotification('PAYMENT_RECEIVED', adminSnap.docs[0].id, {
      displayId: invoice.displayId,
      total: invoice.total,
      resource: 'invoices',
      resourceId: invoiceId,
      severity: 'success'
    });
  }

  return { success: true };
}

export async function initializeInvoicePayment(invoiceId: string) {
  try {
    const invoiceDoc = await adminDb.collection('invoices').doc(invoiceId).get();
    if (!invoiceDoc.exists) throw new Error('Invoice not found');

    const invoice = invoiceDoc.data()!;
    const clientDoc = await adminDb.collection('clients').doc(invoice.clientId).get();
    const client = clientDoc.data();

    if (!client) throw new Error('Client not found');

    const session = await createInvoiceCheckoutSession({
      invoiceId,
      displayId: invoice.displayId,
      customerEmail: client.email,
      amount: invoice.balance,
      companyName: client.company
    });

    if (!session) throw new Error('Payment gateway error');
    return { success: true, url: session.url };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
