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
  ClipboardList,
  Clock,
  Cloud,
  Code,
  Copy,
  Cpu,
  CreditCard,
  Download,
  DollarSign,
  Edit3, 
  ExternalLink,
  Eye,
  EyeOff,
  File as FileIconLucide,
  FileCheck,
  FileCode,
  FileEdit,
  FileSearch,
  FileText,
  Filter,
  Globe,
  Hammer,
  Headset,
  History as HistoryIconLucide,
  ImageIcon,
  Inbox,
  Info,
  Layers,
  Layout,
  LayoutGrid,
  Lightbulb,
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
  Settings2,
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
  UserCheck,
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
  Workflow,
  ListTodo,
  Timer as TimerIcon,
  Flag,
  Check,
  Hash,
  Type,
  Link as LinkIcon,
  Bold,
  Italic,
  Underline,
  List,
  BellRing,
  Circle,
  CalendarDays,
  FileSignature,
  PenTool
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
import { GlassCard, GlassSurface } from '@/components/shared/glass';
import { cn } from '@/lib/utils';
import { format, isBefore, startOfToday, isToday, isTomorrow, endOfDay, differenceInDays, addDays } from 'date-fns';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { useAudio } from '@/hooks/use-audio';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { completeProjectNode, updateProjectShowcase, publishProjectNode, updateProjectTeam } from '@/app/actions/project-management';
import { 
  createTaskNode, 
  updateTaskNode,
  submitTaskForReview, 
  reviewTaskDecision, 
  toggleChecklistItem, 
  addTaskComment,
  markTaskCommentsRead
} from '@/app/actions/task-management';
import { clockInNode, clockOutNode, startTimer, pauseTimer, updateTimeManual } from '@/app/actions/time-tracking';
import { retryEntitlementSyncAction } from '@/app/actions/license-ops';
import { propagateMediaToRemote, verifyAndResolveAssetNode } from '@/app/actions/media-ops';
import { normalizeStorageUrl } from '@/lib/media-utils';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { stabilizeProjectCase, stabilizeProjectVersion, purgeProjectCase, addCaseActivity } from '@/app/actions/project-history-ops';
import Link from 'next/link';
import { useQueryMesh, useFetchMesh, useDocMesh } from '@/hooks/use-db-client';
import { usePresence } from '@/hooks/use-presence';

// --- TECHNICAL REGISTRY CONSTANTS ---
const TASK_STATUS_OPTIONS = ['TODO', 'READY', 'IN_PROGRESS', 'BLOCKED', 'SUBMITTED', 'CHANGES_REQUESTED', 'APPROVED', 'DONE'];

const TASK_PRIORITY_OPTIONS = [
  { id: 'LOW', label: 'Low', color: 'text-blue-500' },
  { id: 'NORMAL', label: 'Normal', color: 'text-primary' },
  { id: 'HIGH', label: 'High', color: 'text-orange-500' },
  { id: 'URGENT', label: 'Urgent', color: 'text-destructive' },
  { id: 'CRITICAL', label: 'Critical', color: 'text-destructive' }
];

const LIFECYCLE_NODES = [
  'PLANNING', 'APPROVED', 'TEAM_ASSIGNMENT', 'READINESS', 'ACTIVE', 
  'DEVELOPMENT', 'TESTING', 'CLIENT_REVIEW', 'COMPLETED', 'PUBLISHED', 
  'ARCHIVED', 'ON_HOLD', 'CANCELLED'
];

const ICON_MAP: Record<string, any> = {
  Web: Layers,
  Dashboard: LayoutGrid,
  Management: Settings,
  Technical: Zap,
  Security: ShieldCheck,
  Data: Cpu,
  Development: Terminal,
  Zap: Zap,
  Briefcase: Briefcase,
  FileText: FileText,
  Target: Target,
  CheckCircle2: CheckCircle2,
  Lightbulb: Lightbulb,
  Globe: Globe,
  Monitor: Monitor,
  Smartphone: Smartphone,
  Box: Box,
  ClipboardList: ClipboardList,
  FileCheck: FileCheck,
  Layout: Layout,
  Headset: Headset,
  Lock: Lock,
  PlusCircle: PlusCircle,
  Rocket: Rocket,
  ShieldAlert: ShieldAlert,
  Puzzle: Box,
  FileSearch: FileSearch,
  UserCheck: UserCheck,
  ArrowRight: ArrowRight,
  ListTodo: ListTodo,
  History: HistoryIconLucide,
  Timer: TimerIcon
};

/**
 * APN Project Command Center - STABILIZED v15.0
 * 
 * Orchestrates a unified command mesh for the entire project production lifecycle.
 * FIXED: ReferenceError for Copy and ensured all technical hubs are operational.
 */
