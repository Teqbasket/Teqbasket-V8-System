'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { generateAPNId } from '@/lib/id-generator';
import { dispatchNotification } from '@/services/notifications/kernel';
import { createInvoiceCheckoutSession } from '@/services/billing';
import { calculateInvoiceTotals } from '@/lib/finance-utils';
import { getVerifiedUid } from '@/core/security/server-auth';
import { sendEmail } from '@/services/mail';
import { getInvoiceLink } from '@/lib/portal-urls';
import { getLegalFooterText } from '@/lib/legal-mesh';
import * as admin from 'firebase-admin';
import { format, addDays } from 'date-fns';
import type { Invoice, InvoiceStatus, InvoiceEditHistory, InvoiceSendHistory } from '@/types/domain';

/**
 * APN Finance Intelligence Kernel
 * Orchestrates clinical capital stabilization and financial node management.
 * Enforces Zero-Trust status verification: Never trust browser-only signals.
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
      transactionRef: data.transactionRef || null,
      paymentMethod: data.paymentMethod || 'Manual',
      clientId: data.clientId || null,
      projectId: data.projectId || null,
      invoiceId: data.invoiceId || null,
      bookingId: data.bookingId || null,
      createdBy: actorUid,
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false
    };

    const docRef = await adminDb.collection(collection).add(payload);

    // If linked to an invoice, we should ideally trigger a balance update
    // For this prototype, manual entries assume standalone tracking unless automated via webhook

    await logAuditEvent({
      actorUid: actorUid,
      actorEmail: 'system-agent',
      action: `${type}_CREATE`,
      resource: collection,
      resourceId: docRef.id,
      status: 'success',
      metadata: { displayId, amount: payload.amount, transactionRef: payload.transactionRef }
    });

    return { success: true, id: docRef.id };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

/**
 * Initializes a new high-fidelity invoice node in the registry.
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
    
    const serial = Math.floor(Math.random() * 1000000);
    const displayId = generateAPNId('INV', serial);

    const payload = {
      ...data,
      displayId,
      issueDate: data.issueDate || format(new Date(), 'yyyy-MM-dd'),
      amount: subtotal,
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

/**
 * Performs a controlled registry override.
 * PAID status is strictly protected and can only be achieved via verified transaction handshakes.
 */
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
    
    // SECURITY GUARD: Never trust manual requests to set PAID status
    if (data.status === 'PAID' && currentData.status !== 'PAID') {
      throw new Error('Manual transition to PAID state is clinically prohibited. Use verified settlement protocol.');
    }

    if (currentData.status === 'PAID') {
      // Allow certain non-financial metadata updates even if paid, but never status/totals
      const forbidden = ['status', 'amount', 'discount', 'taxRate', 'total', 'currency'];
      if (Object.keys(data).some(k => forbidden.includes(k))) {
        throw new Error('Cannot modify financial parameters of a stabilized (PAID) node.');
      }
    }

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

    // --- FORENSIC EDIT LEDGER ---
    if (currentData.status !== 'DRAFT') {
      let changeNarrative = `Registry override. Fields shifted: ${Object.keys(data).join(', ')}.`;
      if (data.status && data.status !== currentData.status) {
        changeNarrative = `Status shifted from ${currentData.status} to ${data.status}. ${changeNarrative}`;
      }

      const editEntry: InvoiceEditHistory = {
        timestamp,
        actorUid: adminUid,
        actorEmail,
        summary: changeNarrative
      };
      updatePayload.editHistory = admin.firestore.FieldValue.arrayUnion(editEntry);
    }

    await invoiceRef.update(updatePayload);

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: actorEmail,
      action: 'INVOICE_UPDATE',
      resource: 'invoices',
      resourceId: id,
      status: 'success',
      metadata: { before: currentData.status, after: data.status || currentData.status }
    });

    return { success: true };
  } catch (error: any) {
    console.error('[FINANCE KERNEL] Update Failure:', error);
    return { success: false, error: error.message };
  }
}

