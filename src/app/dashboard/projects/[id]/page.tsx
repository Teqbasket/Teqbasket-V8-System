'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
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
  FileCheck,
  FileCode,
  FileEdit,
  FileSearch,
  FileText,
  Filter,
  Globe,
  Hammer,
  Headset,
  HelpCircle,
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
  PenTool,
  PhoneCall,
  HardDrive,
  Copy,
  Mountain,
  LogOut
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
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel
} from '@/components/ui/dropdown-menu';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, SelectGroup, SelectLabel } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Checkbox } from '@/components/ui/checkbox';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { EmptyState } from '@/components/shared/empty-state';
import { ProjectHealthIndicator } from '@/components/shared/project-health-indicator';
import { GlassCard } from '@/components/shared/glass';
import { cn } from '@/lib/utils';
import { format, isBefore, startOfToday, isToday, isTomorrow, endOfDay, differenceInDays, addDays } from 'date-fns';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { useAudio } from '@/hooks/use-audio';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { generateAPNId } from '@/lib/id-generator';
import { completeProjectNode, updateProjectNode, updateProjectOnboardingChecklist } from '@/app/actions/project-management';
import { createTaskNode, updateTaskNode, reviewTaskDecision } from '@/app/actions/task-management';
import { startTimer, pauseTimer, updateTimeManual } from '@/app/actions/time-tracking';
import { propagateMediaToRemote } from '@/app/actions/media-ops';
import { normalizeStorageUrl } from '@/lib/media-utils';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { stabilizeProjectCase } from '@/app/actions/project-history-ops';
import { useQueryMesh, useFetchMesh, useDocMesh } from '@/hooks/use-db-client';
import { usePresence } from '@/hooks/use-presence';

// --- REGISTRY CONSTANTS ---
const TASK_STATUS_OPTIONS = ['TODO', 'READY', 'IN_PROGRESS', 'BLOCKED', 'SUBMITTED', 'CHANGES_REQUESTED', 'APPROVED', 'DONE'];

const TASK_PRIORITY_OPTIONS = [
  { id: 'LOW', label: 'Low', color: 'text-blue-500' },
  { id: 'NORMAL', label: 'Normal', color: 'text-primary' },
  { id: 'HIGH', label: 'High', color: 'text-orange-500' },
  { id: 'URGENT', label: 'Urgent', color: 'text-destructive' },
  { id: 'CRITICAL', label: 'Critical', color: 'text-destructive' }
];

const LIFECYCLE_NODES = [
  'PLANNING', 'APPROVED', 'ACTIVE', 'DEVELOPMENT', 'TESTING', 
  'CLIENT_REVIEW', 'COMPLETED', 'PUBLISHED', 'ARCHIVED', 'ON_HOLD', 'CANCELLED'
];

