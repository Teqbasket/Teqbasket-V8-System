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
  { id: 'URGENT', label: 'Urgent', color: 'bg-destructive text-white', icon: Zap },
  { id: 'HIGH', label: 'High', color: 'bg-orange-500 text-white', icon: Target },
  { id: 'MEDIUM', label: 'Medium', color: 'bg-green-600 text-white', icon: Layers },
  { id: 'LOW', label: 'Low', color: 'bg-secondary text-muted-foreground', icon: Circle }
];

const LIFECYCLE_NODES = [
  'PLANNING', 'APPROVED', 'TEAM_ASSIGNMENT', 'READINESS', 'ACTIVE', 
  'DEVELOPMENT', 'TESTING', 'CLIENT_REVIEW', 'COMPLETED', 'PUBLISHED',
  'ARCHIVED', 'ON_HOLD', 'CANCELLED'
];

/**
 * APN Project Command Center - STABILIZED v11.1
 * 
 * Orchestrates a unified command mesh for the entire project production lifecycle.
 * FIXED: LinkIcon ReferenceError and toggleStaffMember missing definition.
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

  const resolveDateValue = (val: any) => {
    return resolveDate(val);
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

  const activeTimer = useMemo(() => 
    timeEntries.find(e => e.status === 'RUNNING' && e.type === 'TASK'),
    [timeEntries]
  );

  const serviceNode = useMemo(() => 
    services.find((s: any) => s.id === project?.serviceId),
    [services, project?.serviceId]
  );

  const [taskForm, setTaskForm] = useState<any>({ 
    title: '', 
    description: '', 
    priority: 'NORMAL', 
    status: 'TODO', 
    assignees: [], 
    projectId: id,
    projectArea: '',
    startDate: '',
    dueDate: '',
    estimatedHours: '',
    dependencies: [] as string[],
    checklist: [] as string[],
    attachments: [] as any[]
  });

  const [currentChecklistItem, setCurrentChecklistItem] = useState('');
  const attachmentInputRef = useRef<HTMLInputElement>(null);

  // Default assignees to project team
  useEffect(() => {
    if (project?.team && taskForm.assignees.length === 0) {
      setTaskForm((prev: any) => ({ ...prev, assignees: project.team }));
    }
  }, [project?.team]);

  const filteredTasks = useMemo(() => {
    return tasks.filter(t => {
      const matchesSearch = t.title.toLowerCase().includes(taskSearchQuery.toLowerCase()) || 
                          t.displayId?.toLowerCase().includes(taskSearchQuery.toLowerCase());
      const matchesStatus = taskStatusFilter === 'ALL' || t.status === taskStatusFilter;
      const matchesPriority = taskPriorityFilter === 'ALL' || t.priority === taskPriorityFilter;
      const matchesAssignee = taskAssigneeFilter === 'ALL' || t.assignees?.includes(taskAssigneeFilter);
      return matchesSearch && matchesStatus && matchesPriority && matchesAssignee;
    });
  }, [tasks, taskSearchQuery, taskStatusFilter, taskPriorityFilter, taskAssigneeFilter]);

  const handleCreateTask = async () => {
    if (!user || !id) return;
    setIsProcessing('save_task');
    try {
      const checklist = taskForm.checklist.map((label: string) => ({
        id: Math.random().toString(36).slice(2),
        label,
        completed: false
      }));

      const res = await createTaskNode({ 
        ...taskForm, 
        projectId: id, 
        clientName: client?.company || project?.clientName,
        clientId: project?.clientId,
        checklist
      });
      if (res.success) { 
        toast({ title: "Task Initialized" }); 
        setIsTaskDialogOpen(false); 
        setTaskForm({ title: '', description: '', priority: 'NORMAL', status: 'TODO', assignees: project?.team || [], projectId: id, checklist: [], attachments: [], dependencies: [] });
      }
    } finally { setIsProcessing(false); }
  };

  const handleAddChecklistItem = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && currentChecklistItem.trim()) {
      e.preventDefault();
      setTaskForm((prev: any) => ({
        ...prev,
        checklist: [...(prev.checklist || []), currentChecklistItem.trim()]
      }));
      setCurrentChecklistItem('');
    }
  };

  const handleAttachmentUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    
    setIsProcessing('uploading');
    const formData = new FormData();
    formData.append('file', file);
    
    try {
      const result = await propagateMediaToRemote(formData, 'MEDIA');
      if (result.success && result.url) {
        setTaskForm((prev: any) => ({
          ...prev,
          attachments: [...(prev.attachments || []), { name: file.name, url: result.url, size: file.size }]
        }));
        toast({ title: "Artifact Stabilized" });
      }
    } finally {
      setIsProcessing(false);
    }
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

  const toggleStaffMember = (uid: string) => {
    setTaskForm((prev: any) => {
      const current = prev.assignees || [];
      const updated = current.includes(uid) 
        ? current.filter((id: string) => id !== uid) 
        : [...current, uid];
      return { ...prev, assignees: updated };
    });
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

  const nextMilestone = useMemo(() => {
    const pending = tasks
      .filter((t: any) => t.status !== 'DONE' && t.status !== 'APPROVED' && t.dueDate)
      .sort((a: any, b: any) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
    return pending[0] || null;
  }, [tasks]);

  const handleTitleChange = (title: string) => {
    setTaskForm((prev: any) => ({ ...prev, title }));
  };

  if (projectLoading || !permissionsLoaded) {
    return <div className="flex justify-center p-24"><Loader2 className="animate-spin text-primary w-12 h-12" /></div>;
  }

  if (!project) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <EmptyState icon={FileSearch} title="Node Not Resolved" description="The requested project registry entry does not exist or has been clinically purged." actionLabel="Return to Project Desk" onAction={() => router.push('/dashboard/projects')} />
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

        {/* --- TASKS TAB --- */}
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
                    description="This project doesn't have any tasks yet. Initialize a task to begin tracking technical progress."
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
                            isUrgent ? "border-l-4 border-destructive" : "border-l-4 border-primary/20"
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
                                 <ChevronRight className="w-4 h-4 opacity-20 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                              </div>
                           </div>
                        </Card>
                       );
                    })}
                  </div>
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
                        <div className="space-y-4 py-4 opacity-40">
                           <Clock className="w-10 h-10 mx-auto text-muted-foreground" />
                           <p className="text-xs font-black uppercase">No timer running</p>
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

                <SidebarWidget icon={Activity} title="Recent Activity">
                   <div className="py-8 text-center space-y-4 opacity-40">
                      <Activity className="w-10 h-10 mx-auto opacity-40" />
                      <p className="text-[10px] font-black uppercase tracking-widest">No activity logged</p>
                   </div>
                </SidebarWidget>
             </div>
          </div>
        </TabsContent>

        {/* --- OVERVIEW TAB --- */}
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

           {/* Deadline Reminder Schedule Reference */}
           <div className="space-y-6 pt-12">
              <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-3"><Bell className="w-6 h-6 text-primary" /> Deadline Reminder Schedule</h3>
              <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
                 {[
                   { threshold: 14, label: '14 Days' },
                   { threshold: 7, label: '7 Days' },
                   { threshold: 3, label: '3 Days' },
                   { threshold: 1, label: '1 Day' },
                   { threshold: 0, label: 'Due Date' },
                   { threshold: -1, label: 'Overdue' }
                 ].map((milestone) => {
                    const now = new Date();
                    const target = resolveDate(project.targetDate);
                    const triggerDate = target ? addDays(target, -milestone.threshold) : null;
                    const isComplete = triggerDate && isBefore(triggerDate, now);
                    const isActive = target && milestone.threshold === 0 && isToday(target);
                    const isOverdue = target && milestone.threshold === -1 && isBefore(target, startOfToday());

                    return (
                      <div key={milestone.label} className={cn(
                        "p-6 rounded-[2.5rem] border-2 flex flex-col items-center justify-center text-center gap-4 transition-all duration-500",
                        isOverdue ? "bg-destructive/10 border-destructive shadow-2xl animate-pulse" :
                        isActive ? "bg-primary/10 border-primary shadow-xl" :
                        isComplete ? "bg-green-500/5 border-green-500/20 opacity-60" : "bg-secondary/5 border-transparent opacity-40"
                      )}>
                         <div className={cn(
                           "w-10 h-10 rounded-2xl flex items-center justify-center",
                           isOverdue ? "bg-destructive text-white" : isActive ? "bg-primary text-white" : isComplete ? "bg-green-500 text-white" : "bg-muted text-muted-foreground"
                         )}>
                            {isComplete ? <CheckCircle2 className="w-5 h-5" /> : <Clock className="w-5 h-5" />}
                         </div>
                         <div>
                            <p className="text-[10px] font-black uppercase tracking-widest">{milestone.label}</p>
                            <p className="text-[8px] font-bold opacity-60 mt-1 uppercase">Automated</p>
                         </div>
                      </div>
                    );
                 })}
              </div>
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
                                <p className="font-bold text-sm truncate max-w-xs">{doc.title}</p>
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
           {versions.length === 0 ? <EmptyState icon={HistoryIcon} title="No snapshots resolved" description="No technical snapshots have been archived for this mission." /> : 
            <div className="space-y-4">
               {versions.map((v: any) => (
                 <Card key={v.id} className="border-none glass-card p-6 flex items-center justify-between group hover:border-primary/20 transition-all">
                    <div className="flex items-center gap-6">
                       <div className="w-12 h-12 bg-primary/5 rounded-2xl flex items-center justify-center border border-primary/10"><HistoryIcon className="w-6 h-6 text-primary" /></div>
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
              <h3 className="text-2xl font-black uppercase mb-10">Registry Audit Log</h3>
              <div className="space-y-8">
                 {(projectLogs || []).map((log: any) => (
                   <div key={log.id} className="flex gap-6 group">
                      <div className="w-10 h-10 bg-primary/5 rounded-xl border border-primary/10 flex items-center justify-center shrink-0 shadow-inner"><Activity className="w-5 h-5 text-primary" /></div>
                      <div className="flex-1 min-w-0">
                         <div className="flex justify-between items-start">
                            <p className="font-black text-sm uppercase leading-none">{log.action?.replace(/_/g, ' ')}</p>
                            <span className="text-[8px] font-bold text-muted-foreground uppercase opacity-60">{log.createdAt ? format(resolveDate(log.createdAt)!, 'HH:mm:ss') : 'LIVE'}</span>
                         </div>
                         <p className="text-xs font-medium text-muted-foreground mt-2 opacity-80">{log.actorEmail}</p>
                      </div>
                   </div>
                 ))}
              </div>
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

      <Dialog open={isTaskDialogOpen} onOpenChange={setIsTaskDialogOpen}>
        <DialogContent className="glass-card border-none max-w-4xl rounded-[3rem] p-0 overflow-hidden h-[95vh] flex flex-col shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)]">
          <header className="p-8 border-b bg-background flex justify-between items-center shrink-0">
             <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center border border-primary/20">
                   <Target className="w-6 h-6 text-primary" />
                </div>
                <div>
                   <DialogTitle className="text-2xl font-black uppercase tracking-tight">Create New Task</DialogTitle>
                   <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest mt-1">Add a new task to {project.title}.</p>
                </div>
             </div>
             <Button variant="ghost" size="icon" onClick={() => setIsTaskDialogOpen(false)} className="rounded-xl h-10 w-10"><X className="w-6 h-6" /></Button>
          </header>

          <div className="flex-1 overflow-y-auto custom-scrollbar p-6 md:p-10 space-y-10">
            <div className="p-6 bg-primary/5 rounded-[1.5rem] border border-primary/20 flex gap-4 animate-fade-in-up">
               <Info className="w-5 h-5 text-primary shrink-0 mt-0.5" />
               <p className="text-[10px] font-bold text-muted-foreground leading-relaxed uppercase tracking-wider">
                  After creation, the task detail page will provide timer, comments / task chat, submission report and review flow.
               </p>
            </div>

            <div className="space-y-8">
               <div className="flex items-center gap-3">
                  <LayoutGrid className="w-4 h-4 text-primary" />
                  <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-foreground">Task Information</h3>
               </div>
               
               <div className="space-y-6">
                  <div className="space-y-2">
                     <Label className="text-[9px] font-black uppercase text-muted-foreground ml-1">Task ID (Auto-generated) <Info className="inline w-3 h-3 ml-1" /></Label>
                     <div className="flex items-center gap-3">
                        <Input value={`APN-TSK-${new Date().getFullYear()}-${Math.floor(Math.random()*900000+100000)}-000${tasks.length+1}`} disabled className="h-12 bg-secondary/10 border-border/50 font-mono text-xs" />
                        <Button variant="secondary" className="h-12 px-6 rounded-xl font-black text-[9px] uppercase tracking-widest">Preview</Button>
                     </div>
                  </div>

                  <div className="space-y-2">
                     <Label className="text-[9px] font-black uppercase text-primary ml-1">Task Title <span className="text-destructive">*</span></Label>
                     <Input 
                      placeholder="Enter a clear and concise task title" 
                      value={taskForm.title} 
                      onChange={e => handleTitleChange(e.target.value.slice(0, 100))} 
                      className="h-14 text-sm font-bold rounded-2xl bg-secondary/5" 
                     />
                     <p className="text-right text-[8px] font-black text-muted-foreground opacity-40 uppercase">{taskForm.title.length} / 100</p>
                  </div>

                  <div className="space-y-2">
                     <Label className="text-[9px] font-black uppercase text-primary ml-1">Description <span className="text-destructive">*</span></Label>
                     <div className="rounded-[2rem] border-2 border-border/40 overflow-hidden bg-secondary/5 focus-within:border-primary/40 transition-all">
                        <div className="p-3 bg-background border-b flex items-center gap-3">
                           <Select defaultValue="normal">
                              <SelectTrigger className="h-8 w-28 border-none bg-transparent shadow-none text-[9px] font-black uppercase"><SelectValue /></SelectTrigger>
                              <SelectContent className="rounded-xl"><SelectItem value="normal">Normal</SelectItem><SelectItem value="heading">Heading</SelectItem></SelectContent>
                           </Select>
                           <div className="h-4 w-px bg-border/40 mx-2" />
                           <Button variant="ghost" size="icon" className="h-8 w-8"><Bold className="w-4 h-4" /></Button>
                           <Button variant="ghost" size="icon" className="h-8 w-8"><Italic className="w-4 h-4" /></Button>
                           <Button variant="ghost" size="icon" className="h-8 w-8"><Underline className="w-4 h-4" /></Button>
                           <Button variant="ghost" size="icon" className="h-8 w-8"><List className="w-4 h-4" /></Button>
                           <Button variant="ghost" size="icon" className="h-8 w-8"><LinkIcon className="w-4 h-4" /></Button>
                        </div>
                        <Textarea 
                          placeholder="Provide detailed description, scope, requirements and acceptance notes..." 
                          className="min-h-[150px] border-none bg-transparent focus-visible:ring-0 p-6 text-sm"
                          value={taskForm.description}
                          onChange={e => setTaskForm({...taskForm, description: e.target.value.slice(0, 2500)})}
                        />
                     </div>
                     <p className="text-right text-[8px] font-black text-muted-foreground opacity-40 uppercase">{taskForm.description.length} / 2,500</p>
                  </div>
               </div>
            </div>

            <div className="space-y-8 pt-6 border-t border-border/10">
               <div className="flex items-center gap-3">
                  <Target className="w-4 h-4 text-primary" />
                  <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-foreground">Linkage & Scope</h3>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                     <Label className="text-[9px] font-black uppercase text-muted-foreground ml-1">Client <Info className="inline w-3 h-3 ml-1 opacity-40" /></Label>
                     <div className="h-12 bg-secondary/10 border border-border/50 rounded-2xl flex items-center px-5 gap-3 opacity-60">
                        <Building2 className="w-4 h-4 text-muted-foreground" />
                        <span className="text-xs font-bold">{client?.company || project.clientName}</span>
                     </div>
                  </div>
                  <div className="space-y-2">
                     <Label className="text-[9px] font-black uppercase text-muted-foreground ml-1">Project <Info className="inline w-3 h-3 ml-1 opacity-40" /></Label>
                     <div className="h-12 bg-secondary/10 border border-border/50 rounded-2xl flex items-center px-5 gap-3 opacity-60">
                        <Briefcase className="w-4 h-4 text-muted-foreground" />
                        <span className="text-xs font-bold">{project.title}</span>
                     </div>
                  </div>
               </div>

               <div className="space-y-2">
                  <Label className="text-[9px] font-black uppercase text-primary ml-1">Project Area / Portal / System <span className="text-destructive">*</span> <Info className="inline w-3 h-3 ml-1 opacity-40" /></Label>
                  <Select value={taskForm.projectArea} onValueChange={v => setTaskForm({...taskForm, projectArea: v})}>
                     <SelectTrigger className="h-12 rounded-xl bg-secondary/10 border-border/50 shadow-inner">
                        <div className="flex items-center gap-3">
                           <LayoutGrid className="w-4 h-4 text-muted-foreground opacity-40" />
                           <SelectValue placeholder="Select project area, portal or system" />
                        </div>
                     </SelectTrigger>
                     <SelectContent className="rounded-xl">
                        <SelectItem value="GENERAL">General Project Registry</SelectItem>
                        <SelectItem value="INFRA">Infrastructure & Deployment</SelectItem>
                        <SelectItem value="FRONT">Frontend / User Portal</SelectItem>
                        <SelectItem value="BACK">Backend Logic Mesh</SelectItem>
                        <SelectItem value="DATA">Database Architecture</SelectItem>
                     </SelectContent>
                  </Select>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
                  <div className="md:col-span-7 space-y-3">
                     <Label className="text-[9px] font-black uppercase text-muted-foreground ml-1">Assignees <Info className="inline w-3 h-3 ml-1 opacity-40" /></Label>
                     <div className="grid grid-cols-1 gap-2 p-4 bg-secondary/5 rounded-2xl border border-border/50 max-h-48 overflow-y-auto custom-scrollbar">
                        {projectMembers.map(member => {
                          const uid = member.uid || member.id;
                          const isSelected = taskForm.assignees.includes(uid);
                          return (
                           <div 
                             key={uid} 
                             onClick={() => toggleStaffMember(uid)} 
                             className={cn(
                               "flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer group", 
                               isSelected ? "bg-primary/5 border-primary" : "border-transparent hover:bg-background"
                             )}
                          >
                            <div className="flex items-center gap-3">
                               <Avatar className="h-8 w-8 border border-border/50">
                                  <AvatarFallback className="text-[8px] font-black">{member.name?.charAt(0)}</AvatarFallback>
                               </Avatar>
                               <div className="min-w-0">
                                  <p className="text-[10px] font-black uppercase truncate">{member.name}</p>
                                  <p className="text-[8px] font-black uppercase text-muted-foreground tracking-widest">{member.description}</p>
                               </div>
                            </div>
                            <Checkbox checked={isSelected || false} onCheckedChange={() => toggleStaffMember(uid)} />
                          </div>
                          );
                        })}
                     </div>
                  </div>
                  <div className="md:col-span-5">
                     <Card className="border-none bg-green-500/5 border border-green-500/20 p-5 rounded-3xl space-y-4">
                        <div className="flex items-center justify-between">
                           <div className="flex items-center gap-3">
                              <TrendingUp className="w-4 h-4 text-green-600" />
                              <span className="text-[9px] font-black uppercase tracking-widest text-green-800">Workload</span>
                           </div>
                           <CheckCircle2 className="w-4 h-4 text-green-600" />
                        </div>
                        <div className="space-y-1">
                           <p className="text-xs font-black text-green-800 uppercase">No workload issues.</p>
                           <p className="text-[8px] font-bold text-green-600/80 uppercase">Assignees are within acceptable overhead.</p>
                        </div>
                     </Card>
                  </div>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
                  <div className="space-y-4">
                     <Label className="text-[9px] font-black uppercase text-primary ml-1">Priority <span className="text-destructive">*</span></Label>
                     <div className="flex bg-secondary/20 p-1.5 rounded-2xl border border-border/50 gap-1.5">
                        {TASK_PRIORITY_OPTIONS.map(opt => (
                          <button
                            key={opt.id}
                            onClick={() => setTaskForm({...taskForm, priority: opt.id})}
                            className={cn(
                              "flex-1 h-9 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all",
                              taskForm.priority === opt.id ? opt.color + " shadow-lg scale-105" : "text-muted-foreground hover:bg-secondary/40"
                            )}
                          >
                             {opt.label}
                          </button>
                        ))}
                     </div>
                  </div>
                  <div className="space-y-4">
                     <Label className="text-[9px] font-black uppercase text-primary ml-1">Status <span className="text-destructive">*</span></Label>
                     <Select value={taskForm.status} onValueChange={v => setTaskForm({...taskForm, status: v})}>
                        <SelectTrigger className="h-12 rounded-xl bg-secondary/10 border-border/50"><SelectValue /></SelectTrigger>
                        <SelectContent className="rounded-xl">{TASK_STATUS_OPTIONS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                     </Select>
                  </div>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
                  <div className="space-y-2">
                     <Label className="text-[9px] font-black uppercase text-primary ml-1">Start Date <span className="text-destructive">*</span></Label>
                     <div className="relative">
                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground opacity-40" />
                        <Input type="date" value={taskForm.startDate} onChange={e => setTaskForm({...taskForm, startDate: e.target.value})} className="pl-10 h-12 rounded-xl" />
                     </div>
                  </div>
                  <div className="space-y-2">
                     <Label className="text-[9px] font-black uppercase text-primary ml-1">Due Date <span className="text-destructive">*</span></Label>
                     <div className="relative">
                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground opacity-40" />
                        <Input type="date" value={taskForm.dueDate} onChange={e => setTaskForm({...taskForm, dueDate: e.target.value})} className="pl-10 h-12 rounded-xl" />
                     </div>
                  </div>
                  <div className="space-y-2">
                     <Label className="text-[9px] font-black uppercase text-primary ml-1">Estimated Hours <span className="text-destructive">*</span></Label>
                     <div className="relative">
                        <TimerIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground opacity-40" />
                        <Input type="number" placeholder="0.0" value={taskForm.estimatedHours} onChange={e => setTaskForm({...taskForm, estimatedHours: e.target.value})} className="pl-10 h-12 rounded-xl font-bold" />
                     </div>
                  </div>
               </div>

               <div className="space-y-6">
                  <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-foreground flex items-center gap-2">
                     <ListTodo className="w-4 h-4 text-primary" /> Checklist
                  </h3>
                  <div className="relative group">
                     <Square className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground opacity-40" />
                     <Input 
                        placeholder="Add checklist item and press Enter..." 
                        className="h-14 pl-12 pr-14 rounded-2xl bg-secondary/10 font-medium"
                        value={currentChecklistItem}
                        onChange={e => setCurrentChecklistItem(e.target.value)}
                        onKeyDown={handleAddChecklistItem}
                     />
                     <Button type="button" onClick={() => handleAddChecklistItem({ key: 'Enter', preventDefault: () => {} } as any)} variant="ghost" size="icon" className="absolute right-2 top-1/2 -translate-y-1/2 h-10 w-10 text-primary opacity-40 group-hover:opacity-100 transition-opacity">
                        <Plus className="w-5 h-5" />
                     </Button>
                  </div>
                  <div className="space-y-2 px-2">
                     {taskForm.checklist?.map((label: string, i: number) => (
                       <div key={i} className="flex items-center gap-3 p-3 bg-secondary/5 rounded-xl border animate-fade-in-up">
                          <Circle className="w-3.5 h-3.5 opacity-20" />
                          <span className="text-xs font-bold uppercase truncate flex-1">{label}</span>
                          <button onClick={() => setTaskForm((prev: any) => ({ ...prev, checklist: prev.checklist.filter((_: any, idx: number) => idx !== i) }))} className="text-destructive opacity-40 hover:opacity-100 transition-opacity"><Trash2 className="w-3.5 h-3.5" /></button>
                       </div>
                     ))}
                  </div>
               </div>

               <div className="space-y-6">
                  <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-foreground flex items-center gap-2">
                     <Paperclip className="w-4 h-4 text-primary" /> File Attachments
                  </h3>
                  <div 
                    onClick={() => attachmentInputRef.current?.click()}
                    className="p-12 border-2 border-dashed border-border/50 rounded-[3rem] bg-secondary/5 text-center space-y-6 group hover:border-primary/40 transition-all duration-500 cursor-pointer relative overflow-hidden"
                  >
                    {isProcessing === 'uploading' && (
                      <div className="absolute inset-0 bg-background/60 backdrop-blur-sm flex flex-col items-center justify-center gap-4 z-20">
                         <Loader2 className="w-12 h-12 animate-spin text-primary" />
                         <p className="text-[10px] font-black uppercase tracking-widest">Propagating Binary Node...</p>
                      </div>
                    )}
                    <div className="w-16 h-16 bg-background rounded-full flex items-center justify-center mx-auto shadow-xl group-hover:scale-110 group-hover:text-primary transition-all duration-500 border border-border/50">
                       <Upload className="w-6 h-6 text-muted-foreground opacity-60" />
                    </div>
                    <div className="space-y-1">
                       <p className="text-xs font-black uppercase tracking-widest text-foreground">Drag & drop files here, or click to <span className="text-primary underline">browse</span></p>
                       <p className="text-[9px] font-bold text-muted-foreground uppercase opacity-40 tracking-[0.15em]">Max: 100 MB per file. Allowed: PDF, DOCX, XLSX, PPTX, PNG, JPG, ZIP</p>
                    </div>
                    <input type="file" ref={attachmentInputRef} className="hidden" multiple onChange={handleAttachmentUpload} />
                  </div>
               </div>
            </div>

            {/* SECTION 3: RECORD & WORKFLOW */}
            <div className="space-y-8 pt-10 border-t border-border/20">
               <div className="flex items-center gap-3">
                  <ShieldCheck className="w-4 h-4 text-primary" />
                  <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-foreground">Record & Workflow</h3>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                     <Label className="text-[9px] font-black uppercase text-muted-foreground ml-1">Creator <Info className="inline w-3 h-3 ml-1 opacity-40" /></Label>
                     <div className="h-12 bg-secondary/10 border border-border/50 rounded-2xl flex items-center px-5 gap-3 opacity-60">
                        <User className="w-4 h-4 text-muted-foreground" />
                        <span className="text-xs font-bold">Current User (Auto)</span>
                     </div>
                  </div>
                  <div className="space-y-2">
                     <Label className="text-[9px] font-black uppercase text-muted-foreground ml-1">Review State <Info className="inline w-3 h-3 ml-1 opacity-40" /></Label>
                     <div className="h-12 bg-secondary/10 border border-border/50 rounded-2xl flex items-center px-5 gap-3 opacity-60">
                        <Lock className="w-4 h-4 text-muted-foreground" />
                        <span className="text-xs font-bold">Controlled by Review Workflow</span>
                     </div>
                  </div>
               </div>

               <div className="p-8 bg-green-500/5 rounded-[2.5rem] border-2 border-green-500/20 space-y-6">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-4">
                       <ShieldCheck className="w-6 h-6 text-green-600" />
                       <p className="text-xl font-black uppercase tracking-tight text-green-800">Permission Constraints</p>
                    </div>
                    <Badge variant="success" className="font-black text-[8px] h-6 px-3">ENFORCED</Badge>
                  </div>
                  <ul className="space-y-3 list-disc list-inside text-xs font-bold text-green-700/80 leading-relaxed pl-2 uppercase tracking-tighter">
                     <li>Create tasks: Project Member or Higher.</li>
                     <li>Assign tasks: To Project Team by default, or to authorized users with <span className="underline">Assign Override</span> permission.</li>
                     <li>Edit review state: Not allowed here. Review state is controlled by the project's review workflow.</li>
                     <li>Inherit linkage: The task will be created under {project.clientName} - {project.title}.</li>
                  </ul>
               </div>
            </div>
          </div>

          <DialogFooter className="p-8 border-t bg-background flex flex-col sm:flex-row gap-4 shrink-0">
             <Button variant="outline" onClick={() => setIsTaskDialogOpen(false)} className="h-14 px-12 rounded-2xl font-black uppercase text-xs tracking-widest border-border/50 flex-1 sm:flex-none">CANCEL</Button>
             <Button onClick={handleCreateTask} disabled={isProcessing !== false || !taskForm.title || !taskForm.startDate || !taskForm.dueDate} className="h-14 px-16 rounded-[2rem] bg-primary text-white font-black uppercase text-sm tracking-widest shadow-[0_20px_50px_rgba(var(--primary),0.3)] flex-1 sm:flex-none gap-3">
                {isProcessing === 'save_task' ? <Loader2 className="animate-spin w-4 h-4" /> : <CheckCircle2 className="w-5 h-5" />}
                SAVE TASK
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Completion Protocol Dialog */}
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
         <p className="text-[9px] font-black uppercase tracking-[0.5em] px-4 leading-loose">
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
