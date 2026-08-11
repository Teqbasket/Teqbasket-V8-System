
import { ApnPermission } from '@/core/security/permissions';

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

export interface NotificationPreferences {
  email: boolean;
  inApp: boolean;
  deadlineThresholds: number[]; // e.g. [14, 7, 3, 1]
}

export interface UserProfile extends BaseEntity {
  uid: string;
  email: string;
  displayName?: string;
  photoURL?: string;
  roles: ApnRole[];
  permissions: ApnPermission[];
  status: 'active' | 'away' | 'offline' | 'suspended' | 'pending_approval' | 'pending_onboarding';
  designation?: string;
  department?: string;
  lastLogin?: any;
  // Security Hardening
  failedAttempts?: number;
  lockedUntil?: any;
  lockReason?: string;
  mfaEnabled?: boolean;
  identityVerified?: boolean;
  notificationPreferences: NotificationPreferences;
}

export interface StaffMember extends BaseEntity {
  uid: string;
  email: string;
  name: string;
  designation: string;
  category: 'leadership' | 'core-team' | 'advisory';
  photoURL?: string;
  bio?: string;
  socialLinks?: {
    linkedin?: string;
    twitter?: string;
    github?: string;
  };
  displayOrder: number;
  isPublic: boolean;
  status: 'active' | 'suspended' | 'pending_approval';
  roles: string[];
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

export interface IdentityVerification extends BaseEntity {
  uid: string;
  email: string;
  status: 'pending' | 'verifying' | 'approved' | 'rejected' | 'expired';
  consentGiven: boolean;
  consentTimestamp: any;
  documentType: 'passport' | 'drivers_license' | 'national_id';
  documentUrl: string; // Encrypted/Restricted storage link
  selfieUrl?: string;
  providerReference?: string;
  reviewNote?: string;
  reviewedBy?: string;
  reviewedAt?: any;
  expiresAt?: any;
}

// =========================================================================
// CRM & SALES MODULE
// =========================================================================

export type ClientStatus = 'PLANNED' | 'ACTIVE' | 'INACTIVE' | 'ARCHIVED';

export interface ClientContact {
  name: string;
  email: string;
  phone: string;
  role: string;
}

export interface Client extends BaseEntity {
  name: string;
  company: string;
  email: string;
  phone: string;
  address?: string;
  contacts: ClientContact[];
  notes?: string;
  status: ClientStatus;
  createdBy: string;
  tags: string[];
  followUpDate?: string;
  internalNotes?: string;
}

export type BookingStatus = 
  | 'DRAFT' 
  | 'SUBMITTED' 
  | 'UNDER_REVIEW' 
  | 'QUOTED' 
  | 'ACCEPTED' 
  | 'REJECTED' 
  | 'CONVERTED';

export interface Booking extends BaseEntity {
  clientId?: string;
  serviceId?: string;
  status: BookingStatus;
  title: string;
  description: string;
  requestedDate: any;
  quoteAmount?: number;
  currency: string;
  notes?: string;
  internalNotes?: string;
  // Financial Mesh
  advancePayment?: boolean;
  paymentStatus?: 'pending' | 'succeeded' | 'failed';
  stripeSessionId?: string;
  email: string;
  name: string;
  company?: string;
}

// =========================================================================
// FINANCE MODULE
// =========================================================================

export type FinancialStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED';

export interface FinancialEntry extends BaseEntity {
  amount: number;
  currency: string;
  category: string;
  date: string;
  description: string;
  status: FinancialStatus;
  taxAmount: number;
  taxRate?: number;
  type: 'INCOME' | 'EXPENSE';
  paymentMethod?: string;
  projectId?: string;
  attachments?: string[];
  notes?: string;
  createdBy: string;
  approvedBy?: string;
  approvedAt?: any;
}

export type InvoiceStatus = 'DRAFT' | 'SENT' | 'PAID' | 'OVERDUE' | 'VOID';

export interface Invoice extends BaseEntity {
  clientId: string;
  projectId?: string;
  amount: number;
  tax: number;
  total: number;
  dueDate: string;
  status: InvoiceStatus;
  notes?: string;
  paymentId?: string;
}

// =========================================================================
// PROJECT & PRODUCTION MESH
// =========================================================================

export type ProjectStatus = 
  | 'PLANNING' 
  | 'APPROVED' 
  | 'ACTIVE' 
  | 'DEVELOPMENT' 
  | 'TESTING' 
  | 'CLIENT_REVIEW' 
  | 'COMPLETED' 
  | 'PUBLISHED' 
  | 'ARCHIVED' 
  | 'ON_HOLD' 
  | 'CANCELLED';

export type ProjectHealth = 'GREEN' | 'YELLOW' | 'RED';

export interface ProjectTaskStats {
  total: number;
  completed: number;
  blocked: number;
  overdue: number;
}

export interface Project extends BaseEntity {
  clientId: string;
  title: string;
  description: string;
  serviceId?: string;
  packageId?: string;
  cost: number;
  budget: number;
  startDate?: any;
  targetDate?: any;
  actualCompletionDate?: any;
  priority: 'LOW' | 'NORMAL' | 'HIGH' | 'CRITICAL' | 'URGENT';
  team: string[]; // Array of Staff Member UIDs
  progress: number; // 0-100
  blueprint?: string; // Narrative/Technical details
  desktopPreviewUrl?: string;
  mobilePreviewUrl?: string;
  assets: string[]; // Array of media mesh URLs
  internalNotes?: string;
  clientNotes?: string;
  status: ProjectStatus;
  health: ProjectHealth;
  taskStats?: ProjectTaskStats;
  lastDeadlineNotificationMilestone?: number; // Days remaining at last notification
}

// =========================================================================
// TASK & MISSION MESH
// =========================================================================

export type TaskStatus = 'TODO' | 'READY' | 'IN_PROGRESS' | 'BLOCKED' | 'SUBMITTED' | 'CHANGES_REQUESTED' | 'APPROVED' | 'DONE';
export type TaskPriority = 'LOW' | 'NORMAL' | 'HIGH' | 'CRITICAL' | 'URGENT';
export type TaskReviewState = 'PENDING' | 'APPROVED' | 'CHANGES_REQUESTED';

export interface TaskComment {
  id: string;
  authorId: string;
  content: string;
  createdAt: any;
}

export interface TaskAttachment {
  name: string;
  url: string;
  type: string;
  size: number;
}

export interface Task extends BaseEntity {
  projectId: string;
  title: string;
  description: string;
  assignees: string[]; // Array of personnel UIDs
  creatorId: string;
  priority: TaskPriority;
  status: TaskStatus;
  startDate?: any;
  dueDate?: any;
  estimatedHours?: number;
  trackedHours?: number;
  dependencies: string[]; // Array of Task IDs
  attachments: TaskAttachment[];
  comments: TaskComment[];
  reviewState: TaskReviewState;
}

// =========================================================================
// TIME & TELEMETRY MESH
// =========================================================================

export type TimeEntryStatus = 'RUNNING' | 'PAUSED' | 'IDLE' | 'COMPLETED';

export interface TimeEntryAuditLog {
  timestamp: any;
  actorUid: string;
  oldSeconds: number;
  newSeconds: number;
  reason: string;
}

export interface TimeEntry extends BaseEntity {
  userId: string;
  taskId: string;
  projectId: string;
  date: string; // YYYY-MM-DD
  totalSeconds: number;
  status: 'RUNNING' | 'IDLE';
  activeStartTime: any | null; // Firestore Timestamp
  isManual: boolean;
  isOvertime: boolean;
  notes?: string;
  editHistory: TimeEntryAuditLog[];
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

export interface SecurityEvent extends BaseEntity {
  type: string;
  email: string;
  uid?: string;
  ip?: string;
  userAgent?: string;
  reason?: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
}
