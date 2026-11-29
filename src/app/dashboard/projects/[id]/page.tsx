'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
  Activity,
  AlertCircle,
  ArrowLeft, 
  ArrowUpRight,
  AtSign,
  BadgeCheck,
  Banknote,
  BarChart3,
  Bell,
  Binary,
  Box,
  Briefcase, 
  Building2,
  Calculator,
  Calendar,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  Clock,
  Cloud,
  Code,
  Cpu,
  CreditCard,
  Download,
  DollarSign,
  Edit3, 
  ExternalLink,
  Eye,
  EyeOff,
  File as FileIcon,
  FileCheck2,
  FileEdit,
  FileSearch2,
  FileText,
  Filter,
  Globe,
  Hammer,
  History,
  ImageIcon,
  Inbox,
  Info,
  Layers,
  Layout,
  LayoutGrid,
  Lock,
  Loader2, 
  Mail, 
  Megaphone,
  MessageSquare,
  Monitor,
  MonitorCheck,
  MoreVertical,
  Palette,
  Paperclip,
  Pause,
  PieChart,
  Play,
  Plus,
  PlusCircle,
  RefreshCcw,
  Rocket,
  RotateCcw,
  Save,
  Scale,
  Search,
  SearchCode,
  Send,
  SendHorizontal,
  Settings,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  ShoppingCart,
  Square,
  Star,
  StopCircle,
  Target,
  ThumbsDown,
  ThumbsUp,
  Timer,
  TrendingDown,
  TrendingUp,
  TriangleAlert,
  Upload,
  User, 
  UserPlus,
  Users,
  X,
  XCircle,
  Zap,
  Gavel,
  History as HistoryIcon,
  Tag
} from 'lucide-react';
import { useDocMesh, useQueryMesh } from '@/hooks/use-db-client';
import { collection, query, orderBy, onSnapshot, doc, updateDoc, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/core/firebase/client';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription, 
  DialogFooter
} from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, SelectGroup, SelectLabel } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Checkbox } from '@/components/ui/checkbox';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { EmptyState } from '@/components/shared/empty-state';
import { GlassCard } from '@/components/shared/glass';
import { ProjectHealthIndicator } from '@/components/shared/project-health-indicator';
import { cn } from '@/lib/utils';
import { format, isBefore, startOfToday } from 'date-fns';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { useAudio } from '@/hooks/use-audio';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { completeProjectNode, updateProjectShowcase, publishProjectNode, updateProjectTeam } from '@/app/actions/project-management';
import { 
  createTaskNode, 
  submitTaskForReview, 
  reviewTaskDecision, 
  toggleChecklistItem, 
  addTaskComment,
  markTaskCommentsRead
} from '@/app/actions/task-management';
import { startTimer, pauseTimer } from '@/app/actions/time-tracking';
import { retryEntitlementSyncAction } from '@/app/actions/license-ops';
import { propagateMediaToRemote, verifyAndResolveAssetNode } from '@/app/actions/media-ops';
import { normalizeStorageUrl } from '@/lib/media-utils';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { stabilizeProjectCase, stabilizeProjectVersion, purgeProjectCase, addCaseActivity } from '@/app/actions/project-history-ops';
import Link from 'next/link';

const lifecycleNodes = [
  { id: 'PLANNING', label: 'Planning', icon: Target },
  { id: 'APPROVED', label: 'Approval', icon: Target },
  { id: 'TEAM_ASSIGNMENT', label: 'Team', icon: Target },
  { id: 'READINESS', label: 'Readiness', icon: ClipboardCheck },
  { id: 'ACTIVE', label: 'Activation', icon: Zap },
  { id: 'DEVELOPMENT', label: 'Development', icon: Hammer },
  { id: 'TESTING', label: 'Testing', icon: Monitor },
  { id: 'CLIENT_REVIEW', label: 'Review', icon: MessageSquare },
  { id: 'COMPLETED', label: 'Completion', icon: CheckCircle2 },
  { id: 'DOCUMENTS', label: 'Documents', icon: FileText },
  { id: 'PORTFOLIO_DRAFT', label: 'Portfolio', icon: Layout },
  { id: 'REVIEW_REQUEST', label: 'Feedback', icon: Star },
  { id: 'MONITORING', label: 'DevOps', icon: Activity },
  { id: 'MAINTENANCE', label: 'Maintenance', icon: Settings },
];

const TASK_STATUS_OPTIONS = ['TODO', 'READY', 'IN_PROGRESS', 'BLOCKED'];
const TASK_PRIORITY_OPTIONS = [
  { id: 'LOW', label: 'Low' },
  { id: 'NORMAL', label: 'Medium' },
  { id: 'HIGH', label: 'High' },
  { id: 'URGENT', label: 'Urgent' },
  { id: 'CRITICAL', label: 'Critical' }
];

const CASE_TYPE_OPTIONS = [
  { id: 'BUG', label: 'Bug / Error' },
  { id: 'SUPPORT', label: 'Support Request' },
  { id: 'UPDATE', label: 'Update Request' },
  { id: 'FEATURE_REQUEST', label: 'Feature Request' },
  { id: 'OTHER', label: 'Other' }
];

const CASE_STATUS_OPTIONS = [
  { id: 'OPEN', label: 'Open' },
  { id: 'IN_PROGRESS', label: 'In Progress' },
  { id: 'WAITING', label: 'Waiting' },
  { id: 'RESOLVED', label: 'Resolved' },
  { id: 'CLOSED', label: 'Closed' }
];

const CASE_BILLING_OPTIONS = [
  { id: 'BILLABLE', label: 'Billable' },
  { id: 'WARRANTY', label: 'Warranty (Free)' },
  { id: 'NO_CHARGE', label: 'No Charge' }
];

const CASE_PAYMENT_STATUSES = ['UNPAID', 'PARTIALLY_PAID', 'PAID', 'REFUNDED', 'NO_CHARGE'];

const ICON_MAP: Record<string, any> = {
  Globe, Smartphone, BarChart3, Monitor, LayoutGrid, Cloud, ShoppingCart, 
  Palette, Search, RefreshCcw, ShieldCheck, Megaphone, Cpu, Layers, 
  MessageSquare, FileText, Zap, Target, Code, Binary, Briefcase
};

const PROJECT_STATUSES = [
  'PLANNING', 'APPROVED', 'TEAM_ASSIGNMENT', 'READINESS', 'ACTIVE', 
  'DEVELOPMENT', 'TESTING', 'CLIENT_REVIEW', 'COMPLETED', 'PUBLISHED',
  'ARCHIVED', 'ON_HOLD', 'CANCELLED'
];

/**
 * APN Project Detail Node - STABILIZED v14.1
 * Orchestrates project lifecycles with authoritative partner linking and legal gates.
 * FIXED: Renamed File icon import to FileIcon to resolve global constructor conflict.
 */
