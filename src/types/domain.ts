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
  | 'CORE_TEAM' | 'FINANCE' | 'MARKETING' | 'SUPPORT' | 'CLIENT' | 'EMPLOYEE' | 'COMMENT_USER';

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

export interface SocialLink {
  url: string;
  isVisible: boolean;
}

export interface SocialMesh {
  linkedin?: SocialLink;
  github?: SocialLink;
  facebook?: SocialLink;
  instagram?: SocialLink;
  whatsapp?: SocialLink;
  twitter?: SocialLink;
}

/**
 * PUBLIC PROFILE NODE (staff_members collection)
 * Sanitized subset for global discovery and public pages.
 */
export interface StaffProfile extends BaseEntity {
  uid: string;
  name: string; // Public Display Name
  designation: string; // Public Role
  photoURL?: string;
  bio: string; // Short Public Bio
  shortIntro?: string; // High-fidelity pop-up narrative
  category: 'leadership' | 'core-team' | 'advisory';
  socialMesh: SocialMesh; // Only contains links where isVisible: true
  isPublic: boolean;
  status: 'active' | 'away' | 'offline' | 'suspended';
  displayOrder: number;
}

/**
 * CORE IDENTITY NODE (users collection)
 * Auth linkage and permission mesh.
 */
export interface UserProfile extends BaseEntity {
  uid: string;
  email: string;
  displayName?: string;
  photoURL?: string;
  roles: ApnRole[];
  permissions: ApnPermission[];
  status: 'active' | 'away' | 'offline' | 'suspended' | 'pending_approval' | 'pending_onboarding';
  mfaEnabled?: boolean;
  identityVerified?: boolean;
  notificationPreferences: NotificationPreferences;
  audioPreferences: AudioPreferences;
  failedAttempts?: number;
  lockedUntil?: any;
  lockReason?: string;
  previousLogin?: any;
  lastLogin?: any;
}

// =========================================================================
// CRM & CLIENT MESH
// =========================================================================

export type ClientStatus = 'PLANNED' | 'ACTIVE' | 'INACTIVE' | 'ARCHIVED' | 'PROCESSING' | 'ON_HOLD' | 'COMPLETED' | 'CANCELLED';

export interface ClientContact {
  name: string;
  role: string;
  email: string;
  phone?: string;
  isPrimary: boolean;
}

export interface Client {
  id: string;
  displayId: string;
  name: string; // Liaison name
  company: string;
  publicName?: string; // Public display name for showcase
  logo?: string; // Client logo URL
  email: string;
  phone: string;
  address?: string;
  status: ClientStatus;
  notes?: string;
  internalNotes?: string;
  tags?: string[];
  contacts: ClientContact[];
  createdAt: any;
  updatedAt: any;
  isDeleted?: boolean;
  activatedAt?: any;
  activatedBy?: string;
  invitationToken?: string;
  isApprovedForShowcase?: boolean;
  showcaseApprovedBy?: string;
  showcaseApprovedAt?: any;
}

// =========================================================================
// HUMAN RESOURCES MESH (PRIVATE)
// =========================================================================

export type OnboardingStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';
export type EmploymentType = 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'INTERN';
export type ContractStatus = 'ACTIVE' | 'EXPIRED' | 'RENEWAL_PENDING' | 'TERMINATED';

export interface CompensationData {
  baseSalary: number;
  currency: string;
  payFrequency: 'MONTHLY' | 'BI_WEEKLY' | 'HOURLY';
  bonuses: { amount: number; reason: string; date: any }[];
  equityNodes: { percentage: number; paddingVestingEnd: any }[];
  bankDetails?: string; // Encrypted node
}

/**
 * PRIVATE MASTER PROFILE (hr_employees collection)
 * Authoritative master containing PII and internal data.
 */
export interface HREmployeeProfile extends BaseEntity {
  linkedUserId: string;
  employeeId: string;
  firstName: string;
  lastName: string;
  name: string; // Full Legal Name
  photoURL?: string;
  officialEmail: string; // Private contact
  phone?: string; // Private contact
  department: string;
  role: string; // Internal Job Title
  rank?: string;
  employmentType: EmploymentType;
  startDate: any;
  managerId?: string;
  contractStatus: ContractStatus;
  isActive: boolean;
  onboardingStatus: OnboardingStatus;
  skills: string[];
  bio: string; // Full professional bio
  shortIntro?: string; // Summary for discovery
  compensation: CompensationData; // STRICKLY PRIVATE
  socialMesh?: SocialMesh; // Master list with visibility flags
  leaveBalances: {
    ANNUAL: number;
    SICK: number;
    PERSONAL: number;
    [key: string]: number;
  };
}

