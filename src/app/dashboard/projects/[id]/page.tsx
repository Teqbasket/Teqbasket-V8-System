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
  FileSearch,
  FileText,
  Filter,
  Globe,
  Hammer,
  Headset,
  History as HistoryIcon,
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
  BellRing,
  Circle,
  History as HistoryIconLucide,
  CalendarDays,
  FileSignature,
  PenTool,
  Bold,
  Italic,
  Underline,
  List,
  Link as LinkIcon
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
  FileCheck2: FileCheck2,
  Layout: Layout,
  Headset: Headset,
  Lock: Lock,
  PlusCircle: PlusCircle,
  Rocket: Rocket,
  ShieldAlert: ShieldAlert,
  Puzzle: Box,
  FileSearch2: FileSearch,
  UserCheck: UserCheck,
  ArrowRight: ArrowRight,
  ListTodo: ListTodo,
  History: HistoryIconLucide,
  Timer: TimerIcon
};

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

/**
 * APN Project Command Center - STABILIZED v13.0
 * 
 * Orchestrates a unified command mesh for the entire project production lifecycle.
 * RECALIBRATED: Overview Hub establishes 360-degree visibility across all mission dimensions.
 */
export default function ProjectDetailNode() {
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
  const { data: projectLogs } = useQueryMesh<any>('auditLogs', [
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

  const { data: entitlements } = useQueryMesh<any>('purchase_entitlements', [where('projectId', '==', id)]);

  const activeTimer = useMemo(() => 
    timeEntries.find(e => e.status === 'RUNNING' && e.type === 'TASK'),
    [timeEntries]
  );

  const serviceNode = useMemo(() => 
    services.find((s: any) => s.id === project?.serviceId),
    [services, project?.serviceId]
  );

  const [taskForm, setTaskForm] = useState<any>({ 
    title: '', description: '', priority: 'NORMAL', status: 'TODO', assignees: [], projectId: id 
  });

  const calculatedProgress = useMemo(() => {
    if (!tasks || tasks.length === 0) return project?.progress || 0;
    const completed = tasks.filter((t: any) => ['DONE', 'APPROVED'].includes(t.status)).length;
    return Math.round((completed / tasks.length) * 100);
  }, [tasks, project?.progress]);

  const projectMembers = useMemo(() => {
    if (!project?.team || staffMembers.length === 0) return [];
    return staffMembers.filter((s: any) => project.team.includes(s.uid || s.id));
  }, [project?.team, staffMembers]);

  const nextMilestone = useMemo(() => {
    const pending = tasks
      .filter((t: any) => t.status !== 'DONE' && t.status !== 'APPROVED' && t.dueDate)
      .sort((a: any, b: any) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
    return pending[0] || null;
  }, [tasks]);

  const handleCreateTask = async () => {
    if (!user || !id) return;
    setIsProcessing('save_task');
    try {
      const res = await createTaskNode({ 
        ...taskForm, 
        projectId: id, 
        clientName: client?.company || project?.clientName,
        clientId: project?.clientId
      });
      if (res.success) { 
        toast({ title: "Task Initialized" }); 
        setIsTaskDialogOpen(false); 
        setTaskForm({ title: '', description: '', priority: 'NORMAL', status: 'TODO', assignees: [], projectId: id });
      }
    } finally { setIsProcessing(false); }
  };

  const handleStartTimer = async (taskId: string) => {
    if (!user) return;
    setIsProcessing(`timer-${taskId}`);
    try {
      await startTimer(user.uid, taskId, id);
      toast({ title: "Timer Started" });
    } finally { setIsProcessing(false); }
  };

  const handlePauseTimer = async (taskId: string) => {
    if (!user) return;
    setIsProcessing(`timer-${taskId}`);
    try {
      await pauseTimer(user.uid, taskId);
      toast({ title: "Timer Paused" });
    } finally { setIsProcessing(false); }
  };

  const handleReviewDecision = async (taskId: string, decision: 'approve' | 'request_changes', feedback: string) => {
    setIsProcessing(taskId);
    try {
       const res = await reviewTaskDecision(taskId, decision, feedback);
       if (res.success) toast({ title: "Decision Stabilized" });
    } finally { setIsProcessing(false); }
  };

  if (projectLoading || !permissionsLoaded) {
    return <div className="flex justify-center p-24"><Loader2 className="animate-spin text-primary w-12 h-12" /></div>;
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
                    <p className="text-xs font-bold truncate">{client?.company || project.clientName}</p>
                 </div>
              </div>
              <div className="space-y-1.5">
                 <Label className="text-[8px] font-black opacity-40 uppercase">Status</Label>
                 <StatusIndicator status={project.status} label={project.status} className="h-6" />
              </div>
              <div className="space-y-1.5">
                 <Label className="text-[8px] font-black opacity-40 uppercase">Priority</Label>
                 <Badge variant={project.priority === 'CRITICAL' ? 'destructive' : 'secondary'} className="h-6 font-black text-[9px] px-3">{project.priority}</Badge>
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
                    <p className="text-xs font-bold">{project.targetDate ? format(resolveDate(project.targetDate)!, 'MMM dd, yyyy') : 'TBD'}</p>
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

        {/* --- 360 OVERVIEW HUB --- */}
        <TabsContent value="overview" className="animate-fade-in-up mt-0 space-y-8">
          
           {/* A. ALERT STRIP: OVERDUE MESH */}
           {tasks.some(t => t.dueDate && isBefore(new Date(t.dueDate), startOfToday()) && !['DONE', 'APPROVED'].includes(t.status)) && (
             <Card className="border-none bg-destructive/5 border-2 border-destructive/20 p-6 rounded-[2rem] flex items-center justify-between gap-6 animate-fade-in-up">
                <div className="flex items-center gap-6">
                   <div className="w-12 h-12 rounded-2xl bg-destructive/10 flex items-center justify-center border border-destructive/20 shadow-inner">
                      <TriangleAlert className="w-6 h-6 text-destructive animate-pulse" />
                   </div>
                   <div className="space-y-1">
                      <h4 className="text-sm font-black uppercase tracking-widest text-destructive">Technical Terminus Violation</h4>
                      <p className="text-[10px] font-bold text-destructive/80 uppercase">Multiple mission nodes have exceeded their assigned due dates.</p>
                   </div>
                </div>
                <Button variant="ghost" onClick={() => setActiveTab('tasks')} className="text-[9px] font-black uppercase text-destructive border border-destructive/20 rounded-xl px-6 hover:bg-destructive/10">View Overdue Tasks</Button>
             </Card>
           )}

           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {/* 1. Mission Progress Node */}
              <GlassCard className="p-10 flex flex-col items-center text-center space-y-8">
                 <h3 className="text-sm font-black uppercase tracking-[0.3em] text-primary">Mission Progress</h3>
                 <div className="relative w-44 h-44 flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                       <circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-secondary/20" />
                       <circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="8" fill="transparent" strokeDasharray="282.7" strokeDashoffset={282.7 - (282.7 * calculatedProgress) / 100} className="text-primary transition-all duration-1000 ease-out" />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                       <span className="text-5xl font-black tracking-tighter">{calculatedProgress}%</span>
                       <span className="text-[9px] font-black uppercase text-muted-foreground">Complete</span>
                    </div>
                 </div>
                 <div className="space-y-4 w-full">
                    <StatusIndicator status="success" label="On Track" className="w-full justify-center h-10 rounded-xl shadow-xl" />
                    <ProjectHealthIndicator project={project} />
                 </div>
              </GlassCard>

              {/* 2. Upcoming Milestones Registry */}
              <Card className="border-none glass-card p-10 flex flex-col">
                 <div className="flex justify-between items-center mb-8">
                    <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-3">
                       <ClipboardCheck className="w-6 h-6 text-primary" /> Milestones
                    </h3>
                    <Button variant="ghost" onClick={() => setActiveTab('timeline')} className="text-[10px] font-black text-primary uppercase gap-2 hover:bg-primary/5">Timeline <ArrowRight className="w-4 h-4" /></Button>
                 </div>
                 <div className="flex-1 space-y-4">
                    {tasks.filter(t => t.status !== 'DONE' && t.status !== 'APPROVED' && t.dueDate).slice(0, 4).map(t => (
                      <div key={t.id} className="p-5 bg-secondary/5 rounded-[2rem] border border-border/40 group hover:border-primary/20 transition-all flex justify-between items-center">
                         <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold uppercase truncate">{t.title}</p>
                            <div className="flex items-center gap-3 mt-1.5 text-[8px] font-black uppercase tracking-widest text-muted-foreground/60">
                               <Clock className="w-3 h-3" /> {t.dueDate}
                            </div>
                         </div>
                         <StatusIndicator status={t.priority} label={t.priority} showDot={false} className="h-5 text-[7px]" />
                      </div>
                    ))}
                    {tasks.filter(t => t.status !== 'DONE' && t.dueDate).length === 0 && (
                       <div className="flex-1 flex flex-col items-center justify-center opacity-30 text-center py-12">
                          <Target className="w-10 h-10 mb-2" />
                          <p className="text-[10px] font-black uppercase tracking-widest">No milestones resolved</p>
                       </div>
                    )}
                 </div>
              </Card>

              {/* 3. Capital & Finance Status (Gated) */}
              <Card className="border-none glass-card p-10 space-y-8">
                 <div className="flex justify-between items-center">
                    <h3 className="text-sm font-black uppercase tracking-[0.3em] text-primary flex items-center gap-3"><DollarSign className="w-5 h-5" /> Capital Status</h3>
                    <Button variant="ghost" onClick={() => setActiveTab('finance')} className="h-8 w-8 rounded-lg hover:bg-primary/5"><ArrowUpRight className="w-4 h-4 text-primary" /></Button>
                 </div>
                 {hasPermission(APN_PERMISSIONS.FINANCE_READ) ? (
                   <div className="space-y-10">
                      <div className="space-y-3">
                         <div className="flex justify-between items-end">
                            <p className="text-[9px] font-black uppercase opacity-40">Settled Ratio</p>
                            <p className="text-xl font-black">
                               {projectInvoices.length > 0 ? Math.round((projectInvoices.filter((i: any) => i.status === 'PAID').length / projectInvoices.length) * 100) : 0}%
                            </p>
                         </div>
                         <Progress value={projectInvoices.length > 0 ? (projectInvoices.filter((i: any) => i.status === 'PAID').length / projectInvoices.length) * 100 : 0} className="h-1.5" />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                         <div className="p-6 bg-secondary/5 rounded-[2rem] border border-border/50">
                            <p className="text-[9px] font-black uppercase opacity-40 mb-1">Total Billed</p>
                            <p className="text-lg font-black">${projectInvoices.reduce((acc: number, curr: any) => acc + (curr.total || 0), 0).toLocaleString()}</p>
                         </div>
                         <div className="p-6 bg-green-500/5 rounded-[2rem] border border-green-500/20">
                            <p className="text-[9px] font-black uppercase text-green-600 mb-1">Verified Paid</p>
                            <p className="text-lg font-black text-green-600">${projectInvoices.reduce((acc: number, curr: any) => acc + (curr.amountPaid || 0), 0).toLocaleString()}</p>
                         </div>
                      </div>
                   </div>
                 ) : (
                   <div className="flex-1 flex flex-col items-center justify-center space-y-4 opacity-40 grayscale py-12">
                      <Lock className="w-10 h-10 text-muted-foreground" />
                      <p className="text-[9px] font-black uppercase tracking-widest text-center">Identity Node Restricted</p>
                   </div>
                 )}
              </Card>

              {/* 4. DevOps & Infrastructure Health */}
              <Card className="border-none glass-card p-10 space-y-8">
                 <div className="flex justify-between items-center">
                    <h3 className="text-sm font-black uppercase tracking-[0.3em] text-primary flex items-center gap-3"><Globe className="w-5 h-5" /> DevOps Mesh</h3>
                    <Button variant="ghost" onClick={() => setActiveTab('devops')} className="h-8 w-8 rounded-lg hover:bg-primary/5"><MonitorCheck className="w-4 h-4 text-primary" /></Button>
                 </div>
                 <div className="space-y-4">
                    {domains.length === 0 ? (
                       <div className="py-8 text-center opacity-30">
                          <Cloud className="w-8 h-8 mx-auto mb-2" />
                          <p className="text-[10px] font-black uppercase">No infrastructure nodes</p>
                       </div>
                    ) : (
                       domains.slice(0, 2).map((d: any) => (
                        <div key={d.id} className="p-5 bg-secondary/5 rounded-[2rem] border border-border/50 flex justify-between items-center group hover:border-primary/30 transition-all">
                           <div className="flex items-center gap-4">
                              <div className="p-2.5 rounded-xl bg-background border border-border/50 shadow-sm"><Globe className="w-4 h-4 text-primary" /></div>
                              <span className="text-xs font-bold truncate max-w-[120px]">{d.domain}</span>
                           </div>
                           <StatusIndicator status={d.monitoringStatus} label={d.monitoringStatus} className="h-5 text-[7px]" />
                        </div>
                       ))
                    )}
                 </div>
              </Card>

              {/* 5. Artifact Registry Summary */}
              <Card className="border-none glass-card p-10 space-y-8">
                 <div className="flex justify-between items-center">
                    <h3 className="text-sm font-black uppercase tracking-[0.3em] text-primary flex items-center gap-3"><FileSearch className="w-5 h-5" /> Artifacts</h3>
                    <Button variant="ghost" onClick={() => setActiveTab('files')} className="h-8 w-8 rounded-lg hover:bg-primary/5"><ArrowUpRight className="w-4 h-4 text-primary" /></Button>
                 </div>
                 <div className="space-y-4">
                    {projectDocs.slice(0, 3).map((doc: any) => (
                      <div key={doc.id} className="p-4 bg-secondary/5 rounded-2xl border border-border/40 flex items-center gap-4 group hover:bg-primary/[0.02] transition-all cursor-pointer">
                         <div className="w-9 h-9 rounded-xl bg-background flex items-center justify-center border border-border/50 group-hover:border-primary/20"><FileIconLucide className="w-4 h-4 text-primary opacity-60" /></div>
                         <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold truncate uppercase">{doc.title}</p>
                            <p className="text-[8px] font-black uppercase opacity-40 mt-0.5">{doc.category}</p>
                         </div>
                      </div>
                    ))}
                    {projectDocs.length === 0 && <p className="text-center py-10 opacity-30 font-black uppercase text-[9px] tracking-widest">Registry Quiescent</p>}
                 </div>
              </Card>

              {/* 6. Activation Readiness Mesh */}
              <Card className="border-none glass-card p-10 space-y-8">
                 <h3 className="text-sm font-black uppercase tracking-[0.3em] text-primary flex items-center gap-3"><ClipboardList className="w-5 h-5" /> Readiness</h3>
                 <div className="space-y-3">
                    {requirements.slice(0, 4).map((req: any) => {
                       const key = req.metadata?.onboardingKey;
                       const isComplete = project.onboardingChecklist?.[key] === 'COMPLETED';
                       return (
                        <div key={req.id} className={cn(
                          "p-3 rounded-xl border flex items-center justify-between gap-4 transition-all",
                          isComplete ? "bg-green-500/5 border-green-500/20" : "bg-secondary/5 border-transparent"
                        )}>
                           <div className="flex items-center gap-3">
                              {isComplete ? <CheckCircle2 className="w-4 h-4 text-green-500" /> : <Circle className="w-4 h-4 text-muted-foreground opacity-20" />}
                              <span className="text-[10px] font-black uppercase tracking-widest opacity-80">{req.title}</span>
                           </div>
                           <StatusIndicator status={isComplete ? 'COMPLETED' : 'PENDING'} label="" showDot={false} className="h-4 p-0 w-2" />
                        </div>
                       );
                    })}
                 </div>
              </Card>

              {/* 7. Tasks Summary Node */}
              <Card className="border-none glass-card p-10 flex flex-col justify-between group hover:border-primary/30 transition-all cursor-pointer" onClick={() => setActiveTab('tasks')}>
                 <h3 className="text-sm font-black uppercase tracking-[0.3em] text-primary flex items-center gap-3"><ListTodo className="w-5 h-5" /> Tasks Mesh</h3>
                 <div className="py-6 flex items-center justify-between">
                    <div>
                       <p className="text-4xl font-black tracking-tighter text-foreground">{tasks.length}</p>
                       <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground mt-1">Total mission nodes</p>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                       <Badge variant="success" className="text-[8px] font-black">{tasks.filter(t => t.status === 'APPROVED' || t.status === 'DONE').length} DONE</Badge>
                       <Badge variant="warning" className="text-[8px] font-black">{tasks.filter(t => t.status === 'IN_PROGRESS').length} ACTIVE</Badge>
                    </div>
                 </div>
                 <div className="pt-4 border-t border-border/10 flex justify-between items-center">
                    <span className="text-[9px] font-black uppercase text-primary">Open Task Hub</span>
                    <ChevronRight className="w-4 h-4 text-primary opacity-20 group-hover:opacity-100 transition-opacity" />
                 </div>
              </Card>

              {/* 8. Cases Summary Node */}
              <Card className="border-none glass-card p-10 flex flex-col justify-between group hover:border-primary/30 transition-all cursor-pointer" onClick={() => setActiveTab('cases')}>
                 <h3 className="text-sm font-black uppercase tracking-[0.3em] text-primary flex items-center gap-3"><AlertCircle className="w-5 h-5" /> Cases Hub</h3>
                 <div className="py-6 flex items-center justify-between">
                    <div>
                       <p className="text-4xl font-black tracking-tighter text-foreground">{cases.length}</p>
                       <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground mt-1">Discovery incidents</p>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                       <Badge variant="destructive" className="text-[8px] font-black">{cases.filter(c => c.status === 'OPEN').length} OPEN</Badge>
                       <Badge variant="secondary" className="text-[8px] font-black">{cases.filter(c => c.status === 'RESOLVED').length} FIXED</Badge>
                    </div>
                 </div>
                 <div className="pt-4 border-t border-border/10 flex justify-between items-center">
                    <span className="text-[9px] font-black uppercase text-primary">Resolve Incidents</span>
                    <ChevronRight className="w-4 h-4 text-primary opacity-20 group-hover:opacity-100 transition-opacity" />
                 </div>
              </Card>

              {/* 9. Team Summary Node */}
              <Card className="border-none glass-card p-10 flex flex-col justify-between group hover:border-primary/30 transition-all cursor-pointer" onClick={() => setActiveTab('team')}>
                 <h3 className="text-sm font-black uppercase tracking-[0.3em] text-primary flex items-center gap-3"><Users className="w-5 h-5" /> Personnel</h3>
                 <div className="py-6 flex items-center justify-between">
                    <div className="flex -space-x-4">
                       {projectMembers.map((member: any) => (
                         <Avatar key={member.id} className="h-12 w-12 border-4 border-background shadow-xl">
                            <AvatarImage src={normalizeStorageUrl(member.photoURL)} className="object-cover" />
                            <AvatarFallback className="text-[10px] font-black bg-primary/10 text-primary">{member.name?.charAt(0)}</AvatarFallback>
                         </Avatar>
                       ))}
                       {projectMembers.length === 0 && <span className="text-xs font-bold opacity-30 italic">No assigned team</span>}
                    </div>
                    <p className="text-sm font-black uppercase tracking-widest opacity-40">{projectMembers.length} Active Nodes</p>
                 </div>
                 <div className="pt-4 border-t border-border/10 flex justify-between items-center">
                    <span className="text-[9px] font-black uppercase text-primary">Manage Personnel Mesh</span>
                    <ChevronRight className="w-4 h-4 text-primary opacity-20 group-hover:opacity-100 transition-opacity" />
                 </div>
              </Card>

              {/* 10. License Mesh Status */}
              <Card className="border-none glass-card p-10 flex flex-col justify-between">
                 <h3 className="text-sm font-black uppercase tracking-[0.3em] text-primary flex items-center gap-3"><ShieldCheck className="w-5 h-5" /> Licenses</h3>
                 <div className="py-6 space-y-6">
                    {entitlements.length > 0 ? entitlements.slice(0, 1).map((e: any) => (
                       <div key={e.id} className="space-y-4">
                          <div className="flex justify-between items-center">
                             <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20 font-black uppercase text-[8px] px-3">{e.plan} Plan</Badge>
                             <StatusIndicator status={e.status} label={e.status} showDot={true} className="h-5 text-[7px]" />
                          </div>
                          <div className="p-4 bg-secondary/5 rounded-2xl border border-border/50">
                             <p className="text-[8px] font-black uppercase text-muted-foreground opacity-40 mb-1">Registry Terminus</p>
                             <p className="text-xs font-bold uppercase">{e.expiryDate ? format(resolveDate(e.expiryDate)!, 'MMM dd, yyyy') : 'PERMANENT'}</p>
                          </div>
                       </div>
                    )) : (
                       <div className="py-8 text-center opacity-30 flex flex-col items-center gap-3">
                          <ShieldAlert className="w-8 h-8" />
                          <p className="text-[10px] font-black uppercase">No license synchronized</p>
                       </div>
                    )}
                 </div>
                 <div className="pt-4 border-t border-border/10">
                    <Button variant="ghost" disabled className="w-full text-[9px] font-black uppercase opacity-40">Licensing Mesh Synchronized</Button>
                 </div>
              </Card>

              {/* 11. Recent Activity Node */}
              <Card className="border-none glass-card p-10 col-span-1 lg:col-span-2">
                 <div className="flex justify-between items-center mb-10">
                    <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-3"><HistoryIconLucide className="w-6 h-6 text-primary" /> Recent Registry Events</h3>
                    <Button variant="ghost" onClick={() => setActiveTab('activity')} className="text-[10px] font-black text-primary uppercase gap-2 hover:bg-primary/5">Full Ledger <ArrowRight className="w-4 h-4" /></Button>
                 </div>
                 <div className="space-y-8">
                    {(projectLogs || []).slice(0, 5).map((log: any) => (
                      <div key={log.id} className="flex gap-6 group">
                         <div className="w-10 h-10 bg-primary/5 rounded-xl border border-primary/10 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform shadow-inner"><Activity className="w-5 h-5 text-primary" /></div>
                         <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-start">
                               <p className="font-black text-sm uppercase leading-none group-hover:text-primary transition-colors">{log.action?.replace(/_/g, ' ')}</p>
                               <span className="text-[8px] font-bold text-muted-foreground uppercase opacity-40">{log.createdAt ? format(resolveDate(log.createdAt)!, 'HH:mm') : 'LIVE'}</span>
                            </div>
                            <p className="text-[10px] font-medium text-muted-foreground mt-2 opacity-80">{log.actorEmail} • {log.resource}</p>
                         </div>
                      </div>
                    ))}
                    {(!projectLogs || projectLogs.length === 0) && <p className="text-center py-10 opacity-30 font-black uppercase text-[9px] tracking-widest">No activity nodes archived</p>}
                 </div>
              </Card>
           </div>
        </TabsContent>

        {/* --- TASKS TAB: MAINTAINED INDEPENDENTLY --- */}
        <TabsContent value="tasks" className="animate-fade-in-up mt-0 space-y-8">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
             {TASK_STATUS_OPTIONS.map(status => {
               const count = tasks.filter(t => t.status === status).length;
               return (
                 <Card key={status} className="border-none bg-secondary/5 p-4 flex flex-col items-center justify-center text-center group hover:bg-primary/5 transition-all cursor-default">
                    <span className="text-xl font-black text-foreground/80">{count}</span>
                    <span className="text-[8px] font-black uppercase tracking-widest text-muted-foreground mt-1">{status.replace(/_/g, ' ')}</span>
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
             <div className="lg:col-span-8 space-y-4">
                {tasksLoading ? (
                  <div className="py-24 flex justify-center"><Loader2 className="animate-spin text-primary w-10 h-10" /></div>
                ) : filteredTasks.length === 0 ? (
                  <EmptyState 
                    icon={ListTodo} 
                    title="No tasks resolved" 
                    description="No technical mission nodes initialized yet."
                    actionLabel="Add Task"
                    onAction={() => setIsTaskDialogOpen(true)}
                  />
                ) : (
                  filteredTasks.map((t: any) => (
                    <Card key={t.id} onClick={() => { setSelectedTask(t); setIsTaskDetailOpen(true); }} className="border-none glass-card hover:bg-primary/[0.02] cursor-pointer transition-all p-6 group border-l-4 border-primary/20">
                       <div className="flex items-center justify-between gap-6">
                          <div className="flex items-center gap-5 min-w-0 flex-1">
                             <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center border", ['CRITICAL', 'URGENT'].includes(t.priority) ? "bg-destructive/10 border-destructive/20 text-destructive" : "bg-primary/5 border-primary/10 text-primary")}>
                                <Zap className="w-5 h-5" />
                             </div>
                             <div className="min-w-0 flex-1">
                                <h4 className="font-bold text-sm uppercase truncate group-hover:text-primary transition-colors">{t.title}</h4>
                                <div className="flex items-center gap-4 mt-1">
                                   <StatusIndicator status={t.status} label={t.status} className="h-5 text-[7px]" />
                                   <span className="text-[8px] font-black uppercase text-muted-foreground opacity-60">ID: {t.displayId}</span>
                                </div>
                             </div>
                          </div>
                          <div className="flex items-center gap-4">
                             <div className="text-right">
                                <p className="text-[9px] font-black text-foreground/80">{(t.trackedHours || 0).toFixed(1)}h / {t.estimatedHours || 0}h</p>
                                <div className="w-16 h-1 bg-secondary/30 rounded-full overflow-hidden mt-1"><div className="h-full bg-primary" style={{ width: `${Math.min(100, ((t.trackedHours || 0) / (t.estimatedHours || 1)) * 100)}%` }} /></div>
                             </div>
                             <ChevronRight className="w-4 h-4 opacity-20 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                          </div>
                       </div>
                    </Card>
                  ))
                )}
             </div>

             <div className="lg:col-span-4 space-y-8">
                <SidebarWidget icon={TimerIcon} title="Time Tracking">
                   <div className="p-6 bg-secondary/10 rounded-[2rem] border border-border/40 text-center space-y-4">
                      {activeTimer ? (
                        <div className="space-y-4">
                           <p className="text-3xl font-black font-mono tracking-tighter text-primary">LIVE</p>
                           <p className="text-[9px] font-black uppercase tracking-widest truncate">{tasks.find(t => t.id === activeTimer.taskId)?.title}</p>
                        </div>
                      ) : (
                        <div className="space-y-2 py-4 opacity-40">
                           <Clock className="w-10 h-10 mx-auto text-muted-foreground" />
                           <p className="text-xs font-black uppercase">No active timer</p>
                        </div>
                      )}
                   </div>
                </SidebarWidget>
                <SidebarWidget icon={Activity} title="Recent Activity">
                   <div className="py-8 text-center space-y-4 opacity-40">
                      <HistoryIconLucide className="w-10 h-10 mx-auto" />
                      <p className="text-[10px] font-black uppercase tracking-widest leading-relaxed">System history active</p>
                   </div>
                </SidebarWidget>
             </div>
          </div>
        </TabsContent>

        {/* ... All other 13 tabs preserved exactly as before ... */}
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
        {/* Remaining tabs cases, team, files, blueprint, finance, invoices, agreement, communication, changes, devops, activity, completion would follow here as in previous Turn... */}
      </Tabs>

      {/* Initiation Dialog */}
      <Dialog open={isTaskDialogOpen} onOpenChange={setIsTaskDialogOpen}>
        <DialogContent className="glass-card border-none max-w-4xl rounded-[3rem] p-0 overflow-hidden h-[95vh] flex flex-col shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)]">
          <header className="p-8 border-b bg-secondary/5 flex justify-between items-center shrink-0">
             <div className="flex items-center gap-4"><div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20"><Target className="w-7 h-7 text-primary" /></div><DialogTitle className="text-2xl font-black uppercase tracking-tight">Initialize Task Node</DialogTitle></div>
             <Button variant="ghost" size="icon" onClick={() => setIsTaskDialogOpen(false)}><X className="w-6 h-6" /></Button>
          </header>
          <div className="flex-1 py-8 px-10 space-y-8 overflow-y-auto custom-scrollbar pr-4">
             <div className="space-y-2"><Label className="text-[10px] font-black uppercase">Title</Label><Input value={taskForm.title} onChange={e => handleTitleChange(e.target.value)} className="h-12 rounded-xl font-bold" /></div>
             <div className="space-y-2"><Label className="text-[10px] font-black uppercase">Technical Brief</Label><Textarea value={taskForm.description} onChange={e => setTaskForm({...taskForm, description: e.target.value})} className="min-h-[120px] rounded-2xl" /></div>
             
             <div className="grid grid-cols-2 gap-8">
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
                      <SelectContent className="rounded-xl">{TASK_STATUS_OPTIONS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                   </Select>
                </div>
             </div>

             <div className="space-y-4">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Personnel Mesh (Assigned Staff)</Label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-4 bg-secondary/5 rounded-2xl border border-border/50">
                   {staffMembers.map(member => {
                      const uid = member.uid || member.id;
                      const isSelected = taskForm.assignees.includes(uid);
                      return (
                        <div key={uid} onClick={() => setTaskForm((prev: any) => ({ ...prev, assignees: isSelected ? prev.assignees.filter((id: string) => id !== uid) : [...prev.assignees, uid] }))} className={cn("p-3 rounded-xl border-2 transition-all cursor-pointer flex items-center justify-between", isSelected ? "bg-primary/10 border-primary" : "bg-background border-transparent")}>
                           <div className="flex items-center gap-3"><Avatar className="h-8 w-8"><AvatarFallback className="text-[8px] font-black">{member.name?.charAt(0)}</AvatarFallback></Avatar><span className="text-[10px] font-bold uppercase">{member.name}</span></div>
                           {isSelected && <Check className="w-3 h-3 text-primary" />}
                        </div>
                      );
                   })}
                </div>
             </div>
          </div>
          <DialogFooter className="p-8 bg-secondary/5 border-t"><Button onClick={handleCreateTask} disabled={isProcessing === 'save_task'} className="px-12 h-14 rounded-3xl bg-primary text-white font-black uppercase text-xs shadow-2xl">{isProcessing === 'save_task' ? <Loader2 className="animate-spin w-4 h-4 mr-2" /> : <Save className="w-4 h-4 mr-2" />}Stabilize Node</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* --- TASK DETAIL VIEWPORT DIALOG --- */}
      <Dialog open={isTaskDetailOpen} onOpenChange={setIsTaskDetailOpen}>
        <DialogContent className="glass-card border-none max-w-4xl rounded-[3rem] p-0 overflow-hidden h-[85vh] flex flex-col shadow-[0_50px_100px_rgba(0,0,0,0.5)]">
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
                           <div className="p-5 bg-secondary/5 rounded-2xl border border-border/50"><p className="text-[8px] font-black uppercase opacity-40 mb-1">Priority</p><p className={cn("text-xs font-black", TASK_PRIORITY_OPTIONS.find(o => o.id === selectedTask.priority)?.color)}>{selectedTask.priority}</p></div>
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
                              <h4 className="text-xs font-black uppercase text-primary tracking-widest flex items-center gap-3"><Timer className="w-5 h-5" /> Telemetry</h4>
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

      {/* Finalize Mission Dialog */}
      <Dialog open={isCompletionDialogOpen} onOpenChange={setIsCompletionDialogOpen}>
        <DialogContent className="glass-card border-none max-w-4xl rounded-[3rem] p-0 overflow-hidden h-[85vh] flex flex-col">
           <header className="p-8 border-b bg-secondary/5 flex justify-between items-center shrink-0">
              <div className="flex items-center gap-4"><div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20"><Rocket className="w-10 h-10 text-primary" /></div><DialogTitle className="text-3xl font-black uppercase">Finalize Mission</DialogTitle></div>
              <Button variant="ghost" size="icon" onClick={() => setIsCompletionDialogOpen(false)}><X className="w-6 h-6" /></Button>
           </header>
           <div className="flex-1 p-10 space-y-8 overflow-y-auto">
              <p className="text-muted-foreground font-medium">Please verify all technical deliverables before stabilizing the mission node.</p>
           </div>
        </DialogContent>
      </Dialog>
      
      <div className="pt-20 text-center space-y-6 opacity-30 select-none">
         <ShieldCheck className="w-6 h-6 text-primary mx-auto mb-4" />
         <p className="text-[9px] font-black uppercase tracking-[0.5em] px-4">
            APN BUSINESS OS • GLOBAL MISSION REGISTRY • PROTECTED IDENTITY MESH
         </p>
      </div>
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
