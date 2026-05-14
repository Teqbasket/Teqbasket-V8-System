'use server';

import nodemailer from 'nodemailer';

/**
 * @fileOverview High-fidelity Mail Service Node
 * Handles SMTP propagation for the V8 Ecosystem.
 * Optimized for production relay clusters and Gmail.
 */

interface MailPayload {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

/**
 * Verified SMTP Handshake Protocol
 * Tests the connection to the configured relay node.
 */
export async function verifySMTPHandshake() {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;

  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    return { status: 'ERROR', message: 'INCOMPLETE_CREDENTIALS' };
  }

  try {
    const transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: Number(SMTP_PORT) || 587,
      secure: Number(SMTP_PORT) === 465,
      auth: {
        user: SMTP_USER,
        pass: SMTP_PASS,
      },
      tls: {
        rejectUnauthorized: false // Required for cross-region edge propagation
      }
    });

    await transporter.verify();
    return { status: 'SUCCESS', message: 'STABLE_HANDSHAKE' };
  } catch (error: any) {
    console.error('[SMTP_DIAGNOSTIC_FATAL] Handshake rejected:', error);
    return { status: 'FAILURE', message: error.message };
  }
}

export async function propagateMail(payload: MailPayload) {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM } = process.env;

  // Verification node
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    console.warn('[MAIL_MESH_WARNING] SMTP credentials missing. Falling back to Simulated Propagation.');
    console.log(`[SIMULATED_DISPATCH] To: ${payload.to} | Subject: ${payload.subject}`);
    // Simulate latency
    await new Promise(resolve => setTimeout(resolve, 1200));
    return { status: 'SIMULATED', message: 'Mail logged to terminal cluster.' };
  }

  try {
    const transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: Number(SMTP_PORT) || 587,
      secure: Number(SMTP_PORT) === 465,
      auth: {
        user: SMTP_USER,
        pass: SMTP_PASS,
      },
      tls: {
        rejectUnauthorized: false
      }
    });

    const info = await transporter.sendMail({
      from: SMTP_FROM || `"Teqbasket V8 Mesh" <${SMTP_USER}>`,
      to: payload.to,
      subject: payload.subject,
      text: payload.text || payload.html.replace(/<[^>]*>?/gm, ''),
      html: payload.html,
    });

    console.log('[MAIL_MESH_SUCCESS] Message propagated: %s', info.messageId);
    return { status: 'PROPAGATED', messageId: info.messageId };
  } catch (error) {
    console.error('[MAIL_MESH_FATAL] Propagation rejected by tunnel:', error);
    throw new Error('SMTP_TUNNEL_FAILURE');
  }
}