export type LeaveType = 'ANNUAL' | 'SICK' | 'PERSONAL' | 'UNPAID' | 'BEREAVEMENT' | 'MATERNITY' | 'PATERNITY';
export type LeaveStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED';

export interface LeaveRequest extends BaseEntity {
  employeeId: string;
  employeeName: string;
  type: LeaveType;
  startDate: any;
  endDate: any;
  totalDays: number;
  reason: string;
  status: LeaveStatus;
  managerId?: string;
  reviewNote?: string;
  reviewedBy?: string;
  reviewedAt?: any;
}

// =========================================================================
// RECRUITMENT MESH
// =========================================================================

export type ApplicationStatus = 'PENDING' | 'REVIEWED' | 'SHORTLISTED' | 'INTERVIEW' | 'REJECTED' | 'HIRED' | 'SELECTED';

export interface ApplicationActivity {
  id: string;
  action: string;
  status: ApplicationStatus;
  timestamp: any;
  actorUid: string;
  actorEmail: string;
  note?: string;
}

export interface JobApplication extends BaseEntity {
  vacancyId: string;
  vacancyTitle: string;
  name: string;
  email: string;
  phone: string;
  location: string;
  workMode: 'REMOTE' | 'HYBRID' | 'IN_PERSON';
  experience: string;
  skills: string[];
  history: string;
  education: string;
  links: {
    portfolio?: string;
    github?: string;
    linkedin?: string;
  };
  resumeUrl: string;
  resumeName: string;
  coverLetter?: string;
  status: ApplicationStatus;
  responses?: Record<string, any>; // Role-specific question answers
  screeningResponses?: Record<string, string>;
  screeningResult?: {
    passed: boolean;
    timestamp: any;
  };
  activity?: ApplicationActivity[];
  consent: {
    dataProcessing: boolean;
    privacyPolicy: boolean;
    timestamp: any;
  };
}

// =========================================================================
// SHIFT SCHEDULING MESH
// =========================================================================

export type ShiftStatus = 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
export type ShiftChangeStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'WITHDRAWN';

export interface Shift extends BaseEntity {
  staffId: string;
  staffName: string;
  date: string; // yyyy-MM-dd
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  breakMinutes: number;
  timezone: string;
  location: string;
  department: string;
  role: string;
  notes?: string;
  status: ShiftStatus;
  isRecurring: boolean;
  recurrenceId?: string;
  color?: string;
}

export interface ShiftChangeRequest extends BaseEntity {
  shiftId: string;
  staffId: string;
  staffName: string;
  type: 'SWAP' | 'TIME_CHANGE' | 'UNAVAILABLE';
  reason: string;
  status: ShiftChangeStatus;
  requestedAt: any;
  adjudicatedBy?: string;
  adjudicatedAt?: any;
  managerNote?: string;
  proposedStartTime?: string;
  proposedEndTime?: string;
  proposedDate?: string;
}

// =========================================================================
// TIME & ATTENDANCE MESH
// =========================================================================

export type TimerStatus = 'RUNNING' | 'IDLE' | 'COMPLETED';
export type TimeEntryType = 'ATTENDANCE' | 'TASK' | 'BREAK';
export type TimesheetStatus = 'DRAFT' | 'SUBMITTED' | 'APPROVED' | 'CHANGES_REQUESTED' | 'REJECTED';

export interface TimeSegment {
  startTime: any;
  endTime?: any;
  durationSeconds?: number;
  ip?: string;
  userAgent?: string;
}

export interface TimeEntry extends BaseEntity {
  userId: string;
  taskId?: string;
  projectId?: string;
  type: TimeEntryType;
  date: string; // yyyy-MM-dd
  totalSeconds: number;
  status: TimerStatus;
  activeStartTime?: any;
  isManual: boolean;
  isOvertime: boolean;
  segments: TimeSegment[];
  editHistory: any[];
}

