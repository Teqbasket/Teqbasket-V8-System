/**
 * APN ID Generator Kernel
 * Generates human-readable, unique identifiers for the Business OS ecosystem.
 * Format: APN-[TYPE]-[YEAR]-[6-DIGIT-SERIAL]
 */

export type APN_ID_TYPE = 
  | 'CL'   // Client
  | 'EMP'  // Employee/Staff
  | 'PRJ'  // Project
  | 'TSK'  // Task
  | 'BKG'  // Booking
  | 'INV'  // Invoice
  | 'AGR'  // Agreement
  | 'PAY'  // Payment
  | 'REV'  // Review
  | 'EXP'  // Expense
  | 'INC'  // Income
  | 'DOM'  // Domain
  | 'CSE'  // Case (Support/Incident)
  | 'DOC'; // Document

/**
 * Generates a high-precision human readable ID.
 * In production, the 'serial' should come from a Firestore counter or distributed sequencer.
 */
export function generateAPNId(type: APN_ID_TYPE, serial: number): string {
  const year = new Date().getFullYear();
  const serialStr = serial.toString().padStart(6, '0');
  return `APN-${type}-${year}-${serialStr}`;
}

/**
 * Validates if a string follows the APN HRID format.
 */
export function isValidAPNId(id: string): boolean {
  const regex = /^APN-(CL|EMP|PRJ|TSK|BKG|INV|AGR|PAY|REV|EXP|INC|DOM|CSE|DOC)-\d{4}-\d{6}$/;
  return regex.test(id);
}
