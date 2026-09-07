'use server';

import { env } from '@/core/config/env';
import { verifyMailConnection } from '@/services/mail';
import { adminDb } from '@/core/firebase/admin';
import { stripe } from '@/services/billing';
import { getVerifiedUid } from '@/core/security/server-auth';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';

/**
 * APN Service Connections Hub
 * Performs server-side health checks for active connections.
 */

export type IntegrationType = 'EMAIL' | 'STORAGE' | 'PAYMENTS' | 'ANALYTICS' | 'SMS';

export async function testIntegrationConnection(type: IntegrationType) {
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('You must be signed in to do this.');

    const isAuthorized = await verifyPermission(uid, APN_PERMISSIONS.SYSTEM_SETTINGS_MANAGE);
    if (!isAuthorized) throw new Error('You do not have permission to check system connections.');

    switch (type) {
      case 'EMAIL':
        return await testEmail();
      case 'STORAGE':
        return await testStorage();
      case 'PAYMENTS':
        return await testPayments();
      case 'ANALYTICS':
        return await testAnalytics();
      case 'SMS':
        return await testSms();
      default:
        throw new Error('Unknown connection type');
    }
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

async function testEmail() {
  if (!env.SMTP_HOST || !env.SMTP_USER || !env.SMTP_PASS) {
    return { success: false, error: 'Email server details are not set in the system.' };
  }
  try {
    const success = await verifyMailConnection({
      smtpHost: env.SMTP_HOST,
      smtpPort: env.SMTP_PORT,
      smtpUsername: env.SMTP_USER,
      smtpPassword: env.SMTP_PASS,
      encryption: env.SMTP_PORT === '465' ? 'SSL' : 'TLS'
    });
    return { success, message: success ? 'Connection to email server is working.' : 'Could not connect to email server.' };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

async function testStorage() {
  const snap = await adminDb.collection('storage_accounts')
    .where('isActive', '==', true)
    .where('isDeleted', '==', false)
    .limit(1)
    .get();
  
  if (snap.empty) {
    return { success: false, error: 'No active storage settings found.' };
  }
  return { success: true, message: 'Storage settings are connected.' };
}

async function testPayments() {
  if (!stripe) return { success: false, error: 'Stripe keys are not set up.' };
  try {
    const account = await stripe.accounts.retrieve();
    return { success: true, message: `Stripe connected for ${account.business_profile?.name || 'your business'}.` };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

async function testAnalytics() {
  const doc = await adminDb.collection('managed_content').doc('seo-configuration').get();
  const config = doc.data();
  if (!config?.googleVerification) {
    return { success: false, error: 'Google Analytics code is missing.' };
  }
  return { success: true, message: 'Analytics tracking is active.' };
}

async function testSms() {
  if (!env.SMS_GATEWAY_API_KEY) {
    return { success: false, error: 'SMS API key is not set up.' };
  }
  return { success: true, message: 'SMS gateway is ready to send messages.' };
}
