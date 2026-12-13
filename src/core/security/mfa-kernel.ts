import 'server-only';

import { authenticator } from 'otplib';
import QRCode from 'qrcode';
import crypto from 'crypto';

/**
 * APN MFA Kernel - Standards-based TOTP Infrastructure
 */

export const MFA_CONFIG = {
  issuer: 'APN Business OS',
  recoveryCodeCount: 10,
  recoveryCodeLength: 12,
};

/**
 * Generates a new TOTP secret and recovery codes.
 */
export async function generateMfaSetup(userEmail: string) {
  const secret = authenticator.generateSecret();
  const otpauth = authenticator.keyuri(userEmail, MFA_CONFIG.issuer, secret);
  const qrCodeDataUri = await QRCode.toDataURL(otpauth);
  
  const recoveryCodes = Array.from({ length: MFA_CONFIG.recoveryCodeCount }).map(() => 
    crypto.randomBytes(MFA_CONFIG.recoveryCodeLength / 2).toString('hex').toUpperCase()
  );

  return {
    secret,
    qrCodeDataUri,
    otpauth,
    recoveryCodes,
  };
}

/**
 * Verifies a 6-digit TOTP code.
 */
export function verifyTotpToken(token: string, secret: string): boolean {
  try {
    return authenticator.verify({ token, secret });
  } catch {
    return false;
  }
}

/**
 * Simple hash for recovery codes before storage.
 */
export function hashRecoveryCode(code: string): string {
  return crypto.createHash('sha256').update(code).digest('hex');
}