/**
 * APN Project Command Center - STABILIZED v15.0
 * 
 * Clinical 15-node mission hub architecture.
 * Features: High-fidelity Overview dashboard, 14-stage Timeline stepper, 
 * and reference-grade intake engines for Tasks and Cases.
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
  const [hasMounted, setHasMounted] = useState(false);
  const [currentTime, setCurrentTime] = useState<string>('');

  useEffect(() => {
    setHasMounted(true);
    setCurrentTime(new Date().toLocaleTimeString());
    const interval = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString());
    }, 1000);
    return () => clearInterval(interval);
  }, []);
  
  // Task specific state
  const [taskSearchQuery, setTaskSearchQuery] = useState('');
  const [taskStatusFilter, setTaskStatusFilter] = useState('ALL');
  const [taskPriorityFilter, setTaskPriorityFilter] = useState('ALL');
  const [taskAssigneeFilter, setTaskAssigneeFilter] = useState('ALL');
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false);
  const [isTaskDetailOpen, setIsTaskDetailOpen] = useState(false);
  const [isCorrectionDialogOpen, setIsCorrectionDialogOpen] = useState(false);
  const [correctionForm, setCorrectionForm] = useState({ hours: '', reason: '' });
  
  const [tempChecklistItem, setTempChecklistItem] = useState('');
  const artifactInputRef = useRef<HTMLInputElement>(null);

  // Case specific state
  const [isCaseDialogOpen, setIsCaseDialogOpen] = useState(false);
  const [isCaseDetailOpen, setIsCaseDetailOpen] = useState(false);
  const [selectedCase, setSelectedCase] = useState<any>(null);
  const [caseForm, setCaseForm] = useState<any>({
    title: '', type: 'BUG_FIX', description: '', priority: 'NORMAL',
    reportedAt: format(new Date(), 'yyyy-MM-dd'), assignedStaff: [], status: 'OPEN',
    customerNotes: '', internalNotes: '', fixSummary: ''
  });

  // Completion & Registry State
  const [isCompletionDialogOpen, setIsCompletionDialogOpen] = useState(false);
  const [completionForm, setCompletionForm] = useState({ liveApplicationUrl: '' });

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

  // --- REGISTRY HANDSHAKE MESH ---
  const { data: tasks, loading: tasksLoading } = useQueryMesh<any>('tasks', tasksConstraints, 200, permissionsLoaded && !!id);
  const { data: staffMembers } = useQueryMesh<any>('staff_members', [where('isDeleted', '==', false)], 100, permissionsLoaded);
  const { data: cases } = useQueryMesh<any>(`projects/${id}/cases`, [where('isDeleted', '==', false), orderBy('reportedAt', 'desc')], 50, !!id);
  const { data: projectIncome } = useQueryMesh<any>('income', [where('projectId', '==', id)]);
  const { data: projectInvoices } = useQueryMesh<any>('invoices', [where('projectId', '==', id)]);
  const { data: agreements } = useQueryMesh<any>('agreements', [where('projectId', '==', id)]);
  const { data: projectLogs } = useQueryMesh<any>('auditLogs', [where('resourceId', '==', id), where('isDeleted', '==', false), orderBy('createdAt', 'desc')], 50, !!id);
  const { data: requirements } = useQueryMesh<any>('managed_content', [where('category', '==', 'REQUIREMENT'), where('status', '==', 'published')]);
  const { data: timeEntries } = useQueryMesh<any>('timeEntries', [where('projectId', '==', id), where('userId', '==', user?.uid || '')], 50, !!user && !!id);
  const { data: allProjects } = useFetchMesh<any>('projects', [], 100, permissionsLoaded && isStaffMember);
  const { data: clientsRegistry } = useFetchMesh<any>('clients', [], 100, permissionsLoaded && isStaffMember && hasMounted);
  const { data: services } = useQueryMesh<any>('managed_content', [where('category', '==', 'SERVICE')], 100);

  const activeTimer = useMemo(() => timeEntries.find(e => e.status === 'RUNNING' && e.type === 'TASK'), [timeEntries]);

  const [taskForm, setTaskForm] = useState<any>({ 
    title: '', description: '', priority: 'NORMAL', status: 'TODO', assignees: [], projectId: id,
    clientId: '', systemId: 'CORE', checklist: [], attachments: [], estimatedHours: '', startDate: '', dueDate: ''
  });

  const handleProjectSelect = (projId: string) => {
    const proj = allProjects.find((p: any) => p.id === projId) || project;
    if (proj) setTaskForm(prev => ({ ...prev, projectId: projId, clientId: proj.clientId }));
  };

  const handleClientSelect = (clientId: string) => setTaskForm(prev => ({ ...prev, clientId, projectId: '' }));

  const handleTitleChange = (title: string) => {
    setTaskForm((prev: any) => ({ ...prev, title }));
  };

  const handleAddChecklistItem = () => {
    if (!tempChecklistItem.trim()) return;
    const newItem = { id: Math.random().toString(36).slice(2), label: tempChecklistItem.trim(), completed: false };
    setTaskForm(prev => ({ ...prev, checklist: [...(prev.checklist || []), newItem] }));
    setTempChecklistItem('');
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || !user) return;
    setIsProcessing('uploading_attachment');
    const currentAttachments = [...(taskForm.attachments || [])];
    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        if (file.size > 100 * 1024 * 1024) { toast({ variant: "destructive", title: "Scale Violation", description: `${file.name} exceeds 100MB.` }); continue; }
        const formData = new FormData();
        formData.append('file', file);
        const result = await propagateMediaToRemote(formData, 'MEDIA');
        if (result.success && result.url) {
          currentAttachments.push({ id: Math.random().toString(36).slice(2), fileName: file.name, url: result.url, size: file.size, mimeType: file.type, uploadedBy: user.uid, uploadedAt: new Date().toISOString() });
        }
      }
      setTaskForm(prev => ({ ...prev, attachments: currentAttachments }));
      toast({ title: "Attachments Stabilized" });
    } finally { setIsProcessing(false); }
  };

  const handleSave = async () => {
    if (!user || !taskForm.projectId) return;
    setIsProcessing('save');
    try {
      const projectNode = allProjects.find(p => p.id === taskForm.projectId) || project;
      const result = await createTaskNode({ ...taskForm, clientId: projectNode?.clientId || taskForm.clientId });
      if (result.success) { 
        toast({ title: "Task Initialized" }); 
        setIsTaskDialogOpen(false); 
      }
    } finally { setIsProcessing(false); }
  };

  const handleSaveCase = async () => {
    if (!user || !id) return;
    setIsProcessing('save_case');
    try {
      const result = await stabilizeProjectCase(id, { ...caseForm, projectId: id, clientId: project?.clientId });
      if (result.success) { 
        toast({ title: "Case Stabilized" }); 
        setIsCaseDialogOpen(false); 
      }
    } finally { setIsProcessing(false); }
  };

  const handleStartTimer = async (taskId: string) => {
    if (!user) return;
    setIsProcessing(`timer-${taskId}`);
    try { await startTimer(user.uid, taskId, id); toast({ title: "Timer Started" }); } finally { setIsProcessing(false); }
  };

  const handlePauseTimer = async (taskId: string) => {
    if (!user) return;
    setIsProcessing(`timer-${taskId}`);
    try { await pauseTimer(user.uid, taskId); toast({ title: "Timer Paused" }); } finally { setIsProcessing(false); }
  };

  const handleCorrection = async () => {
    if (!user || !selectedTask) return;
    setIsProcessing('correction');
    try {
      const res = await updateTimeManual(user.uid, `manual-corr-${Date.now()}`, parseFloat(correctionForm.hours) * 3600, correctionForm.reason);
      if (res.success) { 
        toast({ title: "Time Corrected" }); 
        setIsCorrectionDialogOpen(false); 
      }
    } finally { setIsProcessing(false); }
  };

  const handleReviewDecision = async (taskId: string, decision: 'approve' | 'request_changes', feedback: string) => {
    setIsProcessing(taskId);
    try { const res = await reviewTaskDecision(taskId, decision, feedback); if (res.success) toast({ title: "Decision Stabilized" }); } finally { setIsProcessing(false); }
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
    tasks.forEach(t => { if (['IN_PROGRESS', 'TODO', 'READY'].includes(t.status)) { t.assignees?.forEach((uid: string) => { mesh[uid] = (mesh[uid] || 0) + 1; }); } });
    return mesh;
  }, [tasks]);

  const toggleStaffMember = (uid: string) => {
    setTaskForm((prev: any) => {
      const current = prev.assignees || [];
      const updated = current.includes(uid) ? current.filter(id => id !== uid) : [...current, uid];
      return { ...prev, assignees: updated };
    });
  };

  if (projectLoading || !permissionsLoaded) return <div className="flex justify-center p-24"><Loader2 className="animate-spin text-primary w-12 h-12" /></div>;

  if (!project) return <div className="min-h-screen flex items-center justify-center p-6"><EmptyState icon={SearchX} title="Node Not Resolved" description="Registry node not found." actionLabel="Return to Desk" onAction={() => router.push('/dashboard/projects')} /></div>;

  return (
    <div className="space-y-6 pb-24 animate-fade-in-up">
      <div className="space-y-4">
        <nav className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
          <Link href="/dashboard/projects" className="hover:text-primary transition-colors">Projects</Link>
          <ChevronRight className="w-3 h-3" />
          <span className="text-primary">{project?.displayId}</span>
        </nav>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
           <div><h1 className="text-4xl font-black tracking-tighter text-gradient leading-[0.9] uppercase font-headline">{project?.title}</h1><p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60">Mission Control Hub</p></div>
           <div className="flex items-center gap-3">
              <Button variant="outline" className="rounded-xl gap-2 font-black uppercase text-[10px] h-11 border-border/50"><Edit3 className="w-4 h-4" /> Edit</Button>
              <Button onClick={() => setIsTaskDialogOpen(true)} className="rounded-xl gap-2 font-black uppercase text-[10px] h-11 bg-primary text-white shadow-xl"><Plus className="w-4 h-4" /> Add Task</Button>
              <DropdownMenu>
                 <DropdownMenuTrigger asChild><Button variant="outline" className="rounded-xl h-11 px-4 border-border/50 font-black uppercase text-[10px] tracking-widest gap-2">More <ChevronDown className="w-4 h-4" /></Button></DropdownMenuTrigger>
                 <DropdownMenuContent className="w-56 glass-card p-2 rounded-2xl">
                    <DropdownMenuItem onClick={() => setIsCompletionDialogOpen(true)} className="rounded-xl gap-3 font-bold text-xs"><Rocket className="w-4 h-4" /> Finalize Mission</DropdownMenuItem>
                    <DropdownMenuItem asChild className="rounded-xl gap-3 font-bold text-xs"><Link href={`/dashboard/projects/${id}/report`}><FileText className="w-4 h-4" /> Completion Report</Link></DropdownMenuItem>
                 </DropdownMenuContent>
              </DropdownMenu>
           </div>
        </div>
      </div>

      <Card className="border-none glass-card shadow-2xl overflow-hidden rounded-[2.5rem]">
        <CardContent className="p-6">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-6 items-center">
            <div className="space-y-1.5"><Label className="text-[8px] font-black opacity-40 uppercase">Entity</Label><div className="flex items-center gap-2"><Building2 className="w-4 h-4 text-primary" /><p className="text-xs font-bold truncate">{client?.company || project?.clientName}</p></div></div>
            <div className="space-y-1.5"><Label className="text-[8px] font-black opacity-40 uppercase">Status</Label><StatusIndicator status={project?.status} label={project?.status} className="h-6" /></div>
            <div className="space-y-1.5"><Label className="text-[8px] font-black opacity-40 uppercase">Priority</Label><Badge variant={project?.priority === 'CRITICAL' ? 'destructive' : 'secondary'} className="h-6 font-black text-[9px] px-3">{project?.priority}</Badge></div>
            <div className="space-y-1.5"><Label className="text-[8px] font-black opacity-40 uppercase">Progress</Label><div className="flex flex-col gap-1"><p className="text-xs font-black leading-none">{calculatedProgress}%</p><Progress value={calculatedProgress} className="h-1" /></div></div>
            <div className="space-y-1.5"><Label className="text-[8px] font-black opacity-40 uppercase">Terminus</Label><div className="flex items-center gap-2"><Calendar className="w-4 h-4 text-primary" /><p className="text-xs font-bold">{project?.targetDate ? format(resolveDate(project.targetDate)!, 'MMM dd, yyyy') : 'TBD'}</p></div></div>
            <div className="space-y-1.5 col-span-2"><Label className="text-[8px] font-black opacity-40 uppercase">Assigned Team</Label><div className="flex items-center gap-3"><div className="flex -space-x-2">{projectMembers.slice(0, 4).map((member: any) => (<Avatar key={member.id} className="h-8 w-8 border-2 border-background shadow-lg"><AvatarFallback className="text-[7px] font-bold bg-primary/10 text-primary">{member.name?.charAt(0)}</AvatarFallback></Avatar>))}</div>{projectMembers.length > 4 && <span className="text-[9px] font-black opacity-40">+{projectMembers.length - 4} more</span>}</div></div>
          </div>
        </CardContent>
      </Card>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="bg-secondary/30 p-1 rounded-2xl border border-border/40 backdrop-blur-sm h-auto inline-flex flex-wrap overflow-x-auto no-scrollbar mb-8">
           {[ { id: 'overview', label: 'Overview' }, { id: 'timeline', label: 'Timeline' }, { id: 'tasks', label: 'Tasks' }, { id: 'cases', label: 'Cases' }, { id: 'team', label: 'Team' }, { id: 'files', label: 'Files' }, { id: 'blueprint', label: 'Blueprint' }, { id: 'finance', label: 'Finance', permission: APN_PERMISSIONS.FINANCE_READ }, { id: 'invoices', label: 'Invoices' }, { id: 'agreement', label: 'Agreement' }, { id: 'communication', label: 'Communication' }, { id: 'changes', label: 'Changes' }, { id: 'devops', label: 'DevOps' }, { id: 'activity', label: 'Activity' }, { id: 'completion', label: 'Completion' }, ].filter(tab => !tab.permission || hasPermission(tab.permission)).map(tab => (
             <TabsTrigger key={tab.id} value={tab.id} className="px-6 py-2.5 rounded-xl font-bold transition-all text-[11px] uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:text-primary">{tab.label}</TabsTrigger>
           ))}
        </TabsList>

        <TabsContent value="overview" className="animate-fade-in-up mt-0 space-y-8">
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {/* Mission Progress Card */}
              <GlassCard className="p-8 flex flex-col items-center text-center space-y-6">
                <div className="w-full flex justify-between items-center mb-2">
                  <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Mission Progress</h3>
                </div>
                <div className="relative w-32 h-32 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-secondary/20" />
                    <circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="8" fill="transparent" strokeDasharray="282.7" strokeDashoffset={282.7 - (282.7 * calculatedProgress) / 100} className="text-primary transition-all duration-1000 ease-out" />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl font-black tracking-tighter">{calculatedProgress}%</span>
                  </div>
                </div>
                <div className="w-full space-y-4">
                  <div className="flex justify-between items-center bg-green-500/10 p-3 rounded-xl border border-green-500/20">
                    <span className="text-[10px] font-black text-green-700 uppercase tracking-widest flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" /> On Track</span>
                    <Badge variant="success" className="text-[7px] h-5 px-2">PUBLIC</Badge>
                  </div>
                  <div className="p-4 bg-primary/5 rounded-[1.5rem] border border-primary/10 flex justify-between items-center">
                    <div className="flex items-center gap-2"><ShieldCheck className="w-3.5 h-3.5 text-primary" /><div className="text-left"><p className="text-[9px] font-black text-primary uppercase leading-none">Node Health: Stable</p></div></div>
                    <div className="text-right"><p className="text-[8px] font-mono font-bold">{currentTime}</p></div>
                  </div>
                </div>
              </GlassCard>

              {/* Activity Card */}
              <Card className="border-none glass-card p-10 flex flex-col h-full rounded-[3rem]">
                <div className="flex justify-between items-center mb-8">
                  <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary flex items-center gap-3"><HistoryIcon className="w-5 h-5 text-primary" /> Recent Activity</h3>
                </div>
                <div className="space-y-4 flex-1">
                  {projectLogs.slice(0, 4).map(log => (
                    <div key={log.id} className="flex gap-3">
                      <div className="w-1 h-8 bg-primary/20 rounded-full" />
                      <div>
                        <p className="text-[9px] font-black uppercase leading-none">{log.action?.replace(/_/g, ' ')}</p>
                        <p className="text-[8px] font-bold text-muted-foreground mt-1">{format(resolveDate(log.createdAt) || new Date(), 'HH:mm')}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

              {/* Finance Card Placeholder */}
              <Card className="border-none glass-card p-10 flex flex-col h-full rounded-[3rem]">
                <div className="flex justify-between items-center mb-10">
                  <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary flex items-center gap-3"><DollarSign className="w-5 h-5 text-primary" /> Capital Status</h3>
                </div>
                <div className="space-y-10 flex-1">
                  <div className="grid grid-cols-1 gap-6">
                    <div className="p-6 bg-secondary/5 rounded-3xl border border-border/50 shadow-inner">
                      <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest mb-1">Total Invoiced</p>
                      <p className="text-3xl font-black tracking-tighter">${projectInvoices.reduce((acc, curr) => acc + (curr.total || 0), 0).toLocaleString()}</p>
                    </div>
                  </div>
                </div>
              </Card>

              {/* Upcoming Milestone Placeholder */}
              <Card className="border-none glass-card p-10 flex flex-col h-full rounded-[3rem]">
                <div className="flex justify-between items-center mb-8">
                  <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary flex items-center gap-3"><Calendar className="w-5 h-5 text-primary" /> Upcoming</h3>
                </div>
                <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6">
                  <Mountain className="w-16 h-16 text-primary/10" />
                  <p className="text-xs font-medium text-muted-foreground">No upcoming milestones.</p>
                </div>
              </Card>
           </div>
        </TabsContent>

        <TabsContent value="timeline" className="animate-fade-in-up mt-0 space-y-12">
           <Card className="border-none glass-card p-10 rounded-[3rem]">
              <header className="flex justify-between items-center mb-12">
                 <div className="flex items-center gap-4">
                    <Workflow className="w-6 h-6 text-primary" />
                    <h3 className="text-2xl font-black uppercase tracking-tight leading-none">Project Lifecycle</h3>
                 </div>
              </header>
              <div className="relative pt-10 pb-20">
                 <div className="absolute top-[68px] left-[5%] right-[5%] h-1 bg-border/20 z-0 rounded-full" />
                 <div className="relative z-10 flex overflow-x-auto no-scrollbar justify-between px-2 gap-8">
                    {LIFECYCLE_NODES.map((node, i) => (
                      <div key={node} className="flex flex-col items-center gap-5 shrink-0">
                         <div className={cn(
                           "w-14 h-14 rounded-[1.2rem] flex items-center justify-center border-4 transition-all",
                           project.status === node ? "bg-primary border-background text-white shadow-2xl scale-125 z-20" : "bg-background border-border/50 text-muted-foreground opacity-40"
                         )}>
                            <span className="text-xs font-black">{i + 1}</span>
                         </div>
                         <p className="text-[9px] font-black uppercase tracking-widest">{node.replace(/_/g, ' ')}</p>
                      </div>
                    ))}
                 </div>
              </div>
           </Card>

           <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <Card className="border-none glass-card p-8">
                 <h3 className="text-xl font-black uppercase flex items-center gap-4 mb-8"><Clock className="w-6 h-6 text-primary" /> Reminder Mesh</h3>
                 <div className="space-y-4">
                    {['14 Days Before', '7 Days Before', '3 Days Before', '1 Day Before', 'DUE DATE'].map((label, i) => (
                      <div key={i} className="flex items-center justify-between p-4 bg-secondary/5 rounded-2xl">
                        <span className="text-[10px] font-black uppercase tracking-widest">{label}</span>
                        <Badge variant="secondary" className="text-[7px]">CONFIGURABLE</Badge>
                      </div>
                    ))}
                 </div>
              </Card>
              <Card className="border-none glass-card p-8">
                 <h3 className="text-xl font-black uppercase flex items-center gap-4 mb-8"><Flag className="w-6 h-6 text-primary" /> Milestones</h3>
                 <EmptyState icon={Mountain} title="No Milestones" description="Registry node empty." className="border-none p-0" />
              </Card>
           </div>
        </TabsContent>

        <TabsContent value="tasks" className="animate-fade-in-up mt-0 space-y-8">
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {tasksLoading ? (
                <div className="col-span-full py-24 flex justify-center"><Loader2 className="animate-spin text-primary w-10 h-10" /></div>
              ) : tasks.length === 0 ? (
                <div className="col-span-full"><EmptyState icon={ListTodo} title="No tasks" description="Initialize project items." /></div>
              ) : (
                tasks.map(task => (
                  <Card key={task.id} className="border-none glass-card p-6 border-l-4 border-primary/20 hover:border-primary transition-all cursor-pointer" onClick={() => { setSelectedTask(task); setIsTaskDetailOpen(true); }}>
                     <div className="flex justify-between items-start mb-6">
                        <Badge variant="outline" className="font-mono text-[8px]">{task.displayId}</Badge>
                        <StatusIndicator status={task.status} label={task.status} />
                     </div>
                     <h4 className="text-lg font-black uppercase truncate">{task.title}</h4>
                     <div className="mt-6 pt-6 border-t border-border/10 flex items-center justify-between">
                        <span className="text-[8px] font-black uppercase text-muted-foreground">Due: {task.dueDate || 'TBD'}</span>
                        <ChevronRight className="w-4 h-4 opacity-40" />
                     </div>
                  </Card>
                ))
              )}
           </div>
        </TabsContent>

        <TabsContent value="cases" className="animate-fade-in-up mt-0 space-y-8">
          <div className="flex justify-between items-center px-4">
             <h3 className="text-2xl font-black uppercase">Case Registry</h3>
             <Button onClick={() => setIsCaseDialogOpen(true)} className="rounded-xl h-11 bg-primary text-white uppercase text-[10px] font-black shadow-xl"><Plus className="w-4 h-4" /> Initialize Case</Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
             {cases.length === 0 ? <div className="col-span-full"><EmptyState icon={Target} title="Registry Quiescent" description="No discovery incidents resolved." /></div> : cases.map(c => (
               <Card key={c.id} className="border-none glass-card p-8 group hover:border-primary/40 transition-all cursor-pointer shadow-xl" onClick={() => { setSelectedCase(c); setIsCaseDetailOpen(true); }}>
                  <div className="flex justify-between items-start mb-8">
                     <p className="text-[10px] font-black text-primary uppercase">{c.displayId}</p>
                     <StatusIndicator status={c.status} label={c.status} />
                  </div>
                  <h4 className="text-xl font-black uppercase leading-tight truncate">{c.title}</h4>
               </Card>
             ))}
          </div>
        </TabsContent>

        <TabsContent value="finance" className="animate-fade-in-up mt-0 space-y-8">
           <Card className="border-none glass-card p-10">
              <h3 className="text-2xl font-black uppercase mb-10 flex items-center gap-4"><Banknote className="w-6 h-6 text-primary" /> Project Economics</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                 <div className="p-8 bg-secondary/5 rounded-[2rem] border border-border/50">
                    <p className="text-[10px] font-black uppercase opacity-40 mb-2">Revenue Node</p>
                    <p className="text-3xl font-black">${projectIncome.reduce((acc, curr) => acc + (curr.amount || 0), 0).toLocaleString()}</p>
                 </div>
                 <div className="p-8 bg-secondary/5 rounded-[2rem] border border-border/50">
                    <p className="text-[10px] font-black uppercase opacity-40 mb-2">Cost Projection</p>
                    <p className="text-3xl font-black">${project.cost?.toLocaleString() || '0'}</p>
                 </div>
                 <div className="p-8 bg-primary/5 rounded-[2rem] border border-primary/20">
                    <p className="text-[10px] font-black uppercase text-primary mb-2">Budget Mesh</p>
                    <p className="text-3xl font-black text-primary">${project.budget?.toLocaleString() || '0'}</p>
                 </div>
              </div>
           </Card>
        </TabsContent>
      </Tabs>

      {/* --- INTAKE DIALOGS --- */}
      <Dialog open={isTaskDialogOpen} onOpenChange={setIsTaskDialogOpen}>
        <DialogContent className="glass-card border-none max-w-5xl rounded-[3rem] p-0 overflow-hidden h-[90vh] flex flex-col shadow-3xl">
          <header className="p-8 md:p-12 border-b bg-secondary/5 flex justify-between items-center shrink-0">
             <div className="space-y-3 flex-1">
                <div className="flex items-center gap-3"><Target className="w-6 h-6 text-primary" /><span className="text-[10px] font-black uppercase text-primary">Workflow Info</span></div>
                <div className="flex items-center gap-4"><DialogTitle className="text-4xl font-black tracking-tight uppercase leading-none">Create New Task</DialogTitle></div>
             </div>
             <Button variant="ghost" size="icon" onClick={() => setIsTaskDialogOpen(false)} className="rounded-xl h-12 w-12"><X className="w-6 h-6" /></Button>
          </header>
          <div className="flex-1 overflow-y-auto p-8 md:p-12 space-y-16 custom-scrollbar pr-4 bg-background">
             <div className="space-y-8">
                <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-foreground/60 ml-1">Task Designation (Title)</Label><Input placeholder="Enter task title..." value={taskForm.title} onChange={e => handleTitleChange(e.target.value)} className="h-14 text-lg font-bold rounded-xl" /></div>
                <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-foreground/60 ml-1">Technical Narrative (Description)</Label><Textarea placeholder="Describe the task scope..." value={taskForm.description} onChange={e => setTaskForm({...taskForm, description: e.target.value})} className="min-h-[180px] rounded-2xl p-8" /></div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-foreground/60 ml-1">Entity Hub (Client)</Label><Select value={taskForm.clientId} onValueChange={handleClientSelect}><SelectTrigger className="h-12 rounded-xl"><SelectValue placeholder="Select Client" /></SelectTrigger><SelectContent className="rounded-xl">{clientsRegistry.map(c => <SelectItem key={c.id} value={c.id}>{c.company?.toUpperCase()}</SelectItem>)}</SelectContent></Select></div>
                   <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-foreground/60 ml-1">Production Mission (Project)</Label><Select value={taskForm.projectId} onValueChange={handleProjectSelect}><SelectTrigger className="h-12 rounded-xl"><SelectValue placeholder="Select Project" /></SelectTrigger><SelectContent className="rounded-xl">{allProjects.map(p => <SelectItem key={p.id} value={p.id}>{p.title?.toUpperCase()}</SelectItem>)}</SelectContent></Select></div>
                </div>
             </div>
          </div>
          <DialogFooter className="p-8 border-t bg-secondary/5 shrink-0"><Button variant="ghost" onClick={() => setIsTaskDialogOpen(false)} className="rounded-xl h-12 px-8">Abort</Button><Button onClick={handleSave} disabled={isProcessing === 'save'} className="px-12 shadow-3xl h-14 rounded-2xl bg-primary text-white font-black uppercase text-xs">{isProcessing === 'save' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4 mr-2" />} Stabilize Node</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isCaseDialogOpen} onOpenChange={setIsCaseDialogOpen}>
        <DialogContent className="glass-card border-none max-w-5xl rounded-[3rem] p-0 overflow-hidden h-[90vh] flex flex-col shadow-3xl">
          <header className="p-8 md:p-12 border-b bg-secondary/5 flex justify-between items-center shrink-0"><div className="space-y-1"><Badge variant="outline" className="uppercase font-black text-primary">CASE INTAKE</Badge><DialogTitle className="text-3xl font-black uppercase">Create New Case</DialogTitle></div><Button variant="ghost" size="icon" onClick={() => setIsCaseDialogOpen(false)}><X className="w-6 h-6" /></Button></header>
          <div className="flex-1 overflow-y-auto p-12 space-y-10 custom-scrollbar"><div className="space-y-6"><Label className="text-[10px] font-black uppercase text-primary">Case Title</Label><Input value={caseForm.title} onChange={e => setCaseForm({...caseForm, title: e.target.value})} className="h-14 text-xl font-bold" /></div><div className="space-y-6"><Label className="text-[10px] font-black uppercase text-primary">Narrative</Label><Textarea value={caseForm.description} onChange={e => setCaseForm({...caseForm, description: e.target.value})} className="min-h-[150px]" /></div></div>
          <DialogFooter className="p-8 border-t bg-secondary/5"><Button variant="ghost" onClick={() => setIsCaseDialogOpen(false)}>Abort</Button><Button onClick={handleSaveCase} disabled={isProcessing === 'save_case'} className="px-12 h-14 rounded-2xl bg-primary text-white font-black uppercase text-xs shadow-3xl">{isProcessing === 'save_case' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Stabilize Case</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isCompletionDialogOpen} onOpenChange={setIsCompletionDialogOpen}>
        <DialogContent className="glass-card border-none max-md rounded-[2.5rem] p-12 text-center shadow-3xl">
           <DialogHeader className="space-y-6"><div className="w-20 h-20 bg-primary/10 rounded-[3rem] flex items-center justify-center border border-primary/20 mx-auto shadow-inner"><Rocket className="w-12 h-12 text-primary animate-pulse" /></div><div className="space-y-2"><DialogTitle className="text-4xl font-black uppercase tracking-tighter">Mission Terminus</DialogTitle><DialogDescription className="text-center font-medium">Execute the final stabilization protocol.</DialogDescription></div></DialogHeader>
           <div className="py-8 space-y-6"><div className="p-8 bg-primary/5 rounded-[2.5rem] border border-primary/20 flex flex-col items-center gap-6"><div className="space-y-2"><Label className="text-[10px] font-black uppercase text-primary">Final Production URL</Label><Input placeholder="https://..." className="h-12 text-center rounded-xl bg-background font-bold text-primary" value={completionForm.liveApplicationUrl || ''} onChange={e => setCompletionForm({...completionForm, liveApplicationUrl: e.target.value})} /></div></div></div>
           <DialogFooter className="gap-3"><Button variant="ghost" onClick={() => setIsCompletionDialogOpen(false)} className="flex-1">Abort</Button><Button onClick={() => completeProjectNode(id, completionForm.liveApplicationUrl).then(() => { toast({ title: "Mission Stabilized" }); setIsCompletionDialogOpen(false); })} disabled={!completionForm.liveApplicationUrl} className="flex-1 shadow-3xl bg-primary text-white rounded-xl h-14 font-black uppercase text-xs tracking-widest">Confirm Stabilization</Button></DialogFooter>
        </DialogContent>
      </Dialog>
      
      <div className="pt-20 text-center space-y-6 opacity-30 select-none border-t border-border/20">
         <ShieldCheck className="w-6 h-6 text-primary mx-auto mb-4" />
         <p className="text-[9px] font-black uppercase tracking-[0.5em] px-4">APN BUSINESS OS • GLOBAL MISSION REGISTRY • PROTECTED IDENTITY MESH</p>
      </div>
    </div>
  );
}

function StatusIndicator({ status, label, className }: { status: string, label: string, className?: string }) {
  return (<Badge variant="outline" className={cn("gap-1.5 px-3 py-1 font-black text-[8px] uppercase tracking-widest bg-secondary/10", className)}><div className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />{label}</Badge>);
}
