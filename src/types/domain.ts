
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
  sms: boolean;
  push: boolean;
  whatsapp: boolean;
  deadlineThresholds: number[]; // e.g. [14, 7, 3, 1]
}

export interface AudioPreferences {
  masterMute: boolean;
  volume: number; // 0 to 1
  enableSent: boolean;
  enableReceived: boolean;
  enableNotifications: boolean;
  enableUrgent: boolean;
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
  audioPreferences: AudioPreferences;
}

// =========================================================================
// NOTIFICATION MESH
// =========================================================================

export type NotificationChannel = 'IN_APP' | 'EMAIL' | 'SMS' | 'PUSH' | 'WHATSAPP';

export type NotificationEvent = 
  | 'PROJECT_CREATED'
  | 'PROJECT_ASSIGNMENT'
  | 'PROJECT_ACTIVATED'
  | 'PROJECT_INITIALIZED'
  | 'PROJECT_STABILIZED'
  | 'BOOKING_SUBMITTED'
  | 'PAYMENT_VERIFIED'
  | 'PAYMENT_RECEIVED'
  | 'AGREEMENT_SENT'
  | 'AGREEMENT_SIGN'
  | 'DEADLINE_ALERT'
  | 'TASK_ASSIGNMENT'
  | 'TASK_REVIEW_DECISION'
  | 'SECURITY_ALERT';

export type NotificationSeverity = 'info' | 'success' | 'warning' | 'critical';

export interface Notification extends BaseEntity {
  type: NotificationEvent;
  title: string;
  message: string;
  recipientUid: string;
  status: 'unread' | 'read';
  severity: NotificationSeverity;
  resource?: string; // e.g. 'projects'
  resourceId?: string;
  channels: NotificationChannel[];
}

export interface NotificationTemplate extends BaseEntity {
  name: NotificationEvent;
  titleTemplate: string;
  messageTemplate: string;
  category: 'OPERATIONAL' | 'FINANCIAL' | 'SECURITY';
  isActive: boolean;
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

export interface InvoiceLineItem {
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface Invoice extends BaseEntity {
  clientId: string;
  projectId?: string;
  amount: number; // Subtotal
  tax: number;
  total: number; // Total with tax
  amountPaid: number;
  balance: number;
  dueDate: string;
  status: InvoiceStatus;
  lineItems: InvoiceLineItem[];
  taxRate: number;
  notes?: string;
  terms?: string;
  paymentId?: string;
  stripeLink?: string;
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
  category?: string;
  cost: number;
  budget: number;
  startDate?: any;
  targetDate?: any;
  actualCompletionDate?: any;
  productionUrl?: string;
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
}

// =========================================================================
// TASK & MISSION MESH
// =========================================================================

export type TaskStatus = 'TODO' | 'READY' | 'IN_PROGRESS' | 'BLOCKED' | 'SUBMITTED' | 'CHANGES_REQUESTED' | 'APPROVED' | 'DONE';
export type TaskPriority = 'LOW' | 'NORMAL' | 'HIGH' | 'CRITICAL' | 'URGENT';
export type TaskReviewState = 'PENDING' | 'APPROVED' | 'CHANGES_REQUESTED';

export interface Task extends BaseEntity {
  projectId: string;
  title: string;
  description: string;
  assignees: string[]; 
  creatorId: string;
  priority: TaskPriority;
  status: TaskStatus;
  startDate?: any;
  dueDate?: any;
  estimatedHours?: number;
  trackedHours?: number;
  dependencies: string[];
  reviewState: TaskReviewState;
  reviewFeedback?: string;
}

export interface TimeEntry extends BaseEntity {
  userId: string;
  taskId: string;
  projectId: string;
  date: string; // YYYY-MM-DD
  totalSeconds: number;
  status: 'RUNNING' | 'IDLE';
  activeStartTime: any | null; 
  isManual: boolean;
  isOvertime: boolean;
  editHistory: any[];
}

// =========================================================================
// AGREEMENT MODULE
// =========================================================================

export type AgreementStatus = 'DRAFT' | 'SENT' | 'VIEWED' | 'SIGNED' | 'DECLINED' | 'COMPLETED' | 'VOID' | 'EXPIRED';

export interface AgreementSections {
  scope: string;
  deliverables: string;
  timeline: string;
  paymentTerms: string;
  revisions: string;
  maintenance: string;
  confidentiality: string;
  ipOwnership: string;
  termination: string;
  serviceTerms: string;
}

export interface AgreementSignature {
  name: string;
  timestamp: any;
  ip?: string;
  userAgent?: string;
  email?: string;
  uid?: string;
  signatureToken: string;
}

export interface AgreementViewEntry {
  timestamp: any;
  ip: string;
  uid?: string;
}

export interface Agreement extends BaseEntity {
  clientId: string;
  projectId: string;
  templateId?: string;
  title: string;
  status: AgreementStatus;
  sections: AgreementSections;
  signatures: {
    client?: AgreementSignature;
    apn?: AgreementSignature;
  };
  viewLog?: AgreementViewEntry[];
}

export interface AgreementTemplate extends BaseEntity {
  name: string;
  type: string;
  description: string;
  defaultSections: AgreementSections;
  isActive: boolean;
}

// =========================================================================
// DOCUMENT CENTER MESH
// =========================================================================

export type DocumentCategory = 
  | 'AGREEMENT' 
  | 'INVOICE' 
  | 'RECEIPT' 
  | 'PROJECT_REPORT' 
  | 'COMPLETION_REPORT' 
  | 'BLUEPRINT' 
  | 'ASSET' 
  | 'OTHER';

export interface Document extends BaseEntity {
  title: string;
  category: DocumentCategory;
  url: string;
  fileName: string;
  mimeType: string;
  size: number;
  projectId?: string;
  clientId: string;
  uploadedBy: string;
  tags: string[];
}

// =========================================================================
// CMS & DEVOPS MESH
// =========================================================================

export interface PortfolioEntry extends BaseEntity {
  projectId: string;
  title: string;
  clientName: string; // Public display name
  description: string; // Summary/Narrative
  serviceId?: string;
  images?: string[];
  desktopPreviewUrl?: string;
  mobilePreviewUrl?: string;
  productionUrl?: string;
  category?: string;
  completionDate?: any;
  isPublic: boolean;
  status: 'draft' | 'published';
  tags?: string[];
}

export type ReviewStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'HIDDEN';

export interface ReviewEntry extends BaseEntity {
  projectId: string;
  clientId: string;
  clientName: string;
  clientRole?: string;
  companyName?: string;
  displayName?: string;
  content: string;
  rating: number;
  isApproved: boolean;
  status: ReviewStatus;
  token?: string;
  consentToPublish?: boolean;
}

export interface DevOpsDomain extends BaseEntity {
  projectId: string;
  domain: string;
  url: string;
  status: 'ACTIVE' | 'INACTIVE';
  healthStatus?: string;
  lastMonitored?: any;
}

export interface AuditEvent extends BaseEntity {
  actorUid: string;
  actorEmail: string;
  action: string;
  resource: string;
  resourceId: string;
  status: 'success' | 'failure';
  metadata: Record<string, any>;
  payload?: any;
}
