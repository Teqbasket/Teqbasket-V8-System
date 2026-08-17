/**
 * APN Business OS - Global Type Registry
 */
import { ApnPermission } from '@/core/security/permissions';

export * from './domain';

export type APN_ID_TYPE = 
  | 'CL'   // Client
  | 'EMP'  // Employee
  | 'PRJ'  // Project
  | 'TSK'  // Task
  | 'BKG'  // Booking
  | 'INV'  // Invoice
  | 'AGR'  // Agreement
  | 'PAY'  // Payment
  | 'REV'  // Review
  | 'EXP'  // Expense
  | 'INC'  // Income
  | 'DOC'; // Document
