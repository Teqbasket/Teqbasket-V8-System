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
  File,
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
  Zap
} from 'lucide-react';
import { useDocMesh, useQueryMesh } from '@/hooks/use-db-client';
import { where, collection, query, orderBy, onSnapshot, doc, updateDoc, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, storage } from '@/core/firebase/client';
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
import { GlassCard, GlassSurface, GlassButton } from '@/components/shared/glass';
import { ProjectHealthIndicator } from '@/components/shared/project-health-indicator';
import { cn } from '@/lib/utils';
import { format, isBefore, startOfToday } from 'date-fns';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { usePermissions } from '@/hooks/use-permissions';
import { useAudio } from '@/hooks/use-audio';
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
import { propagateMediaToRemote } from '@/app/actions/media-ops';
import { normalizeStorageUrl } from '@/lib/media-utils';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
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
  { id: 'URGENT', label: 'Urgent' }
];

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

const DOC_CATEGORIES = [
  { id: 'AGREEMENT', label: 'Agreements' },
  { id: 'PROPOSAL', label: 'Proposals' },
  { id: 'SPECIFICATION', label: 'Specifications' },
  { id: 'DESIGN', label: 'Designs' },
  { id: 'CLIENT_FILE', label: 'Client Files' },
  { id: 'INVOICE', label: 'Invoices/Receipts' },
  { id: 'OTHER', label: 'Other' },
];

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

  const { data: project, loading: projectLoading } = useDocMesh<any>('projects', id);
  const { data: client } = useDocMesh<any>('clients', project?.clientId || '');
  
  const isStaffMember = permissionsLoaded && profile?.roles?.some((r: string) => r !== 'CLIENT');
  const canSeeFinance = hasPermission(APN_PERMISSIONS.FINANCE_READ);

  const resolveDate = (val: any) => {
    if (!val) return null;
    if (typeof val.toDate === 'function') return val.toDate();
    if (val instanceof Date) return val;
    // Handle plain objects with _seconds if passed from server serialization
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

  const projectMembers = useMemo(() => {
    if (!project?.team || staffMembers.length === 0) return [];
    return staffMembers.filter((s: any) => project.team.includes(s.uid || s.id));
  }, [project?.team, staffMembers]);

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
                        <h3 className="text-xs font-black uppercase tracking-[0.3em] text-primary mb-6 flex items-center gap-2">
                           <Activity className="w-4 h-4" /> Recent Activity
                        </h3>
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
                 <div className="flex flex-col items-center justify-center py-24 gap-4">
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
                           <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                              {techStack.map(tech => {
                                 const isSelected = showcaseForm.technologies?.includes(tech.id);
                                 return (
                                    <div 
                                       key={tech.id} 
                                       onClick={() => toggleShowcaseTechnology(tech.id)}
                                       className={cn(
                                          "p-4 rounded-2xl border transition-all cursor-pointer flex items-center gap-3",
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
                        <h4 className="text-sm font-black uppercase tracking-widest text-primary flex items-center gap-2"><Globe className="w-4 h-4" /> Global Propagation</h4>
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
          </Tabs>
        </div>
      </div>

      {/* --- PROJECT DOCUMENT INITIATION DIALOG --- */}
      <Dialog open={isProjectDocDialogOpen} onOpenChange={setIsProjectDocDialogOpen}>
        <DialogContent className="glass-card border-none max-w-xl rounded-[2.5rem] p-12 shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)]">
           <DialogHeader className="space-y-4 text-center">
              <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 mx-auto">
                 <FileCheck2 className="w-10 h-10 text-primary" />
              </div>
              <DialogTitle className="text-3xl font-black tracking-tight text-center uppercase">Initialize Artifact</DialogTitle>
              <DialogDescription className="text-lg font-medium text-center">Stabilize a new project-linked artifact in the Document Center.</DialogDescription>
           </DialogHeader>

           <div className="py-8 space-y-8">
              <div className="space-y-2">
                 <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Document Title</Label>
                 <Input 
                   placeholder="e.g. Q4 Infrastructure Blueprint" 
                   value={projectDocForm.title}
                   onChange={e => setProjectDocForm({...projectDocForm, title: e.target.value})}
                   className="h-12 rounded-xl"
                 />
              </div>

              <div className="space-y-2">
                 <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Technical Category</Label>
                 <Select value={projectDocForm.category} onValueChange={v => setProjectDocForm({...projectDocForm, category: v})}>
                    <SelectTrigger className="rounded-xl h-12">
                       <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl">
                       {DOC_CATEGORIES.map(cat => <SelectItem key={cat.id} value={cat.id}>{cat.label.toUpperCase()}</SelectItem>)}
                    </SelectContent>
                 </Select>
              </div>

              <div className="pt-4">
                 <input type="file" ref={projectDocInputRef} className="hidden" onChange={handleProjectDocUpload} />
                 <Button 
                   onClick={() => projectDocInputRef.current?.click()} 
                   disabled={isProcessing === 'upload_doc'}
                   className="w-full h-16 rounded-[2rem] gap-4 font-black uppercase text-xs tracking-widest shadow-2xl"
                 >
                    {isProcessing === 'upload_doc' ? <Loader2 className="w-5 h-5 animate-spin" /> : <Upload className="w-5 h-5" />}
                    Select & Propagate Artifact
                 </Button>
              </div>

              <div className="p-6 bg-primary/5 rounded-3xl border border-primary/20 flex gap-4">
                 <div className="w-5 h-5 text-primary shrink-0 mt-0.5">
                    <Info className="w-5 h-5" />
                 </div>
                 <p className="text-[10px] font-bold text-muted-foreground leading-relaxed uppercase tracking-widest">
                   The artifact will be forensicially stored in the remote registry and automatically attributed to this mission node.
                 </p>
              </div>
           </div>

           <DialogFooter className="pt-8 border-t border-border/20">
              <Button variant="ghost" onClick={() => setIsProjectDocDialogOpen(false)} disabled={isProcessing !== false}>Abort</Button>
           </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* --- ADD TASK DIALOG --- */}
      <Dialog open={isTaskDialogOpen} onOpenChange={setIsTaskDialogOpen}>
        <DialogContent className="glass-card border-none max-w-2xl rounded-[3rem] p-0 overflow-hidden shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)]">
          <DialogHeader className="p-8 border-b bg-secondary/5 space-y-2">
             <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20">
                   <PlusCircle className="w-7 h-7 text-primary" />
                </div>
                <div>
                   <DialogTitle className="text-2xl font-black uppercase tracking-tight">New Mission Task</DialogTitle>
                   <DialogDescription className="text-xs font-medium text-muted-foreground">Define and delegate a new technical node.</DialogDescription>
                </div>
             </div>
          </DialogHeader>

          <div className="p-8 space-y-8 overflow-y-auto max-h-[60vh] custom-scrollbar">
             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Task Narrative (Title)</Label>
                <Input placeholder="e.g. Logic Mesh Refinement" value={taskForm.title} onChange={e => setTaskForm({...taskForm, title: e.target.value})} className="h-12 rounded-xl font-bold" />
             </div>

             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Technical Description</Label>
                <Textarea placeholder="Define objectives..." value={taskForm.description} onChange={e => setTaskForm({...taskForm, description: e.target.value})} className="min-h-[100px] rounded-2xl" />
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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

             <div className="space-y-4">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Mission Assignees</Label>
                <div className="grid grid-cols-1 gap-2 p-4 bg-secondary/5 rounded-[1.5rem] border border-border/50 max-h-40 overflow-y-auto custom-scrollbar">
                   {projectMembers.map(member => {
                     const uid = member.uid || member.id;
                     return (
                      <div 
                        key={uid}
                        onClick={() => {
                          const current = taskForm.assignees;
                          const updated = current.includes(uid) ? current.filter(id => id !== uid) : [...current, uid];
                          setTaskForm({...taskForm, assignees: updated});
                        }}
                        className={cn(
                          "flex items-center gap-3 p-2 rounded-xl border transition-all cursor-pointer",
                          taskForm.assignees.includes(uid) ? "bg-primary/10 border-primary/30" : "bg-background/50 border-transparent hover:border-border/30"
                        )}
                      >
                        <Avatar className="h-7 w-7 border-border/50">
                           <AvatarImage src={member.photoURL} />
                           <AvatarFallback className="text-[8px] font-black">{member.name?.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <span className="text-[10px] font-bold truncate flex-1">{member.name}</span>
                        {taskForm.assignees.includes(uid) && <CheckCircle2 className="w-3 h-3 text-primary" />}
                      </div>
                     );
                   })}
                </div>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Start Terminus</Label>
                   <Input type="date" value={taskForm.startDate} onChange={e => setTaskForm({...taskForm, startDate: e.target.value})} className="h-11 rounded-xl" />
                </div>
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Due Terminus</Label>
                   <Input type="date" value={taskForm.dueDate} onChange={e => setTaskForm({...taskForm, dueDate: e.target.value})} className="h-11 rounded-xl" />
                </div>
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Est. Hours</Label>
                   <Input type="number" placeholder="0.0" value={taskForm.estimatedHours} onChange={e => setTaskForm({...taskForm, estimatedHours: e.target.value})} className="h-11 rounded-xl" />
                </div>
             </div>

             <div className="space-y-4 pt-4 border-t border-border/20">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-primary flex items-center gap-2">
                   <Paperclip className="w-3.5 h-3.5" /> Technical Artifacts
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                   {taskForm.attachments.map((file, idx) => (
                     <div key={idx} className="flex items-center justify-between p-3 bg-primary/5 rounded-xl border border-primary/10">
                        <div className="flex items-center gap-3 truncate">
                           <File className="w-4 h-4 text-primary opacity-40" />
                           <span className="text-[10px] font-bold truncate">{file.fileName}</span>
                        </div>
                        <button onClick={() => setTaskForm(prev => ({ ...prev, attachments: prev.attachments.filter((_, i) => i !== idx) }))} className="text-destructive hover:bg-destructive/10 p-1 rounded-lg">
                           <X className="w-3 h-3" />
                        </button>
                     </div>
                   ))}
                   <div 
                    onClick={() => attachmentInputRef.current?.click()}
                    className="flex items-center justify-center p-3 rounded-xl border-2 border-dashed border-border/50 bg-secondary/5 hover:bg-secondary/10 hover:border-primary/30 transition-all cursor-pointer group"
                   >
                      {uploadProgress > 0 ? (
                        <Loader2 className="w-4 h-4 animate-spin text-primary" />
                      ) : (
                        <div className="flex items-center gap-2 text-[10px] font-black uppercase opacity-40 group-hover:opacity-100 transition-opacity">
                           <Plus className="w-3 h-3" /> Add Artifact
                        </div>
                      )}
                      <input type="file" ref={attachmentInputRef} className="hidden" onChange={handleAttachmentUpload} />
                   </div>
                </div>
             </div>
          </div>

          <DialogFooter className="p-8 border-t border-border/30 bg-secondary/5">
             <Button variant="ghost" onClick={() => setIsTaskDialogOpen(false)} disabled={isProcessing !== false}>Abort</Button>
             <Button 
              onClick={handleCreateTask} 
              disabled={isProcessing !== false || !taskForm.title}
              className="px-12 shadow-3xl h-12 rounded-xl font-black uppercase text-xs tracking-widest bg-primary"
             >
                {isProcessing === 'save_task' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                Stabilize Task Node
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* --- TASK VIEW MODAL (DETAILS) --- */}
      <Dialog open={isTaskDetailOpen} onOpenChange={setIsTaskDetailOpen}>
        <DialogContent className="glass-card border-none max-w-5xl rounded-[3rem] p-0 overflow-hidden flex flex-col h-[80vh] shadow-[0_50px_100px_rgba(0,0,0,0.5)]">
          {selectedTask && (
            <>
              <header className="p-8 md:p-12 border-b border-border/30 bg-secondary/5 flex justify-between items-start">
                 <div className="space-y-3 flex-1">
                    <Badge variant="outline" className="text-primary border-primary/20 bg-primary/5 uppercase font-black text-[9px] tracking-widest">{selectedTask.displayId}</Badge>
                    <DialogTitle className="text-3xl font-black tracking-tight leading-tight">{selectedTask.title}</DialogTitle>
                 </div>
              </header>
              <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
                 <div className="flex-1 overflow-y-auto p-8 md:p-10 space-y-12 border-r border-border/30 custom-scrollbar">
                    {/* Description Section */}
                    <div className="space-y-4">
                       <h3 className="text-xs font-black uppercase text-primary tracking-widest flex items-center gap-2">
                          <FileText className="w-4 h-4" /> Task Description
                       </h3>
                       <p className="text-sm font-medium leading-relaxed bg-secondary/5 p-8 rounded-[2rem] border border-border/30 italic text-muted-foreground">
                          {selectedTask.description || "No technical narrative established for this node."}
                       </p>
                    </div>

                    {/* Task Parameters Detail Section */}
                    <div className="space-y-8 pt-10 border-t border-border/10">
                       <h3 className="text-xs font-black uppercase text-primary tracking-widest flex items-center gap-2">
                          <Settings className="w-4 h-4" /> Task Parameters
                       </h3>
                       <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-8 gap-x-12">
                          <div className="space-y-1.5">
                             <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest opacity-60">Parent Project</p>
                             <p className="text-sm font-bold truncate text-foreground/80">{project?.title || 'Not set'}</p>
                          </div>
                          <div className="space-y-1.5">
                             <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest opacity-60">Current Status</p>
                             <div className="flex pt-1"><StatusIndicator status={selectedTask.status} label={selectedTask.status} /></div>
                          </div>
                          <div className="space-y-1.5">
                             <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest opacity-60">Priority Protocol</p>
                             <Badge variant="outline" className="text-[10px] font-black uppercase border-primary/20 bg-primary/5 text-primary">{selectedTask.priority || 'Not set'}</Badge>
                          </div>
                          <div className="space-y-1.5">
                             <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest opacity-60">Authorizing Identity</p>
                             <div className="flex items-center gap-3">
                                <Avatar className="h-6 w-6 border border-border/50">
                                   <AvatarFallback className="text-[8px] font-black bg-primary/10 text-primary">
                                      {staffMembers.find(s => s.uid === selectedTask.creatorId || s.id === selectedTask.creatorId)?.name?.charAt(0) || 'U'}
                                   </AvatarFallback>
                                </Avatar>
                                <p className="text-sm font-bold">{staffMembers.find(s => s.uid === selectedTask.creatorId || s.id === selectedTask.creatorId)?.name || 'Not set'}</p>
                             </div>
                          </div>
                          <div className="space-y-1.5">
                             <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest opacity-60">Mission Assignees</p>
                             <div className="flex flex-wrap gap-2 pt-1">
                                {selectedTask.assignees?.length > 0 ? selectedTask.assignees.map((uid: string) => {
                                  const member = staffMembers.find(s => s.uid === uid || s.id === uid);
                                  return (
                                    <div key={uid} className="flex items-center gap-2 bg-secondary/10 px-2.5 py-1 rounded-lg border border-border/50">
                                       <Avatar className="h-4 w-4"><AvatarFallback className="text-[6px] font-black">{member?.name?.charAt(0) || '?'}</AvatarFallback></Avatar>
                                       <span className="text-[10px] font-bold">{member?.name || 'Unknown'}</span>
                                    </div>
                                  );
                                }) : <span className="text-xs font-medium text-muted-foreground italic">Not set</span>}
                             </div>
                          </div>
                          <div className="space-y-1.5">
                             <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest opacity-60">Temporal Window</p>
                             <div className="flex items-center gap-4 text-xs font-bold mt-1">
                                <span className="flex items-center gap-2 bg-background/50 px-3 py-1 rounded-lg border border-border/30"><Calendar className="w-3.5 h-3.5 text-primary" /> {selectedTask.startDate ? format(resolveDate(selectedTask.startDate)!, 'MMM dd') : 'Not set'}</span>
                                <span className="opacity-30">→</span>
                                <span className="flex items-center gap-2 bg-background/50 px-3 py-1 rounded-lg border border-border/30"><Target className="w-3.5 h-3.5 text-accent" /> {selectedTask.dueDate ? format(resolveDate(selectedTask.dueDate)!, 'MMM dd, yyyy') : 'Not set'}</span>
                             </div>
                          </div>
                          <div className="space-y-1.5">
                             <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest opacity-60">Resource Intensity</p>
                             <div className="flex items-center gap-10 mt-1">
                                <div>
                                   <p className="text-[8px] font-black text-muted-foreground opacity-40 uppercase tracking-widest">Estimated</p>
                                   <p className="text-base font-black text-foreground">{selectedTask.estimatedHours || 'Not set'}{selectedTask.estimatedHours ? 'h' : ''}</p>
                                </div>
                                <div className="h-8 w-px bg-border/20" />
                                <div>
                                   <p className="text-[8px] font-black text-muted-foreground opacity-40 uppercase tracking-widest">Spent</p>
                                   <p className="text-base font-black text-primary">{selectedTask.trackedHours?.toFixed(2) || '0.00'}h</p>
                                </div>
                             </div>
                          </div>
                          <div className="space-y-1.5">
                             <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest opacity-60">Dependencies</p>
                             <div className="flex items-center gap-2 mt-1">
                                <ShieldCheck className="w-3.5 h-3.5 text-muted-foreground/30" />
                                <p className="text-xs font-medium text-muted-foreground italic">{selectedTask.dependencies?.join(', ') || 'Not set'}</p>
                             </div>
                          </div>
                       </div>

                       <div className="space-y-4 pt-6 border-t border-border/10">
                          <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest opacity-60">Technical Artifacts</p>
                          {selectedTask.attachments?.length > 0 ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                               {selectedTask.attachments.map((at: any) => (
                                 <div key={at.id} className="p-4 bg-background border border-border/50 rounded-2xl flex items-center justify-between group hover:border-primary/40 transition-all shadow-sm">
                                    <div className="flex items-center gap-4 min-w-0">
                                       <div className="w-9 h-9 rounded-xl bg-primary/5 flex items-center justify-center border border-primary/10">
                                          <File className="w-4.5 h-4.5 text-primary opacity-60" />
                                       </div>
                                       <div className="min-w-0">
                                          <p className="text-xs font-bold truncate">{at.fileName}</p>
                                          <p className="text-[8px] font-black uppercase text-muted-foreground opacity-40">Artifact node</p>
                                       </div>
                                    </div>
                                    <Button variant="ghost" size="icon" onClick={() => window.open(at.url, '_blank')} className="h-9 w-9 rounded-xl hover:bg-primary hover:text-white transition-all"><Download className="w-4 h-4" /></Button>
                                 </div>
                               ))}
                            </div>
                          ) : (
                            <div className="p-10 text-center border-2 border-dashed border-border/30 rounded-[2rem] opacity-30">
                               <FileSearch2 className="w-8 h-8 mx-auto mb-2" />
                               <p className="text-[10px] font-black uppercase tracking-widest">No artifacts stabilized</p>
                            </div>
                          )}
                       </div>
                    </div>
                 </div>

                 {/* Messages Panel */}
                 <div className="w-full md:w-96 flex flex-col bg-secondary/10 border-l border-border/30">
                    <header className="p-6 border-b border-border/30 flex items-center gap-3">
                       <MessageSquare className="w-4 h-4 text-primary" />
                       <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-foreground">Task Intelligence</h3>
                    </header>
                    <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar" ref={chatScrollRef}>
                       {taskComments.length === 0 ? (
                          <div className="flex-1 flex flex-col items-center justify-center p-8 opacity-20 text-center space-y-4">
                             <div className="w-16 h-16 rounded-[2rem] border-2 border-dashed border-foreground/30 flex items-center justify-center">
                                <MessageSquare className="w-8 h-8" />
                             </div>
                             <p className="text-[10px] font-black uppercase tracking-[0.2em]">No intelligence nodes recorded</p>
                          </div>
                       ) : (
                          taskComments.map((c) => (
                            <div key={c.id} className={cn(
                              "p-4 rounded-2xl text-xs relative", 
                              c.authorUid === user?.uid 
                                ? "bg-primary text-primary-foreground ml-6 rounded-tr-none shadow-xl" 
                                : "bg-card border border-border/50 mr-6 rounded-tl-none"
                            )}>
                               <p className="font-black text-[9px] uppercase tracking-widest mb-2 opacity-60">{c.authorName}</p>
                               <div className="leading-relaxed font-medium">{c.content}</div>
                               <span className="absolute bottom-2 right-4 text-[7px] font-black opacity-30">
                                  {c.createdAt ? format(c.createdAt.toDate(), 'HH:mm') : 'Sync'}
                               </span>
                            </div>
                          ))
                       )}
                    </div>
                    <footer className="p-6 border-t border-border/30 bg-background/50">
                       <form onSubmit={handleAddComment} className="relative group">
                          <Input 
                            placeholder="Add intelligence node..." 
                            value={newComment} 
                            onChange={e => setNewComment(e.target.value)} 
                            className="h-12 pr-14 rounded-2xl bg-secondary/10 border-border/50 focus:bg-background transition-all font-medium text-xs" 
                          />
                          <Button type="submit" size="icon" disabled={!newComment.trim()} className="absolute right-1.5 top-1/2 -translate-y-1/2 h-9 w-9 rounded-xl shadow-lg">
                             <SendHorizontal className="w-4 h-4" />
                          </Button>
                       </form>
                    </footer>
                 </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
      
      <Dialog open={isCompletionDialogOpen} onOpenChange={setIsCompletionDialogOpen}>
        <DialogContent className="glass-card border-none max-w-lg rounded-[2.5rem] p-12 text-center shadow-[0_50px_100px_-20px_rgba(0,0,0,0.4)]">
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
    </div>
  );
}