export default function ProjectDetailNode() {
  const params = useParams();
  const id = params?.id as string;
  const router = useRouter();
  const { user } = useUser();
  const { toast } = useToast();
  const { triggerSound } = useAudio();
  const { profile, hasPermission, isLoaded: permissionsLoaded } = usePermissions();

  const [activeTab, setActiveTab] = useState('overview');
  const [isProcessing, setIsProcessing] = useState<string | boolean>(false);
  
  // Task specific state
  const [taskView, setTaskView] = useState<'board' | 'list'>('list');
  const [taskSearchQuery, setTaskSearchQuery] = useState('');
  const [taskStatusFilter, setTaskStatusFilter] = useState('ALL');
  const [taskPriorityFilter, setTaskPriorityFilter] = useState('ALL');
  const [taskAssigneeFilter, setTaskAssigneeFilter] = useState('ALL');
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false);
  const [isTaskDetailOpen, setIsTaskDetailOpen] = useState(false);
  const [isCorrectionDialogOpen, setIsCorrectionDialogOpen] = useState(false);
  const [correctionForm, setCorrectionForm] = useState({ hours: '', reason: '' });

  // Completion specific state
  const [isCompletionDialogOpen, setIsCompletionDialogOpen] = useState(false);

  const { data: project, loading: projectLoading } = useDocMesh<any>('projects', id);
  const { data: client } = useDocMesh<any>('clients', project?.clientId || '');

  const isStaffMember = permissionsLoaded && profile?.roles?.some((r: string) => r !== 'CLIENT');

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

  const tasksConstraints = useMemo(() => {
    if (!user || !permissionsLoaded || !profile || !id) return [where('isDeleted', '==', true)];
    const constraints = [where('projectId', '==', id), where('isDeleted', '==', false)];
    if (!isStaffMember) constraints.push(where('clientId', '==', user.uid));
    constraints.push(orderBy('createdAt', 'desc'));
    return constraints;
  }, [id, isStaffMember, user?.uid, profile, permissionsLoaded]);

  const { data: tasks, loading: tasksLoading } = useQueryMesh<any>('tasks', tasksConstraints, 200, permissionsLoaded && !!id);
  const { data: staffMembers } = useQueryMesh<any>('staff_members', [where('isDeleted', '==', false)], 100, permissionsLoaded);
  const { data: cases } = useQueryMesh<any>(`projects/${id}/cases`, [where('isDeleted', '==', false)], 50, !!id);
  const { data: versions } = useQueryMesh<any>(`projects/${id}/versions`, [where('isDeleted', '==', false), orderBy('capturedAt', 'desc')], 50, !!id);
  const { data: projectIncome } = useQueryMesh<any>('income', [where('projectId', '==', id)]);
  const { data: projectExpenses } = useQueryMesh<any>('expenses', [where('projectId', '==', id)]);
  const { data: projectInvoices } = useQueryMesh<any>('invoices', [where('projectId', '==', id)]);
  const { data: agreements } = useQueryMesh<any>('agreements', [where('projectId', '==', id)]);
  const { data: projectDocs } = useQueryMesh<any>('documents', [where('projectId', '==', id)]);
  const { data: domains } = useQueryMesh<any>('domains', [where('projectId', '==', id)]);
  const { data: chatRooms } = useQueryMesh<any>('chatRooms', [where('projectId', '==', id)]);
  const { data: services } = useQueryMesh<any>('managed_content', [where('category', '==', 'SERVICE')], 100);
  
  const { data: projectLogs, error: errorLogs } = useQueryMesh<any>('auditLogs', [
    where('resourceId', '==', id),
    where('isDeleted', '==', false),
    orderBy('createdAt', 'desc')
  ], 50, !!id);
  
  const { data: requirements } = useQueryMesh<any>('managed_content', [
    where('category', '==', 'REQUIREMENT'),
    where('status', '==', 'published')
  ]);

  const { data: timeEntries } = useQueryMesh<any>('timeEntries', [
    where('projectId', '==', id),
    where('userId', '==', user?.uid || '')
  ], 50, !!user && !!id);

  const activeTimer = useMemo(() => 
    timeEntries.find(e => e.status === 'RUNNING' && e.type === 'TASK'),
    [timeEntries]
  );

  const serviceNode = useMemo(() => 
    services.find((s: any) => s.id === project?.serviceId),
    [services, project?.serviceId]
  );

  const [taskForm, setTaskForm] = useState<any>({ 
    title: '', description: '', priority: 'NORMAL', status: 'TODO', assignees: [], projectId: id,
    internalBudgetItems: [], estimatedHours: '', startDate: '', dueDate: ''
  });

  const filteredTasks = useMemo(() => {
    return tasks.filter(t => {
      const matchesSearch = t.title?.toLowerCase().includes(taskSearchQuery.toLowerCase()) || 
                          t.displayId?.toLowerCase().includes(taskSearchQuery.toLowerCase());
      const matchesStatus = taskStatusFilter === 'ALL' || t.status === taskStatusFilter;
      const matchesPriority = taskPriorityFilter === 'ALL' || t.priority === taskPriorityFilter;
      const matchesAssignee = taskAssigneeFilter === 'ALL' || t.assignees?.includes(taskAssigneeFilter);
      return matchesSearch && matchesStatus && matchesPriority && matchesAssignee;
    });
  }, [tasks, taskSearchQuery, taskStatusFilter, taskPriorityFilter, taskAssigneeFilter]);

  const handleTitleChange = (title: string) => {
    setTaskForm((prev: any) => ({ ...prev, title }));
  };

  const handleAddBudgetItem = () => {
    setTaskForm((prev: any) => ({
      ...prev,
      internalBudgetItems: [...(prev.internalBudgetItems || []), { id: Math.random().toString(36).slice(2), label: '', amount: '0' }]
    }));
  };

  const handleSave = async () => {
    if (!user || !id) return;
    setIsProcessing('save');
    try {
      const payload = {
        ...taskForm,
        projectId: id,
        clientId: project?.clientId,
        clientName: client?.company || project?.clientName,
        projectTitle: project?.title
      };

      const result = selectedTask 
        ? await updateTaskNode(selectedTask.id, payload)
        : await createTaskNode(payload);

      if (result.success) { 
        toast({ title: result.displayId ? "Registry Node Updated" : "Task Initialized" }); 
        setIsTaskDialogOpen(false); 
        setTaskForm({ title: '', description: '', priority: 'NORMAL', status: 'TODO', assignees: [], projectId: id, internalBudgetItems: [], estimatedHours: '', startDate: '', dueDate: '' });
      } else {
        toast({ variant: "destructive", title: "Action Failed", description: result.error });
      }
    } finally { setIsProcessing(false); }
  };

  const handleStartTimer = async (taskId: string) => {
    if (!user) return;
    setIsProcessing(`timer-${taskId}`);
    try {
      await startTimer(user.uid, taskId, id);
      toast({ title: "Timer Started", description: "Identity node recording productivity." });
    } finally { setIsProcessing(false); }
  };

  const handlePauseTimer = async (taskId: string) => {
    if (!user) return;
    setIsProcessing(`timer-${taskId}`);
    try {
      await pauseTimer(user.uid, taskId);
      toast({ title: "Timer Paused", description: "Node state preserved in ledger." });
    } finally { setIsProcessing(false); }
  };

  const handleCorrection = async () => {
    if (!user || !selectedTask) return;
    setIsProcessing('correction');
    try {
      const res = await updateTimeManual(
        user.uid, 
        `manual-corr-${Date.now()}`, 
        parseFloat(correctionForm.hours) * 3600, 
        correctionForm.reason
      );
      if (res.success) {
        toast({ title: "Time Corrected", description: "Registry audit log updated." });
        setIsCorrectionDialogOpen(false);
        setCorrectionForm({ hours: '', reason: '' });
      } else {
        toast({ variant: 'destructive', title: 'Correction Refused', description: res.error });
      }
    } finally { setIsProcessing(false); }
  };

  const handleReviewDecision = async (taskId: string, decision: 'approve' | 'request_changes', feedback: string) => {
    setIsProcessing(taskId);
    try {
       const res = await reviewTaskDecision(taskId, decision, feedback);
       if (res.success) toast({ title: "Decision Stabilized" });
    } finally { setIsProcessing(false); }
  };

  const calculatedProgress = useMemo(() => {
    if (!tasks || tasks.length === 0) return project?.progress || 0;
    const completed = tasks.filter((t: any) => ['DONE', 'APPROVED'].includes(t.status)).length;
    return Math.round((completed / tasks.length) * 100);
  }, [tasks, project?.progress]);

  const projectMembers = useMemo(() => {
    if (!project?.team || staffMembers.length === 0) return [];
    return staffMembers.filter((s: any) => project.team.includes(s.uid || s.id));
  }, [project?.team, staffMembers]);

  const workloadMesh = useMemo(() => {
    const mesh: Record<string, number> = {};
    tasks.forEach(t => {
      if (['IN_PROGRESS', 'TODO', 'READY'].includes(t.status)) {
        t.assignees?.forEach((uid: string) => {
          mesh[uid] = (mesh[uid] || 0) + 1;
        });
      }
    });
    return mesh;
  }, [tasks]);

  const toggleStaffMember = (uid: string) => {
    setTaskForm((prev: any) => {
      const current = prev.assignees || [];
      const updated = current.includes(uid) 
        ? current.filter((id: string) => id !== uid) 
        : [...current, uid];
      return { ...prev, assignees: updated };
    });
  };

  const nextMilestone = useMemo(() => {
    const pending = tasks
      .filter((t: any) => t.status !== 'DONE' && t.status !== 'APPROVED' && t.dueDate)
      .sort((a: any, b: any) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
    return pending[0] || null;
  }, [tasks]);

  const renderDiagnosticPanel = (error: any) => {
    if (!error || !isStaffMember) return null;
    const msg = error.message || '';
    const indexUrl = msg.match(/https?:\/\/console\.firebase\.google\.com[^\s]+/)?.[0];
    const errorCode = (error as any).code || 'FIRESTORE_EXCEPTION';

    return (
      <div className="mt-8 p-8 bg-destructive/5 rounded-[2.5rem] border border-destructive/20 space-y-6 animate-fade-in-up text-left max-w-2xl mx-auto">
        <div className="flex items-center gap-4 border-b border-destructive/10 pb-4">
           <Terminal className="w-6 h-6 text-destructive" />
           <h4 className="text-sm font-black uppercase tracking-widest text-destructive">Admin Diagnostic Node</h4>
        </div>
        <div className="space-y-4">
           <div className="flex justify-between items-center bg-background/50 p-4 rounded-xl border border-destructive/10">
              <span className="text-[10px] font-black uppercase tracking-widest opacity-60">Status Code</span>
              <Badge variant="destructive" className="font-mono text-[10px] uppercase">{errorCode}</Badge>
           </div>
           <div className="p-4 bg-background/5 rounded-xl border border-border/10">
              <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-2">Technical Narrative</p>
              <p className="text-xs font-mono text-destructive leading-relaxed whitespace-pre-wrap">{msg}</p>
           </div>
        </div>
        <div className="flex flex-wrap gap-4 pt-2">
           {indexUrl && <Button onClick={() => window.open(indexUrl, '_blank')} className="bg-destructive hover:bg-destructive/90 text-white font-black uppercase text-[10px] tracking-widest rounded-xl h-11 px-6 gap-2">Create Required Index</Button>}
           <Button variant="outline" onClick={() => { navigator.clipboard.writeText(msg); toast({ title: "Diagnostics Copied" }); }} className="rounded-xl border-destructive/20 text-destructive h-11 px-6 gap-2 text-[10px] font-black uppercase tracking-widest">
              <Copy className="w-4 h-4 mr-2" /> Copy Details
           </Button>
        </div>
      </div>
    );
  };

  if (projectLoading || !permissionsLoaded) {
    return <div className="flex justify-center p-24"><Loader2 className="animate-spin text-primary w-12 h-12" /></div>;
  }

  if (!project) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <EmptyState icon={SearchX} title="Node Not Resolved" description="The requested project registry entry does not exist or has been clinically purged." actionLabel="Return to Project Desk" onAction={() => router.push('/dashboard/projects')} />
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
          <span className="text-primary">{project?.displayId}</span>
        </nav>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
           <div>
              <h1 className="text-4xl font-black tracking-tighter text-gradient leading-[0.9] uppercase font-headline">{project?.title}</h1>
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60">Mission Control Hub</p>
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
                 </DropdownMenuContent>
              </DropdownMenu>
           </div>
        </div>
      </div>

      {/* 2. METADATA RIBBON */}
      <Card className="border-none glass-card shadow-2xl overflow-hidden rounded-[2.5rem]">
        <CardContent className="p-6">
           <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-6 items-center">
              <div className="space-y-1.5">
                 <Label className="text-[8px] font-black opacity-40 uppercase">Entity</Label>
                 <div className="flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-primary" />
                    <p className="text-xs font-bold truncate">{client?.company || project?.clientName}</p>
                 </div>
              </div>
              <div className="space-y-1.5">
                 <Label className="text-[8px] font-black opacity-40 uppercase">Status</Label>
                 <StatusIndicator status={project?.status} label={project?.status} className="h-6" />
              </div>
              <div className="space-y-1.5">
                 <Label className="text-[8px] font-black opacity-40 uppercase">Priority</Label>
                 <Badge variant={project?.priority === 'CRITICAL' ? 'destructive' : 'secondary'} className="h-6 font-black text-[9px] px-3">{project?.priority}</Badge>
              </div>
              <div className="space-y-1.5">
                 <Label className="text-[8px] font-black opacity-40 uppercase">Progress</Label>
                 <div className="flex flex-col gap-1">
                    <p className="text-xs font-black leading-none">{calculatedProgress}%</p>
                    <Progress value={calculatedProgress} className="h-1" />
                 </div>
              </div>
              <div className="space-y-1.5">
                 <Label className="text-[8px] font-black opacity-40 uppercase">Terminus</Label>
                 <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-primary" />
                    <p className="text-xs font-bold">{project?.targetDate ? format(resolveDate(project.targetDate)!, 'MMM dd, yyyy') : 'TBD'}</p>
                 </div>
              </div>
              <div className="space-y-1.5 col-span-2">
                 <Label className="text-[8px] font-black opacity-40 uppercase">Assigned Team</Label>
                 <div className="flex items-center gap-3">
                    <div className="flex -space-x-2">
                       {projectMembers.slice(0, 4).map((member: any) => (
                         <Avatar key={member.id} className="h-8 w-8 border-2 border-background shadow-lg">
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

      {/* 3. NAVIGATION TABS */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="bg-secondary/30 p-1 rounded-2xl border border-border/40 backdrop-blur-sm h-auto inline-flex flex-wrap overflow-x-auto no-scrollbar mb-8">
           {[
             { id: 'overview', label: 'Overview' },
             { id: 'timeline', label: 'Timeline' },
             { id: 'tasks', label: 'Tasks' },
             { id: 'cases', label: 'Cases' },
             { id: 'team', label: 'Team' },
             { id: 'files', label: 'Files' },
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

        <TabsContent value="tasks" className="animate-fade-in-up mt-0 space-y-8">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
             {TASK_STATUS_OPTIONS.map(status => {
               const count = tasks.filter(t => t.status === status).length;
               return (
                 <Card key={status} className="border-none bg-secondary/5 p-4 flex flex-col items-center justify-center text-center group hover:bg-primary/5 transition-all cursor-default">
                    <span className="text-xl font-black text-foreground/80">{count}</span>
                    <span className="text-[8px] font-black uppercase tracking-widest text-muted-foreground mt-1">{status.replace(/_/g, ' ')}</span>
                    <div className={cn("w-full h-1 mt-3 rounded-full bg-secondary/20", count > 0 && "bg-primary/40")} />
                 </Card>
               );
             })}
          </div>

          <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
             <div className="flex items-center gap-4 bg-secondary/20 p-1 rounded-xl border border-border/50">
                <Button variant={taskView === 'board' ? 'default' : 'ghost'} size="sm" onClick={() => setTaskView('board')} className="rounded-lg text-[9px] font-black uppercase h-8 px-4">Board</Button>
                <Button variant={taskView === 'list' ? 'default' : 'ghost'} size="sm" onClick={() => setTaskView('list')} className="rounded-lg text-[9px] font-black uppercase h-8 px-4">List</Button>
             </div>

             <div className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto">
                <div className="relative flex-1 sm:w-64">
                   <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground opacity-40" />
                   <Input 
                    placeholder="Search tasks..." 
                    className="pl-10 h-10 text-xs rounded-xl bg-background border-border/50"
                    value={taskSearchQuery}
                    onChange={e => setTaskSearchQuery(e.target.value)}
                   />
                </div>
                <Select value={taskStatusFilter} onValueChange={setTaskStatusFilter}>
                   <SelectTrigger className="h-10 rounded-xl w-32 bg-background border-border/50 text-[9px] font-black uppercase"><SelectValue placeholder="Status" /></SelectTrigger>
                   <SelectContent className="rounded-xl">
                      <SelectItem value="ALL">ALL STATUSES</SelectItem>
                      {TASK_STATUS_OPTIONS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                   </SelectContent>
                </Select>
                <Select value={taskPriorityFilter} onValueChange={setTaskPriorityFilter}>
                   <SelectTrigger className="h-10 rounded-xl w-32 bg-background border-border/50 text-[9px] font-black uppercase"><SelectValue placeholder="Priority" /></SelectTrigger>
                   <SelectContent className="rounded-xl">
                      <SelectItem value="ALL">ALL PRIORITIES</SelectItem>
                      {TASK_PRIORITY_OPTIONS.map(p => <SelectItem key={p.id} value={p.id}>{p.label.toUpperCase()}</SelectItem>)}
                   </SelectContent>
                </Select>
             </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
             <div className="lg:col-span-8 space-y-8">
                {tasksLoading ? (
                  <div className="py-24 flex justify-center"><Loader2 className="animate-spin text-primary w-10 h-10" /></div>
                ) : filteredTasks.length === 0 ? (
                  <EmptyState 
                    icon={ListTodo} 
                    title="No tasks created yet" 
                    description="This project doesn't have any tasks. Add a task to define work, assign it to the project team, track time and manage review & completion."
                    actionLabel="Add Task"
                    onAction={() => setIsTaskDialogOpen(true)}
                  />
                ) : (
                  <div className="grid grid-cols-1 gap-4">
                    {filteredTasks.map(task => {
                       const isUrgent = ['CRITICAL', 'URGENT'].includes(task.priority);
                       return (
                        <Card 
                          key={task.id} 
                          onClick={() => { setSelectedTask(task); setIsTaskDetailOpen(true); }}
                          className={cn(
                            "border-none glass-card hover:bg-primary/[0.02] cursor-pointer transition-all duration-300 p-6 relative overflow-hidden group",
                            isUrgent ? "border-l-4 border-destructive shadow-[0_10px_30px_rgba(var(--destructive),0.1)]" : "border-l-4 border-primary/20"
                          )}
                        >
                           <div className="flex items-center justify-between gap-6">
                              <div className="flex items-center gap-5 min-w-0 flex-1">
                                 <div className={cn(
                                   "w-12 h-12 rounded-2xl flex items-center justify-center border transition-all duration-500",
                                   isUrgent ? "bg-destructive/10 border-destructive/20 text-destructive" : "bg-primary/5 border-primary/10 text-primary"
                                 )}>
                                    {isUrgent ? <Zap className="w-6 h-6 fill-current" /> : <Layers className="w-6 h-6" />}
                                 </div>
                                 <div className="min-w-0 flex-1">
                                    <h4 className="font-black text-sm uppercase truncate group-hover:text-primary transition-colors">{task.title}</h4>
                                    <div className="flex items-center gap-4 mt-2">
                                       <StatusIndicator status={task.status} label={task.status} className="h-5 text-[7px]" />
                                       <span className="text-[8px] font-black uppercase text-muted-foreground opacity-60">ID: {task.displayId}</span>
                                       <span className="text-[8px] font-black uppercase text-muted-foreground opacity-60 flex items-center gap-1"><Clock className="w-3 h-3" /> Due {task.dueDate || 'TBD'}</span>
                                    </div>
                                 </div>
                              </div>
                              
                              <div className="flex items-center gap-6 shrink-0">
                                 <div className="text-right">
                                    <p className="text-[10px] font-black text-foreground/80">{task.trackedHours?.toFixed(1) || '0.0'}h / {task.estimatedHours || '0'}h</p>
                                    <div className="w-20 h-1 bg-secondary/30 rounded-full overflow-hidden mt-1"><div className="h-full bg-primary" style={{ width: `${Math.min(100, (task.trackedHours / (task.estimatedHours || 1)) * 100)}%` }} /></div>
                                 </div>
                                 <div className="flex -space-x-2">
                                    {task.assignees?.map((uid: string) => (
                                      <Avatar key={uid} className="h-8 w-8 border-2 border-background shadow-lg"><AvatarFallback className="text-[7px] font-black">{uid.charAt(0).toUpperCase()}</AvatarFallback></Avatar>
                                    ))}
                                 </div>
                                 <ChevronRight className="w-4 h-4 opacity-20 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                              </div>
                           </div>
                        </Card>
                       );
                    })}
                  </div>
                )}

                <Card className="border-none bg-secondary/5 border border-border/40 rounded-[2.5rem] p-10 mt-12 overflow-hidden relative">
                   <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none"><Settings2 className="w-32 h-32" /></div>
                   <CardHeader className="p-0 mb-10 space-y-2">
                      <CardTitle className="text-sm font-black uppercase tracking-[0.3em] text-primary flex items-center gap-3">
                         <Settings2 className="w-4 h-4" /> Task Details & Flow (Reference)
                      </CardTitle>
                      <CardDescription className="text-[10px] font-bold uppercase">Technical guide for task lifecycle management.</CardDescription>
                   </CardHeader>
                   
                   <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
                      {[
                        { label: 'Task ID', icon: Hash },
                        { label: 'Title', icon: Type },
                        { label: 'Description', icon: FileText },
                        { label: 'Assignees', icon: Users },
                        { label: 'Creator', icon: User },
                        { label: 'Priority', icon: Zap },
                        { label: 'Status', icon: Rocket },
                        { label: 'Timeline', icon: Calendar },
                      ].map(ref => (
                        <div key={ref.label} className="p-4 bg-background/50 rounded-2xl border border-border/50 flex items-center gap-3">
                           <ref.icon className="w-3.5 h-3.5 text-primary/40" />
                           <span className="text-[9px] font-black uppercase tracking-widest">{ref.label}</span>
                        </div>
                      ))}
                   </div>
                </Card>
             </div>

             <div className="lg:col-span-4 space-y-8">
                <SidebarWidget icon={TimerIcon} title="Time Tracking">
                   <div className="p-6 bg-secondary/10 rounded-[2rem] border border-border/40 text-center space-y-4">
                      {activeTimer ? (
                        <div className="space-y-4">
                           <p className="text-3xl font-black font-mono tracking-tighter text-primary">LIVE</p>
                           <div className="space-y-1">
                              <p className="text-[9px] font-black uppercase tracking-widest truncate">{tasks.find(t => t.id === activeTimer.taskId)?.title}</p>
                              <Badge variant="outline" className="text-[7px] font-mono opacity-60">ACTIVE SESSION</Badge>
                           </div>
                        </div>
                      ) : (
                        <div className="space-y-4 py-4 opacity-40">
                           <Clock className="w-10 h-10 mx-auto text-muted-foreground" />
                           <div className="space-y-1">
                              <p className="text-xs font-black uppercase">No timer running</p>
                           </div>
                        </div>
                      )}
                   </div>
                   <div className="grid grid-cols-2 gap-3">
                      <Button onClick={() => handleStartTimer(tasks[0]?.id)} disabled={!!activeTimer} className="h-10 rounded-xl bg-green-600 text-white font-black text-[9px] uppercase tracking-widest gap-2">
                         <Play className="w-3 h-3 fill-current" /> Start
                      </Button>
                      <Button onClick={() => handlePauseTimer(activeTimer?.taskId)} disabled={!activeTimer} variant="outline" className="h-10 rounded-xl font-black text-[9px] uppercase tracking-widest gap-2">
                         <Pause className="w-3 h-3 fill-current" /> Pause
                      </Button>
                   </div>
                </SidebarWidget>

                <SidebarWidget icon={FileEdit} title="Time Corrections">
                   <div className="space-y-4">
                      <p className="text-[10px] font-medium text-muted-foreground leading-relaxed">Manual time corrections are restricted and available to authorized users only.</p>
                      <Button onClick={() => setIsCorrectionDialogOpen(true)} variant="outline" className="w-full h-11 rounded-xl gap-3 font-black uppercase text-[9px] tracking-widest border-border/50">
                         <Lock className="w-3.5 h-3.5 opacity-40" /> Request Time Correction
                      </Button>
                   </div>
                </SidebarWidget>
             </div>
          </div>
        </TabsContent>

        <TabsContent value="overview" className="animate-fade-in-up mt-0 space-y-8">
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              <GlassCard className="p-10 flex flex-col items-center text-center space-y-8">
                 <h3 className="text-sm font-black uppercase tracking-[0.3em] text-primary">Mission Progress</h3>
                 <div className="relative w-40 h-40 flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                       <circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-secondary/20" />
                       <circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="8" fill="transparent" strokeDasharray="282.7" strokeDashoffset={282.7 - (282.7 * calculatedProgress) / 100} className="text-primary transition-all duration-1000 ease-out" />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                       <span className="text-4xl font-black tracking-tighter">{calculatedProgress}%</span>
                       <span className="text-[8px] font-black uppercase text-muted-foreground">Complete</span>
                    </div>
                 </div>
                 <div className="space-y-4 w-full">
                    <StatusIndicator status="success" label="On Track" className="w-full justify-center h-10 rounded-xl" />
                    <ProjectHealthIndicator project={project} />
                 </div>
              </GlassCard>

              <Card className="border-none glass-card p-10 flex flex-col">
                 <div className="flex justify-between items-center mb-8">
                    <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-3"><ClipboardCheck className="w-6 h-6 text-primary" /> Upcoming Milestones</h3>
                    <Button variant="ghost" onClick={() => setActiveTab('timeline')} className="text-[10px] font-black text-primary uppercase gap-2">View Timeline <ArrowRight className="w-4 h-4" /></Button>
                 </div>
                 <div className="flex-1 space-y-6">
                    {tasks.filter(t => t.status !== 'DONE' && t.dueDate).slice(0, 3).map(t => (
                      <div key={t.id} className="p-5 bg-secondary/5 rounded-3xl border border-border/40 group hover:border-primary/20 transition-all flex justify-between items-center">
                         <div className="min-w-0">
                            <p className="text-xs font-bold uppercase truncate">{t.title}</p>
                            <p className="text-[8px] font-black text-muted-foreground uppercase mt-1">Due: {t.dueDate}</p>
                         </div>
                         <StatusIndicator status={t.priority} label={t.priority} showDot={false} className="h-5 text-[7px]" />
                      </div>
                    ))}
                 </div>
              </Card>

              <Card className="border-none glass-card p-10 space-y-10">
                 <h3 className="text-sm font-black uppercase tracking-[0.3em] text-primary flex items-center gap-3"><DollarSign className="w-5 h-5" /> Capital Status</h3>
                 {hasPermission(APN_PERMISSIONS.FINANCE_READ) ? (
                   <div className="space-y-8">
                      <div className="space-y-3">
                         <div className="flex justify-between items-end">
                            <p className="text-[9px] font-black uppercase opacity-40">Settled Ratio</p>
                            <p className="text-xl font-black">
                               {projectInvoices.length > 0 ? Math.round((projectInvoices.filter((i: any) => i.status === 'PAID').length / projectInvoices.length) * 100) : 0}%
                            </p>
                         </div>
                         <Progress value={projectInvoices.length > 0 ? (projectInvoices.filter((i: any) => i.status === 'PAID').length / projectInvoices.length) * 100 : 0} className="h-2" />
                      </div>
                      <div className="grid grid-cols-2 gap-6">
                         <div className="p-6 bg-secondary/5 rounded-3xl border border-border/50"><p className="text-[9px] font-black uppercase opacity-40">Billed</p><p className="text-lg font-black">${projectInvoices.reduce((acc: number, curr: any) => acc + (curr.total || 0), 0).toLocaleString()}</p></div>
                         <div className="p-6 bg-green-500/5 rounded-3xl border border-green-500/20"><p className="text-[9px] font-black uppercase text-green-600">Paid</p><p className="text-lg font-black text-green-600">${projectInvoices.reduce((acc: number, curr: any) => acc + (curr.amountPaid || 0), 0).toLocaleString()}</p></div>
                      </div>
                   </div>
                 ) : (
                   <div className="flex-1 flex flex-col items-center justify-center space-y-4 opacity-40 grayscale"><Lock className="w-12 h-12 text-muted-foreground" /><p className="text-[10px] font-black uppercase tracking-widest text-center">Identity Node Restricted</p></div>
                 )}
              </Card>

              {/* Node 4: DevOps Health */}
              <Card className="border-none glass-card p-10 flex flex-col h-full">
                 <h3 className="text-sm font-black uppercase tracking-[0.3em] text-primary flex items-center gap-3 mb-8"><Globe className="w-5 h-5" /> DevOps Health</h3>
                 <div className="space-y-6 flex-1">
                    {domains.length === 0 ? (
                       <p className="text-xs font-bold text-muted-foreground opacity-40 text-center py-10 italic">No domains resolved.</p>
                    ) : (
                       domains.slice(0, 2).map(d => (
                         <div key={d.id} className="p-4 bg-secondary/5 rounded-2xl border border-border/40 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                               <Globe className="w-4 h-4 text-primary opacity-60" />
                               <span className="text-xs font-bold truncate max-w-[120px]">{d.domain}</span>
                            </div>
                            <StatusIndicator status={d.monitoringStatus || 'ACTIVE'} label={d.monitoringStatus || 'ACTIVE'} showDot={true} className="h-5 text-[7px]" />
                         </div>
                       ))
                    )}
                 </div>
              </Card>

              {/* Node 5: Artifact Registry */}
              <Card className="border-none glass-card p-10 flex flex-col h-full">
                 <h3 className="text-sm font-black uppercase tracking-[0.3em] text-primary flex items-center gap-3 mb-8"><FileSearch className="w-5 h-5" /> Artifact Registry</h3>
                 <div className="space-y-4 flex-1">
                    <div className="flex items-center justify-between p-4 bg-background/50 rounded-2xl border border-border/50">
                       <span className="text-[10px] font-black uppercase opacity-40">Total Docs</span>
                       <span className="text-lg font-black">{projectDocs.length}</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                       {projectDocs.slice(0, 3).map(doc => (
                         <Badge key={doc.id} variant="secondary" className="text-[7px] font-black uppercase bg-primary/5 text-primary border-primary/20">{doc.category}</Badge>
                       ))}
                    </div>
                 </div>
              </Card>

              {/* Node 6: Activation Readiness */}
              <Card className="border-none glass-card p-10 flex flex-col h-full">
                 <h3 className="text-sm font-black uppercase tracking-[0.3em] text-primary flex items-center gap-3 mb-8"><Zap className="w-5 h-5" /> Readiness</h3>
                 <div className="space-y-6 flex-1">
                    {(() => {
                       const checklist = project.onboardingChecklist || {};
                       const nodes = requirements.filter(r => r.metadata?.isMandatory);
                       const completed = nodes.filter((r) => checklist[r.metadata?.onboardingKey] === 'COMPLETED').length;
                       const total = nodes.length || 1;
                       const perc = Math.round((completed / total) * 100);
                       return (
                         <div className="space-y-4">
                            <div className="flex justify-between items-end">
                               <span className="text-[9px] font-black uppercase opacity-40">Setup Mesh</span>
                               <span className="text-xl font-black">{perc}%</span>
                            </div>
                            <Progress value={perc} className="h-1.5" />
                            <p className="text-[9px] font-bold text-muted-foreground uppercase text-center">{completed} / {total} Protocols Stabilized</p>
                         </div>
                       );
                    })()}
                 </div>
              </Card>

              {/* Node 7: Tasks Summary */}
              <Card className="border-none glass-card p-10 flex flex-col h-full">
                 <h3 className="text-sm font-black uppercase tracking-[0.3em] text-primary flex items-center gap-3 mb-8"><ListTodo className="w-5 h-5" /> Tasks Summary</h3>
                 <div className="grid grid-cols-2 gap-4 flex-1">
                    <div className="p-4 bg-secondary/5 rounded-2xl border border-border/40 flex flex-col items-center justify-center">
                       <span className="text-2xl font-black">{tasks.filter(t => t.status === 'DONE' || t.status === 'APPROVED').length}</span>
                       <span className="text-[8px] font-black uppercase opacity-40">Finalized</span>
                    </div>
                    <div className="p-4 bg-secondary/5 rounded-2xl border border-border/40 flex flex-col items-center justify-center">
                       <span className="text-2xl font-black">{tasks.filter(t => t.status === 'IN_PROGRESS').length}</span>
                       <span className="text-[8px] font-black uppercase opacity-40">Active</span>
                    </div>
                 </div>
              </Card>

              {/* Node 8: Cases Summary */}
              <Card className="border-none glass-card p-10 flex flex-col h-full">
                 <h3 className="text-sm font-black uppercase tracking-[0.3em] text-primary flex items-center gap-3 mb-8"><Target className="w-5 h-5" /> Cases Mesh</h3>
                 <div className="space-y-6 flex-1">
                    <div className="flex items-center justify-between p-4 bg-secondary/5 rounded-2xl border border-border/40">
                       <div className="flex items-center gap-3">
                          <AlertCircle className="w-4 h-4 text-destructive opacity-60" />
                          <span className="text-[10px] font-black uppercase">Open Issues</span>
                       </div>
                       <span className="text-lg font-black text-destructive">{cases.filter(c => c.status !== 'CLOSED' && c.status !== 'RESOLVED').length}</span>
                    </div>
                    <div className="flex items-center justify-between p-4 bg-secondary/5 rounded-2xl border border-border/40">
                       <div className="flex items-center gap-3">
                          <CheckCircle2 className="w-4 h-4 text-green-600 opacity-60" />
                          <span className="text-[10px] font-black uppercase">Resolved</span>
                       </div>
                       <span className="text-lg font-black text-green-600">{cases.filter(c => c.status === 'RESOLVED' || c.status === 'CLOSED').length}</span>
                    </div>
                 </div>
              </Card>

              {/* Node 9: Team Summary */}
              <Card className="border-none glass-card p-10 flex flex-col h-full">
                 <h3 className="text-sm font-black uppercase tracking-[0.3em] text-primary flex items-center gap-3 mb-8"><Users className="w-5 h-5" /> Team Mesh</h3>
                 <div className="flex-1 flex flex-col justify-center gap-6">
                    <div className="flex flex-wrap justify-center gap-3">
                       {projectMembers.map(member => (
                          <Avatar key={member.id} className="h-10 w-10 border-2 border-background shadow-lg">
                             <AvatarImage src={normalizeStorageUrl(member.photoURL)} className="object-cover" />
                             <AvatarFallback className="font-black bg-primary/10 text-primary">{member.name?.charAt(0)}</AvatarFallback>
                          </Avatar>
                       ))}
                    </div>
                    <p className="text-[9px] font-black text-muted-foreground uppercase text-center tracking-widest">{projectMembers.length} Active Personnel Nodes</p>
                 </div>
              </Card>

              {/* Node 10: Licenses */}
              <Card className="border-none glass-card p-10 flex flex-col h-full">
                 <h3 className="text-sm font-black uppercase tracking-[0.3em] text-primary flex items-center gap-3 mb-8"><ShieldCheck className="w-5 h-5" /> Licenses</h3>
                 <div className="flex-1 flex flex-col justify-center space-y-4">
                    {project.requiresLicense ? (
                       <div className="p-6 bg-primary/5 border border-primary/20 rounded-3xl text-center space-y-3">
                          <ShieldCheck className="w-8 h-8 text-primary mx-auto" />
                          <p className="text-xs font-black uppercase tracking-tight">Active Entitlement</p>
                          <Badge variant="success" className="text-[7px] h-5">VERIFIED</Badge>
                       </div>
                    ) : (
                       <div className="p-6 bg-secondary/10 border border-border/40 rounded-3xl text-center opacity-40">
                          <p className="text-[10px] font-black uppercase tracking-widest">No License Node Required</p>
                       </div>
                    )}
                 </div>
              </Card>

              {/* Node 11: Recent Activity */}
              <Card className="border-none glass-card p-10 flex flex-col h-full">
                 <h3 className="text-sm font-black uppercase tracking-[0.3em] text-primary flex items-center gap-3 mb-8"><HistoryIconLucide className="w-5 h-5" /> Activity</h3>
                 <div className="space-y-5 flex-1">
                    {projectLogs.slice(0, 3).map(log => {
                       const date = resolveDate(log.createdAt);
                       return (
                         <div key={log.id} className="flex gap-4 group">
                            <div className="w-8 h-8 rounded-lg bg-secondary/10 flex items-center justify-center border border-border/50 shrink-0"><Activity className="w-4 h-4 opacity-40 group-hover:text-primary group-hover:opacity-100 transition-all" /></div>
                            <div className="min-w-0">
                               <p className="text-[10px] font-black uppercase truncate">{log.action?.replace(/_/g, ' ')}</p>
                               <p className="text-[8px] font-bold text-muted-foreground opacity-60">{date ? format(date, 'HH:mm') : 'LIVE'}</p>
                            </div>
                         </div>
                       );
                    })}
                    {projectLogs.length === 0 && (
                       <p className="text-[10px] font-bold text-muted-foreground opacity-30 text-center py-6">No activity logged.</p>
                    )}
                 </div>
              </Card>
           </div>
        </TabsContent>

        <TabsContent value="timeline" className="animate-fade-in-up mt-0 space-y-8">
           <Card className="border-none glass-card p-10 space-y-10">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div className="space-y-1">
                   <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-3">
                      <Workflow className="w-6 h-6 text-primary" /> Project Lifecycle
                   </h3>
                   <p className="text-sm font-medium text-muted-foreground">Track the project's end-to-end lifecycle from planning to archival.</p>
                </div>
              </div>

              <div className="relative pt-12 pb-16 px-4">
                 <div className="absolute top-[68px] left-10 right-10 h-0.5 bg-border/40" />
                 <div className="flex justify-between items-start relative z-10">
                    {LIFECYCLE_NODES.map((status) => {
                      const isActive = project.status === status;
                      const isPast = LIFECYCLE_NODES.indexOf(project.status) > LIFECYCLE_NODES.indexOf(status);
                      return (
                        <div key={status} className="flex flex-col items-center gap-6 group relative">
                           <div className={cn(
                             "w-10 h-10 rounded-full border-4 flex items-center justify-center transition-all duration-700",
                             isActive ? "bg-primary border-primary scale-125 shadow-[0_0_25px_rgba(var(--primary),0.4)]" : 
                             isPast ? "bg-green-500 border-green-500" : "bg-background border-border/40 group-hover:border-primary/40"
                           )}>
                              {isPast ? <Check className="w-5 h-5 text-white" /> : <div className={cn("w-2 h-2 rounded-full", isActive ? "bg-white animate-pulse" : "bg-border/40")} />}
                           </div>
                           <Badge variant="outline" className={cn(
                             "absolute -bottom-10 whitespace-nowrap text-[8px] font-black uppercase px-3 h-6 rounded-full border-none shadow-sm",
                             isActive ? "bg-primary text-white" : isPast ? "bg-green-500/10 text-green-600" : "bg-secondary/40 text-muted-foreground"
                           )}>
                             {status.replace(/_/g, ' ')}
                           </Badge>
                        </div>
                      );
                    })}
                 </div>
              </div>
           </Card>

           <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {[
                { label: 'Start Date', date: resolveDate(project.startDate), icon: Calendar },
                { label: 'Target Date', date: resolveDate(project.targetDate), icon: Target, isTbd: !project.targetDate },
                { label: 'Actual Completion', date: resolveDate(project.actualCompletionDate), icon: CheckCircle2 },
                { label: 'Next Milestone', date: resolveDate(nextMilestone?.dueDate), icon: Flag, title: nextMilestone?.title },
              ].map((item, i) => (
                <Card key={i} className="border-none glass-card p-6 group hover:border-primary/20 transition-all">
                   <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-primary/5 flex items-center justify-center border border-primary/20"><item.icon className="w-5 h-5 text-primary" /></div>
                      <div>
                         <p className="text-[9px] font-black uppercase text-muted-foreground opacity-40">{item.label}</p>
                         <p className={cn("font-black text-sm uppercase", item.isTbd ? "text-primary" : "")}>
                           {item.isTbd ? 'TBD' : item.date ? format(item.date, 'MMM dd, yyyy') : 'Not set'}
                         </p>
                         {item.title && <p className="text-[8px] font-bold text-primary truncate max-w-[120px]">{item.title}</p>}
                      </div>
                   </div>
                </Card>
              ))}
           </div>
        </TabsContent>

        <TabsContent value="cases" className="animate-fade-in-up mt-0 space-y-6">
           <div className="flex justify-between items-center">
              <h3 className="text-2xl font-black uppercase">Project Cases</h3>
              {isStaffMember && <Button onClick={() => setIsTaskDialogOpen(true)} className="rounded-xl h-10 px-6 gap-2 font-black uppercase text-[10px]"><Plus className="w-4 h-4" /> Initialize Case</Button>}
           </div>
           <div className="grid grid-cols-1 gap-4">
              {cases.length === 0 ? <EmptyState icon={Target} title="No cases resolved" description="No discovery incidents recorded." /> : 
               cases.map((c: any) => (
                 <Card key={c.id} className="border-none glass-card p-6 cursor-pointer hover:bg-primary/[0.02] transition-all">
                    <div className="flex items-center justify-between">
                       <div className="flex items-center gap-6">
                          <div className={cn("w-10 h-10 rounded-xl bg-primary/5 flex items-center justify-center border border-primary/10")}><Target className="w-5 h-5 text-primary" /></div>
                          <div><p className="font-bold text-sm uppercase">{c.title}</p><div className="flex items-center gap-3 mt-1"><StatusIndicator status={c.status} label={c.status} className="h-5 text-[7px]" /><Badge variant="outline" className="text-[7px]">{c.type}</Badge></div></div>
                       </div>
                       <ChevronRight className="w-4 h-4 opacity-20" />
                    </div>
                 </Card>
               ))}
           </div>
        </TabsContent>

        <TabsContent value="team" className="animate-fade-in-up mt-0">
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {projectMembers.length === 0 ? <EmptyState icon={Users} title="No team nodes" description="No personnel assigned to this mission." /> : 
               projectMembers.map((member: any) => (
                <Card key={member.id} className="border-none glass-card p-6 flex items-center justify-between group hover:border-primary/30 transition-all">
                   <div className="flex items-center gap-4">
                      <Avatar className="h-14 w-14 rounded-2xl border-2 border-primary/10">
                         <AvatarImage src={normalizeStorageUrl(member.photoURL)} className="object-cover" />
                         <AvatarFallback className="font-black bg-primary/10 text-primary">{member.name?.charAt(0)}</AvatarFallback>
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

        <TabsContent value="files" className="animate-fade-in-up mt-0">
           <Card className="border-none glass-card overflow-hidden">
              <div className="overflow-x-auto custom-scrollbar">
                <Table>
                  <TableHeader><TableRow><TableHead className="pl-10">Artifact Name / ID</TableHead><TableHead>Category</TableHead><TableHead>Date</TableHead><TableHead className="text-right pr-10">Actions</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {projectDocs.length === 0 ? (
                      <TableRow><TableCell colSpan={4} className="text-center p-20 opacity-40 uppercase font-black text-xs">No artifacts resolved</TableCell></TableRow>
                    ) : (
                      projectDocs.map((doc: any) => (
                        <TableRow key={doc.id} className="group hover:bg-secondary/5 transition-all">
                          <TableCell className="pl-10">
                            <div className="flex items-center gap-4">
                              <div className="w-10 h-10 rounded-xl bg-primary/5 flex items-center justify-center border border-primary/20"><FileText className="w-5 h-5 text-primary" /></div>
                              <div>
                                <p className="font-bold text-sm truncate max-xs">{doc.title}</p>
                                <p className="text-[9px] font-mono opacity-60 uppercase">{doc.displayId}</p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell><Badge variant="outline" className="text-[8px] font-black uppercase">{doc.category}</Badge></TableCell>
                          <TableCell className="text-[10px] font-bold text-muted-foreground uppercase">{doc.createdAt ? format(resolveDate(doc.createdAt)!, 'MMM dd, yyyy') : 'Recently'}</TableCell>
                          <TableCell className="text-right pr-10"><Button variant="ghost" size="icon" onClick={() => window.open(doc.url, '_blank')} className="rounded-xl"><Download className="w-4 h-4" /></Button></TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
           </Card>
        </TabsContent>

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
                    <div className="space-y-4">
                       <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center"><Zap className="w-6 h-6 text-primary" /></div>
                       <p className="text-xl font-black uppercase tracking-tight">{(serviceNode as any)?.title || 'Registry Node'}</p>
                       <p className="text-xs font-medium text-muted-foreground leading-relaxed">{(serviceNode as any)?.description || 'Technical specifications pending stabilization.'}</p>
                    </div>
                 </GlassCard>
              </div>
           </div>
        </TabsContent>

        <TabsContent value="finance" className="animate-fade-in-up mt-0 space-y-12">
          {hasPermission(APN_PERMISSIONS.FINANCE_READ) ? (
            <div className="space-y-12">
               <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  <Card className="border-none glass-card p-8 bg-primary/5 border border-primary/20">
                     <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Settled Revenue</p>
                     <p className="text-4xl font-black mt-2 text-primary">${projectIncome.reduce((acc, c) => acc + (c.amount || 0), 0).toLocaleString()}</p>
                  </Card>
                  <Card className="border-none glass-card p-8 bg-destructive/5 border border-destructive/20">
                     <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Total Expenses</p>
                     <p className="text-4xl font-black mt-2 text-destructive">${projectExpenses.reduce((acc, c) => acc + (c.amount || 0), 0).toLocaleString()}</p>
                  </Card>
                  <Card className="border-none glass-card p-8 bg-green-500/5 border border-green-500/20">
                     <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Operating Margin</p>
                     <p className="text-4xl font-black mt-2 text-green-600">
                        ${(projectIncome.reduce((acc, c) => acc + (c.amount || 0), 0) - projectExpenses.reduce((acc, c) => acc + (c.amount || 0), 0)).toLocaleString()}
                     </p>
                  </Card>
               </div>

               <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                  <Card className="border-none glass-card p-10 space-y-8">
                     <div className="flex justify-between items-center">
                        <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-3">
                           <Target className="w-6 h-6 text-primary" /> Budget Execution
                        </h3>
                        <Badge variant="outline" className="text-[10px] font-black uppercase">BUDGET: ${project.budget?.toLocaleString()}</Badge>
                     </div>
                     
                     <div className="space-y-6">
                        {project.categoryBudgets && Object.entries(project.categoryBudgets).map(([cat, allocated]) => {
                           const spent = projectExpenses.filter(e => e.category === cat).reduce((acc, curr) => acc + (curr.amount || 0), 0);
                           const perc = (allocated as number) > 0 ? (spent / (allocated as number)) * 100 : 0;
                           return (
                             <div key={cat} className="space-y-2">
                                <div className="flex justify-between items-end">
                                   <span className="text-[10px] font-black uppercase text-muted-foreground">{cat}</span>
                                   <span className={cn("text-xs font-black", perc > 100 ? "text-destructive" : "text-primary")}>{perc.toFixed(1)}%</span>
                                </div>
                                <Progress value={Math.min(100, perc)} className={cn("h-1.5", perc > 100 && "[&>div]:bg-destructive")} />
                             </div>
                           );
                        })}
                        {(!project.categoryBudgets || Object.keys(project.categoryBudgets).length === 0) && (
                           <p className="text-xs font-bold text-muted-foreground opacity-40 text-center py-10 italic">No budget category nodes established.</p>
                        )}
                     </div>
                  </Card>

                  <Card className="border-none glass-card p-10 space-y-8">
                     <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-3">
                        <Banknote className="w-6 h-6 text-primary" /> Invoicing Status
                     </h3>
                     <div className="space-y-6">
                        <div className="flex justify-between items-end">
                           <p className="text-[10px] font-black uppercase opacity-40">Billed vs Paid</p>
                           <p className="text-xl font-black">
                              ${projectInvoices.reduce((acc, curr) => acc + (curr.amountPaid || 0), 0).toLocaleString()} / ${projectInvoices.reduce((acc, curr) => acc + (curr.total || 0), 0).toLocaleString()}
                           </p>
                        </div>
                        <Progress value={projectInvoices.reduce((acc, curr) => acc + (curr.total || 0), 0) > 0 ? (projectInvoices.reduce((acc, curr) => acc + (curr.amountPaid || 0), 0) / projectInvoices.reduce((acc, curr) => acc + (curr.total || 0), 0)) * 100 : 0} className="h-1.5" />
                        
                        <div className="pt-6 grid grid-cols-1 gap-3">
                           {projectInvoices.slice(0, 3).map(inv => (
                             <div key={inv.id} className="p-4 bg-secondary/5 rounded-2xl border border-border/50 flex justify-between items-center group hover:border-primary/20 transition-all">
                                <div className="flex items-center gap-4">
                                   <div className="w-8 h-8 rounded-lg bg-background flex items-center justify-center border border-border/50"><FileText className="w-4 h-4 opacity-40" /></div>
                                   <span className="text-xs font-bold">{inv.displayId}</span>
                                </div>
                                <StatusIndicator status={inv.status} label={inv.status} showDot={false} className="h-5 text-[7px]" />
                             </div>
                           ))}
                        </div>
                     </div>
                  </Card>
               </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-24 space-y-6 opacity-40 grayscale">
               <Lock className="w-16 h-16 text-muted-foreground" />
               <div className="text-center space-y-2">
                  <p className="text-xl font-black uppercase tracking-widest">Restricted Registry Node</p>
                  <p className="text-sm font-medium max-w-xs mx-auto">Financial telemetry is strictly isolated to identities with FINANCE_READ authorization.</p>
               </div>
            </div>
          )}
        </TabsContent>

        <TabsContent value="invoices" className="animate-fade-in-up mt-0">
           <Card className="border-none glass-card overflow-hidden">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader><TableRow><TableHead className="pl-10">Invoice ID</TableHead><TableHead>Value</TableHead><TableHead>Status</TableHead><TableHead className="text-right pr-10">Action</TableHead></TableRow></TableHeader>
                  <TableBody>
                      {projectInvoices.length === 0 ? <TableRow><TableCell colSpan={4} className="text-center p-20 opacity-40 uppercase font-black text-xs">No invoices resolved</TableCell></TableRow> : 
                      projectInvoices.map((inv: any) => (
                        <TableRow key={inv.id}>
                            <TableCell className="pl-10 font-black text-sm">{inv.displayId}</TableCell>
                            <TableCell className="font-black text-sm">${inv.total.toLocaleString()}</TableCell>
                            <TableCell><StatusIndicator status={inv.status} label={inv.status} /></TableCell>
                            <TableCell className="text-right pr-10"><Link href={`/dashboard/finances/invoices/${inv.id}`}><Button variant="ghost" size="icon" className="rounded-xl"><ArrowUpRight className="w-4 h-4" /></Button></Link></TableCell>
                        </TableRow>
                      ))}
                  </TableBody>
                </Table>
              </div>
           </Card>
        </TabsContent>

        <TabsContent value="agreement" className="animate-fade-in-up mt-0">
           {agreements.length === 0 ? <EmptyState icon={ShieldCheck} title="No instruments resolved" description="No strategic agreement node linked to this project." /> : 
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
               {agreements.map((a: any) => (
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

        <TabsContent value="communication" className="animate-fade-in-up mt-0">
           <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <Card className="border-none glass-card p-10 space-y-8">
                 <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-3"><MessageSquare className="w-6 h-6 text-primary" /> Active Channels</h3>
                 {chatRooms.length === 0 ? <p className="text-xs font-bold text-muted-foreground opacity-40 text-center py-8 border-2 border-dashed rounded-3xl">No rooms initialized.</p> : 
                  chatRooms.map((room: any) => (
                   <Link key={room.id} href={`/dashboard/chat?roomId=${room.id}`}>
                      <div className="p-4 bg-secondary/5 rounded-2xl border border-transparent hover:border-primary/20 transition-all flex items-center justify-between group">
                         <div className="flex items-center gap-4"><div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center"><MessageSquare className="w-5 h-5 text-primary" /></div><span className="font-bold text-sm uppercase">{room.title}</span></div>
                         <ChevronRight className="w-4 h-4 opacity-20 group-hover:opacity-100" />
                      </div>
                   </Link>
                  ))}
              </Card>
           </div>
        </TabsContent>

        <TabsContent value="changes" className="animate-fade-in-up mt-0 space-y-8">
           <div className="flex justify-between items-center">
              <h3 className="text-2xl font-black uppercase">Production Snapshots</h3>
              {isStaffMember && <Button variant="outline" className="rounded-xl h-10 px-6 gap-2 font-black uppercase text-[10px] border-border/50"><RefreshCcw className="w-4 h-4" /> Capture Snapshot</Button>}
           </div>
           {versions.length === 0 ? <EmptyState icon={HistoryIconLucide} title="No snapshots resolved" description="No technical snapshots have been archived for this mission." /> : 
            <div className="space-y-4">
               {versions.map((v: any) => (
                 <Card key={v.id} className="border-none glass-card p-6 flex items-center justify-between group hover:border-primary/20 transition-all">
                    <div className="flex items-center gap-6">
                       <div className="w-12 h-12 bg-primary/5 rounded-2xl flex items-center justify-center border border-primary/10"><HistoryIconLucide className="w-6 h-6 text-primary" /></div>
                       <div><p className="font-black text-xl leading-none">v{v.versionNumber}</p><p className="text-[9px] font-black uppercase opacity-40 mt-1">{v.capturedAt ? format(resolveDate(v.capturedAt)!, 'PPPpp') : '---'}</p></div>
                    </div>
                    <Badge variant="outline" className="text-[8px] font-black uppercase border-primary/20 text-primary">STABILIZED</Badge>
                 </Card>
               ))}
            </div>
           }
        </TabsContent>

        <TabsContent value="devops" className="animate-fade-in-up mt-0 space-y-8">
           <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <Card className="border-none glass-card p-10 space-y-8">
                 <h3 className="text-xl font-black uppercase flex items-center gap-3"><Globe className="w-6 h-6 text-primary" /> Infrastructure Nodes</h3>
                 {domains.length === 0 ? <p className="text-xs font-bold text-muted-foreground opacity-40 text-center py-8">No domains resolved.</p> : 
                  domains.map((d: any) => (
                    <div key={d.id} className="p-4 bg-secondary/5 rounded-2xl border border-transparent hover:border-primary/20 transition-all flex items-center justify-between">
                       <div className="flex items-center gap-4"><Globe className="w-4 h-4 text-primary" /><span className="text-xs font-bold">{d.domain}</span></div>
                       <StatusIndicator status={d.monitoringStatus} label={d.monitoringStatus} />
                    </div>
                  ))}
              </Card>
           </div>
        </TabsContent>

        <TabsContent value="activity" className="animate-fade-in-up mt-0">
           <Card className="border-none glass-card p-10">
              <div className="flex justify-between items-center mb-10">
                 <h3 className="text-2xl font-black uppercase">Registry Audit Log</h3>
                 <StatusIndicator status="success" label="Synced" />
              </div>

              {!projectLogs || projectLogs.length === 0 ? (
                 <div className="py-20 text-center space-y-4 opacity-30">
                    <HistoryIconLucide className="w-12 h-12 mx-auto" />
                    <p className="text-sm font-black uppercase tracking-widest">Registry history empty</p>
                 </div>
              ) : (
                <div className="space-y-8">
                   {projectLogs.map(log => {
                      const date = resolveDate(log.createdAt);
                      return (
                        <div key={log.id} className="flex gap-6 group animate-fade-in-up">
                           <div className="w-10 h-10 bg-primary/5 rounded-xl border border-primary/10 flex items-center justify-center shrink-0 shadow-inner group-hover:bg-primary/10 group-hover:border-primary/30 transition-all">
                              <Activity className="w-5 h-5 text-primary" />
                           </div>
                           <div className="flex-1 min-w-0">
                              <div className="flex justify-between items-start">
                                 <p className="font-black text-sm uppercase leading-none text-foreground/90 group-hover:text-primary transition-colors">{log.action?.replace(/_/g, ' ')}</p>
                                 <span className="text-[8px] font-black uppercase text-muted-foreground opacity-60 tracking-widest whitespace-nowrap">
                                    {date ? format(date, 'MMM dd, HH:mm:ss') : 'LIVE'}
                                 </span>
                              </div>
                              <div className="flex items-center gap-3 mt-2">
                                 <Badge variant="outline" className="text-[7px] font-black uppercase border-border/50 bg-background/50">{log.status}</Badge>
                                 <p className="text-[10px] font-medium text-muted-foreground opacity-80">{log.actorEmail}</p>
                              </div>
                           </div>
                        </div>
                      );
                   })}
                </div>
              )}
           </Card>
        </TabsContent>

        <TabsContent value="completion" className="animate-fade-in-up mt-0">
           <Card className="border-none glass-card p-16 text-center space-y-10 rounded-[4rem]">
              <div className="w-24 h-24 bg-primary/10 rounded-[3rem] flex items-center justify-center mx-auto border border-primary/20"><Rocket className="w-12 h-12 text-primary" /></div>
              <div className="space-y-4">
                 <h2 className="text-4xl font-black uppercase tracking-tighter">Mission Terminus</h2>
                 <p className="text-lg font-medium text-muted-foreground max-xl mx-auto leading-relaxed">Finalize the production registry node, stabilize binary artifacts, and initialize the support handshake cycle.</p>
              </div>
              <Button onClick={() => setIsCompletionDialogOpen(true)} className="h-16 px-16 rounded-[2rem] bg-primary text-white font-black uppercase text-xs tracking-widest shadow-3xl">Initialize Completion Protocol</Button>
           </Card>
        </TabsContent>
      </Tabs>

      {/* --- CREATE NEW TASK DIALOG --- */}
      <Dialog open={isTaskDialogOpen} onOpenChange={setIsTaskDialogOpen}>
        <DialogContent className="glass-card border-none max-w-5xl rounded-[3rem] p-0 overflow-hidden h-[90vh] flex flex-col shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)]">
          <header className="p-8 md:p-12 border-b bg-secondary/5 flex justify-between items-center shrink-0">
             <div className="space-y-3 flex-1">
                <div className="flex items-center gap-3">
                   <Target className="w-6 h-6 text-primary" />
                   <span className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Technical Intake Mission</span>
                </div>
                <div className="flex items-center gap-4">
                   <DialogTitle className="text-4xl font-black tracking-tight uppercase leading-none">Initialize New Task</DialogTitle>
                   <Badge variant="outline" className="font-mono text-[10px] opacity-40 bg-background/50 px-4 h-8 flex items-center">
                      PREVIEW: APN-TSK-{new Date().getFullYear()}-{Math.floor(Math.random() * 1000).toString().padStart(3, '0')}-XXXXXX
                   </Badge>
                </div>
             </div>
             <Button variant="ghost" size="icon" onClick={() => setIsTaskDialogOpen(false)} className="rounded-xl h-12 w-12"><X className="w-6 h-6" /></Button>
          </header>

          <div className="flex-1 overflow-y-auto p-8 md:p-12 space-y-16 custom-scrollbar pr-4">
             {/* Section 1: Task Information */}
             <div className="space-y-8">
                <h3 className="text-xs font-black uppercase tracking-[0.4em] text-primary flex items-center gap-3">
                   <FileText className="w-4 h-4" /> Task Information
                </h3>
                <div className="grid grid-cols-1 gap-8">
                   <div className="space-y-3">
                      <div className="flex justify-between items-center px-1">
                         <Label className="text-[10px] font-black uppercase text-primary tracking-widest">Task Designation (Title)</Label>
                         <span className="text-[8px] font-bold opacity-40 uppercase">{taskForm.title?.length || 0} / 100</span>
                      </div>
                      <Input 
                        placeholder="e.g. Infrastructure Stabilization Cycle" 
                        value={taskForm.title} 
                        onChange={e => handleTitleChange(e.target.value)}
                        className="h-14 text-lg font-bold rounded-2xl bg-secondary/5 border-border/50 focus:border-primary/40 focus:bg-background transition-all"
                        maxLength={100}
                      />
                   </div>
                   <div className="space-y-3">
                      <div className="flex justify-between items-center px-1">
                         <Label className="text-[10px] font-black uppercase text-primary tracking-widest">Technical Narrative (Description)</Label>
                         <span className="text-[8px] font-bold opacity-40 uppercase">{taskForm.description?.length || 0} / 2500</span>
                      </div>
                      <div className="relative group">
                         <div className="absolute top-4 left-4 flex flex-col gap-2 z-10 opacity-20 group-focus-within:opacity-100 transition-opacity">
                            <Button variant="ghost" size="icon" className="h-8 w-8"><Bold className="w-4 h-4" /></Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8"><Italic className="w-4 h-4" /></Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8"><Underline className="w-4 h-4" /></Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8"><List className="w-4 h-4" /></Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8"><LinkIcon className="w-4 h-4" /></Button>
                         </div>
                         <Textarea 
                           placeholder="Provide detailed description, scope, requirements and acceptance notes..." 
                           value={taskForm.description} 
                           onChange={e => setTaskForm({...taskForm, description: e.target.value})}
                           className="min-h-[220px] rounded-[2.5rem] p-10 pl-16 text-sm font-medium leading-relaxed bg-secondary/5 border-border/50 focus:bg-background focus:border-primary/40"
                           maxLength={2500}
                         />
                      </div>
                   </div>
                </div>
             </div>

             {/* Section 2: Linkage & Scope */}
             <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                <div className="space-y-8">
                   <h3 className="text-xs font-black uppercase tracking-[0.4em] text-primary flex items-center gap-3">
                      <Zap className="w-4 h-4" /> Linkage & Scope
                   </h3>
                   <div className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                         <div className="space-y-2">
                            <Label className="text-[9px] font-black uppercase opacity-60 ml-1">Priority Protocol</Label>
                            <Select value={taskForm.priority} onValueChange={v => setTaskForm({...taskForm, priority: v})}>
                               <SelectTrigger className="h-11 rounded-xl bg-background border-border/50">
                                  <SelectValue />
                               </SelectTrigger>
                               <SelectContent className="rounded-xl">
                                  {TASK_PRIORITY_OPTIONS.map(opt => <SelectItem key={opt.id} value={opt.id}>{opt.label.toUpperCase()}</SelectItem>)}
                               </SelectContent>
                            </Select>
                         </div>
                         <div className="space-y-2">
                            <Label className="text-[9px] font-black uppercase opacity-60 ml-1">Project Area / System</Label>
                            <Select value={taskForm.systemId || 'CORE'} onValueChange={v => setTaskForm({...taskForm, systemId: v})}>
                               <SelectTrigger className="h-11 rounded-xl bg-background border-border/50">
                                  <SelectValue placeholder="Select Area" />
                               </SelectTrigger>
                               <SelectContent className="rounded-xl">
                                  <SelectItem value="CORE">CORE INFRASTRUCTURE</SelectItem>
                                  <SelectItem value="FRONTEND">FRONTEND MESH</SelectItem>
                                  <SelectItem value="BACKEND">BACKEND KERNEL</SelectItem>
                                  <SelectItem value="DATABASE">REGISTRY NODES</SelectItem>
                                  <SelectItem value="SECURITY">IDENTITY & AUTH</SelectItem>
                               </SelectContent>
                            </Select>
                         </div>
                      </div>

                      <div className="space-y-2">
                         <Label className="text-[9px] font-black uppercase opacity-60 ml-1">Mission Dependencies (Blocking)</Label>
                         <Select onValueChange={() => {}}>
                            <SelectTrigger className="h-11 rounded-xl bg-background border-border/50">
                               <SelectValue placeholder="No Dependencies Found" />
                            </SelectTrigger>
                            <SelectContent className="rounded-xl">
                               {tasks.filter(t => t.id !== selectedTask?.id).map(t => <SelectItem key={t.id} value={t.id}>{t.title.toUpperCase()}</SelectItem>)}
                            </SelectContent>
                         </Select>
                      </div>

                      {taskForm.priority === 'CRITICAL' && (
                        <div className="p-6 bg-destructive/5 rounded-[2rem] border border-destructive/20 flex gap-4 animate-fade-in-up">
                           <ShieldAlert className="w-6 h-6 text-destructive shrink-0" />
                           <p className="text-[10px] font-bold text-destructive uppercase tracking-widest leading-relaxed">
                             CRITICAL PRIORITY: This node will be elevated in all personnel viewports and trigger immediate system-wide alerts.
                           </p>
                        </div>
                      )}
                   </div>
                </div>

                <div className="space-y-8">
                   <h3 className="text-xs font-black uppercase tracking-[0.4em] text-primary flex items-center gap-3"><Users className="w-4 h-4" /> Personnel Mesh</h3>
                   <div className="space-y-4">
                      <div className="flex justify-between items-center px-1">
                         <Label className="text-[9px] font-black uppercase opacity-60">Task Assignees</Label>
                         <Badge variant="outline" className="text-[7px] font-black">{(taskForm.assignees || []).length} NODES SELECTED</Badge>
                      </div>
                      <div className="grid grid-cols-1 gap-2 p-4 bg-secondary/5 rounded-[2rem] border border-border/50 max-h-[220px] overflow-y-auto custom-scrollbar">
                         {staffMembers.map(member => {
                           const uid = member.uid || member.id;
                           const isSelected = taskForm.assignees.includes(uid);
                           const isProjectMember = project?.team?.includes(uid);
                           const taskCount = workloadMesh[uid] || 0;
                           const isOverloaded = taskCount >= 3;

                           return (
                            <div 
                              key={uid} 
                              onClick={() => toggleStaffMember(uid)}
                              className={cn(
                                "flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer group", 
                                isSelected ? "bg-primary/5 border-primary shadow-sm" : "border-transparent hover:bg-background"
                              )}
                            >
                              <div className="flex items-center gap-3">
                                 <Avatar className="h-8 w-8 border border-border/50">
                                    <AvatarFallback className="text-[7px] font-black bg-primary/10 text-primary">{member.name?.charAt(0)}</AvatarFallback>
                                 </Avatar>
                                 <div className="min-w-0">
                                    <div className="flex items-center gap-2">
                                       <p className="text-xs font-bold truncate leading-none">{member.name}</p>
                                       {isOverloaded && <TriangleAlert className="w-3 h-3 text-orange-500 animate-pulse" title="High Workload Warning" />}
                                    </div>
                                    <div className="flex items-center gap-2 mt-1">
                                       <span className="text-[8px] font-black uppercase text-muted-foreground opacity-60">{member.designation}</span>
                                       {!isProjectMember && project && <Badge variant="outline" className="text-[6px] h-3 px-1 border-orange-500/20 text-orange-600">OVERRIDE</Badge>}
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

             {/* Section 3: Record & Workflow */}
             <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 pt-12 border-t border-border/20">
                <div className="space-y-8">
                   <h3 className="text-xs font-black uppercase tracking-[0.4em] text-primary flex items-center gap-3">
                      <Clock className="w-4 h-4" /> Temporal Terminus
                   </h3>
                   <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                      <div className="space-y-2">
                         <Label className="text-[9px] font-black uppercase opacity-60 ml-1">Start Date</Label>
                         <Input type="date" value={taskForm.startDate} onChange={e => setTaskForm({...taskForm, startDate: e.target.value})} className="h-11 rounded-xl bg-secondary/5 border-border/50" />
                      </div>
                      <div className="space-y-2">
                         <Label className="text-[9px] font-black uppercase opacity-60 ml-1">Due Date</Label>
                         <Input type="date" value={taskForm.dueDate} onChange={e => setTaskForm({...taskForm, dueDate: e.target.value})} className="h-11 rounded-xl bg-secondary/5 border-border/40" />
                      </div>
                      <div className="space-y-2">
                         <Label className="text-[9px] font-black uppercase opacity-60 ml-1">Est. Hours</Label>
                         <Input type="number" step="0.5" placeholder="0.0" value={taskForm.estimatedHours} onChange={e => setTaskForm({...taskForm, estimatedHours: e.target.value})} className="h-11 rounded-xl bg-secondary/5 border-border/40" />
                      </div>
                   </div>
                </div>

                <div className="space-y-8">
                   <div className="p-10 bg-primary/5 rounded-[3rem] border border-primary/20 space-y-6">
                      <div className="flex items-center gap-4">
                         <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 shadow-inner">
                            <ShieldCheck className="w-7 h-7 text-primary" />
                         </div>
                         <div className="space-y-1">
                            <h4 className="text-sm font-black uppercase tracking-tight">Permission Constraints</h4>
                            <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest opacity-60">Zero-Trust Registry Node</p>
                         </div>
                      </div>
                      <div className="space-y-3">
                         {[
                           { label: 'Authorized Creator', val: profile?.displayName || 'RESOLVING...', icon: UserCheck },
                           { label: 'Review Protocol', val: 'ADMINISTRATIVE_GATE', icon: Scale },
                           { label: 'Transparency', val: 'AUDIT_LEDGER_ACTIVE', icon: HistoryIconLucide }
                         ].map(rule => (
                           <div key={rule.label} className="flex items-center justify-between p-3 rounded-xl bg-background/50 border border-border/50">
                              <div className="flex items-center gap-3">
                                 <rule.icon className="w-3.5 h-3.5 text-primary/40" />
                                 <span className="text-[9px] font-black uppercase text-muted-foreground opacity-60">{rule.label}</span>
                              </div>
                              <span className="text-[9px] font-black uppercase text-foreground/80">{rule.val}</span>
                           </div>
                         ))}
                      </div>
                   </div>
                </div>
             </div>
          </div>

          <DialogFooter className="p-8 md:p-12 border-t border-border/30 bg-secondary/5 shrink-0 flex flex-col sm:flex-row justify-between items-center gap-8">
             <div className="flex items-center gap-6 opacity-30 select-none">
                <p className="text-[8px] font-black uppercase tracking-[0.6em]">APN-MISSION-CONTROL • TECHNICAL INTAKE SECURE</p>
             </div>
             <div className="flex gap-4 w-full sm:w-auto">
                <Button variant="ghost" onClick={() => setIsTaskDialogOpen(false)} disabled={isProcessing !== false} className="h-14 px-10 rounded-xl font-black uppercase text-[10px]">Abort</Button>
                <Button 
                  onClick={handleSave} 
                  disabled={isProcessing !== false || !taskForm.title} 
                  className="px-16 shadow-[0_20px_50px_rgba(var(--primary),0.3)] h-14 rounded-2xl bg-primary text-white font-black uppercase text-xs tracking-widest gap-3 group"
                >
                   {isProcessing === 'save' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                   {selectedTask ? 'Synchronize Registry' : 'Stabilize Task Node'}
                </Button>
             </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* --- TASK DETAIL VIEWPORT DIALOG --- */}
      <Dialog open={isTaskDetailOpen} onOpenChange={setIsTaskDetailOpen}>
        <DialogContent className="glass-card border-none max-w-4xl rounded-[3rem] p-0 overflow-hidden h-[85vh] flex flex-col shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)]">
           {selectedTask && (
             <>
               <header className="p-8 border-b border-border/30 bg-secondary/5 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shrink-0">
                  <div className="space-y-1 flex-1">
                     <div className="flex items-center gap-3">
                        <Badge variant="outline" className="text-primary border-primary/20 bg-primary/5 uppercase font-black">{selectedTask.displayId}</Badge>
                        <StatusIndicator status={selectedTask.status} label={selectedTask.status} />
                     </div>
                     <DialogTitle className="text-2xl font-black uppercase tracking-tight">{selectedTask.title}</DialogTitle>
                  </div>
                  <div className="flex items-center gap-3">
                     {selectedTask.status === 'SUBMITTED' && isStaffMember && (
                       <div className="flex gap-2">
                          <Button onClick={() => handleReviewDecision(selectedTask.id, 'request_changes', 'Refinement required.')} variant="outline" className="h-10 px-4 rounded-xl text-destructive border-destructive/20 hover:bg-destructive/5 font-black uppercase text-[9px]">Request Changes</Button>
                          <Button onClick={() => handleReviewDecision(selectedTask.id, 'approve', 'Verified.')} className="h-10 px-6 rounded-xl bg-green-600 text-white font-black uppercase text-[9px] shadow-xl">Approve Node</Button>
                       </div>
                     )}
                     <Button variant="ghost" size="icon" onClick={() => setIsTaskDetailOpen(false)} className="rounded-xl h-10 w-10"><X className="w-6 h-6" /></Button>
                  </div>
               </header>
               <div className="flex-1 overflow-y-auto custom-scrollbar p-8 md:p-12 space-y-12">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                     <div className="space-y-8">
                        <div className="space-y-4">
                           <h4 className="text-[10px] font-black uppercase tracking-widest text-primary flex items-center gap-2"><FileText className="w-4 h-4" /> Technical Narrative</h4>
                           <p className="text-sm font-medium text-muted-foreground leading-relaxed italic border-l-4 border-primary/20 pl-6 py-1">{selectedTask.description}</p>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                           <div className="p-5 bg-secondary/5 rounded-2xl border border-border/50"><p className="text-[8px] font-black uppercase opacity-40 mb-1">Priority</p><p className={cn("text-xs font-black", TASK_PRIORITY_OPTIONS.find(o => o.id === selectedTask.priority)?.id === 'HIGH' ? 'text-orange-500' : 'text-primary')}>{selectedTask.priority}</p></div>
                           <div className="p-5 bg-secondary/5 rounded-2xl border border-border/50"><p className="text-[8px] font-black uppercase opacity-40 mb-1">Terminus</p><p className="text-xs font-black">{selectedTask.dueDate || 'TBD'}</p></div>
                        </div>
                        <div className="space-y-4 pt-6 border-t border-border/10">
                           <h4 className="text-[10px] font-black uppercase tracking-widest text-primary flex items-center gap-2"><Users className="w-4 h-4" /> Personnel</h4>
                           <div className="flex flex-wrap gap-2">
                              {selectedTask.assignees?.map((uid: string) => {
                                 const m = staffMembers.find(s => s.uid === uid);
                                 return (<Badge key={uid} variant="secondary" className="px-3 py-1 rounded-xl text-[9px] font-black uppercase gap-2"><Avatar className="h-4 w-4"><AvatarFallback className="text-[6px]">{m?.name?.charAt(0)}</AvatarFallback></Avatar>{m?.name}</Badge>);
                              })}
                           </div>
                        </div>
                     </div>
                     <div className="space-y-8">
                        <Card className="border-none bg-primary/5 rounded-[2.5rem] border border-primary/10 p-8 space-y-8">
                           <div className="flex justify-between items-center">
                              <h4 className="text-xs font-black uppercase text-primary tracking-widest flex items-center gap-3"><TimerIcon className="w-5 h-5" /> Telemetry</h4>
                              {activeTimer?.taskId === selectedTask.id ? (
                                <Button onClick={() => handlePauseTimer(selectedTask.id)} className="h-9 px-4 rounded-xl bg-destructive text-white gap-2 text-[8px] uppercase font-black"><StopCircle className="w-3.5 h-3.5" /> Stop Timer</Button>
                              ) : (
                                <Button onClick={() => handleStartTimer(selectedTask.id)} className="h-9 px-4 rounded-xl bg-primary text-white gap-2 text-[8px] uppercase font-black"><Play className="w-3.5 h-3.5 fill-current" /> Start Timer</Button>
                              )}
                           </div>
                           <div className="grid grid-cols-2 gap-8 text-center">
                              <div><p className="text-[8px] font-black uppercase opacity-40 mb-1">Estimated</p><p className="text-2xl font-black">{selectedTask.estimatedHours}h</p></div>
                              <div><p className="text-[8px] font-black uppercase opacity-40 mb-1">Tracked</p><p className="text-2xl font-black text-primary">{selectedTask.trackedHours?.toFixed(1) || '0.0'}h</p></div>
                           </div>
                           {isStaffMember && hasPermission(APN_PERMISSIONS.TASKS_TIME_MANUAL_CORRECTION) && (
                              <Button variant="ghost" onClick={() => setIsCorrectionDialogOpen(true)} className="w-full rounded-xl border border-primary/20 text-primary text-[8px] font-black uppercase h-9">Request Correction</Button>
                           )}
                        </Card>
                     </div>
                  </div>
               </div>
               <DialogFooter className="p-8 bg-secondary/5 border-t"><Button variant="ghost" onClick={() => setIsTaskDetailOpen(false)} className="rounded-xl font-black text-[9px] uppercase tracking-widest h-12 px-10">Close Viewport</Button></DialogFooter>
             </>
           )}
        </DialogContent>
      </Dialog>

      {/* --- TIME CORRECTION DIALOG --- */}
      <Dialog open={isCorrectionDialogOpen} onOpenChange={setIsCorrectionDialogOpen}>
        <DialogContent className="glass-card border-none max-md rounded-[2.5rem] p-10 shadow-3xl">
           <DialogHeader className="text-center space-y-4"><div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 mx-auto"><FileEdit className="w-8 h-8 text-primary" /></div><DialogTitle className="text-2xl font-black uppercase">Registry Correction</DialogTitle></DialogHeader>
           <div className="py-6 space-y-6">
              <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-primary ml-1">Total Hours Node</Label><Input type="number" step="0.1" value={correctionForm.hours} onChange={e => setCorrectionForm({...correctionForm, hours: e.target.value})} className="h-14 text-2xl font-black text-center rounded-2xl" placeholder="0.0" /></div>
              <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-primary ml-1">Audit Narrative</Label><Textarea value={correctionForm.reason} onChange={e => setCorrectionForm({...correctionForm, reason: e.target.value})} className="min-h-[120px] rounded-2xl text-xs font-medium" placeholder="Explain the requirement..." /></div>
           </div>
           <DialogFooter className="gap-3"><Button variant="ghost" onClick={() => setIsCorrectionDialogOpen(false)} className="flex-1">Abort</Button><Button onClick={handleCorrection} disabled={isProcessing === 'correction' || !correctionForm.hours} className="flex-1 shadow-2xl bg-primary text-white font-black uppercase text-[10px]">Stabilize Node</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 4. HUB CONTENT */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-fade-in-up">
           <div className="lg:col-span-8 space-y-8">
              {/* Mission Critical Alerts */}
              {tasks.some(t => t.priority === 'CRITICAL' && t.status !== 'DONE') && (
                <div className="p-6 bg-destructive/10 border-2 border-destructive/20 rounded-[2.5rem] flex items-center justify-between gap-6">
                  <div className="flex items-center gap-4">
                    <ShieldAlert className="w-10 h-10 text-destructive animate-pulse" />
                    <div className="space-y-1">
                      <p className="text-lg font-black uppercase text-destructive tracking-tight leading-none">Critical Blocker Detected</p>
                      <p className="text-xs font-medium text-destructive/70">One or more technical nodes require immediate administrative intervention.</p>
                    </div>
                  </div>
                  <Button variant="destructive" onClick={() => setActiveTab('tasks')} className="rounded-xl h-10 px-6 font-black uppercase text-[10px]">Resolve Mesh</Button>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                 <GlassCard className="p-10 flex flex-col items-center text-center space-y-8">
                    <h3 className="text-sm font-black uppercase tracking-[0.3em] text-primary">Mission Progress</h3>
                    <div className="relative w-40 h-40 flex items-center justify-center">
                       <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                          <circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-secondary/20" />
                          <circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="8" fill="transparent" strokeDasharray="282.7" strokeDashoffset={282.7 - (282.7 * calculatedProgress) / 100} className="text-primary transition-all duration-1000 ease-out" />
                       </svg>
                       <div className="absolute inset-0 flex flex-col items-center justify-center">
                          <span className="text-4xl font-black tracking-tighter">{calculatedProgress}%</span>
                          <span className="text-[8px] font-black uppercase text-muted-foreground">Complete</span>
                       </div>
                    </div>
                    <div className="space-y-4 w-full">
                       <StatusIndicator status="success" label="On Track" className="w-full justify-center h-10 rounded-xl" />
                       <ProjectHealthIndicator project={project} />
                    </div>
                 </GlassCard>

                 <Card className="border-none glass-card p-10 flex flex-col">
                    <div className="flex justify-between items-center mb-8">
                       <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-3"><ClipboardCheck className="w-6 h-6 text-primary" /> Upcoming Milestones</h3>
                       <Button variant="ghost" onClick={() => setActiveTab('timeline')} className="text-[10px] font-black text-primary uppercase gap-2">View Timeline <ArrowRight className="w-4 h-4" /></Button>
                    </div>
                    <div className="flex-1 space-y-6">
                       {tasks.filter(t => t.status !== 'DONE' && t.dueDate).slice(0, 3).map(t => (
                         <div key={t.id} className="p-5 bg-secondary/5 rounded-3xl border border-border/40 group hover:border-primary/20 transition-all flex justify-between items-center">
                            <div className="min-w-0">
                               <p className="text-xs font-bold uppercase truncate">{t.title}</p>
                               <p className="text-[8px] font-black text-muted-foreground uppercase mt-1">Due: {t.dueDate}</p>
                            </div>
                            <StatusIndicator status={t.priority} label={t.priority} showDot={false} className="h-5 text-[7px]" />
                         </div>
                       ))}
                       {tasks.filter(t => t.status !== 'DONE' && t.dueDate).length === 0 && (
                          <div className="h-full flex flex-col items-center justify-center opacity-30 text-center space-y-2">
                             <Clock className="w-8 h-8" />
                             <p className="text-[9px] font-black uppercase">Schedule Quiescent</p>
                          </div>
                       )}
                    </div>
                 </Card>

                 <Card className="border-none glass-card p-10 space-y-10">
                    <h3 className="text-sm font-black uppercase tracking-[0.3em] text-primary flex items-center gap-3"><DollarSign className="w-5 h-5" /> Capital Status</h3>
                    {hasPermission(APN_PERMISSIONS.FINANCE_READ) ? (
                      <div className="space-y-8">
                         <div className="space-y-3">
                            <div className="flex justify-between items-end">
                               <p className="text-[9px] font-black uppercase opacity-40">Settled Ratio</p>
                               <p className="text-xl font-black">
                                  {projectInvoices.length > 0 ? Math.round((projectInvoices.filter((i: any) => i.status === 'PAID').length / projectInvoices.length) * 100) : 0}%
                               </p>
                            </div>
                            <Progress value={projectInvoices.length > 0 ? (projectInvoices.filter((i: any) => i.status === 'PAID').length / projectInvoices.length) * 100 : 0} className="h-2" />
                         </div>
                         <div className="grid grid-cols-2 gap-6">
                            <div className="p-6 bg-secondary/5 rounded-3xl border border-border/50"><p className="text-[9px] font-black uppercase opacity-40">Billed</p><p className="text-lg font-black">${projectInvoices.reduce((acc: number, curr: any) => acc + (curr.total || 0), 0).toLocaleString()}</p></div>
                            <div className="p-6 bg-green-500/5 rounded-3xl border border-green-500/20"><p className="text-[9px] font-black uppercase text-green-600">Paid</p><p className="text-lg font-black text-green-600">${projectInvoices.reduce((acc: number, curr: any) => acc + (curr.amountPaid || 0), 0).toLocaleString()}</p></div>
                         </div>
                      </div>
                    ) : (
                      <div className="flex-1 flex flex-col items-center justify-center space-y-4 opacity-40 grayscale"><Lock className="w-12 h-12 text-muted-foreground" /><p className="text-[10px] font-black uppercase tracking-widest text-center">Identity Node Restricted</p></div>
                    )}
                 </Card>

                 {/* DevOps Health */}
                 <Card className="border-none glass-card p-10 flex flex-col h-full">
                    <h3 className="text-sm font-black uppercase tracking-[0.3em] text-primary flex items-center gap-3 mb-8"><Globe className="w-5 h-5" /> DevOps Health</h3>
                    <div className="space-y-6 flex-1">
                       {domains.length === 0 ? (
                          <div className="h-full flex flex-col items-center justify-center opacity-30 text-center space-y-2">
                             <Globe className="w-8 h-8" />
                             <p className="text-[9px] font-black uppercase">No domains resolved</p>
                          </div>
                       ) : (
                          domains.slice(0, 2).map(d => (
                            <div key={d.id} className="p-4 bg-secondary/5 rounded-2xl border border-border/40 flex items-center justify-between">
                               <div className="flex items-center gap-4">
                                  <Globe className="w-4 h-4 text-primary opacity-60" />
                                  <span className="text-xs font-bold truncate max-w-[120px]">{d.domain}</span>
                               </div>
                               <StatusIndicator status={d.monitoringStatus || 'ACTIVE'} label={d.monitoringStatus || 'ACTIVE'} showDot={true} className="h-5 text-[7px]" />
                            </div>
                          ))
                       )}
                    </div>
                 </Card>

                 {/* Artifact Registry */}
                 <Card className="border-none glass-card p-10 flex flex-col h-full">
                    <h3 className="text-sm font-black uppercase tracking-[0.3em] text-primary flex items-center gap-3 mb-8"><FileSearch className="w-5 h-5" /> Artifact Registry</h3>
                    <div className="space-y-4 flex-1">
                       <div className="flex items-center justify-between p-4 bg-background/50 rounded-2xl border border-border/50">
                          <span className="text-[10px] font-black uppercase opacity-40">Total Docs</span>
                          <span className="text-lg font-black">{projectDocs.length}</span>
                       </div>
                       <div className="flex flex-wrap gap-2">
                          {projectDocs.slice(0, 3).map(doc => (
                            <Badge key={doc.id} variant="secondary" className="text-[7px] font-black uppercase bg-primary/5 text-primary border-primary/20">{doc.category}</Badge>
                          ))}
                          {projectDocs.length === 0 && <p className="text-[10px] font-black uppercase opacity-20">Registry Empty</p>}
                       </div>
                    </div>
                 </Card>

                 {/* Activation Readiness */}
                 <Card className="border-none glass-card p-10 flex flex-col h-full">
                    <h3 className="text-sm font-black uppercase tracking-[0.3em] text-primary flex items-center gap-3 mb-8"><Zap className="w-5 h-5" /> Readiness</h3>
                    <div className="space-y-6 flex-1">
                       {(() => {
                          const checklist = project.onboardingChecklist || {};
                          const nodes = requirements.filter(r => r.metadata?.isMandatory);
                          const completed = nodes.filter((r) => checklist[r.metadata?.onboardingKey] === 'COMPLETED').length;
                          const total = nodes.length || 1;
                          const perc = Math.round((completed / total) * 100);
                          return (
                            <div className="space-y-4">
                               <div className="flex justify-between items-end">
                                  <span className="text-[9px] font-black uppercase opacity-40">Setup Mesh</span>
                                  <span className="text-xl font-black">{perc}%</span>
                               </div>
                               <Progress value={perc} className="h-1.5" />
                               <p className="text-[9px] font-bold text-muted-foreground uppercase text-center">{completed} / {total} Protocols Stabilized</p>
                            </div>
                          );
                       })()}
                    </div>
                 </Card>

                 {/* Tasks Summary */}
                 <Card className="border-none glass-card p-10 flex flex-col h-full">
                    <h3 className="text-sm font-black uppercase tracking-[0.3em] text-primary flex items-center gap-3 mb-8"><ListTodo className="w-5 h-5" /> Tasks Summary</h3>
                    <div className="grid grid-cols-2 gap-4 flex-1">
                       <div className="p-4 bg-secondary/5 rounded-2xl border border-border/40 flex flex-col items-center justify-center">
                          <span className="text-2xl font-black">{tasks.filter(t => t.status === 'DONE' || t.status === 'APPROVED').length}</span>
                          <span className="text-[8px] font-black uppercase opacity-40">Finalized</span>
                       </div>
                       <div className="p-4 bg-secondary/5 rounded-2xl border border-border/40 flex flex-col items-center justify-center">
                          <span className="text-2xl font-black">{tasks.filter(t => t.status === 'IN_PROGRESS').length}</span>
                          <span className="text-[8px] font-black uppercase opacity-40">Active</span>
                       </div>
                    </div>
                 </Card>

                 {/* Cases Summary */}
                 <Card className="border-none glass-card p-10 flex flex-col h-full">
                    <h3 className="text-sm font-black uppercase tracking-[0.3em] text-primary flex items-center gap-3 mb-8"><Target className="w-5 h-5" /> Cases Mesh</h3>
                    <div className="space-y-6 flex-1">
                       <div className="flex items-center justify-between p-4 bg-secondary/5 rounded-2xl border border-border/40">
                          <div className="flex items-center gap-3">
                             <AlertCircle className="w-4 h-4 text-destructive opacity-60" />
                             <span className="text-[10px] font-black uppercase">Open Issues</span>
                          </div>
                          <span className="text-lg font-black text-destructive">{cases.filter(c => c.status !== 'CLOSED' && c.status !== 'RESOLVED').length}</span>
                       </div>
                       <div className="flex items-center justify-between p-4 bg-secondary/5 rounded-2xl border border-border/40">
                          <div className="flex items-center gap-3">
                             <CheckCircle2 className="w-4 h-4 text-green-600 opacity-60" />
                             <span className="text-[10px] font-black uppercase">Resolved</span>
                          </div>
                          <span className="text-lg font-black text-green-600">{cases.filter(c => c.status === 'RESOLVED' || c.status === 'CLOSED').length}</span>
                       </div>
                    </div>
                 </Card>

                 {/* Team Summary */}
                 <Card className="border-none glass-card p-10 flex flex-col h-full">
                    <h3 className="text-sm font-black uppercase tracking-[0.3em] text-primary flex items-center gap-3 mb-8"><Users className="w-5 h-5" /> Team Mesh</h3>
                    <div className="flex-1 flex flex-col justify-center gap-6">
                       <div className="flex flex-wrap justify-center gap-3">
                          {projectMembers.map(member => (
                             <Avatar key={member.id} className="h-10 w-10 border-2 border-background shadow-lg">
                                <AvatarImage src={normalizeStorageUrl(member.photoURL)} className="object-cover" />
                                <AvatarFallback className="font-black bg-primary/10 text-primary">{member.name?.charAt(0)}</AvatarFallback>
                             </Avatar>
                          ))}
                       </div>
                       <p className="text-[9px] font-black text-muted-foreground uppercase text-center tracking-widest">{projectMembers.length} Active Personnel Nodes</p>
                    </div>
                 </Card>

                 {/* Licenses */}
                 <Card className="border-none glass-card p-10 flex flex-col h-full">
                    <h3 className="text-sm font-black uppercase tracking-[0.3em] text-primary flex items-center gap-3 mb-8"><ShieldCheck className="w-5 h-5" /> Licenses</h3>
                    <div className="flex-1 flex flex-col justify-center space-y-4">
                       {project.requiresLicense ? (
                          <div className="p-6 bg-primary/5 border border-primary/20 rounded-3xl text-center space-y-3">
                             <ShieldCheck className="w-8 h-8 text-primary mx-auto" />
                             <p className="text-xs font-black uppercase tracking-tight">Active Entitlement</p>
                             <Badge variant="success" className="text-[7px] h-5">VERIFIED</Badge>
                          </div>
                       ) : (
                          <div className="p-6 bg-secondary/10 border border-border/40 rounded-3xl text-center opacity-40">
                             <p className="text-[10px] font-black uppercase tracking-widest">No License Node Required</p>
                          </div>
                       )}
                    </div>
                 </Card>

                 {/* Recent Activity */}
                 <Card className="border-none glass-card p-10 flex flex-col h-full">
                    <h3 className="text-sm font-black uppercase tracking-[0.3em] text-primary flex items-center gap-3 mb-8"><HistoryIconLucide className="w-5 h-5" /> Activity</h3>
                    <div className="space-y-5 flex-1">
                       {projectLogs.slice(0, 3).map(log => {
                          const date = resolveDate(log.createdAt);
                          return (
                            <div key={log.id} className="flex gap-4 group">
                               <div className="w-8 h-8 rounded-lg bg-secondary/10 flex items-center justify-center border border-border/50 shrink-0"><Activity className="w-4 h-4 opacity-40 group-hover:text-primary group-hover:opacity-100 transition-all" /></div>
                               <div className="min-w-0">
                                  <p className="text-[10px] font-black uppercase truncate">{log.action?.replace(/_/g, ' ')}</p>
                                  <p className="text-[8px] font-bold text-muted-foreground opacity-60">{date ? format(date, 'HH:mm') : 'LIVE'}</p>
                               </div>
                            </div>
                          );
                       })}
                       {projectLogs.length === 0 && (
                          <p className="text-[10px] font-bold text-muted-foreground opacity-30 text-center py-6">No activity logged.</p>
                       )}
                    </div>
                 </Card>
              </div>
           </div>
           
           <aside className="lg:col-span-4 space-y-8">
              <Card className="border-none glass-card p-8 bg-primary text-primary-foreground shadow-2xl">
                 <div className="flex justify-between items-start mb-10">
                    <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center border border-white/20">
                       <Rocket className="w-6 h-6 text-white" />
                    </div>
                    <Badge variant="outline" className="text-white border-white/30 font-black uppercase text-[8px] h-6 px-3">Mission Hub</Badge>
                 </div>
                 <h4 className="text-2xl font-black uppercase tracking-tight leading-none mb-2">Protocol Ready</h4>
                 <p className="text-xs font-medium text-white/60 leading-relaxed uppercase tracking-wider">Active production cycles are forensicially tracked and archived.</p>
              </Card>

              <div className="p-10 bg-secondary/10 rounded-[3rem] border border-border/30 space-y-6">
                 <h4 className="text-xs font-black uppercase tracking-widest text-primary flex items-center gap-3"><Terminal className="w-4 h-4" /> System Nodes</h4>
                 <div className="space-y-4">
                    <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest border-b border-border/40 pb-2">
                       <span className="opacity-40">Registry Version</span>
                       <span>8.5.1-STABLE</span>
                    </div>
                    <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest">
                       <span className="opacity-40">Encryption Layer</span>
                       <Badge variant="outline" className="text-[7px]">AES-256-GCM</Badge>
                    </div>
                 </div>
              </div>
           </aside>
        </div>
      )}

      {/* FOOTER DIAGNOSTICS */}
      <footer className="pt-20 border-t border-border/20 text-center space-y-6 opacity-30 select-none">
         <div className="flex items-center justify-center gap-10">
            <div className="h-px w-24 bg-foreground" />
            <ShieldCheck className="w-6 h-6 text-primary" />
            <div className="h-px w-24 bg-foreground" />
         </div>
         <p className="text-[9px] font-black uppercase tracking-[0.5em] px-4">
            APN BUSINESS OS • GLOBAL MISSION REGISTRY • PROTECTED IDENTITY MESH
         </p>
      </footer>
    </div>
  );
}

function SidebarWidget({ icon: Icon, title, children }: { icon: any, title: string, children: React.ReactNode }) {
  return (
    <Card className="border-none glass-card p-8 space-y-6 shadow-xl">
       <header className="flex justify-between items-center border-b border-border/20 pb-4">
          <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary flex items-center gap-2">
             <Icon className="w-4 h-4" /> {title}
          </h3>
       </header>
       {children}
    </Card>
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
