import crypto from 'crypto';

/**
 * APN OTP Kernel - Secure Email Verification Infrastructure
 */

export const OTP_CONFIG = {
  expiryMinutes: 5,
  tokenLength: 6,
  resendCooldownSeconds: 60,
  maxAttempts: 5,
};

/**
 * Generates a cryptographically secure 6-digit numeric OTP.
 */
export function generateNumericOtp(): string {
  // Use crypto for higher entropy than Math.random()
  return Array.from(crypto.randomBytes(OTP_CONFIG.tokenLength))
    .map((b) => (b % 10).toString())
    .join('');
}

/**
 * Creates a secure SHA-256 hash of an OTP token.
 */
export function hashOtp(otp: string): string {
  return crypto.createHash('sha256').update(otp).digest('hex');
}

/**
 * Checks if a stored OTP has expired.
 */
export function isOtpExpired(createdAt: Date): boolean {
  const now = new Date();
  const expiry = new Date(createdAt.getTime() + OTP_CONFIG.expiryMinutes * 60000);
  return now > expiry;
}