/**
 * High-Fidelity Incremental Settlement Engine.
 * Clinically triggered by verified webhook handshakes.
 * Supports partial payments and pro-rated status transitions.
 */
export async function finalizeInvoicePayment(invoiceId: string, stripeSessionId: string, paymentIntentId: string, amountReceived?: number) {
  const timestamp = admin.firestore.FieldValue.serverTimestamp();
  const invoiceRef = adminDb.collection('invoices').doc(invoiceId);
  
  await adminDb.runTransaction(async (transaction) => {
    const invoiceDoc = await transaction.get(invoiceRef);
    if (!invoiceDoc.exists) throw new Error('Invoice not found');
    
    const invoice = invoiceDoc.data() as Invoice;
    
    // Determine specific amount paid in this cycle
    const paidNow = amountReceived !== undefined ? amountReceived : invoice.balance;
    const totalPaid = (invoice.amountPaid || 0) + paidNow;
    const remainingBalance = Math.max(0, invoice.total - totalPaid);
    
    // An invoice is only PAID if the balance reaches zero within the registry
    const newStatus: InvoiceStatus = remainingBalance <= 0 ? 'PAID' : 'PARTIALLY_PAID';

    transaction.update(invoiceRef, {
      status: newStatus,
      amountPaid: totalPaid,
      balance: remainingBalance,
      stripeSessionId, // Represents latest session
      paymentIntentId, // Represents latest intent
      updatedAt: timestamp
    });

    const incomeRef = adminDb.collection('income').doc();
    const serial = Math.floor(Math.random() * 1000000);
    const displayId = generateAPNId('INC', serial);

    // Record the discrete payment node in the income ledger
    transaction.set(incomeRef, {
      displayId,
      invoiceId,
      clientId: invoice.clientId,
      projectId: invoice.projectId || null,
      amount: paidNow,
      taxAmount: 0, // Recorded as gross transaction amount
      status: 'APPROVED',
      category: 'Invoiced Revenue',
      description: `Verified ${newStatus === 'PAID' ? 'Final' : 'Partial'} Payment for Invoice ${invoice.displayId}`,
      transactionRef: paymentIntentId,
      paymentMethod: 'Stripe',
      date: format(new Date(), 'yyyy-MM-dd'),
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false
    });
  });

  await logAuditEvent({
    actorUid: 'system-billing',
    actorEmail: 'stripe-handshake',
    action: 'INVOICE_SETTLED',
    resource: 'invoices',
    resourceId: invoiceId,
    status: 'success',
    metadata: { stripeSessionId, paymentIntentId, amountReceived }
  });

  return { success: true };
}

/**
 * Orchestrates technical failure recording for failed payment attempts.
 */
