'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { generateAPNId } from '@/lib/id-generator';
import { dispatchNotification } from '@/services/notifications/kernel';
import { createInvoiceCheckoutSession } from '@/services/billing';
import { extendDomainTerminus } from '@/app/actions/domain-management';
import { calculateInvoiceTotals } from '@/lib/finance-utils';
import { getVerifiedUid } from '@/core/security/server-auth';
import { sendEmail } from '@/services/mail';
import * as admin from 'firebase-admin';
import { format } from 'date-fns';
import type { Invoice, InvoiceStatus, InvoiceLineItem, InvoiceSendHistory, InvoiceEditHistory } from '@/types/domain';

/**
 * APN Finance Intelligence Kernel
 * Orchestrates clinical capital stabilization and financial node management.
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
      actorUid: actorUid,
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

/**
 * Initializes a new high-fidelity invoice node in the registry.
 * Generates unique Invoice Number server-side for registry integrity.
 */
export async function createInvoiceNode(data: Partial<Invoice>) {
  try {
    const adminUid = await getVerifiedUid();
    if (!adminUid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.INVOICES_CREATE);
    if (!isAuthorized) throw new Error('Insufficient privilege level for capital initiation.');

    const discount = parseFloat(data.discount?.toString() || '0') || 0;
    const subtotal = parseFloat(data.amount?.toString() || '0') || 0;
    const baseForTax = subtotal - discount;
    const totals = calculateInvoiceTotals(baseForTax, parseFloat(data.taxRate?.toString() || '0'));
    
    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    
    // --- SERVER-SIDE UNIQUE ID GENERATION ---
    const serial = Math.floor(Math.random() * 1000000);
    const displayId = generateAPNId('INV', serial);

    const payload = {
      ...data,
      displayId,
      issueDate: data.issueDate || format(new Date(), 'yyyy-MM-dd'),
      amount: subtotal, // Net subtotal before discount/tax
      discount,
      tax: totals.tax,
      total: totals.total,
      amountPaid: 0,
      balance: totals.total,
      status: 'DRAFT',
      currency: data.currency || 'USD',
      sendHistory: [],
      editHistory: [],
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
    console.error('[FINANCE KERNEL] Invoice Initiation Failure:', error);
    return { success: false, error: error.message };
  }
}

export async function updateInvoiceNode(id: string, data: Partial<Invoice>) {
  try {
    const adminUid = await getVerifiedUid();
    if (!adminUid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.INVOICES_CREATE);
    if (!isAuthorized) throw new Error('Unauthorized');

    const userDoc = await adminDb.collection('users').doc(adminUid).get();
    const actorEmail = userDoc.data()?.email || 'finance@apn.com';

    const invoiceRef = adminDb.collection('invoices').doc(id);
    const invoiceDoc = await invoiceRef.get();
    if (!invoiceDoc.exists) throw new Error('Invoice node not resolved.');

    const currentData = invoiceDoc.data() as Invoice;
    if (currentData.status === 'PAID') throw new Error('Cannot modify stabilized (PAID) invoice node.');

    const discount = parseFloat(data.discount?.toString() || currentData.discount?.toString() || '0') || 0;
    const subtotal = parseFloat(data.amount?.toString() || currentData.amount?.toString() || '0') || 0;
    const baseForTax = subtotal - discount;
    const taxRate = parseFloat(data.taxRate?.toString() || currentData.taxRate?.toString() || '0');
    
    const totals = calculateInvoiceTotals(baseForTax, taxRate);
    const timestamp = admin.firestore.FieldValue.serverTimestamp();

    const updatePayload: any = {
      ...data,
      amount: subtotal,
      discount,
      tax: totals.tax,
      total: totals.total,
      balance: totals.total - (currentData.amountPaid || 0),
      updatedAt: timestamp
    };

    // --- AUDIT HISTORY LEGER FOR ISSUED INVOICES ---
    if (currentData.status !== 'DRAFT') {
      const editEntry: InvoiceEditHistory = {
        timestamp,
        actorUid: adminUid,
        actorEmail,
        summary: `Manual registry override for issued node ${currentData.displayId}. Components shifted: ${Object.keys(data).join(', ')}.`
      };
      updatePayload.editHistory = admin.firestore.FieldValue.arrayUnion(editEntry);
    }

    await invoiceRef.update(updatePayload);

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail,
      action: 'INVOICE_UPDATE',
      resource: 'invoices',
      resourceId: id,
      status: 'success',
      metadata: { status: currentData.status }
    });

    return { success: true };
  } catch (error: any) {
    console.error('[FINANCE KERNEL] Update Failure:', error);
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

    const isReceipt = invoice.status === 'PAID';
    const subject = isReceipt 
      ? `APN WebWorks: Official Receipt for Node ${invoice.displayId}`
      : `APN WebWorks: Invoice Node ${invoice.displayId} Initialized`;

    const body = isReceipt
      ? `Greetings ${client.name},\n\nYour payment of ${invoice.currency} ${invoice.total.toLocaleString()} for Invoice Node ${invoice.displayId} has been clinically verified.\n\nStatus: PAID\nRegistry Access Node: ${payLink}`
      : `Greetings ${client.name},\n\nA new capital stabilization node (${invoice.displayId}) has been generated for ${client.company}.\n\nTotal Value: ${invoice.currency} ${invoice.total.toLocaleString()}\nDue Date: ${format(new Date(invoice.dueDate), 'MMM dd, yyyy')}\n\nSecure Access Node: ${payLink}`;

    await sendEmail(client.email, subject, body);

    // Atomic update to history mesh
    const updateData: any = {
      sendHistory: admin.firestore.FieldValue.arrayUnion(sendRecord),
      updatedAt: timestamp
    };

    // Update status to SENT if current status is DRAFT
    if (invoice.status === 'DRAFT') {
      updateData.status = 'SENT';
    }

    await invoiceRef.update(updateData);

    // Forensic Communication Ingestion
    await adminDb.collection('emails').add({
      displayId: generateAPNId('DOC', Math.floor(Math.random() * 1000000)),
      from: { email: senderEmail, name: 'APN Finance Mesh' },
      to: [client.email],
      subject,
      body,
      folder: 'SENT',
      timestamp,
      invoiceId,
      clientId: invoice.clientId,
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false
    });

    await dispatchNotification('PAYMENT_REMINDER' as any, invoice.clientId, {
      displayId: invoice.displayId,
      amount: `${invoice.currency} ${invoice.total.toLocaleString()}`,
      due_date: format(new Date(invoice.dueDate), 'MMM dd, yyyy'),
      resource: 'invoices',
      resourceId: invoiceId,
      severity: isReceipt ? 'success' : 'critical'
    });

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: senderEmail,
      action: isReceipt ? 'RECEIPT_PROPAGATED' : 'INVOICE_PROPAGATED',
      resource: 'invoices',
      resourceId: invoiceId,
      status: 'success',
      metadata: { recipient: client.email, mailbox: senderEmail }
    });

    return { success: true };
  } catch (error: any) {
    console.error('[FINANCE KERNEL] Dispatch Failure:', error);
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
      category: 'Invoiced Revenue',
      description: `Payment for Invoice ${invoice.displayId}`,
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false
    });

    return { alreadyPaid: false, invoice };
  });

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
