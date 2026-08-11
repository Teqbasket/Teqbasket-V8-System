import { ApnPermission } from '@/core/security/permissions';
import { APN_ID_TYPE } from './index';

/**
 * APN Business OS - Foundational Entity Mesh
 * Provides common properties for all registry nodes.
 */
export interface BaseEntity {
  id: string; // Internal Firestore ID
  displayId: string; // APN HRID (e.g., APN-PRJ-2025-000001)
  createdAt: any; // Firestore Timestamp
  updatedAt: any; // Firestore Timestamp
  deletedAt?: any; // Soft-delete marker
  isDeleted?: boolean;
  metadata?: Record<string, any>;
}

// =========================================================================
// IDENTITY & ACCESS MESH
// =========================================================================

export type ApnRole = 
  | 'SUPER_ADMIN' | 'OWNER' | 'CEO' | 'CTO' | 'CFO' | 'COO' 
  | 'CORE_TEAM' | 'FINANCE' | 'MARKETING' | 'SUPPORT' | 'CLIENT';

export interface UserProfile extends BaseEntity {
  uid: string;
  email: string;
  displayName?: string;
  photoURL?: string;
  roles: ApnRole[];
  permissions: ApnPermission[];
  status: 'active' | 'away' | 'offline' | 'suspended';
  designation?: string;
  department?: string;
  lastLogin?: any;
  // Security Hardening
  failedAttempts?: number;
  lockedUntil?: any;
  lockReason?: string;
  mfaEnabled?: boolean;
}

export interface Session extends BaseEntity {
  uid: string;
  email: string;
  ip: string;
  userAgent: string;
  device: string;
  browser: string;
  lastActivity: any;
  status: 'active' | 'revoked';
}

// =========================================================================
// CRM & SALES MODULE
// =========================================================================

export interface Client extends BaseEntity {
  name: string;
  industry: string;
  website?: string;
  status: 'active' | 'onboarding' | 'inactive' | 'archived';
  logo?: string;
  primaryContactId?: string;
  totalContractValue?: number;
}

export interface ClientContact extends BaseEntity {
  clientId: string;
  name: string;
  email: string;
  phone?: string;
  position?: string;
  isPrimary: boolean;
}

// =========================================================================
// OPERATIONS MESH
// =========================================================================

export type ProjectStatus = 'discovery' | 'active' | 'on_hold' | 'testing' | 'stabilized' | 'risk_node' | 'completed';

export interface Project extends BaseEntity {
  name: string;
  clientId: string;
  clientName: string;
  description?: string;
  status: ProjectStatus;
  progress: number; // 0-100
  startDate: Date | string;
  endDate?: Date | string;
  leadId: string; // Team member ID
  teamIds: string[];
}

export interface Task extends BaseEntity {
  projectId: string;
  title: string;
  description?: string;
  status: 'todo' | 'in_progress' | 'review' | 'blocked' | 'done';
  priority: 'low' | 'medium' | 'high' | 'critical';
  assignedTo: string;
  dueDate?: Date | string;
  estimatedHours?: number;
  actualHours?: number;
}

// =========================================================================
// FINANCE ENGINE
// =========================================================================

export interface Invoice extends BaseEntity {
  clientId: string;
  projectId?: string;
  amount: number;
  currency: string;
  status: 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled' | 'refunded';
  dueDate: Date | string;
  sentDate?: Date | string;
  paidDate?: Date | string;
  items: InvoiceItem[];
}

export interface InvoiceItem {
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface Payment extends BaseEntity {
  invoiceId?: string;
  clientId: string;
  amount: number;
  currency: string;
  method: 'stripe' | 'bank_transfer' | 'manual';
  status: 'pending' | 'succeeded' | 'failed' | 'refunded';
  transactionId?: string;
}

// =========================================================================
// LEGAL & DOCUMENTATION
// =========================================================================

export interface Agreement extends BaseEntity {
  clientId: string;
  type: 'msa' | 'sow' | 'nda' | 'custom';
  status: 'draft' | 'pending_signature' | 'signed' | 'expired' | 'terminated';
  fileUrl: string;
  signedAt?: Date | string;
  expiresAt?: Date | string;
}

// =========================================================================
// DEVOPS & INFRASTRUCTURE
// =========================================================================

export interface DomainAsset extends BaseEntity {
  domainName: string;
  registrar: string;
  expiryDate: Date | string;
  status: 'active' | 'expiring_soon' | 'expired' | 'transferred';
  autoRenew: boolean;
  clientId?: string; // If managed for a client
}

// =========================================================================
// COMMUNICATION & AUDIT
// =========================================================================

export interface Notification extends BaseEntity {
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  read: boolean;
  link?: string;
  category: 'system' | 'project' | 'finance' | 'security';
}

export interface AuditEvent extends BaseEntity {
  actorUid: string;
  actorEmail: string;
  action: string;
  resource: string;
  resourceId: string;
  status: 'success' | 'failure';
  metadata?: {
    ip?: string;
    userAgent?: string;
    reason?: string;
    [key: string]: any;
  };
  payload?: {
    before?: any;
    after?: any;
  };
}