export interface Timesheet extends BaseEntity {
  userId: string;
  userName: string;
  weekStartDate: string; // yyyy-MM-dd (Monday)
  status: TimesheetStatus;
  totalSeconds: number;
  totalTaskSeconds: number;
  totalBreakSeconds: number;
  submittedAt?: any;
  reviewedBy?: string;
  reviewedAt?: any;
  reviewNote?: string;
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

export interface ProjectShowcaseMetadata {
  tagline?: string;
  technologies?: string[];
  clientLogo?: string;
  publicDisplayName?: string;
  portfolioLink?: string; // Custom URL
  linkType?: 'PRODUCTION_URL' | 'COMPLETION_REPORT' | 'CUSTOM';
  isEnabled: boolean;
  isApproved: boolean;
  approvedBy?: string;
  approvedAt?: any;
  displayOrder: number;
  showcaseProjectId?: string;
}

export type OnboardingChecklistStatus = 'PENDING' | 'COMPLETED';

export interface Project extends BaseEntity {
  clientId: string;
  clientName?: string;
  clientEmail?: string;
  title: string;
  description: string;
  internalNotes?: string;
  image?: string;
  cost: number; // Client Selling Price
  budget: number; // Allocated Budget
  internalEstimatedCost: number; // Internal Estimated Production Cost
  categoryBudgets?: Record<string, number>;
  budgetWarningThreshold?: number; // 0.0 to 1.0
  startDate?: any;
  targetDate?: any;
  actualCompletionDate?: any;
  productionUrl?: string;
  priority: 'LOW' | 'NORMAL' | 'HIGH' | 'CRITICAL' | 'URGENT';
  team: string[]; 
  progress: number; 
  status: ProjectStatus;
  health: ProjectHealth;
  taskStats?: {
    total: number;
    completed: number;
    overdue: number;
    blocked: number;
  };
  showcaseMetadata?: ProjectShowcaseMetadata;
  onboardingChecklist?: Record<string, OnboardingChecklistStatus>;
  requiresLicense?: boolean; // Clinical indicator for software licensing
}

export type TaskStatus = 'TODO' | 'READY' | 'IN_PROGRESS' | 'BLOCKED' | 'SUBMITTED' | 'CHANGES_REQUESTED' | 'APPROVED' | 'DONE';
export type TaskReviewState = 'PENDING' | 'APPROVED' | 'CHANGES_REQUESTED';

export interface ChecklistItem {
  id: string;
  label: string;
  completed: boolean;
  completedBy?: string;
  completedAt?: any;
}

export interface TaskAttachment {
  id: string;
  fileName: string;
  url: string;
  size: number;
  mimeType: string;
  uploadedBy: string;
  uploadedAt: any;
}

export interface TaskComment {
  id: string;
  authorUid: string;
  authorName: string;
  content: string;
  createdAt: any;
  isInternal: boolean;
  fileUrl?: string;
  fileName?: string;
  readBy?: string[];
}

export interface TaskActivity {
  id: string;
  type: string;
  content: string;
  actorUid: string;
  actorName: string;
  createdAt: any;
}

export interface Task extends BaseEntity {
  projectId: string;
  projectTitle?: string;
  clientId: string;
  clientName?: string;
  systemId?: string; // Links to project area/portal
  title: string;
  description: string;
  assignees: string[]; 
  priority: 'LOW' | 'NORMAL' | 'HIGH' | 'CRITICAL' | 'URGENT';
  status: TaskStatus;
  reviewState: TaskReviewState;
  reviewFeedback?: string;
  startDate?: any;
  dueDate?: any;
  estimatedHours: number;
  trackedHours: number;
  checklist: ChecklistItem[];
  attachments: TaskAttachment[];
  internalNotes?: string;
  submissionReport?: string;
  reviewedBy?: string;
  reviewedAt?: any;
}

// =========================================================================
// PROJECT GOVERNANCE & HISTORY
// =========================================================================

export type CaseType = 'BUG' | 'SUPPORT' | 'UPDATE' | 'FEATURE_REQUEST' | 'OTHER';
export type CaseStatus = 'OPEN' | 'IN_PROGRESS' | 'WAITING' | 'RESOLVED' | 'CLOSED';
export type CasePriority = 'LOW' | 'NORMAL' | 'HIGH' | 'CRITICAL';
export type CaseBillingType = 'BILLABLE' | 'WARRANTY' | 'NO_CHARGE';
export type CasePaymentStatus = 'UNPAID' | 'PARTIALLY_PAID' | 'PAID' | 'REFUNDED' | 'NO_CHARGE';

export interface CaseActivity {
  timestamp: any;
  actorUid: string;
  actorEmail: string;
  content: string;
}

export interface ProjectCase extends BaseEntity {
  projectId: string;
  clientId: string;
  title: string;
  type: CaseType;
  description: string;
  expectedBehavior?: string;
  actualBehavior?: string;
  stepsToReproduce?: string;
  reportedAt: any;
  contactDetails?: string;
  assignedStaff: string[];
  priority: CasePriority;
  status: CaseStatus;
  internalNotes?: string;
  resolution?: string;
  resolvedAt?: any;
  relatedVersionId?: string;
  activity: CaseActivity[];
  attachments: { name: string; url: string; size?: number }[];
  
