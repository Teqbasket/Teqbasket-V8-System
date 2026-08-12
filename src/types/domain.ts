import { ApnPermission } from '@/core/security/permissions';

/**
 * APN Business OS - Foundational Entity Mesh
 */
export interface BaseEntity {
  id: string;
  displayId: string;
  createdAt: any;
  updatedAt: any;
  deletedAt?: any;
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
  deadlineThresholds: number[]; 
}

export interface AudioPreferences {
  masterMute: boolean;
  volume: number; 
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
  phone?: string;
  phoneVerified?: boolean;
  mfaEnabled?: boolean;
  identityVerified?: boolean;
  notificationPreferences: NotificationPreferences;
  audioPreferences: AudioPreferences;
}

// =========================================================================
// PROJECT & MISSION MESH
// =========================================================================

export type ProjectStatus = 
  | 'PLANNING' 
  | 'APPROVED' 
  | 'TEAM_ASSIGNMENT'
  | 'READINESS'
  | 'ACTIVE' 
  | 'DEVELOPMENT' 
  | 'TESTING' 
  | 'CLIENT_REVIEW' 
  | 'COMPLETED' 
  | 'DOCUMENTS'
  | 'PORTFOLIO_DRAFT'
  | 'REVIEW_REQUEST'
  | 'MONITORING'
  | 'MAINTENANCE'
  | 'PUBLISHED' 
  | 'ARCHIVED' 
  | 'ON_HOLD' 
  | 'CANCELLED';

export type ProjectHealth = 'GREEN' | 'YELLOW' | 'RED';

export interface Project extends BaseEntity {
  clientId: string;
  title: string;
  description: string;
  cost: number;
  budget: number;
  startDate?: any;
  targetDate?: any;
  actualCompletionDate?: any;
  productionUrl?: string;
  priority: 'LOW' | 'NORMAL' | 'HIGH' | 'CRITICAL' | 'URGENT';
  team: string[]; 
  progress: number; 
  status: ProjectStatus;
  health: ProjectHealth;
}

export type TaskStatus = 'TODO' | 'READY' | 'IN_PROGRESS' | 'BLOCKED' | 'SUBMITTED' | 'CHANGES_REQUESTED' | 'APPROVED' | 'DONE';
export type TaskReviewState = 'PENDING' | 'APPROVED' | 'CHANGES_REQUESTED';

export interface Task extends BaseEntity {
  projectId: string;
  title: string;
  description: string;
  assignees: string[]; 
  priority: 'LOW' | 'NORMAL' | 'HIGH' | 'CRITICAL' | 'URGENT';
  status: TaskStatus;
  reviewState: TaskReviewState;
  reviewFeedback?: string;
  trackedHours?: number;
}

// =========================================================================
// FINANCE & CAPITAL MESH
// =========================================================================

export type InvoiceStatus = 'DRAFT' | 'SENT' | 'PAID' | 'OVERDUE' | 'VOID';

export interface Invoice extends BaseEntity {
  clientId: string;
  projectId?: string;
  amount: number; 
  tax: number;
  total: number; 
  amountPaid: number;
  balance: number;
  dueDate: string;
  status: InvoiceStatus;
  lineItems: any[];
  taxRate: number;
}

export interface FinancialEntry extends BaseEntity {
  amount: number;
  taxAmount: number;
  category: string;
  type: 'INCOME' | 'EXPENSE';
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  clientId?: string;
  projectId?: string;
  invoiceId?: string;
}

// =========================================================================
// INFRASTRUCTURE & DEVOPS MESH
// =========================================================================

export interface DevOpsDomain extends BaseEntity {
  domain: string;
  clientId: string;
  projectId: string;
  expiryDate?: any;
  hostingExpiry?: any;
  monitoringStatus: 'ACTIVE' | 'INACTIVE' | 'ALERT';
  monitoringTelemetry?: any;
}

// =========================================================================
// AUDIT & INTELLIGENCE
// =========================================================================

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

export interface ExecutiveSynthesisMetric {
  current: number;
  previous: number;
  trend: number;
}

export interface ExecutiveSynthesis {
  period: string;
  capital: {
    revenue: ExecutiveSynthesisMetric;
    expenses: ExecutiveSynthesisMetric;
    profit: ExecutiveSynthesisMetric;
    tax: ExecutiveSynthesisMetric;
    paidInvoices: ExecutiveSynthesisMetric;
    outstandingReceivables: ExecutiveSynthesisMetric;
  };
  growth: { newClients: number; delta: number; };
  production: { started: number; completed: number; overdue: number; };
  operations: { totalHours: ExecutiveSynthesisMetric; taskCompletionRate: ExecutiveSynthesisMetric; };
  risks: { renewalRisks: number; websiteIncidents: number; };
  insights: any[];
}

export type ReviewStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'HIDDEN';

export interface NotificationEvent = 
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
  | 'SECURITY_ALERT'
  | 'CHAT_MESSAGE'
  | 'DOMAIN_RENEWAL_ALERT'
  | 'HOSTING_RENEWAL_ALERT'
  | 'EXECUTIVE_MONTHLY_REPORT';
