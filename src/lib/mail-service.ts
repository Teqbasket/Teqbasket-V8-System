
'use server';

import nodemailer from 'nodemailer';

/**
 * @fileOverview High-fidelity Mail Service Node
 * Handles SMTP propagation for the V8 Ecosystem.
 * Optimized for Gmail (smtp.gmail.com) and secure relay clusters.
 * Automatically falls back to simulation mode if credentials are not identified.
 */

interface MailPayload {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export async function propagateMail(payload: MailPayload) {
  // Recommendation for Gmail: Use an "App Password" if 2FA is enabled.
  // Required Env Vars: SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS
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
        rejectUnauthorized: false // Required for some planetary edge nodes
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
