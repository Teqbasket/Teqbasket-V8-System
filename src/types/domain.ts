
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
  department?: string;
  phone?: string;
  phoneVerified?: boolean;
  smsOptOut?: boolean;
  lastLogin?: any;
  previousLogin?: any;
  failedAttempts?: number;
  lockedUntil?: any;
  lockReason?: string;
  mfaEnabled?: boolean;
  identityVerified?: boolean;
  notificationPreferences: NotificationPreferences;
  audioPreferences: AudioPreferences;
}

// =========================================================================
// SECURITY & BACKUP MESH
// =========================================================================

export type BackupStatus = 'SUCCESS' | 'FAILED' | 'PENDING' | 'SYNCING';

export interface BackupRegistryNode extends BaseEntity {
  type: 'FULL_ECOSYSTEM' | 'FINANCE_ONLY' | 'IDENTITY_ONLY' | 'ARTIFACTS_ONLY';
  triggeredBy: string;
  status: BackupStatus;
  sizeBytes: number;
  bucketUrl: string;
  integrityHash: string;
  durationMs: number;
  errorLog?: string;
}

// =========================================================================
// AUTOMATION MESH
// =========================================================================

export type AutomationTrigger = 
  | 'PROJECT_CREATED'
  | 'PROJECT_ACTIVATED'
  | 'PROJECT_COMPLETED'
  | 'TASK_ASSIGNED'
  | 'TASK_OVERDUE'
  | 'CLIENT_ACTIVATED'
  | 'INVOICE_DUE'
  | 'PAYMENT_RECEIVED'
  | 'DOMAIN_EXPIRING'
  | 'SSL_EXPIRING'
  | 'REVIEW_RECEIVED';

export type AutomationActionType = 
  | 'CREATE_NOTIFICATION'
  | 'SEND_EMAIL'
  | 'SEND_SMS'
  | 'CREATE_TASK'
  | 'CREATE_DOCUMENT'
  | 'UPDATE_STATUS';

export interface AutomationAction {
  type: AutomationActionType;
  params: Record<string, any>;
}

export interface AutomationRule extends BaseEntity {
  name: string;
  trigger: AutomationTrigger;
  actions: AutomationAction[];
  isActive: boolean;
}

export type AutomationLogStatus = 'SUCCESS' | 'FAILURE' | 'PARTIAL';

export interface AutomationLog extends BaseEntity {
  ruleId: string;
  ruleName: string;
  trigger: AutomationTrigger;
  resource: string;
  resourceId: string;
  startTime: any;
  endTime: any;
  status: AutomationLogStatus;
  retryCount: number;
  errorSummary?: string;
  actionsPerformed: {
    type: AutomationActionType;
    status: 'SUCCESS' | 'FAILURE';
    error?: string;
  }[];
}

// =========================================================================
// SMS MESH
// =========================================================================

export type SmsEvent = 'OTP' | 'TRANSACTIONAL' | 'RENEWAL_REMINDER' | 'PAYMENT_REMINDER' | 'CRITICAL_PROJECT_ALERT' | 'GENERAL_NOTIFICATION';

export interface SmsMessage {
  to: string;
  body: string;
  event: SmsEvent;
  metadata?: Record<string, any>;
}

// =========================================================================
// MAIL MESH (BUSINESS COMMUNICATIONS)
// =========================================================================

export type EmailFolder = 'INBOX' | 'SENT' | 'DRAFTS' | 'ARCHIVE' | 'TRASH';

export interface EmailMessage extends BaseEntity {
  mailboxId: string;
  from: {
    email: string;
    name?: string;
  };
  to: string[];
  cc: string[];
  bcc: string[];
  subject: string;
  body: string;
  folder: EmailFolder;
  isRead: boolean;
  isStarred: boolean;
  hasAttachments: boolean;
  attachments: {
    fileName: string;
    url: string;
    size: number;
    mimeType: string;
  }[];
  threadId?: string;
  replyToId?: string;
  timestamp: any;
  // Association Links
  clientId?: string;
  projectId?: string;
  invoiceId?: string;
  bookingId?: string;
  taskId?: string;
  // Tracking Mesh
  opened?: boolean;
  clicked?: boolean;
  failed?: boolean;
  failureReason?: string;
}

export interface MailHealthStats {
  period: string;
  volume: number;
  delivered: number;
  bounced: number;
  failed: number;
  opened: number;
  clicked: number;
  deliveryRate: number;
  bounceRate: number;
  engagementMesh: {
    openRate: number;
    clickRate: number;
  };
}

// =========================================================================
// NEWSLETTER MESH
// =========================================================================

export type NewsletterSegment = 'SUBSCRIBER' | 'LEAD' | 'ACTIVE_CLIENT' | 'PREVIOUS_CLIENT' | 'CUSTOM';
export type NewsletterStatus = 'active' | 'unsubscribed' | 'bounced';

