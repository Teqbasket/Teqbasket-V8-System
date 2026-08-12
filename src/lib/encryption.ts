import 'server-only';
import crypto from 'crypto';
import { env } from '@/core/config/env';

/**
 * APN Secret Management Kernel
 * Clinical AES-256-GCM encryption for server-side credentials.
 */

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 12;
const SALT_LENGTH = 16;
const AUTH_TAG_LENGTH = 16;

/**
 * Encrypts a sensitive string into a clinical transport format.
 */
export function encryptSecret(text: string): string {
  if (!text) return '';
  if (!env.ENCRYPTION_SECRET) {
    console.error('[SECURITY KERNEL] ENCRYPTION_SECRET missing from registry.');
    return '';
  }
  
  const iv = crypto.randomBytes(IV_LENGTH);
  const salt = crypto.randomBytes(SALT_LENGTH);
  const key = crypto.pbkdf2Sync(env.ENCRYPTION_SECRET, salt, 100000, 32, 'sha256');
  
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  const encrypted = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();

  // Format: iv:salt:authTag:encryptedContent
  return [
    iv.toString('hex'),
    salt.toString('hex'),
    authTag.toString('hex'),
    encrypted.toString('hex')
  ].join(':');
}

/**
 * Decrypts a clinical transport string back to its original state.
 */
export function decryptSecret(encryptedData: string): string {
  if (!encryptedData || !env.ENCRYPTION_SECRET) return '';

  const parts = encryptedData.split(':');
  if (parts.length !== 4) return '[CORRUPTED_NODE]';

  const [ivHex, saltHex, authTagHex, contentHex] = parts;
  
  const iv = Buffer.from(ivHex, 'hex');
  const salt = Buffer.from(saltHex, 'hex');
  const authTag = Buffer.from(authTagHex, 'hex');
  const content = Buffer.from(contentHex, 'hex');
  
  const key = crypto.pbkdf2Sync(env.ENCRYPTION_SECRET, salt, 100000, 32, 'sha256');
  
  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(authTag);
  
  try {
    const decrypted = Buffer.concat([decipher.update(content), decipher.final()]);
    return decrypted.toString('utf8');
  } catch (error) {
    console.error('[SECURITY KERNEL] Decryption Failure:', error);
    return '[DECRYPTION_ERROR]';
  }
}