  // Financial Mesh
  billingType: CaseBillingType;
  quoteAmount: number;
  amountPaid: number;
  balanceDue: number;
  currency: string;
  paymentStatus: CasePaymentStatus;
  paymentMethod?: string;
  transactionRef?: string;
  paymentDate?: any;
}

export interface ProjectVersion extends BaseEntity {
  projectId: string;
  versionNumber: string;
  changeLog: string;
  artifactUrl?: string;
  capturedAt: any;
  uploaderUid: string;
  uploaderEmail: string;
  relatedCaseIds: string[];
}

// =========================================================================
// FINANCE & CAPITAL MESH
// =========================================================================

export type InvoiceStatus = 
  | 'PENDING' 
  | 'PROCESSING' 
  | 'PAID' 
  | 'PARTIALLY_PAID' 
  | 'FAILED' 
  | 'REFUNDED' 
  | 'CANCELLED' 
  | 'DRAFT' 
  | 'SENT' 
  | 'VIEWED' 
  | 'OVERDUE' 
  | 'VOID';

export interface InvoiceLineItem {
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface InvoiceSendHistory {
  sentAt: any;
  sentBy: string;
  sentByEmail: string;
  recipient: string;
}

export interface InvoiceEditHistory {
  timestamp: any;
  actorUid: string;
  actorEmail: string;
  summary: string;
}

export interface ManualConfirmationNode {
  confirmedByUid: string;
  confirmedByEmail: string;
  confirmedAt: any;
  reason?: string;
}

export interface Invoice extends BaseEntity {
  clientId: string;
  projectId?: string;
  issueDate: string;
  servicePeriodStart?: string;
  servicePeriodEnd?: string;
  dueDate: string;
  currency: string;
  amount: number; // Subtotal
  discount: number;
  tax: number;
  total: number; 
  amountPaid: number;
  balance: number;
  status: InvoiceStatus;
  lineItems: InvoiceLineItem[];
  taxRate: number;
  notes?: string;
  terms?: string;
  sendHistory?: InvoiceSendHistory[];
  editHistory?: InvoiceEditHistory[];
  stripeSessionId?: string;
  paymentIntentId?: string;
  manualConfirmation?: ManualConfirmationNode;
  viewToken?: string; // High-entropy secure access token
  clientEmail?: string;
}

export interface FinancialAttachment {
  name: string;
  url: string;
  size: number;
  mimeType: string;
  uploadedAt: any;
}

export interface FinancialEntry extends BaseEntity {
  amount: number;
  taxAmount: number;
  category: string;
  purpose?: string;
  vendor?: string;
  date: string; // yyyy-MM-dd
  paymentMethod: string; // e.g. 'Stripe', 'Bank Transfer'
  transactionRef?: string; // e.g. Stripe PaymentIntent ID
  attachments?: FinancialAttachment[];
  type: 'INCOME' | 'EXPENSE';
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  clientId?: string;
  clientEmail?: string;
  projectId?: string;
  invoiceId?: string;
  bookingId?: string; // Quotation link
  notes?: string;
  createdBy: string;
}

// =========================================================================
// DYNAMIC CMS & CONTENT MESH
// =========================================================================

export type ManagedCategory = 'SERVICE' | 'SERVICE_CATEGORY' | 'ADDON' | 'SOLUTION' | 'INDUSTRY' | 'SYSTEM' | 'BLOG' | 'LEGAL' | 'PAYMENT' | 'CUSTOM' | 'PORTFOLIO' | 'PORTFOLIO_PAGE' | 'TECHNOLOGY' | 'REQUIREMENT' | 'PACKAGES' | 'PACKAGE_CATEGORY' | 'FINANCE_CATEGORY' | 'EXPENSE_ITEM' | 'COURSE_CATEGORY' | 'BLOCK' | 'LAYOUT_TEMPLATE' | 'ABOUT' | 'TEAM' | 'SERVICES_PAGE' | 'INDUSTRIES_PAGE' | 'PRICING_PAGE' | 'FAQ' | 'FAQ_CATEGORY' | 'CLIENT_LOGOS' | 'CLIENT_LOGOS_PAGE' | 'VACANCY';
export type ManagedStatus = 'draft' | 'pending_review' | 'approved' | 'published' | 'archived';
export type ToolCategory = 'Frontend' | 'Backend' | 'Database' | 'Cloud' | 'DevOps' | 'Payments' | 'Design' | 'Analytics' | 'Communication' | 'AI';
export type PricingMode = 'AUTO_CONVERSION' | 'MANUAL_COUNTRY';
export type BillingAvailability = 'monthly' | 'yearly' | 'both' | 'one_time' | 'lifetime';

export interface SEOMetadata {
  title: string;
  description: string;
  keywords: string[];
  canonicalUrl?: string;
  ogImage?: string;
  robotsIndex: boolean;
}

export interface ContentPayload {
  html: string;
  css: string;
  jsConfig?: string; // Sanitized JSON config for component behavior
}

export interface FeatureNode {
  title: string;
  desc: string;
  icon: string;
}

export interface PortfolioMetadata {
  shortIntro?: string;
  visitUrl?: string;
  overview?: string;
  projectType?: string;
  projectFocus?: string;
  portfolioCategory?: string; // Detailed Category Label
  challenge?: string;
  solution?: string;
  liveHtml?: string;
  keyFeatures?: FeatureNode[];
  ctaHeading?: string;
  ctaDesc?: string;
  ctaButtonLabel?: string;
  ctaUrl?: string;
  tags?: string[];
  tools?: string[];
  customTools?: string[];
  showcaseProjectId?: string;
}

export interface PackageMetadata {
  serviceCategoryId?: string;
  packageCategoryIds?: string[];
  availableAddOnIds?: string[]; // Technical Linkage
  addOnPriceOverrides?: Record<string, number | string>; // Dedicated Price Mesh
  basePrice?: number | string;
  baseCurrency?: string;
  billingAvailability?: BillingAvailability;
  monthlyPrice?: number | string;
  yearlyPrice?: number | string;
  monthlyDiscount?: number | string;
  yearlyDiscount?: number | string;
  features?: string[];
  yearlyFeatures?: string[];
  isPopular?: boolean;
  showInComparison?: boolean;
  comparisonMetrics?: Record<string, any>;
  ctaText?: string;
  additionalMedia?: string[];
}

export interface RequirementMetadata {
  onboardingKey: string; // business_info, branding_assets, etc.
  instructionalNarrative: string;
  isMandatory: boolean;
  dataType: 'TEXT' | 'FILE' | 'LINK' | 'CREDENTIAL' | 'CHECKBOX';
}

export interface VacancyQuestion {
  id: string;
  label: string;
  type: 'SHORT_TEXT' | 'LONG_TEXT' | 'SINGLE_CHOICE' | 'MULTIPLE_CHOICE' | 'FILE_LINK';
  options?: string[]; // for choices
  helpText?: string;
  required: boolean;
}

export interface ScreeningQuestion {
  id: string;
  label: string;
  type: 'YES_NO' | 'SHORT_TEXT';
  expectedAnswer?: string;
  required: boolean;
  helpText?: string;
}

export interface VacancyMetadata {
  team?: string;
  workMode?: 'REMOTE' | 'IN_PERSON' | 'HYBRID';
  location?: string;
  employmentType?: 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'INTERN';
  shortIntro?: string;
  experienceLevel?: string;
  deadline?: string;
  questions?: VacancyQuestion[];
  screeningQuestions?: ScreeningQuestion[];
}

export interface ManagedContentNode extends BaseEntity {
  title: string;
  slug: string;
  description: string;
  category: ManagedCategory;
  toolCategory?: ToolCategory; // Specific for TECHNOLOGY category
  status: ManagedStatus;
  displayOrder: number;
  icon?: string;
  image?: string;
  websiteUrl?: string; // Specific for TECHNOLOGY/TOOL nodes
  isPublic: boolean; // Granular visibility control
  seo: SEOMetadata;
  body: ContentPayload;
  version: number;
  lastPublishedAt?: any;
  approvedBy?: string;
  approvedByEmail?: string;
  approvedAt?: any;
  metadata: PackageMetadata & RequirementMetadata & PortfolioMetadata & VacancyMetadata & Record<string, any>;
}

export interface ContentVersion extends BaseEntity {
  nodeId: string;
  body: ContentPayload;
  authorUid: string;
  authorEmail: string;
  changeNote?: string;
}

export type HeroAnimationPreset = 
  | 'BRAND_VISUAL'
  | 'NEURAL_MESH'
  | 'LIQUID_BLOB'
  | 'CYBER_GRID'
  | 'ORBITAL_SYNCH'
  | 'DATA_ASCENT'
  | 'V8_ENGINE'
  | 'PRISM_SHIFT'
  | 'RADAR_OVERSIGHT'
  | 'HEX_FLOW'
  | 'COSMIC_DUST'
  | 'ORBITAL_VORTEX'
  | 'SPIRAL_PARTICLE_HELIX'
  | 'APN_ORBIT_RINGS'
  | 'DIGITAL_NETWORK_MESH'
  | 'FLOATING_TECH_PARTICLES'
  | 'NEON_ENERGY_WAVES'
  | 'GLASS_ORB'
  | 'LIGHT_TRAILS'
  | 'ROTATING_HALO'
  | 'DIGITAL_CUBE_FLOW'
  | 'AI_PULSE_CORE'
  | 'NETWORK_NODE_ORBIT'
  | 'CYBER_RIBBON'
  | 'ENERGY_RING_STACK'
  | 'PIXEL_STREAM'
  | 'GLOBAL_CONNECT'
  | 'DIGITAL_SENTINEL'
  | 'QUANTUM_ORBIT'
  | 'MATRIX_GRID'
  | 'STAR_STREAKS'
  | 'PULSE_RADAR'
  | 'FLOATING_LAYERS'
  | 'HEX_SHIELD'
  | 'DATA_RAIN'
  | 'LIQUID_METAL'
  | 'GEOMETRIC_CORE'
  | 'WAVE_INTERFERENCE'
  | 'ENGINE_V8'
  | 'SATELLITE_SWARM'
  | 'FIBER_OPTIC'
  | 'CIRCUIT_PATH'
  | 'HOLOGRAM_HUD'
  | 'SONAR_SCAN'
  | 'PARTICLE_STORM'
  | 'NEURAL_DATA_SPHERE'
  | 'KINETIC_TECH_DOME' | 'ORBITAL_CIRCUIT_NODE' | 'SYNAPTIC_ARRAY_MESH' | 'GLOBAL_TELEMETRY_ORB' | 'CUSTOM_CANVAS';

export interface HeroAnimationPresetConfig {
  id: HeroAnimationPreset;
  name: string;
  description: string;
  enabled: boolean;
  type: 'CSS' | 'SVG' | 'CANVAS';
  previewAsset: string; // Icon identifier
  desktopEnabled: boolean;
  mobileEnabled: boolean;
  defaultSpeed: number;
  defaultIntensity: number;
  supportsLogo: boolean;
  supportsParticles: boolean;
  supportsGlow: boolean;
}

export interface AssistantOrbitConfig {
  assistantSvg?: string;
  fallbackImageUrl?: string;
  assistantSize: number; // 0.1 to 2.0 scale
  orbitSpeed: number; // 0.1 to 2.0 scale
  orbitRadius: number;
  isVisible: boolean;
  title: string;
  subtitle: string;
}

// =========================================================================
// EDUCATIONAL MESH (E-Learning)
// =========================================================================

export interface Course extends BaseEntity {
  title: string;
  slug: string;
  description: string;
  thumbnail?: string;
  categoryId: string; // Forensically linked to COURSE_CATEGORY ManagedContentNode
  instructorIds: string[];
  status: 'draft' | 'published' | 'archived';
  price: number;
  level: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'EXPERT';
  durationMinutes: number;
  enrollmentCount: number;
  lessons: { title: string; duration: number; videoUrl: string }[];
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

export interface MediaFolder extends BaseEntity {
  name: string;
  parentId: string | null; // null for root
  path: string; // e.g. "/Root/Designs"
  itemCount: number;
}

export type MediaPermission = {
  view: boolean;
  download: boolean;
};

export interface MediaAsset extends BaseEntity {
  fileName: string;
  storedName?: string;
  storagePath: string;
  url: string;
  mimeType: string;
  size: number;
  provider: string;
  storageAccountId?: string;
  uploadedBy: string;
  ownerId: string;
  folderId: string | null;
  altText?: string;
  category?: string;
  isPublic: boolean;
  authorizedPermissions?: Record<string, MediaPermission>; // uid mapping to permissions
}

// =========================================================================
// AUTOMATION & LOGIC
// =========================================================================

export type AutomationTrigger = 
  | "PROJECT_CREATED" 
  | "PROJECT_ACTIVATED" 
  | "PROJECT_COMPLETED" 
  | "TASK_ASSIGNED" 
  | "TASK_OVERDUE" 
  | "CLIENT_ACTIVATED" 
  | "INVOICE_DUE" 
  | "PAYMENT_RECEIVED" 
  | "DOMAIN_EXPIRING" 
  | "SSL_EXPIRING" 
  | "REVIEW_RECEIVED"
  | "CLIENT_STATUS_CHANGE"
  | "TAG_ADDED";

export type AutomationActionType = "CREATE_NOTIFICATION" | "SEND_EMAIL" | "SEND_SMS" | "CREATE_TASK" | "CREATE_DOCUMENT" | "UPDATE_STATUS";

export interface AutomationAction {
  type: AutomationActionType;
  params: Record<string, any>;
}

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

export type AutomationLogStatus = 'SUCCESS' | 'PARTIAL' | 'FAILURE';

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
  growth: { newClients: number; delta: number; inactiveClients: number; };
  production: { started: number; completed: number; overdue: number; };
  operations: { totalHours: ExecutiveSynthesisMetric; taskCompletionRate: ExecutiveSynthesisMetric; };
  risks: { renewalRisks: number; websiteIncidents: number; };
  insights: ExecutiveInsight[];
}

export interface ExecutiveInsight {
  label: string;
  statement: string;
  severity: 'success' | 'warning' | 'critical' | 'info';
  category: 'CAPITAL' | 'GROWTH' | 'PRODUCTION' | 'OPERATIONS' | 'RISK';
}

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
  | 'EXECUTIVE_MONTHLY_REPORT'
  | 'LEAVE_REQUESTED'
  | 'LEAVE_APPROVED'
  | 'LEAVE_REJECTED'
  | 'REMINDER_ALERT'
  | 'ONBOARDING_NODE_COMPLETED'
  | 'NEW_EMAIL_RECEIVED'
  | 'SHIFT_ASSIGNED'
  | 'SHIFT_CHANGE_REQUESTED'
  | 'SHIFT_CHANGE_DECISION'
  | 'APPOINTMENT_CONFIRMED'
  | 'APPOINTMENT_UPDATED'
  | 'APPOINTMENT_CANCELLED';

export type NotificationChannel = 'EMAIL' | 'IN_APP' | 'SMS';
export type NotificationChannelStatus = 'active' | 'inactive';
export type NotificationChannelStatusUpdateType = 'active' | 'inactive';
export type NotificationSeverity = 'info' | 'success' | 'warning' | 'critical';

export type ChatRoomType = 'PROJECT' | 'INTERNAL' | 'DM' | 'LEADERSHIP' | 'GLOBAL' | 'VISITOR';

export type EmailFolder = 'INBOX' | 'SENT' | 'DRAFTS' | 'ARCHIVE' | 'SPAM' | 'TRASH';

export interface EmailMessage extends BaseEntity {
  mailboxId: string;
  messageId: string; // IMAP Message-ID
  from: { email: string; name: string };
  to: string[];
  cc: string[];
  bcc: string[];
  subject: string;
  body: string;
  folder: EmailFolder;
  isRead: boolean;
  isStarred: boolean;
  hasAttachments: boolean;
  attachments: { fileName: string; size: number; url: string }[];
  timestamp: any;
  clientId?: string;
  projectId?: string;
  invoiceId?: string;
  imapUid?: number;
}

// =========================================================================
// REMINDERS & RECURRENCE MESH
// =========================================================================

export type RecurrenceFrequency = 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY' | 'CUSTOM';
export type ReminderStatus = 'PENDING' | 'COMPLETED' | 'CANCELLED' | 'SNOOZED';

export interface RecurrenceRule {
  frequency: RecurrenceFrequency;
  interval: number;
  daysOfWeek?: number[]; // 0-6
  dayOfMonth?: number;
  monthOfYear?: number;
  endDate?: any;
  count?: number;
}

export interface Reminder extends BaseEntity {
  userId: string;
  title: string;
  description: string;
  scheduledTime: any;
  status: ReminderStatus;
  type: 'ONE_TIME' | 'RECURRING';
  recurrence?: RecurrenceRule;
  name: string;
  email: string;
  nextOccurrence?: any;
  parentId?: string; // ID of the series master
  isSeriesMaster: boolean;
  channels: NotificationChannel[];
  snoozedUntil?: any;
  lastDispatchedAt?: any;
  completedAt?: any;
  instanceIndex?: number;
  participants: string[];
  clientId?: string;
  projectId?: string;
  visibility: 'INTERNAL' | 'PUBLIC';
}

export type ReviewStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'HIDDEN';

export type NewsletterSegment = 'SUBSCRIBER' | 'LEAD' | 'ACTIVE_CLIENT' | 'PREVIOUS_CLIENT' | 'SUSPENDED_LEAD' | 'LEAD_GEN' | 'CUSTOM';
export type NewsletterStatus = 'active' | 'unsubscribed' | 'bounced';

export interface NewsletterContact extends BaseEntity {
  email: string;
  name: string;
  segment: NewsletterSegment;
  status: NewsletterStatus;
  tags: string[];
  source: string;
  notes: string;
}

export interface NewsletterTemplate extends BaseEntity {
  name: string;
  subject: string;
  htmlContent: string;
  textContent: string;
  category: string;
  isActive: boolean;
}

export type CampaignStatus = 'DRAFTS' | 'SCHEDULED' | 'SENDING' | 'COMPLETED' | 'CANCELLED';
export type AudienceSelectionType = 'ALL' | 'SEGMENT' | 'TAGS' | 'INDIVIDUAL' | 'SMART';

export interface AudienceConfig {
  type: AudienceSelectionType;
  segment?: NewsletterSegment;
  tags?: string[];
  contactEmails?: string[];
  source?: string;
}

export interface NewsletterCampaign extends BaseEntity {
  name: string;
  subject: string;
  previewText?: string;
  mailboxId: string;
  audience: AudienceConfig;
  templateId: string;
  status: CampaignStatus;
  sentAt?: any;
  scheduledAt?: any;
  timezone?: string;
  createdBy?: string;
  createdByEmail?: string;
  metrics: {
    sent: number;
    opened: number;
    clicked: number;
    bounced: number;
    failed: number;
    queued: number;
    unsubscribed: number;
    complaints: number;
    permanentFailures: number;
    transientFailures: number;
  };
}

export interface NewsletterAutomation extends BaseEntity {
  name: string;
  trigger: AutomationTrigger;
  templateId: string;
  mailboxId: string;
  isActive: boolean;
  conditions: {
    tag?: string;
    clientStatus?: string;
  };
  cooldownHours: number;
  maxSendsPerContact: number;
}

export interface NewsletterAutomationLog extends BaseEntity {
  automationId: string;
  email: string;
  lastSentAt: any;
  sendCount: number;
  lastError: string | null;
}

// =========================================================================
// LICENSE & ENTITLEMENT MESH
// =========================================================================

export type LicenseType = 'monthly' | 'yearly' | 'one_time' | 'lifetime';

export interface ProductLicenseMapping {
  businessOsProductId: string; // The Database ID for the product.
  licensePlatformProductId: string; // The external ID in the License Platform.
  productName: string;
  licenseRequired: boolean;
  defaultLicenseType: LicenseType;
  defaultPlan: string;
  allowedLicenseTypes: LicenseType[];
  active: boolean;
  supportDurationMonths?: number;
  updatesDurationMonths?: number;
}

export type EntitlementStatus = 'pending' | 'ready' | 'synced' | 'cancelled';
export type EntitlementSyncStatus = 'not_sent' | 'sending' | 'synced' | 'failed';

export interface PurchaseEntitlement extends BaseEntity {
  orderId: string; // Ref to bookingId or invoiceId
  projectId?: string;
  customerId: string;
  customerEmail: string;
  productId: string; // businessOsProductId
  licensePlatformProductId: string;
  productName: string;
  paymentId?: string; // paymentIntentId or similar
  paymentMethod: string;
  paymentStatus: string;
  amountPaid: number;
  currency: string;
  licenseType: LicenseType;
  plan: string;
  billingPeriod: string;
  purchaseDate: any;
  renewalDate?: any;
  expiryDate?: any;
  licenseExpiry?: any; // Specific functional access expiry
  supportExpiry?: any; // Technical support availability terminus
  updatesExpiry?: any; // Update eligibility terminus
  status: EntitlementStatus;
  syncStatus: EntitlementSyncStatus;
  internalReferenceToken: string; // Secure handshake node
  licensePlatformReferenceId?: string;
  createdBy: string;
  lastSyncAt?: any;
  lastSyncError?: string | null;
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
// APN_PROJECT_MEMORY
// =========================================================================

export type AppointmentType = 'ONE_ON_ONE' | 'TEAM_MEETING' | 'CLIENT_SYNC' | 'INTERNAL_REVIEW' | 'OTHER';
export type AppointmentStatus = 'SCHEDULED' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW' | 'RESCHEDULED';

export interface AppointmentChangeNode {
  timestamp: any;
  actorUid: string;
  actorEmail: string;
  changes: string;
}

export interface TeamAppointment extends BaseEntity {
  title: string;
  description: string;
  startTime: any;
  endTime: any;
  organizerId: string;
  participantIds: string[];
  location: string;
  type: AppointmentType;
  status: AppointmentStatus;
  clientName?: string;
  clientEmail?: string;
  clientPhone?: string;
  timezone?: string;
  meetingNotes?: string;
  nextSteps?: string;
  convertedProjectId?: string;
  notificationStatus?: Record<string, { status: 'PENDING' | 'SENT' | 'FAILED'; lastError?: string; sentAt?: any }>;
  changeHistory?: AppointmentChangeNode[];
}

export type SmsEvent = 'OTP' | 'TRANSACTIONAL' | 'RENEWAL_REMINDER' | 'PAYMENT_REMINDER' | 'CRITICAL_PROJECT_ALERT' | 'GENERAL_NOTIFICATION' | 'APPOINTMENT_CONFIRMED' | 'APPOINTMENT_UPDATED' | 'APPOINTMENT_CANCELLED';

export interface SmsMessage {
  to: string;
  body: string;
  event: SmsEvent;
  metadata?: Record<string, any>;
}
