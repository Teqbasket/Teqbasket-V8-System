
/**
 * APN Business OS - Mail Dispatcher Service
 * Handles secure SMTP/IMAP handshakes via Server Environment.
 */
import { env } from '@/core/config/env';
import nodemailer from 'nodemailer';

export async function sendEmail(to: string, subject: string, body: string, html?: string) {
  // Check if SMTP variables exist
  if (!env.SMTP_HOST || !env.SMTP_USER || !env.SMTP_PASS) {
    console.warn('[MAIL SERVICE] Warning: SMTP configuration incomplete. Mocking email delivery.');
    console.log(`[MOCK EMAIL] TO: ${to}`);
    console.log(`[MOCK EMAIL] SUBJECT: ${subject}`);
    console.log(`[MOCK EMAIL] BODY: ${body}`);
    if (html) console.log(`[MOCK EMAIL] HTML: [Omitted Content]`);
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

    console.log(`[MAIL SERVICE] Successfully dispatched email to ${to}`);
  } catch (error) {
    console.error('[MAIL SERVICE] Transmission Failure:', error);
    throw new Error('Failed to dispatch security email.');
  }
}