export default function ProjectDetailNode() {
  const params = useParams();
  const id = params?.id as string;
  const router = useRouter();
  const { user } = useUser();
  const { toast } = useToast();
  const { triggerSound } = useAudio();
  const { profile, hasPermission, isLoaded: permissionsLoaded } = usePermissions();
  const chatScrollRef = useRef<HTMLDivElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const attachmentInputRef = useRef<HTMLInputElement>(null);
  const projectDocInputRef = useRef<HTMLInputElement>(null);
  const versionArtifactInputRef = useRef<HTMLInputElement>(null);
  
  const [activeTab, setActiveTab] = useState('overview');
  const [isCompletionDialogOpen, setIsCompletionDialogOpen] = useState(false);
  const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false);
  const [isTaskDetailOpen, setIsTaskDetailOpen] = useState(false);
  const [isProjectDocDialogOpen, setIsProjectDocDialogOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState<string | boolean>(false);
  const [timerLoading, setTimerLoading] = useState(false);
  
  const [uploadProgress, setUploadProgress] = useState(0);

  const [productionUrl, setProductionUrl] = useState('');
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const [taskComments, setTaskComments] = useState<any[]>([]);
  const [newComment, setNewComment] = useState('');
  const [isInternalComment, setIsInternalComment] = useState(true);

  const [projectDocForm, setProjectDocForm] = useState({ title: '', category: 'OTHER' });

  const [showcaseForm, setShowcaseForm] = useState({
    publicDisplayName: '',
    clientLogo: '',
    tagline: '',
    portfolioLink: '',
    linkType: 'PRODUCTION_URL' as any,
    isEnabled: false,
    isApproved: false,
    displayOrder: 0,
    technologies: [] as string[]
  });

  // --- PROJECT HISTORY MESH STATE ---
  const [historyTab, setHistoryTab] = useState('cases');
  const [isCaseDialogOpen, setIsCaseDialogOpen] = useState(false);
  const [isCaseDetailOpen, setIsCaseDetailOpen] = useState(false);
  const [isVersionDialogOpen, setIsVersionDialogOpen] = useState(false);
  const [selectedCase, setSelectedCase] = useState<any>(null);
  const [caseForm, setCaseForm] = useState({ 
    title: '', 
    description: '', 
    type: 'SUPPORT' as any,
    priority: 'NORMAL' as any,
    status: 'OPEN' as any, 
    assignedStaff: [] as string[],
    contactDetails: '',
    internalNotes: '',
    resolution: '',
    relatedVersionId: '',
    reportedAt: format(new Date(), 'yyyy-MM-dd'),
    // Financial Protocol
    billingType: 'BILLABLE' as any,
    quoteAmount: '0',
    amountPaid: '0',
    currency: 'USD',
    paymentStatus: 'UNPAID' as any,
    paymentMethod: '',
    transactionRef: '',
    paymentDate: ''
  });
  
  const [versionForm, setVersionForm] = useState({ 
    versionNumber: '', 
    changeLog: '', 
    artifactUrl: '', 
    artifactId: '',
    relatedCaseIds: [] as string[],
    authorizedPermissions: {} as Record<string, { view: boolean, download: boolean }>
  });
  
  const [newCaseActivity, setNewCaseActivity] = useState('');

  const { data: project, loading: projectLoading } = useDocMesh<any>('projects', id);
  const { data: client } = useDocMesh<any>('clients', project?.clientId || '');
  
  const isStaffMember = permissionsLoaded && profile?.roles?.some((r: string) => r !== 'CLIENT');
  const canSeeFinance = hasPermission(APN_PERMISSIONS.FINANCE_READ);

  const resolveDate = (val: any): Date | null => {
    if (!val) return null;
    if (typeof val.toDate === 'function') return val.toDate();
    if (val instanceof Date) return val;
    if (val && typeof val === 'object' && val._seconds !== undefined) {
      return new Date(val._seconds * 1000 + (val._nanoseconds || 0) / 1000000);
    }
    const d = new Date(val);
    return isNaN(d.getTime()) ? null : d;
  };

  const tasksConstraints = useMemo(() => {
    if (!user || !permissionsLoaded || !profile || !id) return [where('isDeleted', '==', true)];
    const constraints = [
      where('projectId', '==', id),
      where('isDeleted', '==', false)
    ];
    if (!isStaffMember) {
      constraints.push(where('clientId', '==', user.uid));
    }
    constraints.push(orderBy('createdAt', 'desc'));
    return constraints;
  }, [id, isStaffMember, user?.uid, profile, permissionsLoaded]);

  const { data: tasks, loading: tasksLoading, error: tasksError } = useQueryMesh<any>(
    'tasks', 
    tasksConstraints, 
    100, 
    permissionsLoaded && !!profile && !!id
  );
  
  const { data: staffMembers } = useQueryMesh<any>('staff_members', [where('isDeleted', '==', false)], 100, permissionsLoaded);
  
  const projectConstraints = useMemo(() => {
    if (!user || !permissionsLoaded || !profile) return [where('isDeleted', '==', true)];
    const base = [where('isDeleted', '==', false)];
    if (!isStaffMember) {
      base.push(where('clientEmail', '==', user.email));
    }
    return base;
  }, [isStaffMember, user?.email, user?.uid, profile, permissionsLoaded]);

  const { data: projects, loading: loadingProjects } = useQueryMesh<any>('projects', projectConstraints, 100, permissionsLoaded && !!profile);
  
  const { data: entitlements } = useQueryMesh<any>('purchase_entitlements', [where('projectId', '==', id)], 1, permissionsLoaded);
  const entitlement = entitlements?.[0];

  const { data: timeEntries } = useQueryMesh<any>('timeEntries', [
    where('userId', '==', user?.uid || ''),
    where('date', '==', format(new Date(), 'yyyy-MM-dd'))
  ], 10, permissionsLoaded);

  const { data: projectLogs, loading: loadingLogs } = useQueryMesh<any>(
    'auditLogs',
    [where('resourceId', '==', id), orderBy('createdAt', 'desc')],
    5,
    permissionsLoaded && !!id
  );

  // --- GOVERNANCE MESH DATA ---
  const { data: cases, loading: loadingCases } = useQueryMesh<any>(`projects/${id}/cases`, [where('isDeleted', '==', false)], 50, permissionsLoaded && isStaffMember);
  const { data: versions, loading: loadingVersions } = useQueryMesh<any>(`projects/${id}/versions`, [where('isDeleted', '==', false), orderBy('capturedAt', 'desc')], 50, permissionsLoaded && isStaffMember);

  const { data: services } = useQueryMesh<any>('managed_content', [where('category', '==', 'SERVICE'), where('status', '==', 'published')], 100, permissionsLoaded);
  
  const { data: techStack } = useQueryMesh<any>(
    'managed_content',
    [
      where('category', '==', 'TECHNOLOGY'),
      where('status', '==', 'published'),
      where('isDeleted', '==', false),
      orderBy('displayOrder', 'asc')
    ],
    100,
    permissionsLoaded
  );

  const [taskForm, setTaskForm] = useState({ 
    title: '', 
    description: '', 
    priority: 'NORMAL', 
    status: 'TODO',
    assignees: [] as string[],
    estimatedHours: '',
    startDate: '',
    dueDate: '',
    attachments: [] as any[],
    projectId: id,
    clientId: ''
  });

  useEffect(() => {
    if (project) {
      setTaskForm(prev => ({ ...prev, projectId: project.id, clientId: project.clientId }));
    }
  }, [project]);

  useEffect(() => {
    if (project?.showcaseMetadata) {
      setShowcaseForm({
        publicDisplayName: project.showcaseMetadata.publicDisplayName || '',
        clientLogo: project.showcaseMetadata.clientLogo || '',
        tagline: project.showcaseMetadata.tagline || '',
        portfolioLink: project.showcaseMetadata.portfolioLink || '',
        linkType: project.showcaseMetadata.linkType || 'PRODUCTION_URL',
        isEnabled: project.showcaseMetadata.isEnabled || false,
        isApproved: project.showcaseMetadata.isApproved || false,
        displayOrder: project.showcaseMetadata.displayOrder || 0,
        technologies: project.showcaseMetadata.technologies || []
      });
    }
  }, [project]);

  const financeConstraints = useMemo(() => {
    if (!user || !permissionsLoaded) return [where('isDeleted', '==', true)];
    const base = [where('projectId', '==', id), where('isDeleted', '==', false)];
    if (!isStaffMember) base.push(where('clientId', '==', user.uid));
    return base;
  }, [id, isStaffMember, user?.uid, permissionsLoaded]);

  const { data: projectIncome, loading: loadingIncome } = useQueryMesh<any>('income', financeConstraints, 100, permissionsLoaded);
  const { data: projectExpenses, loading: loadingExpenses } = useQueryMesh<any>('expenses', isStaffMember ? [where('projectId', '==', id), where('isDeleted', '==', false)] : [where('isDeleted', '==', true)], 100, permissionsLoaded);
  const { data: projectInvoices, loading: loadingInvoices } = useQueryMesh<any>('invoices', financeConstraints, 100, permissionsLoaded);
  const { data: agreements } = useQueryMesh<any>('agreements', financeConstraints, 100, permissionsLoaded);
  const { data: projectDocs, loading: loadingProjectDocs } = useQueryMesh<any>('documents', [where('projectId', '==', id), where('isDeleted', '==', false)], 100, permissionsLoaded && !!id);

  useEffect(() => {
    if (!selectedTask?.id || !user || !permissionsLoaded) return;
    markTaskCommentsRead(selectedTask.id);
    const q = query(collection(db, 'tasks', selectedTask.id, 'comments'), orderBy('createdAt', 'asc'));
    const unsub = onSnapshot(q, (snap) => {
      const comments = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      const filtered = isStaffMember ? comments : comments.filter((c: any) => !c.isInternal);
      setTaskComments(filtered);
      setTimeout(() => chatScrollRef.current?.scrollTo({ top: chatScrollRef.current.scrollHeight, behavior: 'smooth' }), 100);
    });
    return () => unsub();
  }, [selectedTask?.id, user?.uid, isStaffMember, permissionsLoaded]);

  const currentStepIndex = useMemo(() => {
    if (!project) return 0;
    const index = lifecycleNodes.findIndex(node => node.id === project.status);
    return index === -1 ? 0 : index;
  }, [project]);

  const financeMetrics = useMemo(() => {
    const totalIncome = projectIncome.reduce((acc, curr) => acc + (curr.amount || 0) + (curr.taxAmount || 0), 0);
    const totalExpenses = projectExpenses.reduce((acc, curr) => acc + (curr.amount || 0) + (curr.taxAmount || 0), 0);
    const grossProfit = totalIncome - totalExpenses;
    const margin = totalIncome > 0 ? (grossProfit / totalIncome) * 100 : 0;
    const outstanding = projectInvoices.filter(i => i.status !== 'PAID').reduce((acc, curr) => acc + (curr.balance || 0), 0);
    const projectCost = project?.cost || 0;
    const totalBudget = project?.budget || 0;
    return { totalIncome, totalExpenses, grossProfit, margin, outstanding, projectCost, totalBudget };
  }, [projectIncome, projectExpenses, projectInvoices, project]);

  const calculatedProgress = useMemo(() => {
    if (!tasks || tasks.length === 0) return project?.progress || 0;
    const completed = tasks.filter(t => ['DONE', 'APPROVED'].includes(t.status)).length;
    return Math.round((completed / tasks.length) * 100);
  }, [tasks, project?.progress]);

  const aggregatedDocs = useMemo(() => {
    let list: any[] = [];
    
    // 1. Agreements
    agreements.forEach(a => list.push({
        id: a.id,
        displayId: a.displayId,
        title: a.title,
        category: 'AGREEMENT',
        type: 'PDF / Legal',
        size: '-',
        uploadedBy: 'System',
        date: resolveDate(a.createdAt),
        url: `/dashboard/agreements/${a.id}`
    }));

    // 2. Invoices
    projectInvoices.forEach(i => list.push({
        id: i.id,
        displayId: i.displayId,
        title: `Invoice ${i.displayId}`,
        category: i.status === 'PAID' ? 'RECEIPT' : 'INVOICE',
        type: 'Financial',
        size: '-',
        uploadedBy: 'System',
        date: resolveDate(i.createdAt),
        url: `/dashboard/finances/invoices/${i.id}`
    }));

    // 3. Project Documents
    projectDocs.forEach(d => list.push({
        id: d.id,
        displayId: d.displayId,
        title: d.title,
        category: d.category || 'OTHER',
        type: d.mimeType?.split('/')[1]?.toUpperCase() || 'FILE',
        size: d.size ? `${Math.round(d.size / 1024)} KB` : '-',
        uploadedBy: d.uploadedByEmail || 'Staff Member',
        date: resolveDate(d.createdAt),
        url: d.url
    }));

    return list.sort((a, b) => (b.date?.getTime() || 0) - (a.date?.getTime() || 0));
  }, [agreements, projectInvoices, projectDocs]);

  const handleCreateTask = async () => {
    if (!user || !taskForm.projectId) return;
    setIsProcessing('save_task');
    try {
      const result = await createTaskNode({ 
        ...taskForm, 
        estimatedHours: parseFloat(taskForm.estimatedHours) || 0,
        projectTitle: project?.title || 'Unknown',
        clientName: client?.company || 'Unknown'
      });
      if (result.success) {
        toast({ title: "Task Initialized", description: "Technical mission node stabilized." });
        setIsTaskDialogOpen(false);
        setTaskForm({ 
          title: '', description: '', priority: 'NORMAL', status: 'TODO', assignees: [], 
          estimatedHours: '', startDate: '', dueDate: '', attachments: [], 
          projectId: id, clientId: project?.clientId || '' 
        });
      } else {
        toast({ variant: "destructive", title: "Error", description: result.error });
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleAttachmentUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    
    setUploadProgress(1);
    const formData = new FormData();
    formData.append('file', file);
    
    try {
      const result = await propagateMediaToRemote(formData);
      if (result.success && result.url) {
        const attachment = {
          id: Math.random().toString(36).slice(2),
          fileName: file.name,
          url: result.url,
          size: file.size,
          mimeType: file.type,
          uploadedBy: user.uid,
          uploadedAt: new Date().toISOString()
        };
        setForm(prev => ({ ...prev, attachments: [...prev.attachments, attachment] }));
        toast({ title: "Artifact Synchronized" });
      }
    } catch (err: any) {
      toast({ variant: 'destructive', title: 'Upload Failed', description: err.message });
    } finally {
      setUploadProgress(0);
      if (attachmentInputRef.current) attachmentInputRef.current.value = '';
    }
  };

  const handleProjectDocUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user || !db) return;
    
    setIsProcessing('upload_doc');
    const formData = new FormData();
    formData.append('file', file);
    
    try {
      const result = await propagateMediaToRemote(formData);
      if (result.success && result.url) {
        const serial = Math.floor(Math.random() * 1000000);
        const displayId = `DOC-${serial}`;
        
        await addDoc(collection(db, 'documents'), {
          displayId,
          title: projectDocForm.title || file.name,
          category: projectDocForm.category,
          url: result.url,
          size: file.size,
          mimeType: file.type,
          projectId: id,
          clientId: project.clientId,
          uploadedBy: user.uid,
          uploadedByEmail: user.email,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          isDeleted: false
        });

        toast({ title: "Document Synchronized", description: "Registry node stabilized." });
        setIsProjectDocDialogOpen(false);
        setProjectDocForm({ title: '', category: 'OTHER' });
      }
    } catch (err: any) {
      toast({ variant: 'destructive', title: 'Upload Failed', description: err.message });
    } finally {
      setIsProcessing(false);
      if (projectDocInputRef.current) projectDocInputRef.current.value = '';
    }
  };

  const handleVersionArtifactUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    setIsProcessing('version_upload');
    setUploadProgress(1);

    const formData = new FormData();
    formData.append('file', file);

    try {
       // Using VERSION category for secure, non-public propagation
       const result = await propagateMediaToRemote(formData, 'VERSION', null, versionForm.authorizedPermissions);
       if (result.success && result.id) {
          setVersionForm(prev => ({ 
            ...prev, 
            artifactId: result.id!,
            artifactUrl: result.url || '' 
          }));
          toast({ title: "Production Artifact Stabilized" });
       }
    } catch (err: any) {
       toast({ variant: 'destructive', title: 'Upload Failed', description: err.message });
    } finally {
       setIsProcessing(false);
       setUploadProgress(0);
       if (versionArtifactInputRef.current) versionArtifactInputRef.current.value = '';
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !selectedTask) return;
    const content = newComment.trim();
    setNewComment('');
    const res = await addTaskComment(selectedTask.id, content, isInternalComment);
    if (res.success) triggerSound('SENT');
  };

  const handleToggleTimer = async (task: any) => {
    if (!user) return;
    setTimerLoading(true);
    const activeEntry = timeEntries.find((e: any) => e.taskId === task.id);
    const isRunning = activeEntry?.status === 'RUNNING';
    try {
      if (isRunning) { await pauseTimer(user.uid, task.id); triggerSound('RECEIVED'); }
      else { await startTimer(user.uid, task.id, id); triggerSound('SENT'); }
    } finally { setTimerLoading(false); }
  };

  const handleUpdateShowcase = async () => {
    if (!project) return;
    setIsProcessing(true);
    try {
      const result = await updateProjectShowcase(project.id, showcaseForm);
      if (result.success) toast({ title: "Showcase Updated" });
    } finally { setIsProcessing(false); }
  };

  const handlePublish = async () => {
    if (!project) return;
    setIsProcessing(true);
    try {
      const result = await publishProjectNode(project.id);
      if (result.success) toast({ title: "Project Published" });
    } finally { setIsProcessing(false); }
  };

  const handleRetrySync = async () => {
    if (!entitlement?.id) return;
    setIsProcessing(entitlement.id);
    try {
      const result = await retryEntitlementSyncAction(entitlement.id);
      if (result.success) toast({ title: "Sync Synchronized" });
    } finally { setIsProcessing(false); }
  };

  const toggleShowcaseTechnology = (techId: string) => {
    setShowcaseForm(prev => {
      const current = prev.technologies || [];
      const updated = current.includes(techId) 
        ? current.filter(id => id !== techId) 
        : [...current, techId];
      return { ...prev, technologies: updated };
    });
  };

  const toggleStaffMember = (uid: string) => {
    setForm(prev => {
      const current = prev.team || [];
      const updated = current.includes(uid) 
        ? current.filter(id => id !== uid) 
        : [...current, uid];
      return { ...prev, team: updated };
    });
  };

  const handleDownloadSecureArtifact = async (artifactId: string) => {
     setIsProcessing(artifactId);
     try {
        const result = await verifyAndResolveAssetNode(artifactId, 'download');
        if (result.success && result.url) {
           window.open(result.url, '_blank');
           toast({ title: "Handshake Successful", description: "Binary node resolved." });
        } else {
           toast({ variant: 'destructive', title: "Access Refused", description: result.error });
        }
     } finally {
        setIsProcessing(false);
     }
  };

  const projectMembers = useMemo(() => {
    if (!project?.team || staffMembers.length === 0) return [];
    return staffMembers.filter((s: any) => project.team.includes(s.uid || s.id));
  }, [project?.team, staffMembers]);

  // --- GOVERNANCE MESH HANDLERS ---
  const handleOpenCase = (c: any) => {
    setSelectedCase(c);
    setIsCaseDetailOpen(true);
  };

  const handleSaveCase = async () => {
    setIsProcessing('save_case');
    try {
      const res = await stabilizeProjectCase(id, {
        ...caseForm,
        clientId: project.clientId
      });
      if (res.success) {
        toast({ title: "Case Stabilized" });
        setIsCaseDialogOpen(false);
        setCaseForm({ 
          title: '', description: '', type: 'SUPPORT', priority: 'NORMAL', status: 'OPEN', 
          assignedStaff: [], contactDetails: '', internalNotes: '', resolution: '',
          relatedVersionId: '', reportedAt: format(new Date(), 'yyyy-MM-dd'),
          billingType: 'BILLABLE', quoteAmount: '0', amountPaid: '0', currency: 'USD',
          paymentStatus: 'UNPAID', paymentMethod: '', transactionRef: '', paymentDate: ''
        });
      }
    } finally { setIsProcessing(false); }
  };

  const handleUpdateCaseStatus = async (newStatus: any) => {
    if (!selectedCase) return;
    setIsProcessing('update_case');
    try {
       const res = await stabilizeProjectCase(id, {
          ...selectedCase,
          status: newStatus,
          resolvedAt: newStatus === 'RESOLVED' ? new Date().toISOString() : selectedCase.resolvedAt
       });
       if (res.success) toast({ title: `Case ${newStatus}` });
    } finally { setIsProcessing(false); }
  };

  const handleAddActivity = async () => {
    if (!selectedCase || !newCaseActivity.trim()) return;
    const content = newCaseActivity.trim();
    setNewCaseActivity('');
    setIsProcessing('add_activity');
    try {
       const res = await addCaseActivity(id, selectedCase.id, content);
       if (res.success) {
          triggerSound('SENT');
       }
    } finally { setIsProcessing(false); }
  };

  const handleSaveVersion = async () => {
    setIsProcessing('save_version');
    try {
      const res = await stabilizeProjectVersion(id, versionForm);
      if (res.success) {
        toast({ title: "Version Snapshot Archived" });
        setIsVersionDialogOpen(false);
        setVersionForm({ 
          versionNumber: '', changeLog: '', artifactUrl: '', artifactId: '', relatedCaseIds: [],
          authorizedPermissions: {} 
        });
      }
    } finally { setIsProcessing(false); }
  };

  const toggleCaseStaff = (uid: string) => {
    setCaseForm(prev => {
      const current = prev.assignedStaff || [];
      const updated = current.includes(uid) ? current.filter(id => id !== uid) : [...current, uid];
      return { ...prev, assignedStaff: updated };
    });
  };

  const toggleVersionCase = (caseId: string) => {
    setVersionForm(prev => {
      const current = prev.relatedCaseIds || [];
      const updated = current.includes(caseId) ? current.filter(id => id !== caseId) : [...current, caseId];
      return { ...prev, relatedCaseIds: updated };
    });
  };

  const toggleVersionPermission = (uid: string, right: 'view' | 'download') => {
     setVersionForm(prev => {
        const currentPerms = prev.authorizedPermissions[uid] || { view: false, download: false };
        const updatedPerms = { ...currentPerms, [right]: !currentPerms[right] };
        
        // If neither is true, remove from map
        const newMap = { ...prev.authorizedPermissions };
        if (!updatedPerms.view && !updatedPerms.download) {
           delete newMap[uid];
        } else {
           newMap[uid] = updatedPerms;
        }

        return { ...prev, authorizedPermissions: newMap };
     });
  };

  if (projectLoading || !permissionsLoaded) return <div className="flex justify-center p-24"><Loader2 className="animate-spin text-primary w-12 h-12" /></div>;

  return (
    <div className="space-y-12 pb-32">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
        <div className="space-y-4">
          <button onClick={() => router.back()} className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground group"><ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back</button>
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9] uppercase">{project?.title}</h1>
          <p className="text-muted-foreground font-medium uppercase tracking-[0.2em] text-[10px]">{client?.company || 'Loading Entity...'}</p>
        </div>
        <div className="flex gap-4">
           {hasPermission(APN_PERMISSIONS.PROJECTS_COMPLETE) && project?.status !== 'COMPLETED' && project?.status !== 'PUBLISHED' && (
             <Button onClick={() => setIsCompletionDialogOpen(true)} className="h-14 px-10 rounded-2xl gap-3 shadow-2xl">
                <Rocket className="w-5 h-5" /> Complete Project
             </Button>
           )}
        </div>
      </div>

      <Card className="border-none glass-card bg-secondary/5 border border-border/50 overflow-hidden hidden md:block">
         <CardContent className="p-10">
            <div className="relative flex justify-between items-center min-w-[1000px] overflow-x-auto pb-6">
               <div className="absolute top-[27px] left-0 right-0 h-[2px] bg-border/30 z-0 mx-8" />
               <div className="absolute top-[27px] left-0 h-[2px] bg-primary z-0 transition-all duration-1000 mx-8" style={{ width: `${(currentStepIndex / (lifecycleNodes.length - 1)) * 95}%` }} />
               {lifecycleNodes.map((node, idx) => (
                 <div key={node.id} className="relative z-10 flex flex-col items-center gap-4 px-4">
                    <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center border-4 border-background transition-all", idx < currentStepIndex ? "bg-primary text-white" : idx === currentStepIndex ? "bg-background border-primary text-primary shadow-xl scale-110" : "bg-secondary text-muted-foreground opacity-60")}>
                       <node.icon className="w-6 h-6" />
                    </div>
                    <p className={cn("text-[9px] font-black uppercase tracking-tighter text-center w-20", idx === currentStepIndex ? "text-primary" : "text-muted-foreground")}>{node.label}</p>
                 </div>
               ))}
            </div>
         </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
        <div className="lg:col-span-1 space-y-8">
           <Card className="border-none glass-card p-8">
              <h3 className="text-xs font-black uppercase tracking-widest text-primary mb-6 flex items-center gap-2"><Target className="w-4 h-4" /> Progress</h3>
              <div className="space-y-6">
                 <div className="space-y-2">
                    <div className="flex justify-between items-end mb-1">
                        <span className="text-[10px] font-black uppercase opacity-60">Completion</span>
                        <span className="text-xl font-black tracking-tighter">{calculatedProgress}%</span>
                    </div>
                    <Progress value={calculatedProgress} className="h-1.5" />
                 </div>
                 <div className="space-y-4 pt-4">
                    <div className="p-4 bg-secondary/5 rounded-2xl border border-border/50">
                       <p className="text-[9px] font-black uppercase text-muted-foreground">Status</p>
                       <Badge variant="outline" className="mt-1 w-full justify-center py-1.5 bg-background font-black border-primary/20 text-primary">{project.status}</Badge>
                    </div>
                 </div>
              </div>
           </Card>
           {isStaffMember && (
             <Card className="border-none glass-card p-8">
                <h3 className="text-xs font-black uppercase tracking-widest text-accent mb-6 flex items-center gap-2"><Users className="w-4 h-4" /> Assigned Team</h3>
                <div className="space-y-4">
                  {projectMembers.map(member => (
                    <div key={member.id} className="flex items-center gap-3">
                       <Avatar className="h-8 w-8 border border-border/50"><AvatarImage src={member.photoURL} /><AvatarFallback className="text-[8px] font-black">{member.name?.charAt(0)}</AvatarFallback></Avatar>
                       <span className="text-xs font-bold truncate">{member.name}</span>
                    </div>
                  ))}
                  {projectMembers.length === 0 && <p className="text-[10px] font-bold text-muted-foreground italic uppercase">No team members assigned.</p>}
                </div>
             </Card>
           )}
        </div>

        <div className="lg:col-span-3">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
            <TabsList className="bg-secondary/30 p-1.5 rounded-[2rem] border border-border/40 backdrop-blur-sm h-auto inline-flex flex-wrap overflow-x-auto custom-scrollbar">
              <TabsTrigger value="overview" className="px-8 py-3 rounded-xl font-bold gap-2">Overview</TabsTrigger>
              <TabsTrigger value="tasks" className="px-8 py-3 rounded-xl font-bold gap-2">Tasks</TabsTrigger>
              {(isStaffMember || canSeeFinance) && (
                <TabsTrigger value="finance" className="px-8 py-3 rounded-xl font-bold gap-2">Finance</TabsTrigger>
              )}
              {isStaffMember && (
                <TabsTrigger value="showcase" className="px-8 py-3 rounded-xl font-bold gap-2">Showcase</TabsTrigger>
              )}
              <TabsTrigger value="docs" className="px-8 py-3 rounded-xl font-bold gap-2">Documents</TabsTrigger>
              {isStaffMember && (
                <TabsTrigger value="history" className="px-8 py-3 rounded-xl font-bold gap-2">Governance</TabsTrigger>
              )}
            </TabsList>
            
            <TabsContent value="overview" className="animate-fade-in-up space-y-8">
               <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                  <div className="xl:col-span-2 space-y-8">
                     {project.image && (
                        <Card className="border-none overflow-hidden h-64 rounded-[3rem] relative shadow-2xl group">
                           <img 
                              src={normalizeStorageUrl(project.image)} 
                              alt={project.title} 
                              className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105" 
                           />
                           <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                           <div className="absolute bottom-8 left-10">
                              <Badge className="bg-primary text-white border-white/20 px-4 py-1.5 uppercase font-black tracking-widest text-[9px]">
                                 Active Project Node
                              </Badge>
                           </div>
                        </Card>
                     )}

                     <Card className="border-none glass-card p-10 space-y-10">
                        <div className="space-y-6">
                           <h3 className="text-2xl font-black tracking-tight uppercase font-headline flex items-center gap-3">
                              <FileText className="w-6 h-6 text-primary" /> 
                              Project Narrative
                           </h3>
                           <p className="text-lg text-muted-foreground font-medium leading-relaxed italic border-l-4 border-primary/20 pl-8 py-2">
                              {project.description || "No description provided for this mission."}
                           </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 pt-10 border-t border-border/20">
                           <div className="space-y-6">
                              <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Mission Team</h4>
                              <div className="space-y-4">
                                 {projectMembers.length > 0 ? (
                                    projectMembers.map((member: any) => (
                                       <div key={member.id} className="flex items-center gap-4">
                                          <Avatar className="h-10 w-10 border-2 border-primary/10">
                                             <AvatarImage src={member.photoURL} />
                                             <AvatarFallback className="font-black bg-primary/5 text-primary">
                                                {member.name?.charAt(0)}
                                             </AvatarFallback>
                                          </Avatar>
                                          <div className="min-w-0">
                                             <p className="text-sm font-bold truncate">{member.name}</p>
                                             <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">{member.designation || 'Specialist'}</p>
                                          </div>
                                       </div>
                                    ))
                                 ) : (
                                    <p className="text-xs text-muted-foreground italic">No personnel assigned to this node.</p>
                                 )}
                              </div>
                           </div>

                           <div className="space-y-6">
                              <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Technical Registry</h4>
                              <div className="space-y-4">
                                 <div className="flex items-center justify-between p-4 bg-secondary/5 rounded-2xl border border-border/50">
                                    <span className="text-[10px] font-black uppercase text-muted-foreground">ID</span>
                                    <span className="text-xs font-mono font-bold text-primary">{project.displayId}</span>
                                 </div>
                                 <div className="flex items-center justify-between p-4 bg-secondary/5 rounded-2xl border border-border/50">
                                    <span className="text-[10px] font-black uppercase text-muted-foreground">Client</span>
                                    <span className="text-xs font-bold">{client?.company || project.clientName || 'Standalone'}</span>
                                 </div>
                                 <div className="flex items-center justify-between p-4 bg-secondary/5 rounded-2xl border border-border/50">
                                    <span className="text-[10px] font-black uppercase text-muted-foreground">Priority</span>
                                    <Badge variant="outline" className="text-[8px] font-black">{project.priority}</Badge>
                                 </div>
                              </div>
                           </div>
                        </div>
                     </Card>
                  </div>

                  <div className="space-y-8">
                     <GlassCard className="p-8 space-y-6">
                        <h3 className="text-xs font-black uppercase tracking-[0.3em] text-primary flex items-center gap-2">
                           <Target className="w-4 h-4" /> Next Milestone
                        </h3>
                        {(() => {
                           const nextTask = tasks.find(t => t.status !== 'DONE' && t.status !== 'APPROVED' && t.dueDate);
                           if (!nextTask) return <p className="text-xs font-bold text-muted-foreground italic">No upcoming terminii.</p>;
                           const dueDate = resolveDate(nextTask.dueDate);
                           return (
                              <div className="space-y-3">
                                 <div className="p-4 bg-background/50 rounded-2xl border border-primary/20">
                                    <p className="text-[10px] font-black uppercase text-primary mb-1">{nextTask.priority} TASK</p>
                                    <p className="font-bold text-sm leading-tight">{nextTask.title}</p>
                                    <div className="flex items-center gap-2 mt-3 text-[9px] font-black uppercase text-muted-foreground">
                                       <Clock className="w-3 h-3" /> Due {dueDate ? format(dueDate, 'MMM dd') : 'Not set'}
                                    </div>
                                 </div>
                              </div>
                           );
                        })()}
                     </GlassCard>

                     <GlassCard className="p-8 space-y-6">
                        <h3 className="text-xs font-black uppercase tracking-[0.3em] text-accent flex items-center gap-2">
                           <Calendar className="w-4 h-4" /> Timeline
                        </h3>
                        <div className="space-y-4">
                           <div className="flex justify-between items-center text-xs">
                              <span className="font-black uppercase text-muted-foreground opacity-60">Start</span>
                              <span className="font-bold">{project.startDate ? format(resolveDate(project.startDate)!, 'MMM dd, yyyy') : 'Not set'}</span>
                           </div>
                           <div className="flex justify-between items-center text-xs">
                              <span className="font-black uppercase text-muted-foreground opacity-60">Deadline</span>
                              <span className="font-bold text-primary">{project.targetDate ? format(resolveDate(project.targetDate)!, 'MMM dd, yyyy') : 'Not set'}</span>
                           </div>
                        </div>
                     </GlassCard>

                     {(isStaffMember || canSeeFinance) && (
                        <GlassCard className="p-8 space-y-6 border-l-4 border-green-500">
                           <h3 className="text-xs font-black uppercase tracking-[0.3em] text-green-500 flex items-center gap-2">
                              <DollarSign className="w-4 h-4" /> Capital Snapshot
                           </h3>
                           <div className="space-y-4">
                              <div className="flex justify-between items-end">
                                 <span className="text-[9px] font-black uppercase text-muted-foreground">Settled</span>
                                 <span className="text-xl font-black text-green-600">${financeMetrics.totalIncome.toLocaleString()}</span>
                              </div>
                              <div className="flex justify-between items-end">
                                 <span className="text-[9px] font-black uppercase text-muted-foreground">Balance Due</span>
                                 <span className={cn("text-xl font-black", financeMetrics.outstanding > 0 ? "text-destructive" : "text-muted-foreground")}>
                                    ${financeMetrics.outstanding.toLocaleString()}
                                 </span>
                              </div>
                           </div>
                        </GlassCard>
                     )}

                     <Card className="border-none glass-card p-8">
                        <h3 className="text-xs font-black uppercase tracking-[0.3em] text-primary mb-6 flex items-center gap-2"><Activity className="w-4 h-4" /> Recent Activity</h3>
                        <div className="space-y-6 overflow-hidden">
                           {loadingLogs ? (
                              <div className="flex justify-center p-4"><Loader2 className="w-4 h-4 animate-spin" /></div>
                           ) : projectLogs.length === 0 ? (
                              <p className="text-[10px] font-bold text-muted-foreground uppercase text-center py-4 italic opacity-40">No activity found.</p>
                           ) : (
                              <div className="space-y-6">
                                 {projectLogs.map((log: any) => (
                                    <div key={log.id} className="flex gap-4 group">
                                       <div className="w-10 h-10 rounded-xl bg-primary/5 border border-primary/10 flex items-center justify-center shrink-0 group-hover:scale-110 group-hover:bg-primary/10 transition-all shadow-inner">
                                          <Activity className="w-5 h-5 text-primary" />
                                       </div>
                                       <div className="min-w-0 flex-1">
                                          <div className="flex justify-between items-start gap-2">
                                             <p className="text-[11px] font-black uppercase text-foreground leading-none truncate group-hover:text-primary transition-colors">
                                                {log.action?.replace(/_/g, ' ')}
                                             </p>
                                             <span className="text-[8px] font-bold text-muted-foreground uppercase opacity-40 whitespace-nowrap">
                                                {log.createdAt ? format(resolveDate(log.createdAt)!, 'HH:mm') : 'LIVE'}
                                             </span>
                                          </div>
                                          <p className="text-[10px] font-medium text-muted-foreground leading-tight mt-1 line-clamp-1 opacity-70">
                                             {log.actorEmail}
                                          </p>
                                       </div>
                                    </div>
                                 ))}
                              </div>
                           )}
                        </div>
                     </Card>
                  </div>
               </div>
            </TabsContent>

            <TabsContent value="tasks" className="animate-fade-in-up space-y-8">
               <div className="flex justify-between items-center">
                  <h3 className="text-2xl font-black tracking-tight">Project Tasks</h3>
                  {isStaffMember && hasPermission(APN_PERMISSIONS.TASKS_CREATE) && (
                    <Button onClick={() => setIsTaskDialogOpen(true)} className="rounded-2xl gap-2 h-12 shadow-xl"><Plus className="w-4 h-4" /> Add Task</Button>
                  )}
               </div>

               {tasksLoading ? (
                 <div className="flex flex-col items-center justify-center py-24 gap-4 opacity-40">
                    <Loader2 className="w-10 h-10 animate-spin text-primary" />
                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Syncing Mission Tasks...</p>
                 </div>
               ) : tasksError ? (
                 <div className="p-12 text-center glass-card border-destructive/20 bg-destructive/5 rounded-[3rem] shadow-2xl space-y-4">
                    <div className="w-16 h-16 bg-destructive/10 rounded-[1.5rem] flex items-center justify-center border border-destructive/20 mx-auto">
                        <AlertCircle className="w-8 h-8 text-destructive" />
                    </div>
                    <div className="space-y-2">
                       <p className="text-sm font-black uppercase tracking-widest text-destructive">Registry Error</p>
                       <p className="text-xs font-mono text-destructive/80 leading-relaxed max-md mx-auto">Failed to resolve tasks: {tasksError.message}</p>
                    </div>
                 </div>
               ) : tasks.length === 0 ? (
                 <EmptyState icon={ClipboardCheck} title="Registry Quiescent" description="No tasks found." />
               ) : (
                 <div className="grid grid-cols-1 gap-4">
                  {tasks.map((task: any) => (
                    <Card key={task.id} onClick={() => { setSelectedTask(task); setIsTaskDetailOpen(true); }} className="border-none glass-card group cursor-pointer hover:bg-primary/[0.02] hover:scale-[1.01] transition-all duration-500">
                        <CardContent className="p-6 md:p-8 flex items-center justify-between">
                          <div className="flex items-center gap-6 flex-1 min-w-0">
                              <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center border", task.status === 'APPROVED' ? "bg-green-500/10 border-green-500/20 text-green-600" : "bg-primary/5 border-primary/10 text-primary")}>
                                {task.status === 'APPROVED' ? <CheckCircle2 className="w-6 h-6" /> : <Zap className="w-6 h-6" />}
                              </div>
                              <div className="min-w-0">
                                <h4 className="text-lg font-black tracking-tight truncate group-hover:text-primary transition-colors">{task.title}</h4>
                                <div className="flex items-center gap-4 mt-1.5 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                                    <StatusIndicator status={task.status} label={task.status} showDot={false} />
                                    <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> {task.dueDate || 'No date'}</span>
                                </div>
                              </div>
                          </div>
                          <ChevronRight className="w-5 h-5 opacity-20 group-hover:opacity-100 transition-all" />
                        </CardContent>
                    </Card>
                  ))}
                </div>
               )}
            </TabsContent>

            <TabsContent value="finance" className="animate-fade-in-up space-y-12">
               <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <Card className="border-none glass-card p-8 bg-primary text-primary-foreground shadow-2xl">
                     <TrendingUp className="w-8 h-8 mb-6 opacity-80" />
                     <p className="text-4xl font-black tracking-tighter">${financeMetrics.totalIncome.toLocaleString()}</p>
                     <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mt-2">Revenue Settled</p>
                  </Card>
                  <Card className="border-none glass-card p-8 border-l-4 border-destructive bg-destructive/5">
                     <TrendingDown className="w-8 h-8 mb-6 text-destructive" />
                     <p className="text-4xl font-black tracking-tighter text-destructive">${financeMetrics.totalExpenses.toLocaleString()}</p>
                     <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Total Expenses</p>
                  </Card>
                  <Card className="border-none glass-card p-8">
                     <PieChart className="w-8 h-8 mb-6 text-primary" />
                     <p className="text-4xl font-black tracking-tighter">{financeMetrics.margin.toFixed(1)}%</p>
                     <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Operational Margin</p>
                  </Card>
                  <Card className="border-none glass-card p-8 border-l-4 border-orange-500 bg-orange-500/5">
                     <DollarSign className="w-8 h-8 mb-6 text-orange-500" />
                     <p className="text-4xl font-black tracking-tighter text-orange-600">${financeMetrics.outstanding.toLocaleString()}</p>
                     <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Balance Due</p>
                  </Card>
               </div>

               {financeMetrics.outstanding > 0 && (
                 <div className="p-6 bg-orange-500/5 rounded-[2rem] border border-orange-500/20 flex items-center justify-between gap-8">
                    <div className="flex items-center gap-6">
                       <div className="w-12 h-12 bg-orange-500/10 rounded-2xl flex items-center justify-center border border-orange-500/20">
                          <TriangleAlert className="w-6 h-6 text-orange-600" />
                       </div>
                       <div>
                          <p className="font-bold text-sm">Capital Node Pending</p>
                          <p className="text-xs text-muted-foreground font-medium uppercase tracking-widest">Unpaid invoices detected for this mission.</p>
                       </div>
                    </div>
                    <Link href="/dashboard/finances">
                       <Button variant="outline" className="rounded-xl border-orange-500/20 text-orange-600 hover:bg-orange-500 hover:text-white transition-all">View Invoices</Button>
                    </Link>
                 </div>
               )}

               <div className="grid grid-cols-1 gap-8">
                  {/* Settlement Ledger */}
                  <Card className="border-none glass-card overflow-hidden">
                     <CardHeader className="p-8 border-b bg-secondary/5 flex flex-row items-center justify-between">
                        <div className="space-y-1">
                           <CardTitle className="text-xl font-black uppercase flex items-center gap-2">
                              <Banknote className="w-5 h-5 text-green-500" /> Settlement Ledger
                           </CardTitle>
                           <CardDescription className="text-[10px] font-bold uppercase">Verified revenue and capital receipts.</CardDescription>
                        </div>
                        <Badge variant="success" className="font-black px-4 py-1 uppercase text-[8px] tracking-widest">REAL-TIME</Badge>
                     </CardHeader>
                     <CardContent className="p-0">
                        {loadingIncome ? (
                           <div className="p-12 text-center"><Loader2 className="animate-spin w-8 h-8 mx-auto text-primary" /></div>
                        ) : projectIncome.length === 0 ? (
                           <p className="p-12 text-center text-xs font-black uppercase text-muted-foreground opacity-40 italic">No settlement nodes recorded.</p>
                        ) : (
                           <div className="overflow-x-auto custom-scrollbar">
                              <table className="w-full text-left">
                                 <thead className="bg-secondary/5 border-b border-border/10">
                                    <tr>
                                       <th className="p-6 text-[10px] font-black uppercase tracking-widest opacity-60">Receipt ID</th>
                                       <th className="p-6 text-[10px] font-black uppercase tracking-widest opacity-60">Method</th>
                                       <th className="p-6 text-[10px] font-black uppercase tracking-widest opacity-60 text-center">Date</th>
                                       <th className="p-6 text-right text-[10px] font-black uppercase tracking-widest opacity-60">Settled Value</th>
                                    </tr>
                                 </thead>
                                 <tbody className="divide-y divide-border/10">
                                    {projectIncome.map(inc => (
                                       <tr key={inc.id} className="group hover:bg-primary/[0.02]">
                                          <td className="p-6">
                                             <div className="flex items-center gap-3">
                                                <Receipt className="w-4 h-4 text-green-500 opacity-40" />
                                                <span className="font-black text-sm">{inc.displayId}</span>
                                             </div>
                                          </td>
                                          <td className="p-6"><Badge variant="outline" className="text-[8px] font-black uppercase">{inc.paymentMethod}</Badge></td>
                                          <td className="p-6 text-center text-[10px] font-bold text-muted-foreground uppercase">{inc.createdAt ? format(resolveDate(inc.createdAt)!, 'MMM dd, yyyy') : 'N/A'}</td>
                                          <td className="p-6 text-right"><span className="font-black text-sm text-green-600">${inc.amount?.toLocaleString()}</span></td>
                                       </tr>
                                    ))}
                                 </tbody>
                              </table>
                           </div>
                        )}
                     </CardContent>
                  </Card>

                  {/* Invoice Ledger */}
                  <Card className="border-none glass-card overflow-hidden">
                     <CardHeader className="p-8 border-b bg-secondary/5"><CardTitle className="text-xl font-black uppercase flex items-center gap-2"><FileText className="w-5 h-5 text-primary" /> Invoice Ledger</CardTitle></CardHeader>
                     <CardContent className="p-0">
                        {loadingInvoices ? (
                           <div className="p-12 text-center"><Loader2 className="animate-spin w-8 h-8 mx-auto text-primary" /></div>
                        ) : projectInvoices.length === 0 ? (
                           <p className="p-12 text-center text-xs font-black uppercase text-muted-foreground opacity-40 italic">No invoices resolved.</p>
                        ) : (
                           <div className="overflow-x-auto">
                              <table className="w-full text-left">
                                 <thead className="bg-secondary/5 border-b border-border/10">
                                    <tr>
                                       <th className="p-6 text-[10px] font-black uppercase tracking-widest opacity-60">Invoice ID</th>
                                       <th className="p-6 text-[10px] font-black uppercase tracking-widest opacity-60">Total</th>
                                       <th className="p-6 text-[10px] font-black uppercase tracking-widest opacity-60">Status</th>
                                       <th className="p-6 text-right text-[10px] font-black uppercase tracking-widest opacity-60">Action</th>
                                    </tr>
                                 </thead>
                                 <tbody className="divide-y divide-border/10">
                                    {projectInvoices.map(inv => (
                                       <tr key={inv.id} className="group hover:bg-primary/[0.02]">
                                          <td className="p-6"><span className="font-black text-sm">{inv.displayId}</span></td>
                                          <td className="p-6"><span className="font-bold text-sm">${inv.total?.toLocaleString()}</span></td>
                                          <td className="p-6"><StatusIndicator status={inv.status} label={inv.status} /></td>
                                          <td className="p-6 text-right"><Link href={`/dashboard/finances/invoices/${inv.id}`}><Button variant="ghost" size="icon" className="rounded-xl"><ArrowUpRight className="w-4 h-4" /></Button></Link></td>
                                       </tr>
                                    ))}
                                 </tbody>
                              </table>
                           </div>
                        )}
                     </CardContent>
                  </Card>

                  {/* Expenditure Ledger (Staff Only) */}
                  {isStaffMember && (
                    <Card className="border-none glass-card overflow-hidden">
                       <CardHeader className="p-8 border-b bg-secondary/5"><CardTitle className="text-xl font-black uppercase flex items-center gap-2"><TrendingDown className="w-5 h-5 text-destructive" /> Expenditure Ledger</CardTitle></CardHeader>
                       <CardContent className="p-0">
                          {loadingExpenses ? (
                             <div className="p-12 text-center"><Loader2 className="animate-spin w-8 h-8 mx-auto text-primary" /></div>
                          ) : projectExpenses.length === 0 ? (
                             <p className="p-12 text-center text-xs font-black uppercase text-muted-foreground opacity-40 italic">No expenses tracked.</p>
                          ) : (
                             <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                   <thead className="bg-secondary/5 border-b border-border/10">
                                      <tr>
                                         <th className="p-6 text-[10px] font-black uppercase tracking-widest opacity-60">Vendor / Item</th>
                                         <th className="p-6 text-[10px] font-black uppercase tracking-widest opacity-60">Category</th>
                                         <th className="p-6 text-[10px] font-black uppercase tracking-widest opacity-60">Status</th>
                                         <th className="p-6 text-right text-[10px] font-black uppercase tracking-widest opacity-60">Value</th>
                                      </tr>
                                   </thead>
                                   <tbody className="divide-y divide-border/10">
                                      {projectExpenses.map(exp => (
                                         <tr key={exp.id} className="group hover:bg-destructive/[0.02]">
                                            <td className="p-6"><span className="font-bold text-sm">{exp.vendor || exp.description}</span></td>
                                            <td className="p-6"><Badge variant="outline" className="text-[8px] font-black uppercase">{exp.category}</Badge></td>
                                            <td className="p-6"><StatusIndicator status={exp.status} label={exp.status} /></td>
                                            <td className="p-6 text-right"><span className="font-black text-sm text-destructive">-${exp.amount?.toLocaleString()}</span></td>
                                         </tr>
                                      ))}
                                   </tbody>
                                </table>
                             </div>
                          )}
                       </CardContent>
                    </Card>
                  )}
               </div>
            </TabsContent>

            <TabsContent value="showcase" className="animate-fade-in-up space-y-12">
               <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                  <div className="xl:col-span-2 space-y-8">
                     <Card className="border-none glass-card p-10 space-y-10">
                        <div className="flex justify-between items-center">
                           <h3 className="text-2xl font-black tracking-tight uppercase font-headline">Showcase Architect</h3>
                           <div className="flex items-center gap-3 bg-secondary/10 px-4 py-2 rounded-xl border border-border/50">
                              <Label htmlFor="showcase-toggle" className="text-[10px] font-black uppercase">Enable Hub Visibility</Label>
                              <Switch id="showcase-toggle" checked={showcaseForm.isEnabled} onCheckedChange={c => setShowcaseForm({...showcaseForm, isEnabled: c})} />
                           </div>
                        </div>

                        <div className="space-y-6">
                           <div className="space-y-2">
                              <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Public Display Identity (Brand)</Label>
                              <Input placeholder="Client Public Name" value={showcaseForm.publicDisplayName} onChange={e => setShowcaseForm({...showcaseForm, publicDisplayName: e.target.value})} className="h-12 rounded-xl font-bold" />
                           </div>
                           <div className="space-y-2">
                              <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Mission Tagline</Label>
                              <Input placeholder="A planetary scale e-learning ecosystem..." value={showcaseForm.tagline} onChange={e => setShowcaseForm({...showcaseForm, tagline: e.target.value})} className="h-12 rounded-xl" />
                           </div>
                        </div>

                        <div className="space-y-6 pt-6 border-t border-border/10">
                           <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-3">
                              <Zap className="w-4 h-4" /> Portfolio Technical Stack
                           </h4>
                           <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
                              {techStack.map(tech => {
                                 const isSelected = showcaseForm.technologies?.includes(tech.id);
                                 return (
                                    <div 
                                       key={tech.id} 
                                       onClick={() => toggleShowcaseTechnology(tech.id)}
                                       className={cn(
                                          "p-3 rounded-xl border transition-all cursor-pointer flex items-center gap-3",
                                          isSelected ? "bg-primary/5 border-primary" : "bg-secondary/5 border-transparent hover:border-border/30"
                                       )}
                                    >
                                       <Checkbox checked={isSelected || false} />
                                       <span className="text-[9px] font-black uppercase tracking-widest truncate">{tech.title}</span>
                                    </div>
                                 );
                              })}
                           </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-border/10">
                           <div className="space-y-2">
                              <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Portfolio Destination URL</Label>
                              <Input placeholder="https://..." value={showcaseForm.portfolioLink} onChange={e => setShowcaseForm({...showcaseForm, portfolioLink: e.target.value})} className="h-11 rounded-xl" />
                           </div>
                           <div className="space-y-2">
                              <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Link Protocol</Label>
                              <Select value={showcaseForm.linkType} onValueChange={v => setShowcaseForm({...showcaseForm, linkType: v as any})}>
                                 <SelectTrigger className="h-11 rounded-xl"><SelectValue /></SelectTrigger>
                                 <SelectContent className="rounded-xl">
                                    <SelectItem value="PRODUCTION_URL">LIVE PRODUCTION NODE</SelectItem>
                                    <SelectItem value="COMPLETION_REPORT">VERIFIED REPORT ARTIFACT</SelectItem>
                                    <SelectItem value="CUSTOM">BESPOKE ENDPOINT</SelectItem>
                                 </SelectContent>
                              </Select>
                           </div>
                        </div>

                        <div className="pt-8 flex justify-end">
                           <Button onClick={handleUpdateShowcase} disabled={isProcessing === true} className="px-12 h-14 rounded-2xl shadow-2xl font-black uppercase text-xs tracking-widest bg-primary">
                              {isProcessing === true ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                              Stabilize Metadata
                           </Button>
                        </div>
                     </Card>

                     {/* Licensing Handshake Integration */}
                     <Card className="border-none glass-card p-10 border-l-8 border-accent overflow-hidden relative">
                        <div className="absolute top-0 right-0 p-8 opacity-5"><ShieldCheck className="w-32 h-32" /></div>
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 relative z-10">
                           <div className="space-y-4">
                              <h3 className="text-2xl font-black tracking-tight uppercase">License Mesh Status</h3>
                              <p className="text-sm font-medium text-muted-foreground max-md leading-relaxed">Verification of the external APN License Platform synchronization node.</p>
                           </div>
                           <div className="flex flex-col items-end gap-3 shrink-0">
                              {entitlement ? (
                                <>
                                  <div className="flex items-center gap-3">
                                     <StatusIndicator status={entitlement.syncStatus === 'synced' ? 'success' : entitlement.syncStatus === 'failed' ? 'error' : 'pending'} label={entitlement.syncStatus} />
                                     <Badge variant="outline" className="text-[9px] font-black uppercase">{entitlement.plan} PLAN</Badge>
                                  </div>
                                  {entitlement.syncStatus !== 'synced' && (
                                    <Button onClick={handleRetrySync} disabled={isProcessing === entitlement.id} variant="outline" className="rounded-xl gap-2 font-black uppercase text-[10px] tracking-widest h-10">
                                       {isProcessing === entitlement.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCcw className="w-3.5 h-3.5" />}
                                       Retry Handshake
                                    </Button>
                                  )}
                                </>
                              ) : (
                                <Badge variant="outline" className="text-muted-foreground opacity-40 uppercase font-black px-4 h-9">No License Registry Node</Badge>
                              )}
                           </div>
                        </div>
                     </Card>
                  </div>

                  <div className="space-y-8">
                     <div className="p-8 bg-primary/5 rounded-[3rem] border border-primary/20 space-y-8 shadow-inner">
                        <h4 className="text-lg font-black tracking-tight uppercase flex items-center gap-3"><Monitor className="w-6 h-6 text-primary" /> Showcase Preview</h4>
                        <div className="relative aspect-video w-full rounded-2xl overflow-hidden border border-border/50 shadow-2xl bg-slate-900 group">
                           {project.image ? (
                             <img src={normalizeStorageUrl(project.image)} alt="" className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" />
                           ) : (
                             <div className="w-full h-full flex items-center justify-center opacity-10 bg-primary/5"><Briefcase className="w-12 h-12 text-white" /></div>
                           )}
                           <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                           <div className="absolute bottom-4 left-6 right-4"><p className="font-black text-white text-lg truncate leading-none uppercase">{showcaseForm.publicDisplayName || project.title}</p><p className="text-[8px] font-bold text-white/60 uppercase tracking-widest mt-1.5">{showcaseForm.tagline || 'Technical Solution Node'}</p></div>
                        </div>
                        <p className="text-[10px] font-medium text-muted-foreground leading-relaxed uppercase tracking-wider text-center px-4">
                           Preview of the high-fidelity landscape node as it will appear in the public discovery hub.
                        </p>
                     </div>

                     <Card className="border-none glass-card p-8 space-y-6">
                        <h4 className="text-sm font-black uppercase tracking-widest text-primary mb-6 flex items-center gap-2"><Globe className="w-4 h-4" /> Global Propagation</h4>
                        <div className="space-y-4">
                           <div className="flex justify-between items-center text-xs">
                              <span className="font-bold opacity-60 uppercase tracking-widest text-[9px]">Hub Listing</span>
                              <Badge variant={showcaseForm.isEnabled ? 'success' : 'secondary'} className="font-black uppercase">{showcaseForm.isEnabled ? 'ENABLED' : 'HIDDEN'}</Badge>
                           </div>
                           <div className="flex justify-between items-center text-xs">
                              <span className="font-bold opacity-60 uppercase tracking-widest text-[9px]">Quality Audit</span>
                              <Badge variant={showcaseForm.isApproved ? 'success' : 'warning'} className="font-black uppercase">{showcaseForm.isApproved ? 'VERIFIED' : 'PENDING'}</Badge>
                           </div>
                           <div className="flex justify-between items-center text-xs pt-4 border-t border-border/10">
                              <span className="font-bold opacity-60 uppercase tracking-widest text-[9px]">Service Node</span>
                              <span className="font-black text-primary uppercase text-[10px]">{services.find(s => s.id === project.serviceId)?.title || 'Discovery'}</span>
                           </div>
                           <div className="flex justify-between items-center text-xs">
                              <span className="font-bold opacity-60 uppercase tracking-widest text-[9px]">Stabilized Date</span>
                              <span className="font-black text-foreground uppercase text-[10px]">{project.actualCompletionDate ? format(resolveDate(project.actualCompletionDate)!, 'MMM dd, yyyy') : 'IN PROGRESS'}</span>
                           </div>
                        </div>
                        <div className="pt-6 border-t border-border/20">
                           <Button onClick={handlePublish} disabled={isProcessing === true} className="w-full h-14 rounded-2xl shadow-3xl bg-primary text-white font-black uppercase text-xs tracking-widest">
                              {isProcessing === true ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Rocket className="w-4 h-4 mr-2" />}
                              Publish to Hub
                           </Button>
                        </div>
                     </Card>
                  </div>
               </div>
            </TabsContent>
            
            <TabsContent value="docs" className="animate-fade-in-up space-y-8">
               <div className="flex justify-between items-center">
                  <h3 className="text-2xl font-black tracking-tight uppercase font-headline">Mission Artifacts</h3>
                  {hasPermission(APN_PERMISSIONS.DOCUMENTS_CREATE) && (
                    <Button onClick={() => setIsProjectDocDialogOpen(true)} className="rounded-2xl gap-2 h-12 shadow-xl bg-primary text-white">
                      <Plus className="w-4 h-4" /> Initialize Artifact
                    </Button>
                  )}
               </div>

               {loadingProjectDocs ? (
                 <div className="flex justify-center p-24"><Loader2 className="animate-spin text-primary w-10 h-10" /></div>
               ) : aggregatedDocs.length === 0 ? (
                 <EmptyState 
                    icon={FileSearch2} 
                    title="Registry Quiescent" 
                    description="No technical artifacts resolved for this mission node." 
                    actionLabel={hasPermission(APN_PERMISSIONS.DOCUMENTS_CREATE) ? "Initialize First Artifact" : undefined}
                    onAction={() => setIsProjectDocDialogOpen(true)}
                 />
               ) : (
                 <Card className="border-none glass-card overflow-hidden shadow-2xl">
                   <div className="overflow-x-auto custom-scrollbar">
                     <table className="w-full text-left">
                        <thead className="bg-secondary/5 border-b border-border/30">
                           <tr>
                              <th className="p-6 text-[10px] font-black uppercase tracking-widest opacity-60">Identity Node / ID</th>
                              <th className="p-6 text-[10px] font-black uppercase tracking-widest opacity-60">Category</th>
                              <th className="p-6 text-[10px] font-black uppercase tracking-widest opacity-60">Technicals</th>
                              <th className="p-6 text-[10px] font-black uppercase tracking-widest opacity-60">Stabilized</th>
                              <th className="p-6 text-right text-[10px] font-black uppercase tracking-widest opacity-60">Action</th>
                           </tr>
                        </thead>
                        <tbody className="divide-y divide-border/10">
                           {aggregatedDocs.map((doc) => (
                             <tr key={doc.id} className="group hover:bg-primary/[0.02] transition-all">
                                <td className="p-6">
                                   <div className="flex items-center gap-4">
                                      <div className="w-10 h-10 bg-primary/5 rounded-xl flex items-center justify-center border border-primary/20 group-hover:scale-110 transition-transform">
                                         {doc.category === 'INVOICE' || doc.category === 'RECEIPT' ? <Receipt className="w-5 h-5 text-primary" /> : <FileText className="w-5 h-5 text-primary" />}
                                      </div>
                                      <div>
                                         <p className="font-bold text-sm group-hover:text-primary transition-colors truncate max-w-[240px]">{doc.title}</p>
                                         <p className="text-[9px] font-mono text-muted-foreground uppercase mt-0.5">{doc.displayId}</p>
                                      </div>
                                   </div>
                                </td>
                                <td className="p-6">
                                   <Badge variant="outline" className="text-[8px] font-black uppercase bg-secondary/5 border-border/50">{doc.category.replace('_', ' ')}</Badge>
                                </td>
                                <td className="p-6">
                                   <div className="space-y-1">
                                      <p className="text-xs font-bold text-foreground/70">{doc.type}</p>
                                      <p className="text-[9px] font-black text-muted-foreground uppercase">{doc.size}</p>
                                   </div>
                                </td>
                                <td className="p-6">
                                   <div className="space-y-1">
                                      <p className="text-[10px] font-bold text-foreground/70">{doc.date ? format(doc.date, 'MMM dd, yyyy') : 'N/A'}</p>
                                      <p className="text-[8px] font-black uppercase text-muted-foreground opacity-40">By {doc.uploadedBy}</p>
                                   </div>
                                </td>
                                <td className="p-6 text-right">
                                   <div className="flex justify-end gap-2">
                                      <Button variant="ghost" size="icon" onClick={() => window.open(doc.url, '_blank')} className="rounded-xl h-10 w-10 hover:bg-primary hover:text-white transition-all">
                                         {doc.url.startsWith('/') ? <ArrowUpRight className="w-4 h-4" /> : <Download className="w-4 h-4" />}
                                      </Button>
                                   </div>
                                </td>
                             </tr>
                           ))}
                        </tbody>
                     </table>
                   </div>
                 </Card>
               )}
            </TabsContent>
            
            <TabsContent value="history" className="animate-fade-in-up space-y-12">
               <Tabs value={historyTab} onValueChange={setHistoryTab} className="w-full">
                  <div className="flex justify-between items-center mb-8">
                     <TabsList className="bg-secondary/30 p-1.5 rounded-2xl border border-border/40 h-auto">
                        <TabsTrigger value="cases" className="px-6 py-2.5 rounded-xl font-bold gap-2 text-xs">
                           <Target className="w-4 h-4" /> Mission Cases
                        </TabsTrigger>
                        <TabsTrigger value="versions" className="px-6 py-2.5 rounded-xl font-bold gap-2 text-xs">
                           <HistoryIcon className="w-4 h-4" /> Production Versions
                        </TabsTrigger>
                     </TabsList>
                     
                     <div className="flex gap-4">
                        {historyTab === 'cases' ? (
                          <Button onClick={() => {
                             setCaseForm({ 
                               title: '', description: '', type: 'SUPPORT', priority: 'NORMAL', status: 'OPEN', 
                               assignedStaff: [], contactDetails: '', internalNotes: '', resolution: '',
                               relatedVersionId: '', reportedAt: format(new Date(), 'yyyy-MM-dd'),
                               billingType: 'BILLABLE', quoteAmount: '0', amountPaid: '0', currency: 'USD',
                               paymentStatus: 'UNPAID', paymentMethod: '', transactionRef: '', paymentDate: ''
                             });
                             setSelectedCase(null);
                             setIsCaseDialogOpen(true);
                          }} size="sm" className="rounded-xl gap-2 font-black uppercase text-[10px] h-11 px-6 shadow-xl">
                             <PlusCircle className="w-4 h-4" /> Initialize Case Node
                          </Button>
                        ) : (
                          <Button onClick={() => setIsVersionDialogOpen(true)} size="sm" variant="outline" className="rounded-xl gap-2 font-black uppercase text-[10px] h-11 px-6 border-primary/20 text-primary">
                             <Save className="w-4 h-4" /> Capture Snapshot
                          </Button>
                        )}
                     </div>
                  </div>

                  <TabsContent value="cases" className="space-y-6 mt-0">
                     {loadingCases ? (
                        <div className="flex justify-center py-20"><Loader2 className="animate-spin text-primary w-8 h-8" /></div>
                     ) : cases.length === 0 ? (
                        <EmptyState icon={Target} title="No Cases Resolved" description="No specialized discovery incidents or mission phases have been recorded." />
                     ) : (
                        <div className="grid grid-cols-1 gap-4">
                           {cases.map((c: any) => (
                              <Card key={c.id} className="border-none glass-card group hover:bg-primary/[0.02] transition-all cursor-pointer" onClick={() => handleOpenCase(c)}>
                                 <CardContent className="p-8 flex items-center justify-between">
                                    <div className="flex items-center gap-6">
                                       <div className={cn(
                                          "w-12 h-12 rounded-2xl flex items-center justify-center border transition-transform",
                                          c.status === 'RESOLVED' ? "bg-green-500/10 border-green-500/20 text-green-600" : 
                                          c.priority === 'CRITICAL' ? "bg-destructive/10 border-destructive/20 text-destructive" :
                                          "bg-primary/5 border-primary/20 text-primary group-hover:scale-110"
                                       )}>
                                          <Target className="w-6 h-6" />
                                       </div>
                                       <div>
                                          <div className="flex items-center gap-3">
                                             <h4 className="text-xl font-black uppercase tracking-tight">{c.title}</h4>
                                             <Badge variant="outline" className="text-[8px] font-mono opacity-60 uppercase">{c.displayId}</Badge>
                                          </div>
                                          <p className="text-xs font-medium text-muted-foreground mt-1 line-clamp-1">{c.description}</p>
                                          <div className="flex items-center gap-4 mt-3">
                                             <StatusIndicator status={c.status} label={c.status} />
                                             <Badge variant="outline" className="text-[8px] font-black uppercase">{c.type}</Badge>
                                             <span className="text-[10px] font-black uppercase opacity-40">{format(resolveDate(c.createdAt)!, 'MMM dd, yyyy')}</span>
                                          </div>
                                       </div>
                                    </div>
                                    <ChevronRight className="w-5 h-5 opacity-20 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                                 </CardContent>
                              </Card>
                           ))}
                        </div>
                     )}
                  </TabsContent>

                  <TabsContent value="versions" className="space-y-12 mt-0">
                     {loadingVersions ? (
                        <div className="flex justify-center py-20"><Loader2 className="animate-spin text-primary w-8 h-8" /></div>
                     ) : versions.length === 0 ? (
                        <EmptyState icon={HistoryIcon} title="No Snapshots Archived" description="Initialize a version snapshot to preserve the current state of production." />
                     ) : (
                        <div className="relative pl-12 space-y-12 before:absolute before:left-[19px] before:top-4 before:bottom-4 before:w-[2px] before:bg-border/40">
                           {versions.map((v: any, idx: number) => (
                              <div key={v.id} className="relative animate-fade-in-up" style={{ animationDelay: `${idx * 100}ms` }}>
                                 <div className="absolute -left-[45px] top-1 w-8 h-8 rounded-full bg-background border-4 border-primary flex items-center justify-center z-10 shadow-lg">
                                    <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                                 </div>
                                 <Card className="border-none glass-card p-10 space-y-8 relative overflow-hidden group">
                                    <div className="flex flex-col md:flex-row justify-between items-start gap-6">
                                       <div className="space-y-1">
                                          <p className="text-4xl font-black tracking-tighter text-primary group-hover:scale-105 transition-transform origin-left">V{v.versionNumber}</p>
                                          <div className="flex items-center gap-3 text-[10px] font-black uppercase text-muted-foreground opacity-60 tracking-widest">
                                             <span>{format(resolveDate(v.capturedAt)!, 'MMMM dd, yyyy HH:mm')}</span>
                                             <span>•</span>
                                             <span>By {v.uploaderEmail}</span>
                                          </div>
                                       </div>
                                       <div className="flex gap-3">
                                          {v.artifactId && (
                                             <Button onClick={() => handleDownloadSecureArtifact(v.artifactId)} disabled={isProcessing === v.artifactId} size="sm" className="rounded-xl text-[9px] font-black uppercase tracking-widest h-9 bg-primary text-white shadow-lg">
                                                {isProcessing === v.artifactId ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-2" /> : <Download className="w-3.5 h-3.5 mr-2" />} 
                                                Download Artifact
                                             </Button>
                                          )}
                                       </div>
                                    </div>
                                    <div className="p-6 bg-secondary/5 rounded-2xl border border-border/50">
                                       <p className="text-[9px] font-black uppercase text-primary mb-3 tracking-widest">Change Ledger</p>
                                       <p className="text-sm font-medium leading-relaxed text-muted-foreground">{v.changeLog}</p>
                                    </div>
                                    {v.relatedCaseIds?.length > 0 && (
                                       <div className="flex flex-wrap gap-2 pt-4">
                                          <span className="text-[8px] font-black uppercase text-muted-foreground mr-2">Linked Cases:</span>
                                          {v.relatedCaseIds.map((caseId: string) => {
                                             const caseNode = cases.find(c => c.id === caseId);
                                             return (
                                                <Badge key={caseId} variant="outline" className="text-[7px] font-black uppercase opacity-60">
                                                   {caseNode?.displayId || caseId}
                                                </Badge>
                                             );
                                          })}
                                       </div>
                                    )}
                                 </Card>
                              </div>
                           ))}
                        </div>
                     )}
                  </TabsContent>
               </Tabs>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* --- CASE DETAIL VIEWPORT --- */}
      <Dialog open={isCaseDetailOpen} onOpenChange={setIsCaseDetailOpen}>
        <DialogContent className="glass-card border-none max-w-5xl rounded-[3rem] p-0 overflow-hidden h-[85vh] flex flex-col shadow-3xl">
           {selectedCase && (
             <>
               <header className="p-8 border-b bg-secondary/5 flex justify-between items-center">
                  <div className="space-y-1">
                     <div className="flex items-center gap-3">
                        <Badge variant="outline" className="font-mono text-[8px] uppercase">{selectedCase.displayId}</Badge>
                        <StatusIndicator status={selectedCase.status} label={selectedCase.status} />
                     </div>
                     <DialogTitle className="text-3xl font-black uppercase">{selectedCase.title}</DialogTitle>
                  </div>
                  <div className="flex gap-3">
                     <Button variant="outline" onClick={() => { setIsCaseDetailOpen(false); setCaseForm(selectedCase); setIsCaseDialogOpen(true); }} className="rounded-xl h-10 px-4 gap-2 font-black uppercase text-[10px]">
                        <Edit3 className="w-4 h-4" /> Edit
                     </Button>
                     <Button variant="ghost" size="icon" onClick={() => setIsCaseDetailOpen(false)}><X className="w-6 h-6" /></Button>
                  </div>
               </header>
               <div className="flex-1 overflow-y-auto custom-scrollbar p-10 space-y-12">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
                     <div className="lg:col-span-8 space-y-10">
                        <div className="space-y-4">
                           <h4 className="text-[10px] font-black uppercase tracking-widest text-primary flex items-center gap-2"><FileText className="w-4 h-4" /> Case Narrative</h4>
                           <div className="p-8 bg-secondary/5 rounded-[2rem] border border-border/40 shadow-inner italic">
                              <p className="text-sm font-medium leading-relaxed text-muted-foreground">"{selectedCase.description}"</p>
                           </div>
                        </div>

                        {/* Financial Ledger Section */}
                        <div className="space-y-6">
                           <h4 className="text-[10px] font-black uppercase tracking-widest text-green-600 flex items-center gap-2"><DollarSign className="w-4 h-4" /> Settlement Mesh</h4>
                           <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                              <div className="p-6 bg-background rounded-3xl border border-border/50 shadow-xl space-y-3">
                                 <p className="text-[9px] font-black uppercase text-muted-foreground">Protocol</p>
                                 <Badge variant="outline" className="h-6 font-black uppercase text-[8px]">{selectedCase.billingType}</Badge>
                              </div>
                              <div className="p-6 bg-background rounded-3xl border border-border/50 shadow-xl space-y-1">
                                 <p className="text-[9px] font-black uppercase text-muted-foreground">Investment</p>
                                 <p className="text-xl font-black">{selectedCase.currency} ${selectedCase.quoteAmount?.toLocaleString()}</p>
                              </div>
                              <div className="p-6 bg-background rounded-3xl border border-border/50 shadow-xl space-y-1">
                                 <p className="text-[9px] font-black uppercase text-muted-foreground">Status</p>
                                 <StatusIndicator status={selectedCase.paymentStatus} label={selectedCase.paymentStatus} />
                              </div>
                           </div>
                           
                           {selectedCase.billingType === 'BILLABLE' && (
                             <div className="p-8 bg-green-500/5 rounded-[2rem] border border-green-500/20 flex flex-col md:flex-row items-center justify-between gap-6">
                                <div>
                                   <p className="text-[9px] font-black uppercase text-green-700 tracking-widest">Outstanding Balance</p>
                                   <p className="text-3xl font-black text-green-800">${selectedCase.balanceDue?.toLocaleString()}</p>
                                </div>
                                <div className="text-right">
                                   <p className="text-[9px] font-black uppercase text-muted-foreground mb-1">Settled So Far</p>
                                   <p className="text-sm font-bold opacity-60">${selectedCase.amountPaid?.toLocaleString()}</p>
                                </div>
                             </div>
                           )}
                        </div>

                        <div className="space-y-4 pt-6 border-t border-border/10">
                           <h4 className="text-[10px] font-black uppercase tracking-widest text-primary flex items-center gap-2"><HistoryIcon className="w-4 h-4" /> Activity Ledger</h4>
                           <div className="space-y-4 max-h-[400px] overflow-y-auto pr-4 custom-scrollbar">
                              {selectedCase.activity?.map((act: any, idx: number) => (
                                <div key={idx} className="flex gap-4 p-5 bg-background border border-border/40 rounded-2xl relative group hover:border-primary/20 transition-all">
                                   <div className="w-1 h-full bg-primary/20 absolute left-0 top-0 rounded-l-2xl group-hover:bg-primary/40 transition-colors" />
                                   <div className="flex-1 min-w-0">
                                      <div className="flex justify-between items-start gap-4 mb-2">
                                         <p className="text-[10px] font-black uppercase text-primary tracking-tight">{act.actorEmail}</p>
                                         <span className="text-[8px] font-bold text-muted-foreground uppercase opacity-40">{format(resolveDate(act.timestamp)!, 'MMM dd, HH:mm:ss')}</span>
                                      </div>
                                      <p className="text-xs font-medium leading-relaxed text-foreground/80">{act.content}</p>
                                   </div>
                                </div>
                              ))}
                           </div>
                           <div className="relative pt-6">
                              <Textarea 
                                placeholder="Add technical activity node..." 
                                value={newCaseActivity}
                                onChange={e => setNewCaseActivity(e.target.value)}
                                className="min-h-[100px] rounded-3xl bg-secondary/5 pr-16 shadow-inner"
                              />
                              <Button onClick={handleAddActivity} disabled={isProcessing === 'add_activity' || !newCaseActivity.trim()} size="icon" className="absolute bottom-4 right-4 h-10 w-10 rounded-xl shadow-2xl transition-all active:scale-95">
                                 {isProcessing === 'add_activity' ? <Loader2 className="w-4 h-4 animate-spin" /> : <SendHorizontal className="w-4 h-4" />}
                              </Button>
                           </div>
                        </div>
                     </div>

                     <div className="lg:col-span-4 space-y-8">
                        <Card className="border-none glass-card p-8 bg-primary/5 border border-primary/20 space-y-6">
                           <h4 className="text-[10px] font-black uppercase tracking-widest text-primary">Metadata Hub</h4>
                           <div className="space-y-4">
                              <div>
                                 <p className="text-[8px] font-black uppercase opacity-40 mb-1">Assigned Mesh</p>
                                 <div className="flex flex-wrap gap-2">
                                    {selectedCase.assignedStaff?.map((uid: string) => {
                                       const s = staffMembers.find(m => (m.uid || m.id) === uid);
                                       return <Badge key={uid} variant="secondary" className="text-[7px]">{s?.name}</Badge>;
                                    })}
                                 </div>
                              </div>
                              <div>
                                 <p className="text-[8px] font-black uppercase opacity-40 mb-1">Contact Protocol</p>
                                 <p className="text-[10px] font-bold">{selectedCase.contactDetails || 'None recorded.'}</p>
                              </div>
                              <div>
                                 <p className="text-[8px] font-black uppercase opacity-40 mb-1">Priority</p>
                                 <Badge variant={selectedCase.priority === 'CRITICAL' ? 'destructive' : 'secondary'} className="text-[8px] font-black">{selectedCase.priority}</Badge>
                              </div>
                           </div>
                        </Card>

                        {selectedCase.status !== 'RESOLVED' && selectedCase.status !== 'CLOSED' && (
                          <Button onClick={() => handleUpdateCaseStatus('RESOLVED')} disabled={isProcessing === 'update_case'} className="w-full h-16 rounded-[1.5rem] bg-green-600 hover:bg-green-700 text-white font-black uppercase text-xs tracking-widest gap-3 shadow-2xl">
                             <CheckCircle2 className="w-5 h-5" /> Mark Resolved
                          </Button>
                        )}
                     </div>
                  </div>
               </div>
               <DialogFooter className="p-8 border-t border-border/20 bg-secondary/5">
                  <Button variant="ghost" onClick={() => setIsCaseDetailOpen(false)} className="rounded-xl h-12 px-10">Close Hub</Button>
               </DialogFooter>
             </>
           )}
        </DialogContent>
      </Dialog>

      {/* --- CASE ARCHITECT DIALOG --- */}
      <Dialog open={isCaseDialogOpen} onOpenChange={setIsCaseDialogOpen}>
        <DialogContent className="glass-card border-none max-w-4xl rounded-[3rem] p-12 h-[90vh] flex flex-col shadow-3xl">
           <DialogHeader className="space-y-4 text-center shrink-0">
              <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 mx-auto">
                 <Target className="w-10 h-10 text-primary" />
              </div>
              <DialogTitle className="text-3xl font-black uppercase tracking-tight">{selectedCase ? 'Modify Case Node' : 'Initialize Case Node'}</DialogTitle>
              <DialogDescription className="text-lg font-medium text-center">Engineer a specialized technical discovery or support protocol.</DialogDescription>
           </DialogHeader>
           <div className="flex-1 py-8 space-y-12 overflow-y-auto custom-scrollbar pr-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                 <div className="space-y-8">
                    <h3 className="text-xs font-black uppercase tracking-[0.3em] text-primary flex items-center gap-2"><FileText className="w-4 h-4" /> Core Mission</h3>
                    <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-primary ml-1">Case Title</Label><Input value={caseForm.title} onChange={e => setCaseForm({...caseForm, title: e.target.value})} className="h-12 rounded-xl font-bold" /></div>
                    <div className="grid grid-cols-2 gap-6">
                       <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase text-primary ml-1">Type / Category</Label>
                          <Select value={caseForm.type} onValueChange={v => setCaseForm({...caseForm, type: v})}>
                             <SelectTrigger className="h-11 rounded-xl"><SelectValue /></SelectTrigger>
                             <SelectContent className="rounded-xl">
                                {CASE_TYPE_OPTIONS.map(opt => <SelectItem key={opt.id} value={opt.id}>{opt.label.toUpperCase()}</SelectItem>)}
                             </SelectContent>
                          </Select>
                       </div>
                       <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase text-primary ml-1">Priority</Label>
                          <Select value={caseForm.priority} onValueChange={v => setCaseForm({...caseForm, priority: v})}>
                             <SelectTrigger className="h-11 rounded-xl"><SelectValue /></SelectTrigger>
                             <SelectContent className="rounded-xl">
                                {TASK_PRIORITY_OPTIONS.map(opt => <SelectItem key={opt.id} value={opt.id}>{opt.label.toUpperCase()}</SelectItem>)}
                             </SelectContent>
                          </Select>
                       </div>
                    </div>
                    <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-primary ml-1">Narrative Description</Label><Textarea value={caseForm.description} onChange={e => setCaseForm({...caseForm, description: e.target.value})} className="min-h-[100px] rounded-2xl" /></div>
                 </div>

                 <div className="space-y-8">
                    <h3 className="text-xs font-black uppercase tracking-[0.3em] text-accent flex items-center gap-2"><Banknote className="w-4 h-4" /> Financial Protocol</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                       <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase text-primary ml-1">Billing Protocol</Label>
                          <Select value={caseForm.billingType} onValueChange={v => setCaseForm({...caseForm, billingType: v})}>
                             <SelectTrigger className="h-11 rounded-xl"><SelectValue /></SelectTrigger>
                             <SelectContent className="rounded-xl">
                                {CASE_BILLING_OPTIONS.map(opt => <SelectItem key={opt.id} value={opt.id}>{opt.label.toUpperCase()}</SelectItem>)}
                             </SelectContent>
                          </Select>
                       </div>
                       <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase text-primary ml-1">Payment Lifecycle</Label>
                          <Select value={caseForm.paymentStatus} onValueChange={v => setCaseForm({...caseForm, paymentStatus: v})}>
                             <SelectTrigger className="h-11 rounded-xl"><SelectValue /></SelectTrigger>
                             <SelectContent className="rounded-xl">
                                {CASE_PAYMENT_STATUSES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                             </SelectContent>
                          </Select>
                       </div>
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                       <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase text-primary ml-1">Quote Value</Label>
                          <Input type="number" value={caseForm.quoteAmount} onChange={e => setCaseForm({...caseForm, quoteAmount: e.target.value})} className="h-11 rounded-xl" />
                       </div>
                       <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase text-primary ml-1">Settled Value</Label>
                          <Input type="number" value={caseForm.amountPaid} onChange={e => setCaseForm({...caseForm, amountPaid: e.target.value})} className="h-11 rounded-xl" />
                       </div>
                    </div>

                    <div className="space-y-2">
                       <Label className="text-[10px] font-black uppercase text-primary ml-1">Transaction Node (Reference)</Label>
                       <Input placeholder="Receipt ID or Ref..." value={caseForm.transactionRef} onChange={e => setCaseForm({...caseForm, transactionRef: e.target.value})} className="h-11 rounded-xl font-mono text-xs" />
                    </div>
                 </div>
              </div>
              
              <div className="space-y-8 pt-6 border-t border-border/10">
                 <h4 className="text-[11px] font-black uppercase tracking-[0.4em] text-primary flex items-center gap-3"><Users className="w-4 h-4" /> Personnel Mesh</h4>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                    <div className="space-y-4">
                       <Label className="text-[10px] font-black uppercase text-primary ml-1">Assigned Specialists</Label>
                       <div className="grid grid-cols-1 gap-2 p-4 bg-secondary/5 rounded-2xl border border-border/50 max-h-[180px] overflow-y-auto custom-scrollbar">
                          {staffMembers.map(member => {
                             const uid = member.uid || member.id;
                             const isSelected = caseForm.assignedStaff.includes(uid);
                             return (
                               <div key={uid} onClick={() => toggleCaseStaff(uid)} className={cn("p-2 rounded-lg border transition-all cursor-pointer flex items-center gap-2", isSelected ? "bg-primary/5 border-primary" : "border-transparent hover:bg-background")}>
                                  <Checkbox checked={isSelected} />
                                  <span className="text-[10px] font-bold truncate">{member.name}</span>
                               </div>
                             );
                          })}
                       </div>
                    </div>
                    <div className="space-y-6">
                       <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-primary ml-1">Contact / Appointment Details</Label><Input placeholder="e.g. Teams Call Scheduled March 24" value={caseForm.contactDetails} onChange={e => setCaseForm({...caseForm, contactDetails: e.target.value})} className="h-11 rounded-xl" /></div>
                       <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-primary ml-1">Internal Ledger Notes</Label><Textarea value={caseForm.internalNotes} onChange={e => setCaseForm({...form, internalNotes: e.target.value})} className="min-h-[80px] rounded-2xl" /></div>
                    </div>
                 </div>
              </div>
           </div>
           <DialogFooter className="pt-8 border-t border-border/20 shrink-0 gap-3">
              <Button variant="ghost" onClick={() => setIsCaseDialogOpen(false)} className="rounded-xl h-12 px-8">Abort</Button>
              <Button onClick={handleSaveCase} disabled={isProcessing === 'save_case' || !caseForm.title} className="flex-1 shadow-3xl h-14 rounded-2xl font-black uppercase text-xs tracking-widest bg-primary text-white">
                 {isProcessing === 'save_case' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />} 
                 {selectedCase ? 'Synchronize Registry' : 'Initialize Case'}
              </Button>
           </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Completion Dialog */}
      <Dialog open={isCompletionDialogOpen} onOpenChange={setIsCompletionDialogOpen}>
        <DialogContent className="glass-card border-none max-lg rounded-[2.5rem] p-12 text-center shadow-[0_50px_100px_-20px_rgba(0,0,0,0.4)]">
          <DialogHeader className="space-y-4">
             <DialogTitle className="text-3xl font-black">Complete Project</DialogTitle>
             <DialogDescription>Move this project to the finished registry and set the live URL.</DialogDescription>
          </DialogHeader>
          <div className="py-8 space-y-4">
             <Input placeholder="Live Production URL (https://...)" value={productionUrl} onChange={e => setProductionUrl(e.target.value)} className="h-12 text-center rounded-xl" />
          </div>
          <DialogFooter className="gap-3">
             <Button variant="ghost" onClick={() => setIsCompletionDialogOpen(false)} className="flex-1">Cancel</Button>
             <Button onClick={async () => { setIsProcessing(true); await completeProjectNode(id as string, productionUrl); setIsProcessing(false); setIsCompletionDialogOpen(false); toast({ title: "Project Completed" }); }} disabled={isProcessing === true || !productionUrl} className="flex-1 shadow-2xl">Confirm Completion</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Version Snapshot Dialog */}
      <Dialog open={isVersionDialogOpen} onOpenChange={setIsVersionDialogOpen}>
        <DialogContent className="glass-card border-none max-w-5xl rounded-[3rem] p-12 h-[90vh] flex flex-col shadow-3xl">
           <DialogHeader className="space-y-4 text-center shrink-0">
              <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 mx-auto">
                 <HistoryIcon className="w-10 h-10 text-primary" />
              </div>
              <DialogTitle className="text-3xl font-black uppercase">Capture Snapshot</DialogTitle>
              <DialogDescription className="text-lg font-medium text-center">Archive a technical version node and secure artifacts.</DialogDescription>
           </DialogHeader>
           <div className="flex-1 py-8 space-y-10 overflow-y-auto custom-scrollbar pr-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                 <div className="space-y-6">
                    <div className="space-y-2"><Label className="text-[10px] font-black uppercase ml-1">Version Node Identifier (e.g. 1.0.0)</Label><Input value={versionForm.versionNumber} onChange={e => setVersionForm({...versionForm, versionNumber: e.target.value})} className="h-12 rounded-xl font-black" /></div>
                    <div className="space-y-2"><Label className="text-[10px] font-black uppercase ml-1">Change Ledger Narrative</Label><Textarea value={versionForm.changeLog} onChange={e => setVersionForm({...versionForm, changeLog: e.target.value})} className="min-h-[150px] rounded-3xl" /></div>
                    
                    <div className="space-y-4 pt-4">
                       <Label className="text-[10px] font-black uppercase text-primary ml-1">Resolved Cases</Label>
                       <div className="grid grid-cols-1 gap-2 p-4 bg-secondary/5 rounded-2xl border border-border/50 max-h-[200px] overflow-y-auto custom-scrollbar">
                          {cases.filter(c => c.status === 'RESOLVED' || c.status === 'CLOSED').map(c => {
                             const isSelected = versionForm.relatedCaseIds.includes(c.id);
                             return (
                                <div key={c.id} onClick={() => toggleVersionCase(c.id)} className={cn("p-2 rounded-lg border transition-all cursor-pointer flex items-center gap-2", isSelected ? "bg-primary/5 border-primary" : "border-transparent hover:bg-background")}>
                                   <Checkbox checked={isSelected} />
                                   <span className="text-[10px] font-bold truncate">{c.displayId}: {c.title}</span>
                                </div>
                             );
                          })}
                       </div>
                    </div>
                 </div>

                 <div className="space-y-8">
                    <div className="space-y-4">
                       <h4 className="text-xs font-black uppercase tracking-widest text-primary flex items-center gap-2"><Upload className="w-4 h-4" /> Production Artifact</h4>
                       <div 
                        onClick={() => versionArtifactInputRef.current?.click()}
                        className="p-8 border-2 border-dashed border-border/50 rounded-[2.5rem] bg-secondary/5 hover:bg-secondary/10 hover:border-primary/40 transition-all text-center space-y-4 cursor-pointer relative overflow-hidden"
                       >
                          {uploadProgress > 0 && (
                            <div className="absolute inset-0 bg-background/60 backdrop-blur-sm z-20 flex flex-col items-center justify-center gap-4">
                               <Loader2 className="w-8 h-8 animate-spin text-primary" />
                               <span className="text-[10px] font-black text-primary">{uploadProgress}%</span>
                            </div>
                          )}
                          <div className="w-12 h-12 rounded-xl bg-background border border-border/50 flex items-center justify-center mx-auto shadow-inner group-hover:scale-110 transition-transform duration-500">
                             <FileIcon className="w-6 h-6 text-muted-foreground opacity-40" />
                          </div>
                          <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Initialize Propagation (Max 20MB)</p>
                          <input type="file" ref={versionArtifactInputRef} className="hidden" onChange={handleVersionArtifactUpload} />
                       </div>
                       
                       {versionForm.artifactId && (
                          <div className="p-4 bg-primary/5 rounded-2xl border border-primary/20 flex items-center justify-between animate-fade-in-up">
                             <div className="flex items-center gap-3">
                                <ShieldCheck className="w-4 h-4 text-primary" />
                                <span className="text-[10px] font-black uppercase opacity-60 truncate max-w-[200px]">{versionForm.artifactUrl.split('/').pop()}</span>
                             </div>
                             <Button variant="ghost" size="icon" onClick={() => setVersionForm(f => ({...f, artifactId: '', artifactUrl: ''}))} className="h-8 w-8 text-destructive"><X className="w-4 h-4" /></Button>
                          </div>
                       )}
                    </div>

                    {/* --- ARTIFACT SECURITY MESH --- */}
                    <div className="space-y-6 pt-6 border-t border-border/10">
                       <h4 className="text-xs font-black uppercase tracking-widest text-primary flex items-center gap-2"><Lock className="w-4 h-4" /> Artifact Security Mesh</h4>
                       <p className="text-[10px] font-medium text-muted-foreground uppercase leading-relaxed tracking-wider">Select personnel nodes and assign specific retrieval rights.</p>
                       <div className="space-y-3 max-h-[250px] overflow-y-auto custom-scrollbar pr-2">
                          {staffMembers.map(member => {
                             const uid = member.uid || member.id;
                             const perm = versionForm.authorizedPermissions[uid] || { view: false, download: false };
                             return (
                               <div key={uid} className={cn(
                                 "p-3 rounded-2xl border transition-all flex items-center justify-between",
                                 (perm.view || perm.download) ? "bg-primary/5 border-primary/20" : "bg-secondary/5 border-transparent"
                               )}>
                                  <div className="flex items-center gap-3 min-w-0 flex-1">
                                     <Avatar className="h-8 w-8 border border-border/50 shadow-sm"><AvatarFallback className="text-[8px] font-black">{member.name?.charAt(0)}</AvatarFallback></Avatar>
                                     <span className="text-[10px] font-bold truncate">{member.name}</span>
                                  </div>
                                  <div className="flex gap-2">
                                     <button onClick={() => toggleVersionPermission(uid, 'view')} className={cn("px-3 py-1 rounded-lg text-[7px] font-black uppercase border transition-all", perm.view ? "bg-primary text-white border-primary" : "bg-background border-border/50 text-muted-foreground opacity-40")}>View</button>
                                     <button onClick={() => toggleVersionPermission(uid, 'download')} className={cn("px-3 py-1 rounded-lg text-[7px] font-black uppercase border transition-all", perm.download ? "bg-accent text-white border-accent" : "bg-background border-border/50 text-muted-foreground opacity-40")}>Download</button>
                                  </div>
                               </div>
                             );
                          })}
                       </div>
                    </div>
                 </div>
              </div>
           </div>
           <DialogFooter className="pt-8 border-t border-border/20 shrink-0 gap-3">
              <Button variant="ghost" onClick={() => setIsVersionDialogOpen(false)} className="rounded-xl px-8 h-12">Abort</Button>
              <Button onClick={handleSaveVersion} disabled={isProcessing === 'save_version' || !versionForm.versionNumber || (versionForm.artifactId === '' && !versionForm.artifactUrl)} className="flex-1 shadow-3xl h-14 rounded-2xl font-black uppercase text-xs tracking-widest bg-primary text-white">
                 {isProcessing === 'save_version' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />} Archive Snapshot
              </Button>
           </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Task Initiation Dialog */}
      <Dialog open={isTaskDialogOpen} onOpenChange={setIsTaskDialogOpen}>
        <DialogContent className="glass-card border-none max-w-4xl rounded-[3rem] p-0 overflow-hidden h-[90vh] flex flex-col shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)]">
          <header className="p-8 border-b bg-secondary/5 flex justify-between items-center shrink-0">
             <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20">
                   <Target className="w-7 h-7 text-primary" />
                </div>
                <div>
                   <DialogTitle className="text-2xl font-black uppercase tracking-tight">Initialize Mission Task</DialogTitle>
                   <DialogDescription className="text-xs font-medium text-muted-foreground">Orchestrate a technical deliverable for the production mesh.</DialogDescription>
                </div>
             </div>
             <Button variant="ghost" size="icon" onClick={() => setIsTaskDialogOpen(false)}><X className="w-6 h-6" /></Button>
          </header>

          <div className="flex-1 py-8 px-8 md:px-12 space-y-10 overflow-y-auto custom-scrollbar pr-4">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="space-y-8">
                   <h3 className="text-xs font-black uppercase tracking-[0.3em] text-primary flex items-center gap-3"><FileText className="w-4 h-4" /> Technical Blueprint</h3>
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Task Title</Label>
                      <Input placeholder="e.g. Logic Mesh Refinement" value={taskForm.title} onChange={e => setTaskForm({...taskForm, title: e.target.value})} className="h-12 rounded-xl font-bold" />
                   </div>
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Technical Description</Label>
                      <Textarea placeholder="Define objectives..." value={taskForm.description} onChange={e => setTaskForm({...taskForm, description: e.target.value})} className="min-h-[120px] rounded-2xl" />
                   </div>

                   <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-2">
                         <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Priority Protocol</Label>
                         <Select value={taskForm.priority} onValueChange={v => setTaskForm({...taskForm, priority: v})}>
                            <SelectTrigger className="h-11 rounded-xl"><SelectValue /></SelectTrigger>
                            <SelectContent className="rounded-xl">
                               {TASK_PRIORITY_OPTIONS.map(opt => <SelectItem key={opt.id} value={opt.id}>{opt.label.toUpperCase()}</SelectItem>)}
                            </SelectContent>
                         </Select>
                      </div>
                      <div className="space-y-2">
                         <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Active Status</Label>
                         <Select value={taskForm.status} onValueChange={v => setTaskForm({...taskForm, status: v})}>
                            <SelectTrigger className="h-11 rounded-xl"><SelectValue /></SelectTrigger>
                            <SelectContent className="rounded-xl">
                               {TASK_STATUS_OPTIONS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                            </SelectContent>
                         </Select>
                      </div>
                   </div>
                </div>

                <div className="space-y-8">
                   <h3 className="text-xs font-black uppercase tracking-[0.3em] text-accent flex items-center gap-3"><Users className="w-4 h-4" /> Personnel Mesh</h3>
                   <div className="space-y-4">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Mission Assignees</Label>
                      <div className="grid grid-cols-1 gap-2 p-4 bg-secondary/5 rounded-[2rem] border border-border/50 max-h-[280px] overflow-y-auto custom-scrollbar">
                         {staffMembers.map(member => {
                           const uid = member.uid || member.id;
                           const isSelected = taskForm.assignees.includes(uid);
                           const isProjectMember = project?.team?.includes(uid);

                           return (
                            <div 
                              key={uid} 
                              onClick={() => {
                                const current = taskForm.assignees;
                                const updated = isSelected ? current.filter(id => id !== uid) : [...current, uid];
                                setTaskForm({...taskForm, assignees: updated});
                              }} 
                              className={cn(
                                "flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer group relative overflow-hidden", 
                                isSelected ? "bg-primary/10 border-primary shadow-sm" : "bg-background/50 border-transparent hover:border-border/50"
                              )}
                            >
                              <div className="flex items-center gap-4 min-w-0">
                                 <Avatar className="h-9 w-9 border border-border/50">
                                    <AvatarImage src={member.photoURL} />
                                    <AvatarFallback className="text-[10px] font-black bg-primary/5 text-primary">{member.name?.charAt(0)}</AvatarFallback>
                                 </Avatar>
                                 <div className="min-w-0">
                                    <p className="text-xs font-bold truncate leading-none">{member.name}</p>
                                    <div className="flex items-center gap-2 mt-1">
                                       <span className="text-[8px] font-black uppercase text-muted-foreground opacity-60 truncate">{member.designation}</span>
                                       {!isProjectMember && <Badge variant="outline" className="text-[6px] h-3 px-1 border-orange-500/20 text-orange-600">OVERRIDE</Badge>}
                                    </div>
                                 </div>
                              </div>
                              <Checkbox checked={isSelected} />
                            </div>
                           );
                         })}
                      </div>
                   </div>
                </div>
             </div>
          </div>

          <DialogFooter className="p-8 border-t border-border/30 bg-secondary/5 gap-3 shrink-0">
             <Button variant="ghost" onClick={() => setIsTaskDialogOpen(false)} disabled={isProcessing !== false}>Abort</Button>
             <Button 
              onClick={handleCreateTask} 
              disabled={isProcessing !== false || !taskForm.title}
              className="px-12 shadow-3xl h-12 rounded-xl font-black uppercase text-xs tracking-widest bg-primary text-white"
             >
                {isProcessing === 'save_task' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                Stabilize Task Node
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Table({ children }: { children: React.ReactNode }) {
  return <table className="w-full text-left">{children}</table>;
}
function TableHeader({ children }: { children: React.ReactNode }) {
  return <thead className="bg-secondary/5 border-b border-border/30">{children}</thead>;
}
function TableBody({ children }: { children: React.ReactNode }) {
  return <tbody className="divide-y divide-border/20">{children}</tbody>;
}
function TableRow({ children, className }: { children: React.ReactNode, className?: string }) {
  return <tr className={cn("group", className)}>{children}</tr>;
}
function TableHead({ children, className }: { children: React.ReactNode, className?: string }) {
  return <th className={cn("p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground", className)}>{children}</th>;
}
function TableCell({ children, className }: { children: React.ReactNode, className?: string }) {
  return <td className={cn("p-6 text-sm font-medium", className)}>{children}</td>;
}
