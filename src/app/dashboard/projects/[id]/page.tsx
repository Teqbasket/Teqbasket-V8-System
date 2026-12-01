
'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
  Activity,
  AlertCircle,
  ArrowLeft,
  ArrowRight,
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
  File as FileIconLucide,
  FileCheck2,
  FileCode,
  FileEdit,
  FileSearch2,
  FileText,
  Filter,
  Globe,
  Hammer,
  History as HistoryIcon,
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
  Trash2,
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
  Stethoscope,
  Terminal,
  Receipt,
  SearchX,
  Workflow
} from 'lucide-react';
import { 
  collection, 
  query, 
  orderBy, 
  onSnapshot, 
  doc, 
  updateDoc, 
  addDoc, 
  serverTimestamp, 
  where, 
  limit as firestoreLimit 
} from 'firebase/firestore';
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
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger,
  DropdownMenuLabel
} from '@/components/ui/dropdown-menu';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, SelectGroup, SelectLabel } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Checkbox } from '@/components/ui/checkbox';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { EmptyState } from '@/components/shared/empty-state';
import { ProjectHealthIndicator } from '@/components/shared/project-health-indicator';
import { GlassCard, GlassButton } from '@/components/shared/glass';
import { cn } from '@/lib/utils';
import { format, isBefore, startOfToday, isAfter, isToday, isTomorrow, endOfDay } from 'date-fns';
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
import { useQueryMesh, useFetchMesh, useDocMesh } from '@/hooks/use-db-client';
import { 
  PieChart as RechartsPieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  Tooltip as ChartTooltip
} from 'recharts';
import { usePresence } from '@/hooks/use-presence';

/**
 * APN Project Hub - MISSION CONTROL v17.0
 * 
 * High-fidelity command center featuring 15 synchronized registry tabs.
 * Hardened for absolute data consistency and role-based isolation.
 */

const TASK_STATUS_OPTIONS = ['TODO', 'READY', 'IN_PROGRESS', 'BLOCKED', 'SUBMITTED', 'APPROVED', 'DONE'];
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
  MessageSquare, FileText, Zap, Target, Code, Binary, Briefcase, Info, 
  Award, HeartPulse, ShieldAlert, History: HistoryIcon, Settings, Banknote, Rocket
};

const PROJECT_STATUSES = [
  'PLANNING', 'APPROVED', 'TEAM_ASSIGNMENT', 'READINESS', 'ACTIVE', 
  'DEVELOPMENT', 'TESTING', 'CLIENT_REVIEW', 'COMPLETED', 'PUBLISHED',
  'ARCHIVED', 'ON_HOLD', 'CANCELLED'
];

