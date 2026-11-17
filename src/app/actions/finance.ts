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
import { getAbsolutePortalUrl, getInvoiceLink } from '@/lib/portal-urls';
import { getLegalFooterText } from '@/lib/legal-mesh';
import { getSystemSettings } from './system-settings';
import { processManualLicenseEntitlement, promoteEntitlementToReady, handleFailedRenewal } from '@/services/license-kernel';
import * as admin from 'firebase-admin';
import { format, addDays } from 'date-fns';
import crypto from 'crypto';
import type { Invoice, InvoiceStatus, InvoiceEditHistory, InvoiceSendHistory } from '@/types/domain';

/**
 * APN Finance Intelligence Kernel
 * Orchestrates clinical capital stabilization and financial node management.
 */

export async function createFinancialEntry(data: any) {
  try {
    const actorUid = await getVerifiedUid();
    if (!actorUid) throw new Error('Unauthenticated');

    if (!adminDb) {
      console.warn('[FINANCE] Database offline. Transaction deferred.');
      throw new Error('Database connection unavailable.');
    }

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
      paymentMethod: data.paymentMethod || 'Bank Transfer',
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

export async function createInvoiceNode(data: Partial<Invoice>) {
  try {
    const adminUid = await getVerifiedUid();
    if (!adminUid) throw new Error('Unauthenticated');

    if (!adminDb) throw new Error('Database connection unavailable.');

    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.INVOICES_CREATE);
    if (!isAuthorized) throw new Error('Insufficient privilege level.');

    const settingsRes = await getSystemSettings();
    const settings = settingsRes.data;

    const clientDoc = await adminDb.collection('clients').doc(data.clientId!).get();
    const clientData = clientDoc.exists ? clientDoc.data() : { email: 'unknown@apn.com' };

    const discount = parseFloat(data.discount?.toString() || '0') || 0;
    const subtotal = parseFloat(data.amount?.toString() || '0') || 0;
    const baseForTax = subtotal - discount;
    
    const taxRate = parseFloat(data.taxRate?.toString() || settings?.defaultTaxRate?.toString() || '0');
    const totals = calculateInvoiceTotals(baseForTax, taxRate);
    
    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const serial = Math.floor(Math.random() * 1000000);
    const displayId = generateAPNId('INV', serial);
    const viewToken = crypto.randomBytes(32).toString('hex');

    const payload = {
      ...data,
      displayId,
      viewToken,
      clientEmail: clientData?.email,
      issueDate: data.issueDate || format(new Date(), 'yyyy-MM-dd'),
      dueDate: data.dueDate || format(addDays(new Date(), 30), 'yyyy-MM-dd'),
      amount: subtotal,
      discount,
      tax: totals.tax,
      total: totals.total,
      amountPaid: 0,
      balance: totals.total,
      status: 'DRAFT',
      currency: data.currency || settings?.defaultCurrency || 'USD',
      terms: data.terms || settings?.defaultPaymentTerms || 'Standard service terms apply.',
      taxRate,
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

export async function confirmManualInvoicePayment(id: string, reason: string = 'Manual Payment Verification') {
  try {
    const adminUid = await getVerifiedUid();
    if (!adminUid) throw new Error('Unauthenticated');

    if (!adminDb) throw new Error('Database connection unavailable.');

    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.FINANCE_APPROVE);
    if (!isAuthorized) throw new Error('Unauthorized Access: Manual settlement requires Finance privilege.');

    const adminUser = await adminDb.collection('users').doc(adminUid).get();
    const actorEmail = adminUser.data()?.email || 'finance@apn.com';

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const invoiceRef = adminDb.collection('invoices').doc(id);
    const invoiceDoc = await invoiceRef.get();
    
    if (!invoiceDoc.exists) throw new Error('Invoice not found');
    const invoice = invoiceDoc.data() as Invoice;

    if (invoice.status === 'PAID') return { success: true, message: 'Registry already stabilized.' };

    await invoiceRef.update({
      status: 'PAID',
      balance: 0,
      amountPaid: invoice.total,
      updatedAt: timestamp,
      manualConfirmation: {
        confirmedByUid: adminUid,
        confirmedByEmail: actorEmail,
        confirmedAt: admin.firestore.Timestamp.now(),
        reason
      }
    });

    const serial = Math.floor(Math.random() * 1000000);
    const incomeDisplayId = generateAPNId('INC', serial);
    await adminDb.collection('income').add({
      displayId: incomeDisplayId,
      invoiceId: id,
      clientId: invoice.clientId,
      clientEmail: (invoice as any).clientEmail || 'manual@customer.apn',
      projectId: invoice.projectId || null,
      amount: invoice.total,
      taxAmount: 0,
      status: 'APPROVED',
      category: 'Manual Settlement',
      description: `Manual Confirmation: ${reason}`,
      transactionRef: `MANUAL-${id}`,
      paymentMethod: 'Other',
      date: format(new Date(), 'yyyy-MM-dd'),
      createdAt: admin.firestore.Timestamp.now(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      isDeleted: false
    });

    if (invoice.projectId) {
      const projectDoc = await adminDb.collection('projects').doc(invoice.projectId).get();
      if (projectDoc.exists) {
        const projectData = projectDoc.data();
        await processManualLicenseEntitlement({
          invoice,
          project: projectData,
          confirmedByUid: adminUid
        });
        
        if (['COMPLETED', 'PUBLISHED'].includes(projectData?.status)) {
           await promoteEntitlementToReady(invoice.projectId);
        }
      }
    }

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail,
      action: 'INVOICE_SETTLE_MANUAL',
      resource: 'invoices',
      resourceId: id,
      status: 'success',
      metadata: { displayId: invoice.displayId, reason }
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function updateInvoiceNode(id: string, data: Partial<Invoice>) {
  try {
    const adminUid = await getVerifiedUid();
    if (!adminUid) throw new Error('Unauthenticated');

    if (!adminDb) throw new Error('Database connection unavailable.');

    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.INVOICES_CREATE);
    if (!isAuthorized) throw new Error('Unauthorized');

    const userDoc = await adminDb.collection('users').doc(adminUid).get();
    const actorEmail = userDoc.data()?.email || 'finance@apn.com';

    const invoiceRef = adminDb.collection('invoices').doc(id);
    const invoiceDoc = await invoiceRef.get();
    if (!invoiceDoc.exists) throw new Error('Invoice node not resolved.');

    const currentData = invoiceDoc.data() as Invoice;
    
    if (data.status === 'PAID' && currentData.status !== 'PAID') {
      throw new Error('Manual status toggle to PAID is restricted. Use the Settle action node.');
    }

    const discount = parseFloat(data.discount?.toString() || currentData.discount?.toString() || '0') || 0;
    const subtotal = parseFloat(data.amount?.toString() || currentData.amount?.toString() || '0') || 0;
    const baseForTax = subtotal - discount;
    const taxRate = parseFloat(data.taxRate?.toString() || currentData.taxRate?.toString() || '0');
    
    const totals = calculateInvoiceTotals(baseForTax, taxRate);
    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const now = admin.firestore.Timestamp.now();

    const updatePayload: any = {
      ...data,
      amount: subtotal,
      discount,
      tax: totals.tax,
      total: totals.total,
      balance: totals.total - (currentData.amountPaid || 0),
      updatedAt: timestamp
    };

    if (currentData.status !== 'DRAFT') {
      const editHistoryEntry: InvoiceEditHistory = {
        timestamp: now,
        actorUid: adminUid,
        actorEmail,
        summary: `Registry override. Fields shifted: ${Object.keys(data).join(', ')}.`
      };
      updatePayload.editHistory = admin.firestore.FieldValue.arrayUnion(editHistoryEntry);
    }

    await invoiceRef.update(updatePayload);

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function finalizeInvoicePayment(invoiceId: string, stripeSessionId: string, paymentIntentId: string, amountReceived?: number) {
  if (!adminDb) throw new Error('Database connection unavailable.');

  const timestamp = admin.firestore.FieldValue.serverTimestamp();
  const invoiceRef = adminDb.collection('invoices').doc(invoiceId);
  
  const result = await adminDb.runTransaction(async (transaction) => {
    const invoiceDoc = await transaction.get(invoiceRef);
    if (!invoiceDoc.exists) throw new Error('Invoice not found');
    
    const invoice = invoiceDoc.data() as Invoice;
    const paidNow = amountReceived !== undefined ? amountReceived : invoice.balance;
    const totalPaid = (invoice.amountPaid || 0) + paidNow;
    const remainingBalance = Math.max(0, invoice.total - totalPaid);
    const newStatus: InvoiceStatus = remainingBalance <= 0 ? 'PAID' : 'PARTIALLY_PAID';

    transaction.update(invoiceRef, {
      status: newStatus,
      amountPaid: totalPaid,
      balance: remainingBalance,
      stripeSessionId,
      paymentIntentId,
      updatedAt: timestamp
    });

    const incomeRef = adminDb.collection('income').doc();
    const serial = Math.floor(Math.random() * 1000000);
    const incomeDisplayId = generateAPNId('INC', serial);

    transaction.set(incomeRef, {
      displayId: incomeDisplayId,
      invoiceId,
      clientId: invoice.clientId,
      clientEmail: (invoice as any).clientEmail || 'stripe@customer.apn',
      projectId: invoice.projectId || null,
      amount: paidNow,
      taxAmount: 0,
      status: 'APPROVED',
      category: 'Invoiced Revenue',
      description: `Official Receipt for Payment against Invoice ${invoice.displayId}`,
      transactionRef: paymentIntentId,
      paymentMethod: 'Stripe',
      date: format(new Date(), 'yyyy-MM-dd'),
      createdAt: admin.firestore.Timestamp.now(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      isDeleted: false
    });

    return { incomeDisplayId, newStatus, projectId: invoice.projectId };
  });

  if (result.newStatus === 'PAID' && result.projectId) {
     const projectDoc = await adminDb.collection('projects').doc(result.projectId).get();
     if (projectDoc.exists && ['COMPLETED', 'PUBLISHED'].includes(projectDoc.data()?.status)) {
        await promoteEntitlementToReady(result.projectId);
     }
  }

  return { success: true, receiptId: result.incomeDisplayId };
}

export async function markInvoiceAsFailed(invoiceId: string, reason: string) {
  if (!adminDb) return;

  const timestamp = admin.firestore.FieldValue.serverTimestamp();
  const now = admin.firestore.Timestamp.now();
  const invoiceRef = adminDb.collection('invoices').doc(invoiceId);
  const invoiceDoc = await invoiceRef.get();
  
  const editHistoryEntry: InvoiceEditHistory = {
    timestamp: now,
    actorUid: 'system-billing',
    actorEmail: 'stripe-handshake',
    summary: `Payment failed: ${reason}`
  };

  await invoiceRef.update({
    status: 'FAILED',
    updatedAt: timestamp,
    editHistory: admin.firestore.FieldValue.arrayUnion(editHistoryEntry)
  });

  // If this was a license renewal invoice, trigger the failure protocol
  if (invoiceDoc.exists && invoiceDoc.data()?.projectId) {
    await handleFailedRenewal(invoiceDoc.data()?.projectId, reason);
  }
}

export async function sendInvoiceToClient(invoiceId: string) {
  try {
    const adminUid = await getVerifiedUid();
    if (!adminUid) throw new Error('Unauthenticated');

    if (!adminDb) throw new Error('Database connection unavailable.');

    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.INVOICES_SEND);
    if (!isAuthorized) throw new Error('Unauthorized');

    const invoiceRef = adminDb.collection('invoices').doc(invoiceId);
    const invoiceDoc = await invoiceRef.get();
    if (!invoiceDoc.exists) throw new Error('Invoice not resolved');

    const invoice = invoiceDoc.data() as Invoice;
    const clientDoc = await adminDb.collection('clients').doc(invoice.clientId).get();
    if (!clientDoc.exists) throw new Error('Client not resolved');
    const client = clientDoc.data()!;

    const adminUser = await adminDb.collection('users').doc(adminUid).get();
    const senderEmail = adminUser.data()?.email || 'finance@apn.com';

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const now = admin.firestore.Timestamp.now();
    const sendRecord: InvoiceSendHistory = {
      sentAt: now,
      sentBy: adminUid,
      sentByEmail: senderEmail,
      recipient: client.email
    };

    // GENERATE SECURE TOKENIZED LINK
    const payLink = getAbsolutePortalUrl('ROOT', `/public/invoices/${invoiceId}?token=${invoice.viewToken}`);
    const legalFooter = await getLegalFooterText();

    const isReceipt = invoice.status === 'PAID';
    const isPartial = invoice.status === 'PARTIALLY_PAID';
    
    let subject = `APN WebWorks: Invoice ${invoice.displayId} Initialized`;
    if (isReceipt) subject = `APN WebWorks: Official Receipt for ${invoice.displayId}`;
    else if (isPartial) subject = `APN WebWorks: Partial Payment for ${invoice.displayId}`;

    const body = isReceipt
      ? `Greetings ${client.name},\n\nYour payment for Invoice ${invoice.displayId} has been verified.\n\nStatus: PAID\nAccess Node (View/Download): ${payLink}${legalFooter}`
      : isPartial
      ? `Greetings ${client.name},\n\nWe have received a partial payment for Invoice ${invoice.displayId}.\n\nBalance: ${invoice.currency} ${invoice.balance.toLocaleString()}\nAccess Node (View/Pay): ${payLink}${legalFooter}`
      : `Greetings ${client.name},\n\nA new invoice (${invoice.displayId}) has been initialized for ${client.company}.\n\nTotal: ${invoice.currency} ${invoice.total.toLocaleString()}\nDue: ${format(new Date(invoice.dueDate), 'MMM dd, yyyy')}\n\nAccess Node (View/Pay): ${payLink}${legalFooter}`;

    await sendEmail(client.email, subject, body);

    const updateData: any = {
      sendHistory: admin.firestore.FieldValue.arrayUnion(sendRecord),
      updatedAt: timestamp
    };

    if (invoice.status === 'DRAFT') {
      updateData.status = 'SENT';
    }

    await invoiceRef.update(updateData);

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function initializeInvoicePayment(invoiceId: string) {
  try {
    if (!adminDb) throw new Error('Database connection unavailable.');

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

export async function initializeRenewalInvoice(params: {
  domainId?: string;
  projectId?: string;
  clientId: string;
  amount: number;
  description: string;
  type: 'DOMAIN' | 'HOSTING' | 'MAINTENANCE';
}) {
  try {
    const adminUid = await getVerifiedUid();
    if (!adminUid) throw new Error('Unauthenticated');

    if (!adminDb) throw new Error('Database connection unavailable.');

    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.INVOICES_CREATE);
    if (!isAuthorized) throw new Error('Unauthorized');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const serial = Math.floor(Math.random() * 1000000);
    const displayId = generateAPNId('INV', serial);
    const viewToken = crypto.randomBytes(32).toString('hex');

    const payload = {
      displayId,
      viewToken,
      clientId: params.clientId,
      projectId: params.projectId || null,
      domainId: params.domainId || null,
      issueDate: format(new Date(), 'yyyy-MM-dd'),
      dueDate: format(addDays(new Date(), 7), 'yyyy-MM-dd'), // 7-day terminal window for renewals
      currency: 'USD',
      amount: params.amount,
      discount: 0,
      tax: 0,
      total: params.amount,
      amountPaid: 0,
      balance: params.amount,
      status: 'SENT',
      lineItems: [
        { description: params.description, quantity: 1, unitPrice: params.amount, total: params.amount }
      ],
      taxRate: 0,
      notes: `Automated renewal request for ${params.type}.`,
      terms: 'Net 7',
      metadata: { 
        renewalType: params.type,
        domainId: params.domainId || null 
      },
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false
    };

    const docRef = await adminDb.collection('invoices').add(payload);

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-billing',
      action: 'RENEWAL_INVOICE_INITIALIZED',
      resource: 'invoices',
      resourceId: docRef.id,
      status: 'success',
      metadata: { type: params.type, domainId: params.domainId }
    });

    return { success: true, id: docRef.id, displayId };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
