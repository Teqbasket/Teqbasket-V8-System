/**
 * APN Business OS - Global Type Registry
 */
import { ApnPermission } from '@/core/security/permissions';

export interface UserProfile {
  uid: string;
  email: string;
  displayName?: string;
  roles: string[];
  permissions: ApnPermission[];
  status: 'active' | 'away' | 'offline';
  designation?: string;
}

export type APN_ID_TYPE = 
  | 'CL' | 'PRJ' | 'TSK' | 'BKG' | 'INV' | 'AGR' | 'PAY' | 'REV' | 'EXP' | 'INC' | 'DOC';