export interface NewsletterContact extends BaseEntity {
  email: string;
  name: string;
  segment: NewsletterSegment;
  status: NewsletterStatus;
  source: 'signup' | 'crm_sync' | 'manual' | 'import';
  lastEmailedAt?: any;
  unsubscribedAt?: any;
  tags: string[];
}

export interface NewsletterSuppression extends BaseEntity {
  email: string;
  reason: 'unsubscribed' | 'bounced' | 'complaint' | 'manual';
  originalSegment?: NewsletterSegment;
}

export interface NewsletterTemplate extends BaseEntity {
  name: string;
  subject: string;
  htmlContent: string;
  textContent: string;
  category: string;
  isActive: boolean;
}

export type CampaignStatus = 'DRAFT' | 'SCHEDULED' | 'SENDING' | 'COMPLETED' | 'CANCELLED';

export interface NewsletterCampaign extends BaseEntity {
  subject: string;
  mailboxId: string;
  segment: NewsletterSegment;
  templateId: string;
  status: CampaignStatus;
  scheduledAt?: any;
  sentAt?: any;
  metrics: {
    sent: number;
    opened: number;
    clicked: number;
    bounced: number;
  };
}

// =========================================================================
// CHAT MESH
// =========================================================================

export type ChatRoomType = 'DM' | 'GROUP' | 'PROJECT' | 'LEADERSHIP' | 'INTERNAL';

export interface ChatRoom extends BaseEntity {
  type: ChatRoomType;
  participants: string[]; // UIDs
  title?: string;
  projectId?: string;
  isInternalOnly: boolean;
  unreadCounts: Record<string, number>; // UID -> count
  typing: Record<string, boolean>; // UID -> isTyping
  lastMessage?: {
    content: string;
    senderId: string;
    senderName: string;
    timestamp: any;
  };
}

export interface ChatMessage extends BaseEntity {
  roomId: string;
  senderId: string;
  senderName: string;
  content: string;
  type: 'text' | 'system' | 'file';
  fileUrl?: string;
  fileName?: string;
  timestamp: any;
  readBy: string[]; // UIDs
  isPinned?: boolean;
  replyTo?: string; // ID of message being replied to
  reactions?: Record<string, string[]>; // Emoji -> UIDs
  mentions?: string[]; // UIDs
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
  | 'SECURITY_ALERT'
  | 'CHAT_MESSAGE'
  | 'DOMAIN_RENEWAL_ALERT'
  | 'HOSTING_RENEWAL_ALERT'
  | 'EXECUTIVE_MONTHLY_REPORT';

export type NotificationSeverity = 'info' | 'success' | 'warning' | 'critical';

export interface Notification extends BaseEntity {
  type: NotificationEvent;
  title: string;
  message: string;
  recipientUid: string;
  status: 'unread' | 'read';
  severity: NotificationSeverity;
  resource?: string; 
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
  amount: number; 
  tax: number;
  total: number; 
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
  team: string[]; 
  progress: number; 
  blueprint?: string; 
  desktopPreviewUrl?: string;
  mobilePreviewUrl?: string;
  assets: string[]; 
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
  date: string; 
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

export interface MonitoringTelemetry {
  status: 'UP' | 'DOWN' | 'DEGRADED' | 'INITIALIZING';
  lastResponseCode: number;
  lastLatency: number;
  lastChecked: any;
  sslValid: boolean;
  sslExpiry?: any;
  uptimeScore: number;
}

export interface DevOpsDomain extends BaseEntity {
  projectId: string;
  clientId: string;
  domain: string;
  registrar: string;
  purchaseDate?: any;
  expiryDate?: any;
  renewalPrice?: number;
  autoRenew: boolean;
  hostingProvider: string;
  hostingExpiry?: any;
  sslMetadata?: {
    provider: string;
    expiry: any;
    type: string;
  };
  productionUrl: string;
  monitoringStatus: 'ACTIVE' | 'INACTIVE' | 'ALERT';
  monitoringTelemetry?: MonitoringTelemetry;
}

export interface PortfolioEntry extends BaseEntity {
  projectId: string;
  title: string;
  clientName: string; 
  description: string; 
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

// =========================================================================
// REPORTING & INTELLIGENCE MESH
// =========================================================================

export interface ExecutiveSynthesisMetric {
  current: number;
  previous: number;
  trend: number; // percentage
}

export interface ExecutiveInsight {
  label: string;
  statement: string;
  severity: NotificationSeverity;
  category: 'CAPITAL' | 'PRODUCTION' | 'GROWTH' | 'OPERATIONS' | 'RISK';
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
  growth: {
    newClients: number;
    inactiveClients: number;
    delta: number;
  };
  production: {
    started: number;
    completed: number;
    overdue: number;
  };
  operations: {
    totalHours: ExecutiveSynthesisMetric;
    taskCompletionRate: ExecutiveSynthesisMetric;
  };
  risks: {
    renewalRisks: number;
    websiteIncidents: number;
  };
  insights: ExecutiveInsight[];
}