export async function markInvoiceAsFailed(invoiceId: string, reason: string) {
  const timestamp = admin.firestore.FieldValue.serverTimestamp();
  const invoiceRef = adminDb.collection('invoices').doc(invoiceId);
  
  const editEntry: InvoiceEditHistory = {
    timestamp,
    actorUid: 'system-billing',
    actorEmail: 'stripe-handshake',
    summary: `Payment failed: ${reason}`
  };

  await invoiceRef.update({
    status: 'FAILED',
    updatedAt: timestamp,
    editHistory: admin.firestore.FieldValue.arrayUnion(editEntry)
  });

  await logAuditEvent({
    actorUid: 'system-billing',
    actorEmail: 'stripe-handshake',
    action: 'INVOICE_PAYMENT_FAILED',
    resource: 'invoices',
    resourceId: invoiceId,
    status: 'failure',
    metadata: { reason }
  });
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

    const payLink = getInvoiceLink(invoiceId, true); // Identity-aware link for the client
    const legalFooter = await getLegalFooterText();

    const isReceipt = invoice.status === 'PAID';
    const isPartial = invoice.status === 'PARTIALLY_PAID';
    
    let subject = `APN WebWorks: Invoice Node ${invoice.displayId} Initialized`;
    if (isReceipt) subject = `APN WebWorks: Official Receipt for Node ${invoice.displayId}`;
    else if (isPartial) subject = `APN WebWorks: Partial Payment Received for Node ${invoice.displayId}`;

    const body = isReceipt
      ? `Greetings ${client.name},\n\nYour payment of ${invoice.currency} ${invoice.total.toLocaleString()} for Invoice Node ${invoice.displayId} has been verified.\n\nRegistry Status: PAID\nAccess Node: ${payLink}${legalFooter}`
      : isPartial
      ? `Greetings ${client.name},\n\nWe have received a partial payment for Invoice Node ${invoice.displayId}.\n\nRemaining Balance: ${invoice.currency} ${invoice.balance.toLocaleString()}\nSecure Access Node: ${payLink}${legalFooter}`
      : `Greetings ${client.name},\n\nA new capital stabilization node (${invoice.displayId}) has been initialized for ${client.company}.\n\nTotal Value: ${invoice.currency} ${invoice.total.toLocaleString()}\nDue Date: ${format(new Date(invoice.dueDate), 'MMM dd, yyyy')}\n\nSecure Access Node: ${payLink}${legalFooter}`;

    await sendEmail(client.email, subject, body);

    const updateData: any = {
      sendHistory: admin.firestore.FieldValue.arrayUnion(sendRecord),
      updatedAt: timestamp
    };

    if (invoice.status === 'DRAFT') {
      updateData.status = 'SENT';
    }

    await invoiceRef.update(updateData);

    await dispatchNotification('PAYMENT_REMINDER' as any, invoice.clientId, {
      displayId: invoice.displayId,
      amount: `${invoice.currency} ${invoice.total.toLocaleString()}`,
      due_date: format(new Date(invoice.dueDate), 'MMM dd, yyyy'),
      resource: 'invoices',
      resourceId: invoiceId,
      severity: isReceipt ? 'success' : isPartial ? 'warning' : 'critical'
    });

    return { success: true };
  } catch (error: any) {
    console.error('[FINANCE KERNEL] Dispatch Failure:', error);
    return { success: false, error: error.message };
  }
}

export async function initializeInvoicePayment(invoiceId: string) {
  try {
    const invoiceDoc = await adminDb.collection('invoices').doc(invoiceId).get();
    if (!invoiceDoc.exists) throw new Error('Invoice not found');

    const invoice = invoiceDoc.data()!;
    const clientDoc = await adminDb.collection('clients').doc(invoice.clientId).get();
    const client = clientDoc.data();

    if (!client) throw new Error('Client not found');

    // We initialize payment specifically for the REMAINING balance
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

export async function initializeRenewalInvoice(data: {
  domainId: string;
  clientId: string;
  type: 'DOMAIN' | 'HOSTING' | 'MAINTENANCE';
  amount: number;
  description: string;
}) {
  try {
    const actorUid = await getVerifiedUid();
    if (!actorUid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(actorUid, APN_PERMISSIONS.INVOICES_CREATE);
    if (!isAuthorized) throw new Error('Unauthorized privilege level for renewal generation.');

    // Create a new invoice node using the existing registry orchestrator
    const res = await createInvoiceNode({
      clientId: data.clientId,
      amount: data.amount,
      taxRate: 13, // Standard APN Global Tax Mesh
      dueDate: format(addDays(new Date(), 7), 'yyyy-MM-dd'),
      notes: `Infrastructure Renewal: ${data.type}`,
      lineItems: [{
        description: data.description,
        quantity: 1,
        unitPrice: data.amount,
        total: data.amount
      }]
    });

    if (res.success) {
      // Link the infrastructure node to the generated capital node for forensic tracking
      await adminDb.collection('domains').doc(data.domainId).update({
        lastRenewalInvoiceId: res.id,
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });
    }

    return res;
  } catch (error: any) {
    console.error('[FINANCE KERNEL] Renewal Initiation Failure:', error.message);
    return { success: false, error: error.message };
  }
}
