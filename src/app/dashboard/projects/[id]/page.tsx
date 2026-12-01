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
  File as FileIcon,
  FileCheck2,
  FileCode,
  FileEdit,
  FileSearch,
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
  Stethoscope
} from 'lucide-react';
import { collection, query, orderBy, onSnapshot, doc, updateDoc, addDoc, serverTimestamp, where } from 'firebase/firestore';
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
  DropdownMenuTrigger 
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
import { useQueryMesh, useFetchMesh, useDocMesh } from '@/hooks/use-db-client';
import { 
  PieChart as RechartsPieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  Tooltip as ChartTooltip,
  Legend
} from 'recharts';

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
  MessageSquare, FileText, Zap, Target, Code, Binary, Briefcase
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
  const { data: agreements, loading: loadingAgreements } = useQueryMesh<any>('agreements', financeConstraints, 100, permissionsLoaded);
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
      const projectNode = projects.find(p => p.id === form.projectId);
      const payload = {
        ...form,
        projectId: form.projectId,
        clientId: projectNode?.clientId || form.clientId,
        projectTitle: projectNode?.title || 'Unknown',
        clientName: projectNode?.clientName || 'Unknown',
        estimatedHours: parseFloat(form.estimatedHours) || 0
      };

      const result = await createTaskNode(payload);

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
      setIsProcessing(null);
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
        setTaskForm(prev => ({ ...prev, attachments: [...prev.attachments, attachment] }));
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

  const toggleTechnology = (techId: string) => {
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
        
        const newMap = { ...prev.authorizedPermissions };
        if (!updatedPerms.view && !updatedPerms.download) {
           delete newMap[uid];
        } else {
           newMap[uid] = updatedPerms;
        }

        return { ...prev, authorizedPermissions: newMap };
     });
  };

  const [form, setForm] = useState<any>({ team: [] });

  if (projectLoading || !permissionsLoaded) return <div className="flex justify-center p-24"><Loader2 className="animate-spin text-primary w-12 h-12" /></div>;

  return (
    <div className="space-y-6 pb-24">
      {/* 1. TOP BREADCRUMB & TITLE */}
      <div className="space-y-4">
        <nav className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
          <Link href="/dashboard/projects" className="hover:text-primary transition-colors">Projects</Link>
          <ChevronRight className="w-3 h-3" />
          <span className="text-primary">{project.displayId}</span>
        </nav>
        <div className="flex justify-between items-center">
           <div>
              <h1 className="text-4xl font-black tracking-tighter uppercase font-headline">Project Details</h1>
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground opacity-60">Project Command Center</p>
           </div>
        </div>
      </div>

      {/* 2. COMMAND HEADER CARD */}
      <Card className="border-none glass-card shadow-2xl overflow-hidden rounded-[2.5rem]">
        <CardContent className="p-8 space-y-8">
           <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              <div className="flex items-center gap-6">
                 <div className="w-16 h-16 rounded-[1.5rem] bg-primary/10 flex items-center justify-center border border-primary/20 shadow-inner">
                    <Stethoscope className="w-8 h-8 text-primary" />
                 </div>
                 <div>
                    <h2 className="text-3xl font-black tracking-tight uppercase leading-none">{project.title}</h2>
                    <p className="font-mono text-[10px] opacity-40 mt-1 uppercase">{project.displayId}</p>
                 </div>
              </div>
              <div className="flex items-center gap-3">
                 <Button variant="outline" className="rounded-xl gap-2 font-black uppercase text-[10px] tracking-widest h-11 border-border/50">
                    <Edit3 className="w-4 h-4" /> Edit
                 </Button>
                 <Button onClick={() => setIsTaskDialogOpen(true)} className="rounded-xl gap-2 font-black uppercase text-[10px] tracking-widest h-11 bg-primary text-white shadow-xl">
                    <Plus className="w-4 h-4" /> Add Task
                 </Button>
                 <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                       <Button variant="outline" className="rounded-xl h-11 px-4 border-border/50 font-black uppercase text-[10px] tracking-widest gap-2">
                          More <ChevronDown className="w-4 h-4" />
                       </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-56 glass-card p-2 rounded-2xl">
                       <DropdownMenuItem onClick={() => setIsCompletionDialogOpen(true)} className="rounded-xl gap-3 font-bold text-xs"><Rocket className="w-4 h-4" /> Finalize Project</DropdownMenuItem>
                       <DropdownMenuItem asChild className="rounded-xl gap-3 font-bold text-xs"><Link href={`/dashboard/projects/${id}/report`}><FileText className="w-4 h-4" /> Completion Report</Link></DropdownMenuItem>
                       <DropdownMenuSeparator className="bg-border/30" />
                       <DropdownMenuItem className="rounded-xl gap-3 font-bold text-xs text-destructive"><Trash2 className="w-4 h-4" /> Archive Registry</DropdownMenuItem>
                    </DropdownMenuContent>
                 </DropdownMenu>
              </div>
           </div>

           {/* METADATA BAR */}
           <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-6 pt-8 border-t border-border/20">
              <div className="space-y-1.5">
                 <Label className="text-[8px] font-black opacity-40">Client</Label>
                 <div className="flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-muted-foreground" />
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
              <div className="space-y-1.5 col-span-1">
                 <Label className="text-[8px] font-black opacity-40">Progress</Label>
                 <div className="flex flex-col gap-1">
                    <p className="text-xs font-black leading-none">{calculatedProgress}%</p>
                    <Progress value={calculatedProgress} className="h-1" />
                 </div>
              </div>
              <div className="space-y-1.5">
                 <Label className="text-[8px] font-black opacity-40">Start Date</Label>
                 <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-muted-foreground" />
                    <p className="text-xs font-bold">{project.startDate ? format(resolveDate(project.startDate)!, 'MMM dd, yyyy') : 'N/A'}</p>
                 </div>
              </div>
              <div className="space-y-1.5">
                 <Label className="text-[8px] font-black opacity-40">Target Date</Label>
                 <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-primary" />
                    <p className="text-xs font-bold">{project.targetDate ? format(resolveDate(project.targetDate)!, 'MMM dd, yyyy') : 'N/A'}</p>
                 </div>
              </div>
              <div className="space-y-1.5">
                 <Label className="text-[8px] font-black opacity-40">Assigned Team</Label>
                 <div className="flex -space-x-2">
                    {projectMembers.slice(0, 4).map((member: any) => (
                      <Avatar key={member.id} className="h-7 w-7 border-2 border-background shadow-lg">
                         <AvatarImage src={member.photoURL} />
                         <AvatarFallback className="text-[7px] font-bold bg-primary/10 text-primary">{member.name?.charAt(0)}</AvatarFallback>
                      </Avatar>
                    ))}
                    {projectMembers.length > 4 && (
                      <div className="h-7 w-7 rounded-full bg-secondary border-2 border-background flex items-center justify-center text-[7px] font-black">+{projectMembers.length - 4}</div>
                    )}
                 </div>
              </div>
           </div>
        </CardContent>
      </Card>

      {/* 3. TABS NAVIGATION */}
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
             { id: 'desktop', label: 'Desktop View' },
             { id: 'mobile', label: 'Mobile View' },
             { id: 'finance', label: 'Finance', icon: Lock },
             { id: 'invoices', label: 'Invoices' },
             { id: 'agreement', label: 'Agreement' },
             { id: 'communication', label: 'Communication' },
             { id: 'changes', label: 'Changes' },
             { id: 'devops', label: 'DevOps' },
             { id: 'activity', label: 'Activity' },
             { id: 'completion', label: 'Completion' },
           ].map(tab => (
             <TabsTrigger 
               key={tab.id} 
               value={tab.id} 
               className="px-6 py-2.5 rounded-xl font-bold transition-all gap-2 text-[11px] uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:text-primary"
             >
               {tab.label} {tab.icon && <tab.icon className="w-3 h-3" />}
             </TabsTrigger>
           ))}
        </TabsList>

        {/* --- OVERVIEW TAB --- */}
        <TabsContent value="overview" className="animate-fade-in-up space-y-8 mt-0">
           <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Row 1 */}
              <div className="lg:col-span-4">
                 <GlassCard className="p-8 h-full flex flex-col justify-center items-center text-center space-y-6">
                    <div className="space-y-1">
                       <div className="flex items-center justify-center gap-3">
                          <Target className="w-6 h-6 text-primary" />
                          <h3 className="text-xl font-black uppercase">Project Progress</h3>
                       </div>
                    </div>
                    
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

                    <div className="space-y-4 w-full">
                       <StatusIndicator status="success" label="On Track" className="w-full justify-center h-10 rounded-xl" />
                       <p className="text-[10px] font-bold text-muted-foreground uppercase">{tasks.filter(t => ['DONE', 'APPROVED'].includes(t.status)).length} of {tasks.length} tasks completed</p>
                    </div>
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
                         { label: 'Design Sign-off', date: 'Jan 30, 2026', status: 'COMPLETED', active: true },
                         { label: 'Development Complete', date: 'Due Feb 26, 2026', status: 'PENDING', active: false },
                         { label: 'Go Live', date: 'Due Mar 31, 2026', status: 'PENDING', active: false },
                       ].map((m, i) => (
                         <div key={i} className={cn(
                           "p-6 rounded-[2rem] border-2 transition-all space-y-4",
                           m.status === 'COMPLETED' ? "bg-green-500/5 border-green-500/20" : "bg-secondary/5 border-transparent"
                         )}>
                            <div className="flex justify-between items-start">
                               <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", m.status === 'COMPLETED' ? "bg-green-500 text-white" : "bg-background border border-border/50 text-muted-foreground")}>
                                  {m.status === 'COMPLETED' ? <CheckCircle2 className="w-5 h-5" /> : <div className="w-4 h-4 rounded-full border-2 border-muted-foreground/30" />}
                               </div>
                            </div>
                            <div className="space-y-1">
                               <p className="font-black text-sm uppercase leading-tight">{m.label}</p>
                               <p className={cn("text-[10px] font-bold", m.status === 'COMPLETED' ? "text-green-600" : "text-muted-foreground opacity-60")}>{m.date}</p>
                            </div>
                         </div>
                       ))}
                    </div>
                 </Card>
              </div>

              {/* Row 2 */}
              <div className="lg:col-span-4">
                 <Card className="border-none glass-card p-10 h-full space-y-8">
                    <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-3"><LayoutGrid className="w-6 h-6 text-primary" /> Task Status</h3>
                    <div className="h-[250px] relative">
                       <ResponsiveContainer width="100%" height="100%">
                          <RechartsPieChart>
                             <Pie
                                data={taskChartData}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={80}
                                paddingAngle={5}
                                dataKey="value"
                             >
                                {taskChartData.map((entry, index) => (
                                   <Cell key={`cell-${index}`} fill={entry.color} />
                                ))}
                             </Pie>
                             <ChartTooltip />
                          </RechartsPieChart>
                       </ResponsiveContainer>
                       <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                          <span className="text-3xl font-black tracking-tighter">{tasks.length}</span>
                          <span className="text-[9px] font-black uppercase opacity-40">Tasks</span>
                       </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                       {taskChartData.map(item => (
                         <div key={item.name} className="flex items-center gap-3">
                            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                            <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{item.name}</span>
                            <span className="ml-auto text-xs font-black">{item.value}</span>
                         </div>
                       ))}
                    </div>
                 </Card>
              </div>

              <div className="lg:col-span-5">
                 <Card className="border-none glass-card p-10 h-full">
                    <div className="flex justify-between items-center mb-10">
                       <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-3"><HistoryIcon className="w-6 h-6 text-primary" /> Recent Activity</h3>
                       <Button variant="ghost" className="text-[10px] font-black text-primary uppercase gap-2">View Activity <ArrowRight className="w-4 h-4" /></Button>
                    </div>
                    <div className="space-y-8 relative pl-6 before:absolute before:left-8 before:top-2 before:bottom-2 before:w-px before:bg-border/40">
                       {projectLogs.slice(0, 4).map((log: any, idx: number) => (
                         <div key={idx} className="relative flex gap-6 group">
                            <div className="absolute -left-[30px] top-1 w-4 h-4 rounded-full bg-background border-2 border-primary flex items-center justify-center z-10 shadow-lg group-hover:scale-125 transition-transform">
                               <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                            </div>
                            <div className="w-10 h-10 rounded-xl bg-primary/5 flex items-center justify-center shrink-0 border border-primary/20">
                               <Activity className="w-5 h-5 text-primary" />
                            </div>
                            <div className="min-w-0 flex-1">
                               <div className="flex justify-between items-start gap-4">
                                  <p className="text-11px font-black uppercase text-foreground leading-tight">{log.action?.replace(/_/g, ' ')}</p>
                                  <span className="text-[8px] font-bold text-muted-foreground uppercase opacity-40">{format(resolveDateValue(log.createdAt)!, 'MMM dd, HH:mm')}</span>
                               </div>
                               <p className="text-[10px] font-medium text-muted-foreground mt-1 truncate">By {log.actorEmail}</p>
                            </div>
                         </div>
                       ))}
                    </div>
                 </Card>
              </div>

              <div className="lg:col-span-3">
                 <Card className="border-none glass-card p-10 h-full space-y-8">
                    <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-3"><Briefcase className="w-6 h-6 text-primary" /> Client Summary</h3>
                    <div className="space-y-6">
                       <div className="space-y-1">
                          <p className="text-[8px] font-black uppercase opacity-40">Client Entity</p>
                          <p className="text-sm font-bold">{client?.company || project.clientName}</p>
                       </div>
                       <div className="space-y-1">
                          <p className="text-[8px] font-black uppercase opacity-40">Project ID</p>
                          <p className="text-sm font-mono font-bold text-primary">{project.displayId}</p>
                       </div>
                       <div className="space-y-1">
                          <p className="text-[8px] font-black uppercase opacity-40">Project Type</p>
                          <p className="text-sm font-bold uppercase">{services.find(s => s.id === project.serviceId)?.title || 'Technical Solution'}</p>
                       </div>
                       <div className="space-y-1">
                          <p className="text-[8px] font-black uppercase opacity-40">Mission Scope</p>
                          <p className="text-xs font-medium text-muted-foreground leading-relaxed line-clamp-4">{project.description}</p>
                       </div>
                       <div className="pt-6 border-t border-border/20 grid grid-cols-2 gap-4">
                          <div><p className="text-[8px] font-black uppercase opacity-40">Status</p><StatusIndicator status={project.status} label={project.status} /></div>
                          <div><p className="text-[8px] font-black uppercase opacity-40">Priority</p><Badge variant={project.priority === 'CRITICAL' ? 'destructive' : 'secondary'} className="text-[8px] font-black uppercase border-destructive/20 text-destructive">{project.priority}</Badge></div>
                       </div>
                    </div>
                 </Card>
              </div>
           </div>
        </TabsContent>

        {/* --- TASKS TAB --- */}
        <TabsContent value="tasks" className="animate-fade-in-up space-y-8 mt-0">
           <div className="flex justify-between items-center">
              <h3 className="text-2xl font-black tracking-tight uppercase">Technical Tasks</h3>
              {isStaffMember && hasPermission(APN_PERMISSIONS.TASKS_CREATE) && (
                <Button onClick={() => setIsTaskDialogOpen(true)} className="rounded-2xl gap-2 h-12 shadow-xl"><Plus className="w-4 h-4" /> Add Task</Button>
              )}
           </div>
           <div className="grid grid-cols-1 gap-4">
            {tasks.map((task: any) => (
              <Card key={task.id} onClick={() => { setSelectedTask(task); setIsTaskDetailOpen(true); }} className="border-none glass-card group cursor-pointer hover:bg-primary/[0.02] transition-all">
                  <CardContent className="p-8 flex items-center justify-between">
                    <div className="flex items-center gap-6 flex-1 min-w-0">
                        <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center border", task.status === 'APPROVED' ? "bg-green-500/10 border-green-500/20 text-green-600" : "bg-primary/5 border-primary/10 text-primary")}>
                          {task.status === 'APPROVED' ? <CheckCircle2 className="w-6 h-6" /> : <Zap className="w-6 h-6" />}
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-lg font-black tracking-tight truncate uppercase">{task.title}</h4>
                          <div className="flex items-center gap-4 mt-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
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
        </TabsContent>

        {/* --- CASES TAB --- */}
        <TabsContent value="cases" className="animate-fade-in-up space-y-8 mt-0">
           <div className="flex justify-between items-center">
              <div className="space-y-1">
                 <h3 className="text-2xl font-black tracking-tight uppercase">Project Cases</h3>
                 <p className="text-sm font-medium text-muted-foreground">Support incidents and mission phase discovery.</p>
              </div>
              {isStaffMember && (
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
                }} className="rounded-2xl gap-2 h-12 shadow-xl bg-primary text-white font-black uppercase text-[10px] tracking-widest">
                   <PlusCircle className="w-4 h-4" /> Initialize Case Node
                </Button>
              )}
           </div>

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
                               "bg-primary/5 border-primary/10 text-primary group-hover:scale-110"
                            )}>
                               <Target className="w-6 h-6" />
                            </div>
                            <div>
                               <div className="flex items-center gap-3">
                                  <h4 className="text-xl font-black uppercase tracking-tight">{c.title}</h4>
                                  <Badge variant="outline" className="font-mono text-[8px] uppercase">{c.displayId}</Badge>
                               </div>
                               <p className="text-xs font-medium text-muted-foreground mt-1 line-clamp-1">{c.description}</p>
                               <div className="flex items-center gap-4 mt-3">
                                  <StatusIndicator status={c.status} label={c.status} />
                                  <Badge variant="outline" className="text-[8px] font-black uppercase">{c.type}</Badge>
                                  <span className="text-[10px] font-black uppercase opacity-40">{format(resolveDateValue(c.createdAt)!, 'MMM dd, yyyy')}</span>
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
      </Tabs>

      {/* --- DIALOGS --- */}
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

                        <div className="space-y-4 pt-6 border-t border-border/10">
                           <h4 className="text-[10px] font-black uppercase tracking-widest text-primary flex items-center gap-2"><HistoryIcon className="w-4 h-4" /> Activity Ledger</h4>
                           <div className="space-y-4 max-h-[400px] overflow-y-auto pr-4 custom-scrollbar">
                              {selectedCase.activity?.map((act: any, idx: number) => (
                                <div key={idx} className="flex gap-4 p-5 bg-background border border-border/40 rounded-2xl relative group hover:border-primary/20 transition-all">
                                   <div className="w-1 h-full bg-primary/20 absolute left-0 top-0 rounded-l-2xl group-hover:bg-primary/40 transition-colors" />
                                   <div className="flex-1 min-w-0">
                                      <div className="flex justify-between items-start gap-4 mb-2">
                                         <p className="text-[10px] font-black uppercase text-primary tracking-tight">{act.actorEmail}</p>
                                         <span className="text-[8px] font-bold text-muted-foreground uppercase opacity-40">{format(resolveDateValue(act.timestamp)!, 'MMM dd, HH:mm:ss')}</span>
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
                          <Select value={caseForm.type} onValueChange={v => setCaseForm({...form, type: v})}>
                             <SelectTrigger className="h-11 rounded-xl"><SelectValue /></SelectTrigger>
                             <SelectContent className="rounded-xl">
                                {CASE_TYPE_OPTIONS.map(opt => <SelectItem key={opt.id} value={opt.id}>{opt.label.toUpperCase()}</SelectItem>)}
                             </SelectContent>
                          </Select>
                       </div>
                       <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase text-primary ml-1">Priority</Label>
                          <Select value={caseForm.priority} onValueChange={v => setCaseForm({...form, priority: v})}>
                             <SelectTrigger className="h-11 rounded-xl"><SelectValue /></SelectTrigger>
                             <SelectContent className="rounded-xl">
                                {TASK_PRIORITY_OPTIONS.map(opt => <SelectItem key={opt.id} value={opt.id}>{opt.label.toUpperCase()}</SelectItem>)}
                             </SelectContent>
                          </Select>
                       </div>
                    </div>
                    <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-primary ml-1">Narrative Description</Label><Textarea value={caseForm.description} onChange={e => setCaseForm({...form, description: e.target.value})} className="min-h-[100px] rounded-2xl" /></div>
                 </div>

                 <div className="space-y-8">
                    <h3 className="text-xs font-black uppercase tracking-[0.3em] text-accent flex items-center gap-2"><Banknote className="w-4 h-4" /> Financial Protocol</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                       <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase text-primary ml-1">Billing Protocol</Label>
                          <Select value={caseForm.billingType} onValueChange={v => setCaseForm({...form, billingType: v})}>
                             <SelectTrigger className="h-11 rounded-xl"><SelectValue /></SelectTrigger>
                             <SelectContent className="rounded-xl">
                                {CASE_BILLING_OPTIONS.map(opt => <SelectItem key={opt.id} value={opt.id}>{opt.label.toUpperCase()}</SelectItem>)}
                             </SelectContent>
                          </Select>
                       </div>
                       <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase text-primary ml-1">Payment Lifecycle</Label>
                          <Select value={caseForm.paymentStatus} onValueChange={v => setCaseForm({...form, paymentStatus: v})}>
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
                          <Input type="number" value={caseForm.quoteAmount} onChange={e => setCaseForm({...form, quoteAmount: e.target.value})} className="h-11 rounded-xl" />
                       </div>
                       <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase text-primary ml-1">Settled Value</Label>
                          <Input type="number" value={caseForm.amountPaid} onChange={e => setCaseForm({...form, amountPaid: e.target.value})} className="h-11 rounded-xl" />
                       </div>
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
                       <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-primary ml-1">Contact Details</Label><Input placeholder="e.g. Call Scheduled March 24" value={caseForm.contactDetails} onChange={e => setCaseForm({...form, contactDetails: e.target.value})} className="h-11 rounded-xl" /></div>
                       <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-primary ml-1">Internal Ledger Notes</Label><Textarea value={caseForm.internalNotes} onChange={e => setCaseForm({...form, internalNotes: e.target.value})} className="min-h-[80px] rounded-2xl" /></div>
                    </div>
                 </div>
              </div>
           </div>
           <DialogFooter className="pt-8 border-t border-border/20 shrink-0 gap-3">
              <Button variant="ghost" onClick={() => setIsCaseDialogOpen(false)} className="rounded-xl h-12 px-8">Abort</Button>
              <Button onClick={handleSaveCase} disabled={isProcessing === 'save_case' || !caseForm.title} className="flex-1 shadow-3xl h-14 rounded-2xl bg-primary text-white font-black uppercase text-xs tracking-widest bg-primary text-white">
                 {isProcessing === 'save_case' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />} 
                 {selectedCase ? 'Synchronize Registry' : 'Initialize Case'}
              </Button>
           </DialogFooter>
        </DialogContent>
      </Dialog>
      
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
                             <button onClick={() => setVersionForm(f => ({...f, artifactId: '', artifactUrl: ''}))} className="p-1 text-destructive hover:bg-destructive/10 rounded-lg">
                                <X className="w-4 h-4" />
                             </button>
                          </div>
                       )}
                    </div>

                    <div className="space-y-6 pt-6 border-t border-border/10">
                       <h4 className="text-xs font-black uppercase tracking-widest text-primary flex items-center gap-2"><Lock className="w-4 h-4" /> Artifact Security Mesh</h4>
                       <p className="text-[10px] font-medium text-muted-foreground uppercase leading-relaxed tracking-wider">Select personnel nodes and assign specific retrieval rights.</p>
                       <div className="space-y-3 max-h-[250px] overflow-y-auto custom-scrollbar pr-2">
                          {staffMembers.map(member => {
                             const uid = member.uid || member.id;
                             const perm = versionForm.authorizedPermissions[uid] || { view: false, download: false };
                             return (
                               <div key={uid} className={cn(
                                 "p-3 rounded-2xl border transition-all border-border/50",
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
              <Button onClick={handleSaveVersion} disabled={isProcessing === 'save_version' || !versionForm.versionNumber || (versionForm.artifactId === '' && !versionForm.artifactUrl)} className="flex-1 shadow-3xl h-14 rounded-2xl bg-primary text-white font-black uppercase text-xs tracking-widest bg-primary text-white">
                 {isProcessing === 'save_version' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />} Archive Snapshot
              </Button>
           </DialogFooter>
        </DialogContent>
      </Dialog>
      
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
                      <Input placeholder="e.g. Logic Mesh Refinement" value={taskForm.title} onChange={e => handleTitleChange(e.target.value)} className="h-12 rounded-xl font-bold" />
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
                                    <AvatarFallback className="text-[10px] font-black bg-primary/10 text-primary">{member.name?.charAt(0)}</AvatarFallback>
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

          <div className="p-8 border-t border-border/30 bg-secondary/5 gap-3 shrink-0">
             <Button variant="ghost" onClick={() => setIsTaskDialogOpen(false)} disabled={isProcessing !== false}>Abort</Button>
             <Button 
              onClick={handleCreateTask} 
              disabled={isProcessing !== false || !taskForm.title}
              className="px-12 shadow-3xl h-12 rounded-xl font-black uppercase text-xs tracking-widest bg-primary text-white"
             >
                {isProcessing === 'save_task' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                Stabilize Task Node
             </Button>
          </div>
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