export default function ProjectDetailNode() {
  const params = useParams();
  const id = params?.id as string;
  const router = useRouter();
  const { user } = useUser();
  const { toast } = useToast();
  const { triggerSound } = useAudio();
  const { profile, hasPermission, isLoaded: permissionsLoaded } = usePermissions();

  // --- TEMPORAL RESOLUTION KERNEL ---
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

  const resolveDateValue = (val: any) => {
    if (!val) return null;
    if (typeof val.toDate === 'function') return val.toDate();
    if (val instanceof Date) return val;
    return new Date(val);
  };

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

  const { data: tasks, loading: tasksLoading } = useQueryMesh<any>(
    'tasks', 
    tasksConstraints, 
    100, 
    permissionsLoaded && !!profile && !!id
  );
  
  const { data: staffMembers } = useQueryMesh<any>('staff_members', [where('isDeleted', '==', false)], 100, permissionsLoaded);
  
  const { data: entitlements } = useQueryMesh<any>('purchase_entitlements', [where('projectId', '==', id)], 1, permissionsLoaded);
  const entitlement = entitlements?.[0];

  const { data: timeEntries } = useQueryMesh<any>('timeEntries', [
    where('userId', '==', user?.uid || ''),
    where('date', '==', format(new Date(), 'yyyy-MM-dd'))
  ], 10, permissionsLoaded);

  const { data: projectLogs } = useQueryMesh<any>(
    'auditLogs',
    [where('resourceId', '==', id), orderBy('createdAt', 'desc')],
    10,
    permissionsLoaded && !!id
  );

  const { data: cases, loading: loadingCases } = useQueryMesh<any>(`projects/${id}/cases`, [where('isDeleted', '==', false)], 50, permissionsLoaded);
  const { data: versions, loading: loadingVersions } = useQueryMesh<any>(`projects/${id}/versions`, [where('isDeleted', '==', false), orderBy('capturedAt', 'desc')], 50, permissionsLoaded);

  const { data: services } = useQueryMesh<any>('managed_content', [where('category', '==', 'SERVICE'), where('status', '==', 'published')], 100, permissionsLoaded);
  const serviceNode = useMemo(() => services.find(s => s.id === project?.serviceId), [services, project?.serviceId]);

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

  const { data: domains } = useQueryMesh<any>('domains', [where('projectId', '==', id), where('isDeleted', '==', false)], 10, permissionsLoaded);
  const { data: chatRooms } = useQueryMesh<any>('chatRooms', [where('projectId', '==', id), where('isDeleted', '==', false)], 5, permissionsLoaded);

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

  const financeConstraints = useMemo(() => {
    if (!user || !permissionsLoaded) return [where('isDeleted', '==', true)];
    const base = [where('projectId', '==', id), where('isDeleted', '==', false)];
    if (!isStaffMember) base.push(where('clientId', '==', user.uid));
    return base;
  }, [id, isStaffMember, user?.uid, permissionsLoaded]);

  const { data: projectIncome } = useQueryMesh<any>('income', financeConstraints, 100, permissionsLoaded);
  const { data: projectExpenses } = useQueryMesh<any>('expenses', isStaffMember ? [where('projectId', '==', id), where('isDeleted', '==', false)] : [where('isDeleted', '==', true)], 100, permissionsLoaded);
  const { data: projectInvoices } = useQueryMesh<any>('invoices', financeConstraints, 100, permissionsLoaded);
  const { data: agreements } = useQueryMesh<any>('agreements', financeConstraints, 100, permissionsLoaded);
  const { data: projectDocs } = useQueryMesh<any>('documents', [where('projectId', '==', id), where('isDeleted', '==', false)], 100, permissionsLoaded && !!id);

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

  const taskChartData = useMemo(() => {
    if (!tasks) return [];
    return [
      { name: 'Completed', value: tasks.filter(t => ['DONE', 'APPROVED'].includes(t.status)).length, color: '#22c55e' },
      { name: 'In Progress', value: tasks.filter(t => t.status === 'IN_PROGRESS').length, color: '#3b82f6' },
      { name: 'Not Started', value: tasks.filter(t => ['TODO', 'READY'].includes(t.status)).length, color: '#eab308' },
      { name: 'Blocked', value: tasks.filter(t => t.status === 'BLOCKED').length, color: '#94a3b8' },
    ].filter(item => item.value > 0);
  }, [tasks]);

  const aggregatedDocs = useMemo(() => {
    let list: any[] = [];
    
    agreements.forEach(a => list.push({
        id: a.id,
        displayId: a.displayId,
        title: a.title,
        category: 'AGREEMENT',
        type: 'PDF / Legal',
        size: '-',
        uploadedBy: 'System',
        date: resolveDateValue(a.createdAt),
        url: `/dashboard/agreements/${a.id}`
    }));

    projectInvoices.forEach(i => list.push({
        id: i.id,
        displayId: i.displayId,
        title: `Invoice ${i.displayId}`,
        category: i.status === 'PAID' ? 'RECEIPT' : 'INVOICE',
        type: 'Financial',
        size: '-',
        uploadedBy: 'System',
        date: resolveDateValue(i.createdAt),
        url: `/dashboard/finances/invoices/${i.id}`
    }));

    projectDocs.forEach(d => list.push({
        id: d.id,
        displayId: d.displayId,
        title: d.title,
        category: d.category || 'OTHER',
        type: d.mimeType?.split('/')[1]?.toUpperCase() || 'FILE',
        size: d.size ? `${Math.round(d.size / 1024)} KB` : '-',
        uploadedBy: d.uploadedByEmail || 'Staff Member',
        date: resolveDateValue(d.createdAt),
        url: d.url
    }));

    return list.sort((a, b) => (b.date?.getTime() || 0) - (a.date?.getTime() || 0));
  }, [agreements, projectInvoices, projectDocs]);

  const handleCreateTask = async () => {
    if (!user || !taskForm.projectId) return;
    setIsProcessing('save_task');
    try {
      const payload = {
        ...taskForm,
        projectTitle: project?.title || 'Unknown',
        clientName: client?.company || project?.clientName || 'Unknown',
        estimatedHours: parseFloat(taskForm.estimatedHours) || 0
      };

      const result = await createTaskNode(payload);
      if (result.success) {
        toast({ title: "Task Initialized" });
        setIsTaskDialogOpen(false);
      }
    } finally { setIsProcessing(null); }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !selectedTask) return;
    const res = await addTaskComment(selectedTask.id, newComment.trim(), isInternalComment);
    if (res.success) {
      setNewComment('');
      triggerSound('SENT');
    }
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

  const handleSaveCase = async () => {
    setIsProcessing('save_case');
    try {
      const res = await stabilizeProjectCase(id, { ...caseForm, clientId: project.clientId });
      if (res.success) {
        toast({ title: "Case Stabilized" });
        setIsCaseDialogOpen(false);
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
      }
    } finally { setIsProcessing(false); }
  };

  const projectMembers = useMemo(() => {
    if (!project?.team || staffMembers.length === 0) return [];
    return staffMembers.filter((s: any) => project.team.includes(s.uid || s.id));
  }, [project?.team, staffMembers]);

  if (projectLoading || !permissionsLoaded) {
    return (
      <div className="flex justify-center p-24">
        <Loader2 className="animate-spin text-primary w-12 h-12" />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-24 animate-fade-in-up">
      {/* 1. TOP BREADCRUMB & TITLE */}
      <div className="space-y-4">
        <nav className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
          <Link href="/dashboard/projects" className="hover:text-primary transition-colors">Projects</Link>
          <ChevronRight className="w-3 h-3" />
          <span className="text-primary">{project.displayId}</span>
        </nav>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
           <div>
              <h1 className="text-4xl font-black tracking-tighter text-gradient uppercase font-headline">{project.title}</h1>
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground opacity-60">Mission Control Hub</p>
           </div>
           <div className="flex items-center gap-3">
              <Button variant="outline" className="rounded-xl gap-2 font-black uppercase text-[10px] h-11 border-border/50">
                 <Edit3 className="w-4 h-4" /> Edit
              </Button>
              <Button onClick={() => setIsTaskDialogOpen(true)} className="rounded-xl gap-2 font-black uppercase text-[10px] h-11 bg-primary text-white shadow-xl">
                 <Plus className="w-4 h-4" /> Add Task
              </Button>
              <DropdownMenu>
                 <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="rounded-xl h-11 px-4 border-border/50 font-black uppercase text-[10px] tracking-widest gap-2">
                       More <ChevronDown className="w-4 h-4" />
                    </Button>
                 </DropdownMenuTrigger>
                 <DropdownMenuContent className="w-56 glass-card p-2 rounded-2xl">
                    <DropdownMenuItem onClick={() => setIsCompletionDialogOpen(true)} className="rounded-xl gap-3 font-bold text-xs"><Rocket className="w-4 h-4" /> Finalize Mission</DropdownMenuItem>
                    <DropdownMenuItem asChild className="rounded-xl gap-3 font-bold text-xs">
                       <Link href={`/dashboard/projects/${id}/report`}><FileText className="w-4 h-4" /> Completion Report</Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="bg-border/30" />
                    <DropdownMenuItem className="rounded-xl gap-3 font-bold text-xs text-destructive"><Trash2 className="w-4 h-4" /> Archive Registry</DropdownMenuItem>
                 </DropdownMenuContent>
              </DropdownMenu>
           </div>
        </div>
      </div>

      {/* 2. COMMAND HEADER CARD (Horizontal Metadata Ribbon) */}
      <Card className="border-none glass-card shadow-2xl overflow-hidden rounded-[2.5rem]">
        <CardContent className="p-6">
           <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-6 items-center">
              <div className="space-y-1.5">
                 <Label className="text-[8px] font-black opacity-40">Entity</Label>
                 <div className="flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-primary" />
                    <p className="text-xs font-bold truncate">{client?.company || project.clientName}</p>
                 </div>
              </div>
              <div className="space-y-1.5">
                 <Label className="text-[8px] font-black opacity-40">Status</Label>
                 <StatusIndicator status={project.status} label={project.status} className="h-6" />
              </div>
              <div className="space-y-1.5">
                 <Label className="text-[8px] font-black opacity-40">Priority</Label>
                 <Badge variant={project.priority === 'CRITICAL' ? 'destructive' : 'secondary'} className="h-6 font-black text-[9px] px-3">{project.priority}</Badge>
              </div>
              <div className="space-y-1.5">
                 <Label className="text-[8px] font-black opacity-40">Progress</Label>
                 <div className="flex flex-col gap-1">
                    <p className="text-xs font-black leading-none">{calculatedProgress}%</p>
                    <Progress value={calculatedProgress} className="h-1" />
                 </div>
              </div>
              <div className="space-y-1.5">
                 <Label className="text-[8px] font-black opacity-40">Terminus</Label>
                 <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-primary" />
                    <p className="text-xs font-bold">{project.targetDate ? format(resolveDate(project.targetDate)!, 'MMM dd, yyyy') : 'TBD'}</p>
                 </div>
              </div>
              <div className="space-y-1.5 col-span-2">
                 <Label className="text-[8px] font-black opacity-40">Assigned Team</Label>
                 <div className="flex items-center gap-3">
                    <div className="flex -space-x-2">
                       {projectMembers.slice(0, 4).map((member: any) => (
                         <Avatar key={member.id} className="h-8 w-8 border-2 border-background shadow-lg">
                            <AvatarImage src={member.photoURL} />
                            <AvatarFallback className="text-[7px] font-bold bg-primary/10 text-primary">{member.name?.charAt(0)}</AvatarFallback>
                         </Avatar>
                       ))}
                    </div>
                    {projectMembers.length > 4 && <span className="text-[9px] font-black opacity-40">+{projectMembers.length - 4} more</span>}
                 </div>
              </div>
           </div>
        </CardContent>
      </Card>

      {/* 3. STRATEGIC NAVIGATION TABS */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="bg-secondary/30 p-1 rounded-2xl border border-border/40 backdrop-blur-sm h-auto inline-flex flex-wrap overflow-x-auto no-scrollbar mb-8">
           {[
             { id: 'overview', label: 'Overview' },
             { id: 'timeline', label: 'Timeline' },
             { id: 'tasks', label: 'Tasks' },
             { id: 'team', label: 'Team' },
             { id: 'files', label: 'Files' },
             { id: 'cases', label: 'Cases' },
             { id: 'blueprint', label: 'Blueprint' },
             { id: 'finance', label: 'Finance', permission: APN_PERMISSIONS.FINANCE_READ },
             { id: 'invoices', label: 'Invoices' },
             { id: 'agreement', label: 'Agreement' },
             { id: 'communication', label: 'Communication' },
             { id: 'changes', label: 'Changes' },
             { id: 'devops', label: 'DevOps' },
             { id: 'activity', label: 'Activity' },
             { id: 'completion', label: 'Completion' },
           ].filter(tab => !tab.permission || hasPermission(tab.permission)).map(tab => (
             <TabsTrigger 
               key={tab.id} 
               value={tab.id} 
               className="px-6 py-2.5 rounded-xl font-bold transition-all text-[11px] uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:text-primary"
             >
               {tab.label}
             </TabsTrigger>
           ))}
        </TabsList>

        {/* --- 01. OVERVIEW --- */}
        <TabsContent value="overview" className="animate-fade-in-up mt-0 space-y-8">
           <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-4">
                 <GlassCard className="p-8 h-full flex flex-col justify-center items-center text-center space-y-6">
                    <h3 className="text-xl font-black uppercase tracking-tight">Mission Status</h3>
                    <div className="relative w-48 h-48 flex items-center justify-center">
                       <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                          <circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-secondary/20" />
                          <circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="8" fill="transparent" strokeDasharray="282.7" strokeDashoffset={282.7 - (282.7 * calculatedProgress) / 100} className="text-primary transition-all duration-1000 ease-out" />
                       </svg>
                       <div className="absolute inset-0 flex flex-col items-center justify-center">
                          <span className="text-4xl font-black tracking-tighter">{calculatedProgress}%</span>
                          <span className="text-[9px] font-black uppercase text-muted-foreground">Complete</span>
                       </div>
                    </div>
                    <StatusIndicator status="success" label="On Track" className="w-full justify-center h-10 rounded-xl" />
                 </GlassCard>
              </div>

              <div className="lg:col-span-8">
                 <Card className="border-none glass-card p-10 h-full">
                    <div className="flex justify-between items-center mb-8">
                       <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-3"><ClipboardCheck className="w-6 h-6 text-primary" /> Upcoming Milestones</h3>
                       <Button variant="ghost" className="text-[10px] font-black text-primary uppercase gap-2">View Timeline <ArrowRight className="w-4 h-4" /></Button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                       {[
                         { label: 'Technical Initiation', status: 'COMPLETED' },
                         { label: 'Production Mesh', status: 'ACTIVE' },
                         { label: 'Final Stabilization', status: 'PENDING' },
                       ].map((m, i) => (
                         <div key={i} className="p-6 rounded-3xl bg-secondary/5 border-2 border-transparent hover:border-primary/20 transition-all space-y-4">
                            <StatusIndicator status={m.status} label={m.status} showDot={false} className="h-6" />
                            <p className="font-black text-sm uppercase leading-tight">{m.label}</p>
                         </div>
                       ))}
                    </div>
                 </Card>
              </div>
           </div>
        </TabsContent>

        {/* --- 02. TIMELINE --- */}
        <TabsContent value="timeline" className="animate-fade-in-up mt-0">
           <Card className="border-none glass-card p-10">
              <h3 className="text-2xl font-black uppercase mb-8">Delivery Schedule</h3>
              <div className="space-y-8 relative pl-8 before:absolute before:left-8 before:top-2 before:bottom-2 before:w-px before:bg-border/30">
                 {tasks.filter(t => t.dueDate).sort((a,b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()).map((t, idx) => (
                   <div key={t.id} className="relative flex gap-6 group">
                      <div className="absolute -left-[40px] top-1.5 w-4 h-4 rounded-full bg-background border-2 border-primary z-10" />
                      <div className="w-32 shrink-0">
                         <p className="text-xs font-black text-primary">{format(new Date(t.dueDate), 'MMM dd, yyyy')}</p>
                         <p className="text-[8px] font-black uppercase opacity-40">Terminus</p>
                      </div>
                      <div className="flex-1 bg-secondary/5 p-4 rounded-2xl border border-transparent hover:border-primary/20 transition-all">
                         <p className="font-bold text-sm">{t.title}</p>
                         <StatusIndicator status={t.status} label={t.status} className="mt-2" />
                      </div>
                   </div>
                 ))}
              </div>
           </Card>
        </TabsContent>

        {/* --- 03. TASKS --- (WORKING) */}
        <TabsContent value="tasks" className="animate-fade-in-up mt-0 space-y-6">
           <div className="flex justify-between items-center">
              <h3 className="text-2xl font-black uppercase">Mission Tasks</h3>
              <Button onClick={() => setIsTaskDialogOpen(true)} className="rounded-xl h-10 px-6 gap-2 font-black uppercase text-[10px]">
                 <Plus className="w-4 h-4" /> Add Task
              </Button>
           </div>
           <div className="grid grid-cols-1 gap-4">
              {tasks.length === 0 ? <EmptyState icon={ListTodo} title="No tasks resolved" description="No technical mission nodes initialized yet." /> : 
               tasks.map(t => (
                 <Card key={t.id} onClick={() => { setSelectedTask(t); setIsTaskDetailOpen(true); }} className="border-none glass-card hover:bg-primary/[0.02] cursor-pointer transition-all p-6">
                    <div className="flex items-center justify-between">
                       <div className="flex items-center gap-6">
                          <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center border", t.status === 'DONE' ? "bg-green-500/10 text-green-500" : "bg-primary/5 text-primary")}>
                             <Zap className="w-5 h-5" />
                          </div>
                          <div>
                             <p className="font-bold text-sm uppercase">{t.title}</p>
                             <div className="flex items-center gap-3 mt-1">
                                <StatusIndicator status={t.status} label={t.status} className="h-5 text-[7px]" />
                                <span className="text-[9px] font-black opacity-40">ID: {t.displayId}</span>
                             </div>
                          </div>
                       </div>
                       <ChevronRight className="w-4 h-4 opacity-20" />
                    </div>
                 </Card>
               ))}
           </div>
        </TabsContent>

        {/* --- 04. TEAM --- */}
        <TabsContent value="team" className="animate-fade-in-up mt-0">
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {projectMembers.length === 0 ? <EmptyState icon={Users} title="No team nodes" description="No personnel assigned to this mission." /> : 
               projectMembers.map(member => (
                <Card key={member.id} className="border-none glass-card p-6 flex items-center justify-between group hover:border-primary/30 transition-all">
                   <div className="flex items-center gap-4">
                      <Avatar className="h-14 w-14 rounded-2xl border-2 border-primary/10">
                         <AvatarImage src={normalizeStorageUrl(member.photoURL)} className="object-cover" />
                         <AvatarFallback className="font-black bg-primary/5 text-primary">{member.name?.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div>
                         <p className="font-black text-sm uppercase">{member.name}</p>
                         <p className="text-[10px] font-bold text-muted-foreground uppercase">{member.designation}</p>
                         <div className="flex items-center gap-2 mt-2">
                            <StatusIndicator status={member.status} label={member.status} className="h-4 text-[7px]" />
                         </div>
                      </div>
                   </div>
                   <Button variant="ghost" size="icon" className="rounded-xl opacity-0 group-hover:opacity-100 transition-opacity">
                      <ArrowUpRight className="w-4 h-4" />
                   </Button>
                </Card>
              ))}
           </div>
        </TabsContent>

        {/* --- 05. FILES --- */}
        <TabsContent value="files" className="animate-fade-in-up mt-0">
           <Card className="border-none glass-card overflow-hidden">
              <Table>
                 <TableHeader><TableRow><TableHead>Identity Node / ID</TableHead><TableHead>Type</TableHead><TableHead>Stabilized</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
                 <TableBody>
                    {aggregatedDocs.length === 0 ? <TableRow><TableCell colSpan={4} className="text-center p-20 opacity-40 uppercase font-black text-xs">No artifacts resolved</TableCell></TableRow> : 
                     aggregatedDocs.map(doc => (
                       <TableRow key={doc.id} className="group hover:bg-secondary/5 transition-all">
                          <TableCell><div className="flex items-center gap-4"><div className="w-10 h-10 rounded-xl bg-primary/5 flex items-center justify-center border border-primary/20"><FileText className="w-5 h-5 text-primary" /></div><div><p className="font-bold text-sm truncate max-w-xs">{doc.title}</p><p className="text-[9px] font-mono opacity-40 uppercase">{doc.displayId}</p></div></div></TableCell>
                          <TableCell><Badge variant="outline" className="text-[8px] font-black uppercase">{doc.category}</Badge></TableCell>
                          <TableCell className="text-[10px] font-bold text-muted-foreground uppercase">{doc.date ? format(doc.date, 'MMM dd, yyyy') : 'Recently'}</TableCell>
                          <TableCell className="text-right"><Button variant="ghost" size="icon" onClick={() => window.open(doc.url, '_blank')} className="rounded-xl"><Download className="w-4 h-4" /></Button></TableCell>
                       </TableRow>
                     ))}
                 </TableBody>
              </Table>
           </Card>
        </TabsContent>

        {/* --- 06. CASES --- (WORKING) */}
        <TabsContent value="cases" className="animate-fade-in-up mt-0 space-y-6">
           <div className="flex justify-between items-center">
              <h3 className="text-2xl font-black uppercase">Project Cases</h3>
              {isStaffMember && <Button onClick={() => setIsCaseDialogOpen(true)} className="rounded-xl h-10 px-6 gap-2 font-black uppercase text-[10px]"><Plus className="w-4 h-4" /> Initialize Case</Button>}
           </div>
           <div className="grid grid-cols-1 gap-4">
              {cases.length === 0 ? <EmptyState icon={Target} title="No cases resolved" description="No discovery incidents recorded." /> : 
               cases.map(c => (
                 <Card key={c.id} onClick={() => { setSelectedCase(c); setIsCaseDetailOpen(true); }} className="border-none glass-card p-6 cursor-pointer hover:bg-primary/[0.02] transition-all">
                    <div className="flex items-center justify-between">
                       <div className="flex items-center gap-6">
                          <div className="w-10 h-10 rounded-xl bg-primary/5 flex items-center justify-center border border-primary/10"><Target className="w-5 h-5 text-primary" /></div>
                          <div><p className="font-bold text-sm uppercase">{c.title}</p><div className="flex items-center gap-3 mt-1"><StatusIndicator status={c.status} label={c.status} className="h-5 text-[7px]" /><Badge variant="outline" className="text-[7px]">{c.type}</Badge></div></div>
                       </div>
                       <ChevronRight className="w-4 h-4 opacity-20" />
                    </div>
                 </Card>
               ))}
           </div>
        </TabsContent>

        {/* --- 07. BLUEPRINT --- */}
        <TabsContent value="blueprint" className="animate-fade-in-up mt-0 space-y-8">
           <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2">
                 <Card className="border-none glass-card p-10 space-y-8">
                    <h3 className="text-2xl font-black uppercase flex items-center gap-3"><Code className="w-6 h-6 text-primary" /> Technical Narrative</h3>
                    <div className="p-8 bg-secondary/5 rounded-[2.5rem] border border-border/40 italic">
                       <p className="text-lg font-medium text-muted-foreground leading-relaxed">{project.description}</p>
                    </div>
                 </Card>
              </div>
              <div className="space-y-8">
                 <GlassCard className="p-8 space-y-6">
                    <h4 className="text-xs font-black uppercase tracking-widest text-primary">Service Module</h4>
                    {serviceNode ? (
                      <div className="space-y-4">
                         <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center"><Zap className="w-6 h-6 text-primary" /></div>
                         <p className="text-xl font-black uppercase tracking-tight">{serviceNode.title}</p>
                         <p className="text-xs font-medium text-muted-foreground leading-relaxed">{serviceNode.description}</p>
                      </div>
                    ) : <p className="text-xs italic opacity-40">Registry link pending...</p>}
                 </GlassCard>
              </div>
           </div>
        </TabsContent>

        {/* --- 08. FINANCE --- */}
        <TabsContent value="finance" className="animate-fade-in-up mt-0 space-y-8">
           <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="border-none glass-card p-8 bg-primary text-primary-foreground shadow-2xl">
                 <p className="text-[10px] font-black uppercase opacity-60 mb-2">Total Invoiced</p>
                 <p className="text-4xl font-black tracking-tighter">${financeMetrics.totalIncome.toLocaleString()}</p>
              </Card>
              <Card className="border-none glass-card p-8">
                 <p className="text-[10px] font-black uppercase opacity-40 mb-2">Operational Spend</p>
                 <p className="text-4xl font-black tracking-tighter text-destructive">${financeMetrics.totalExpenses.toLocaleString()}</p>
              </Card>
              <Card className="border-none glass-card p-8">
                 <p className="text-[10px] font-black uppercase opacity-40 mb-2">Net Profit Delta</p>
                 <p className="text-4xl font-black tracking-tighter text-green-500">${financeMetrics.grossProfit.toLocaleString()}</p>
              </Card>
           </div>
        </TabsContent>

        {/* --- 09. INVOICES --- */}
        <TabsContent value="invoices" className="animate-fade-in-up mt-0">
           <Card className="border-none glass-card overflow-hidden">
              <Table>
                 <TableHeader><TableRow><TableHead>Invoice ID</TableHead><TableHead>Terminus (Due)</TableHead><TableHead>Value</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Action</TableHead></TableRow></TableHeader>
                 <TableBody>
                    {projectInvoices.length === 0 ? <TableRow><TableCell colSpan={5} className="text-center p-20 opacity-40 uppercase font-black text-xs">No invoices found</TableCell></TableRow> : 
                     projectInvoices.map(inv => (
                       <TableRow key={inv.id}>
                          <TableCell className="font-black text-sm">{inv.displayId}</TableCell>
                          <TableCell className="text-xs font-bold text-muted-foreground uppercase">{inv.dueDate}</TableCell>
                          <TableCell className="font-black text-sm">${inv.total.toLocaleString()}</TableCell>
                          <TableCell><StatusIndicator status={inv.status} label={inv.status} /></TableCell>
                          <TableCell className="text-right"><Link href={`/dashboard/finances/invoices/${inv.id}`}><Button variant="ghost" size="icon" className="rounded-xl"><ArrowUpRight className="w-4 h-4" /></Button></Link></TableCell>
                       </TableRow>
                     ))}
                 </TableBody>
              </Table>
           </Card>
        </TabsContent>

        {/* --- 10. AGREEMENT --- */}
        <TabsContent value="agreement" className="animate-fade-in-up mt-0">
           {agreements.length === 0 ? <EmptyState icon={ShieldCheck} title="No instruments resolved" description="No strategic agreement node linked to this project." /> : 
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
               {agreements.map(a => (
                 <Card key={a.id} className="border-none glass-card p-10 space-y-8 group hover:scale-[1.01] transition-all">
                    <div className="flex justify-between items-start">
                       <div className="space-y-1">
                          <Badge variant="outline" className="text-[8px] font-mono opacity-60 uppercase">{a.displayId}</Badge>
                          <h4 className="text-2xl font-black uppercase tracking-tight group-hover:text-primary transition-colors">{a.title}</h4>
                       </div>
                       <StatusIndicator status={a.status} label={a.status} />
                    </div>
                    <Link href={`/dashboard/agreements/${a.id}`} className="inline-flex items-center gap-2 text-[10px] font-black uppercase text-primary hover:underline">Open Instrument <ArrowRight className="w-4 h-4" /></Link>
                 </Card>
               ))}
            </div>
           }
        </TabsContent>

        {/* --- 11. COMMUNICATION --- */}
        <TabsContent value="communication" className="animate-fade-in-up mt-0 space-y-8">
           <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <Card className="border-none glass-card p-10 space-y-8">
                 <h3 className="text-xl font-black uppercase flex items-center gap-3"><MessageSquare className="w-6 h-6 text-primary" /> Active Channels</h3>
                 <div className="space-y-3">
                    {chatRooms.length === 0 ? <p className="text-xs font-bold text-muted-foreground opacity-40">No chat rooms linked.</p> : 
                     chatRooms.map(room => (
                       <Link key={room.id} href={`/dashboard/chat?roomId=${room.id}`}>
                          <div className="p-4 bg-secondary/5 rounded-2xl border border-transparent hover:border-primary/20 transition-all flex items-center justify-between group">
                             <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center"><Hash className="w-5 h-5 text-primary" /></div>
                                <span className="font-bold text-sm uppercase">{room.title}</span>
                             </div>
                             <ChevronRight className="w-4 h-4 opacity-20 group-hover:opacity-100" />
                          </div>
                       </Link>
                     ))}
                 </div>
              </Card>
              <Card className="border-none glass-card p-10 space-y-8">
                 <h3 className="text-xl font-black uppercase flex items-center gap-3"><Mail className="w-6 h-6 text-primary" /> Narrative Thread</h3>
                 <div className="p-8 text-center border-2 border-dashed border-border/30 rounded-3xl opacity-40">
                    <Inbox className="w-10 h-10 mx-auto mb-4" />
                    <p className="text-xs font-black uppercase tracking-widest">IMAP threading inactive</p>
                 </div>
              </Card>
           </div>
        </TabsContent>

        {/* --- 12. CHANGES --- */}
        <TabsContent value="changes" className="animate-fade-in-up mt-0 space-y-8">
           <div className="flex justify-between items-center">
              <h3 className="text-2xl font-black uppercase">Technical Snapshots</h3>
              {isStaffMember && <Button onClick={() => setIsVersionDialogOpen(true)} className="rounded-xl h-10 px-6 gap-2 font-black uppercase text-[10px]"><RefreshCcw className="w-4 h-4" /> Capture Snapshot</Button>}
           </div>
           {versions.length === 0 ? <EmptyState icon={HistoryIcon} title="Registry empty" description="No technical version snapshots archived yet." /> : 
            <div className="space-y-4">
               {versions.map(v => (
                 <Card key={v.id} className="border-none glass-card p-8 flex items-center justify-between group hover:border-primary/20 transition-all">
                    <div className="flex items-center gap-8">
                       <div className="w-12 h-12 bg-primary/5 rounded-2xl flex items-center justify-center border border-primary/20"><HistoryIcon className="w-6 h-6 text-primary" /></div>
                       <div>
                          <p className="font-black text-xl leading-none">v{v.versionNumber}</p>
                          <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest mt-2">{format(resolveDate(v.capturedAt) || new Date(), 'PPPpp')}</p>
                       </div>
                    </div>
                    <Button variant="outline" className="rounded-xl gap-2 h-10 px-6 font-black uppercase text-[10px]">View Changelog</Button>
                 </Card>
               ))}
            </div>
           }
        </TabsContent>

        {/* --- 13. DEVOPS --- */}
        <TabsContent value="devops" className="animate-fade-in-up mt-0 space-y-8">
           <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <Card className="border-none glass-card p-10 space-y-8">
                 <h3 className="text-xl font-black uppercase flex items-center gap-3"><Globe className="w-6 h-6 text-primary" /> Registry Domains</h3>
                 <div className="space-y-3">
                    {domains.length === 0 ? <p className="text-xs font-bold text-muted-foreground opacity-40">No domains resolved.</p> : 
                     domains.map(d => (
                       <Link key={d.id} href="/dashboard/monitor">
                          <div className="p-5 bg-secondary/5 rounded-2xl border border-transparent hover:border-primary/20 transition-all flex items-center justify-between group">
                             <div className="flex items-center gap-4">
                                <div className="w-10 h-10 bg-primary/5 rounded-xl flex items-center justify-center"><Globe className="w-5 h-5 text-primary" /></div>
                                <span className="font-bold text-sm">{d.domain}</span>
                             </div>
                             <Badge variant="outline" className="text-[8px]">{d.monitoringStatus}</Badge>
                          </div>
                       </Link>
                     ))}
                 </div>
              </Card>
              <Card className="border-none glass-card p-10 space-y-8">
                 <h3 className="text-xl font-black uppercase flex items-center gap-3"><MonitorCheck className="w-6 h-6 text-primary" /> Deployment Health</h3>
                 <div className="p-8 text-center border-2 border-dashed border-border/30 rounded-3xl opacity-40">
                    <Activity className="w-10 h-10 mx-auto mb-4" />
                    <p className="text-xs font-black uppercase tracking-widest">Telemetry scanning idle</p>
                 </div>
              </Card>
           </div>
        </TabsContent>

        {/* --- 14. ACTIVITY --- */}
        <TabsContent value="activity" className="animate-fade-in-up mt-0">
           <Card className="border-none glass-card p-10">
              <h3 className="text-2xl font-black uppercase mb-10">Forensic Registry Ledger</h3>
              <div className="space-y-8">
                 {projectLogs.map((log: any) => (
                   <div key={log.id} className="flex gap-6 group">
                      <div className="w-10 h-10 bg-primary/5 rounded-xl border border-primary/10 flex items-center justify-center shrink-0"><Activity className="w-5 h-5 text-primary" /></div>
                      <div className="flex-1 min-w-0">
                         <div className="flex justify-between items-start">
                            <p className="font-black text-sm uppercase leading-none">{log.action?.replace(/_/g, ' ')}</p>
                            <span className="text-[8px] font-bold text-muted-foreground uppercase opacity-60">{format(resolveDateValue(log.createdAt)!, 'HH:mm:ss')}</span>
                         </div>
                         <p className="text-xs font-medium text-muted-foreground mt-2">{log.actorEmail}</p>
                      </div>
                   </div>
                 ))}
              </div>
           </Card>
        </TabsContent>

        {/* --- 15. COMPLETION --- */}
        <TabsContent value="completion" className="animate-fade-in-up mt-0">
           <Card className="border-none glass-card p-16 text-center space-y-12 rounded-[4rem]">
              <div className="w-24 h-24 bg-primary/10 rounded-[3rem] flex items-center justify-center mx-auto border border-primary/20 shadow-inner">
                 <Rocket className="w-12 h-12 text-primary" />
              </div>
              <div className="space-y-4">
                 <h2 className="text-4xl font-black uppercase tracking-tighter">Mission Terminus</h2>
                 <p className="text-lg font-medium text-muted-foreground max-w-xl mx-auto leading-relaxed">
                    Finalize the project registry node, generate delivery artifacts, and initialize the support cycle.
                 </p>
              </div>
              <div className="pt-8 flex justify-center gap-4">
                 <Button onClick={() => setIsCompletionDialogOpen(true)} className="h-16 px-16 rounded-[2rem] bg-primary text-white font-black uppercase text-xs tracking-widest shadow-3xl group">
                    Initialize Completion Protocol <ChevronRight className="w-4 h-4 ml-2 group-hover:translate-x-1" />
                 </Button>
              </div>
           </Card>
        </TabsContent>
      </Tabs>

      {/* --- REUSED DIALOG NODES --- */}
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
                        </div>
                     </div>
                     <div className="lg:col-span-4 space-y-6">
                        <Card className="p-8 bg-primary/5 border border-primary/20 rounded-3xl space-y-4">
                           <p className="text-[10px] font-black uppercase text-primary tracking-widest">Metadata Registry</p>
                           <div className="space-y-3">
                              <div><p className="text-[8px] font-black uppercase opacity-40 mb-1">Created</p><p className="text-xs font-bold">{format(resolveDateValue(selectedCase.createdAt)!, 'MMM dd, yyyy')}</p></div>
                              <div><p className="text-[8px] font-black uppercase opacity-40 mb-1">Priority</p><Badge variant="secondary" className="h-5 text-[8px]">{selectedCase.priority}</Badge></div>
                           </div>
                        </Card>
                     </div>
                  </div>
               </div>
             </>
           )}
        </DialogContent>
      </Dialog>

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
                 </div>
              </div>
           </div>
           <DialogFooter className="pt-8 border-t border-border/20 shrink-0 gap-3">
              <Button variant="ghost" onClick={() => setIsCaseDialogOpen(false)} className="rounded-xl h-12 px-8">Abort</Button>
              <Button onClick={handleSaveCase} disabled={isProcessing === 'save_case' || !caseForm.title} className="flex-1 shadow-3xl h-14 rounded-2xl bg-primary text-white font-black uppercase text-xs tracking-widest">
                 {isProcessing === 'save_case' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />} 
                 {selectedCase ? 'Synchronize Registry' : 'Initialize Case'}
              </Button>
           </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isTaskDialogOpen} onOpenChange={setIsTaskDialogOpen}>
        <DialogContent className="glass-card border-none max-w-4xl rounded-[3rem] p-0 overflow-hidden h-[90vh] flex flex-col shadow-3xl">
          <header className="p-8 border-b bg-secondary/5 flex justify-between items-center shrink-0">
             <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20">
                   <Target className="w-7 h-7 text-primary" />
                </div>
                <div>
                   <DialogTitle className="text-2xl font-black uppercase tracking-tight">Initialize Task Node</DialogTitle>
                </div>
             </div>
             <Button variant="ghost" size="icon" onClick={() => setIsTaskDialogOpen(false)}><X className="w-6 h-6" /></Button>
          </header>
          <div className="flex-1 py-8 px-10 space-y-8 overflow-y-auto custom-scrollbar">
             <div className="space-y-2"><Label className="text-[10px] font-black uppercase">Title</Label><Input value={taskForm.title} onChange={e => setTaskForm({...taskForm, title: e.target.value})} className="h-12 rounded-xl font-bold" /></div>
             <div className="space-y-2"><Label className="text-[10px] font-black uppercase">Technical Brief</Label><Textarea value={taskForm.description} onChange={e => setForm({...form, description: e.target.value})} className="min-h-[120px] rounded-2xl" /></div>
          </div>
          <DialogFooter className="p-8 bg-secondary/5 border-t"><Button onClick={handleCreateTask} disabled={isProcessing === 'save_task'} className="px-12 h-14 rounded-3xl bg-primary text-white font-black uppercase text-xs">Stabilize Node</Button></DialogFooter>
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
