import 'server-only';
/**
 * APN Business OS - Mail Dispatcher Service
 * Handles secure SMTP/IMAP handshakes via Server Environment.
 * 
 * Supports system-wide dispatches and account-specific propagation with 
 * server-side credential decryption.
 */
import { env } from '@/core/config/env';
import nodemailer from 'nodemailer';
import { decryptSecret } from '@/lib/encryption';
import { adminDb } from '@/core/firebase/admin';

/**
 * Dispatches a standard corporate email using the system-configured SMTP node.
 */
export async function sendEmail(to: string, subject: string, body: string, html?: string) {
  if (!env.SMTP_HOST || !env.SMTP_USER || !env.SMTP_PASS) {
    console.warn('[MAIL SERVICE] Warning: SMTP configuration incomplete. Mocking delivery.');
    console.log(`[MOCK EMAIL] TO: ${to} | SUB: ${subject}`);
    return;
  }

  try {
    const transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: parseInt(env.SMTP_PORT || '587'),
      secure: env.SMTP_PORT === '465',
      auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS,
      },
    });

    await transporter.sendMail({
      from: `"APN Business OS" <${env.SMTP_USER}>`,
      to,
      subject,
      text: body,
      html: html || undefined
    });

    console.log(`[MAIL SERVICE] System dispatch successful to ${to}`);
  } catch (error: any) {
    const isAuthError = error.message?.toLowerCase().includes('auth') || error.code === 'EAUTH';
    const safeMessage = isAuthError 
      ? 'Mail gateway authentication failed. Verify restricted nodes.' 
      : 'Ecosystem propagation failure: Mail relay unreachable.';
    
    console.error('[MAIL SERVICE] System Transmission Failure:', error.message);
    throw new Error(safeMessage);
  }
}

/**
 * Clinical Verification of SMTP parameters.
 */
export async function verifyMailConnection(data: any) {
  const transporter = nodemailer.createTransport({
    host: data.smtpHost,
    port: parseInt(data.smtpPort),
    secure: data.smtpPort === 465 || data.encryption === 'SSL',
    auth: {
      user: data.smtpUsername || data.email,
      pass: data.smtpPassword,
    },
    // Standard timeout for verification mesh
    connectionTimeout: 10000,
    greetingTimeout: 10000,
  });

  try {
    const success = await transporter.verify();
    return success;
  } catch (error: any) {
    console.warn('[MAIL SERVICE] Verification Node Rejected:', error.message);
    throw new Error(error.message);
  }
}

/**
 * Dispatches email using a specific mail_account registry node.
 * Forensicially decrypts credentials strictly within the server runtime.
 */
export async function sendEmailFromAccount(params: {
  accountId: string;
  to: string | string[];
  subject: string;
  body: string;
  html?: string;
  cc?: string | string[];
  bcc?: string | string[];
}) {
  const { accountId, to, subject, body, html, cc, bcc } = params;

  try {
    const accountDoc = await adminDb.collection('mail_accounts').doc(accountId).get();
    if (!accountDoc.exists) throw new Error('Target mailbox node not resolved.');

    const data = accountDoc.data()!;
    if (!data.smtpHost || !data.smtpPassword) throw new Error('Mailbox node configuration incomplete.');

    // Clinical server-side decryption
    const decryptedPassword = decryptSecret(data.smtpPassword);

    const transporter = nodemailer.createTransport({
      host: data.smtpHost,
      port: data.smtpPort || 587,
      secure: data.smtpPort === 465,
      auth: {
        user: data.smtpUsername || data.email,
        pass: decryptedPassword,
      },
    });

    await transporter.sendMail({
      from: `"${data.fromName || data.displayName || 'APN Officer'}" <${data.email}>`,
      to,
      cc,
      bcc,
      subject,
      text: body,
      html: html || undefined
    });

    console.log(`[MAIL SERVICE] Account-specific dispatch successful for ${data.email}`);
    return { success: true };
  } catch (error: any) {
    console.error(`[MAIL SERVICE] Account dispatch failure (${accountId}):`, error.message);
    return { success: false, error: error.message };
  }
}
