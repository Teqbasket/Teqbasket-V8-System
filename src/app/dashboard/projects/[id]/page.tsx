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
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  ClipboardList,
  Clock,
  Code,
  Cpu,
  CreditCard,
  Download,
  DollarSign,
  Edit3, 
  ExternalLink,
  Eye,
  EyeOff,
  FileCheck,
  FileCode,
  FileEdit,
  FileSearch,
  FileText,
  Filter,
  Globe,
  HelpCircle,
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
  Search,
  SearchCode,
  Send,
  SendHorizontal,
  Settings,
  Settings2,
  ShieldCheck,
  Smartphone,
  ShoppingCart,
  Star,
  StopCircle,
  Target as TargetIcon, 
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
  Terminal,
  Workflow,
  ListTodo,
  Flag,
  Check,
  Hash,
  Type,
  Link as LinkIcon,
  Mountain,
  LogOut,
  HardDrive,
  ListPlus,
  Headset,
  SearchX,
  List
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
import { GlassCard } from '@/components/shared/glass';
import { cn } from '@/lib/utils';
import { format, isBefore, startOfToday, isToday, isTomorrow, endOfDay, addDays } from 'date-fns';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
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
  'PLANNING', 'APPROVED', 'TEAM_ASSIGNMENT', 'READINESS', 'ACTIVE', 
  'DEVELOPMENT', 'TESTING', 'CLIENT_REVIEW', 'COMPLETED', 'PUBLISHED',
  'ARCHIVED', 'ON_HOLD', 'CANCELLED'
];

/**
 * APN Project Command Center - ARCHITECTURE STABILIZED v21.0
 * 
 * Clinical 15-node mission hub architecture.
 * Fully synchronized with live Firestore listeners and high-fidelity designs.
 */
export default function ProjectDetailNode() {
  const params = useParams();
  const id = params?.id as string;
  const router = useRouter();
  const { user } = useUser();
  const { toast } = useToast();
  const { profile, hasPermission, isLoaded: permissionsLoaded } = usePermissions();

  const [activeTab, setActiveTab] = useState('overview');
  const [isProcessing, setIsProcessing] = useState<string | boolean>(false);
  const [hasMounted, setHasMounted] = useState(false);
  const [currentTime, setCurrentTime] = useState<string>('');
  const [viewMode, setViewMode] = useState<'BOARD' | 'LIST'>('BOARD');

  useEffect(() => {
    setHasMounted(true);
    setCurrentTime(new Date().toLocaleTimeString());
    const interval = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString());
    }, 1000);
    return () => clearInterval(interval);
  }, []);
  
  // --- STATE MESH ---
  const [taskSearchQuery, setTaskSearchQuery] = useState('');
  const [taskStatusFilter, setTaskStatusFilter] = useState('ALL');
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false);
  const [isTaskDetailOpen, setIsTaskDetailOpen] = useState(false);
  const [isCorrectionDialogOpen, setIsCorrectionDialogOpen] = useState(false);
  const [correctionForm, setCorrectionForm] = useState({ hours: '', reason: '' });
  const [tempChecklistItem, setTempChecklistItem] = useState('');
  const artifactInputRef = useRef<HTMLInputElement>(null);

  const [isCaseDialogOpen, setIsCaseDialogOpen] = useState(false);
  const [selectedCase, setSelectedCase] = useState<any>(null);
  const [caseForm, setCaseForm] = useState<any>({
    title: '', type: 'BUG', description: '', priority: 'NORMAL',
    reportedAt: format(new Date(), 'yyyy-MM-dd'), assignedStaff: [], status: 'OPEN',
    internalNotes: '', resolution: '', billingType: 'WARRANTY'
  });

  const [isCompletionDialogOpen, setIsCompletionDialogOpen] = useState(false);
  const [completionForm, setCompletionForm] = useState({ liveApplicationUrl: '' });

  // Data Mesh Synchronization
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
  const { data: projectLogs } = useQueryMesh<any>('auditLogs', [where('resourceId', '==', id), where('isDeleted', '==', false), orderBy('createdAt', 'desc')], 50, !!id);
  const { data: documents } = useQueryMesh<any>('documents', [where('projectId', '==', id), where('isDeleted', '==', false)]);
  const { data: agreements } = useQueryMesh<any>('agreements', [where('projectId', '==', id), where('isDeleted', '==', false)]);
  const { data: versions } = useQueryMesh<any>(`projects/${id}/versions`, [where('isDeleted', '==', false), orderBy('capturedAt', 'desc')]);
  const { data: domains } = useQueryMesh<any>('domains', [where('projectId', '==', id), where('isDeleted', '==', false)]);

  const { data: clientsRegistry } = useFetchMesh<any>('clients', [], 100, isStaffMember && hasMounted);
  const { data: allProjects } = useFetchMesh<any>('projects', [], 100, isStaffMember && hasMounted);

  const [taskForm, setTaskForm] = useState<any>({ 
    title: '', description: '', priority: 'NORMAL', status: 'TODO', assignees: [], projectId: id,
    clientId: '', systemId: 'CORE', checklist: [], attachments: [], estimatedHours: '', startDate: '', dueDate: ''
  });

  // --- TECHNICAL HANDLERS ---
  const handleProjectSelect = (projId: string) => {
    const proj = allProjects.find((p: any) => p.id === projId) || project;
    if (proj) setTaskForm((prev: any) => ({ ...prev, projectId: projId, clientId: proj.clientId }));
  };

  const handleClientSelect = (clientId: string) => setTaskForm((prev: any) => ({ ...prev, clientId, projectId: '' }));

  const handleSaveTask = async () => {
    if (!user || !taskForm.projectId) return;
    setIsProcessing('save');
    try {
      const proj = allProjects.find(p => p.id === taskForm.projectId) || project;
      const result = await createTaskNode({ ...taskForm, clientId: proj?.clientId || taskForm.clientId });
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
      if (result.success) { toast({ title: "Case Stabilized" }); setIsCaseDialogOpen(false); }
    } finally { setIsProcessing(false); }
  };

  const handleFinalizeCompletion = async () => {
    if (!id || !completionForm.liveApplicationUrl) return;
    setIsProcessing('complete');
    try {
      const res = await completeProjectNode(id, completionForm.liveApplicationUrl);
      if (res.success) { toast({ title: "Mission Stabilized" }); setIsCompletionDialogOpen(false); }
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

  if (projectLoading || !permissionsLoaded) return <div className="flex justify-center p-24"><Loader2 className="animate-spin text-primary w-12 h-12" /></div>;
  if (!project) return <div className="min-h-screen flex items-center justify-center p-6"><EmptyState icon={SearchX} title="Node Not Resolved" description="Registry node not found." actionLabel="Return to Desk" onAction={() => router.push('/dashboard/projects')} /></div>;

  return (
    <div className="space-y-6 pb-24 animate-fade-in-up">
      {/* HEADER RIBBON */}
      <div className="space-y-4">
        <nav className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
          <Link href="/dashboard/projects" className="hover:text-primary transition-colors">Projects</Link>
          <ChevronRight className="w-3 h-3" />
          <span className="text-primary">{project?.displayId}</span>
        </nav>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
           <div>
              <h1 className="text-4xl font-black tracking-tighter text-gradient leading-[0.9] uppercase font-headline">
                {project?.title}
              </h1>
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60">Mission Control Hub</p>
           </div>
           <div className="flex items-center gap-3">
              <Button onClick={() => { setTaskForm({...taskForm, status: 'TODO', priority: 'NORMAL', assignees: []}); setIsTaskDialogOpen(true); }} className="rounded-xl gap-2 font-black uppercase text-[10px] h-11 bg-primary text-white shadow-xl">
                 <Plus className="w-4 h-4" /> Add Task
              </Button>
              <DropdownMenu>
                 <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="rounded-xl h-11 px-4 border-border/50 font-black uppercase text-[10px] tracking-widest gap-2">
                       More <ChevronDown className="w-4 h-4" />
                    </Button>
                 </DropdownMenuTrigger>
                 <DropdownMenuContent className="w-56 glass-card p-2 rounded-2xl">
                    <DropdownMenuItem onClick={() => setIsCompletionDialogOpen(true)} className="rounded-xl gap-3 font-bold text-xs">
                       <Rocket className="w-4 h-4" /> Finalize Mission
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild className="rounded-xl gap-3 font-bold text-xs">
                       <Link href={`/dashboard/projects/${id}/report`}><FileText className="w-4 h-4" /> Completion Report</Link>
                    </DropdownMenuItem>
                 </DropdownMenuContent>
              </DropdownMenu>
           </div>
        </div>
      </div>

      {/* QUICK TELEMETRY BAR */}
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

      {/* 15-NODE NAVIGATION MESH */}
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
             { id: 'completion', label: 'Completion' }
           ].filter(tab => !tab.permission || hasPermission(tab.permission as any)).map(tab => (
             <TabsTrigger key={tab.id} value={tab.id} className="px-6 py-2.5 rounded-xl font-bold transition-all text-[11px] uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:text-primary">{tab.label}</TabsTrigger>
           ))}
        </TabsList>

        {/* --- 01. OVERVIEW HUB --- */}
        <TabsContent value="overview" className="animate-fade-in-up mt-0 space-y-8">
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {/* MISSION PROGRESS */}
              <GlassCard className="p-8 flex flex-col items-center text-center space-y-6 rounded-[3rem]">
                <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Mission Progress</h3>
                <div className="relative w-32 h-32 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-secondary/20" />
                    <circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="8" fill="transparent" strokeDasharray="282.7" strokeDashoffset={282.7 - (282.7 * calculatedProgress) / 100} className="text-primary transition-all duration-1000 ease-out" />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center"><span className="text-3xl font-black tracking-tighter">{calculatedProgress}%</span></div>
                </div>
                <div className="w-full space-y-4">
                  <div className="flex justify-between items-center bg-green-500/10 p-3 rounded-xl border border-green-500/20"><span className="text-[10px] font-black text-green-700 uppercase tracking-widest flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" /> ON TRACK</span><Badge variant="success" className="text-[7px] h-5 px-2">PUBLIC</Badge></div>
                </div>
              </GlassCard>

              {/* CAPITAL STATUS */}
              <Card className="border-none glass-card p-10 flex flex-col h-full rounded-[3rem] space-y-6">
                <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary flex items-center gap-3"><DollarSign className="w-5 h-5 text-primary" /> Capital Status</h3>
                <div className="flex-1 flex flex-col justify-center gap-6">
                   <div className="flex justify-between items-end"><p className="text-[9px] font-black uppercase opacity-40">Settled Ratio</p><span className="text-xs font-black">75%</span></div>
                   <Progress value={75} className="h-1.5" />
                   <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 bg-secondary/5 rounded-2xl border border-border/50"><p className="text-[8px] font-black opacity-40 uppercase">Billed</p><p className="text-lg font-black">${projectInvoices.reduce((acc, curr) => acc + (curr.total || 0), 0).toLocaleString()}</p></div>
                      <div className="p-4 bg-primary/5 rounded-2xl border border-primary/20"><p className="text-[8px] font-black text-primary uppercase">Paid</p><p className="text-lg font-black text-primary">${projectInvoices.reduce((acc, curr) => acc + (curr.amountPaid || 0), 0).toLocaleString()}</p></div>
                   </div>
                </div>
              </Card>

              {/* ARTIFACT REGISTRY */}
              <Card className="border-none glass-card p-10 flex flex-col h-full rounded-[3rem]">
                <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary flex items-center gap-3 mb-8"><FileText className="w-5 h-5 text-primary" /> Artifact Registry</h3>
                <div className="space-y-3">
                   {documents.slice(0, 3).map(doc => (
                     <div key={doc.id} className="flex items-center gap-3 p-3 bg-secondary/5 rounded-xl border border-border/50"><FileCheck className="w-4 h-4 text-primary" /><p className="text-[10px] font-bold uppercase truncate">{doc.title}</p></div>
                   ))}
                   {documents.length === 0 && <EmptyState icon={FileSearch} title="Empty" description="No artifacts yet." className="p-4" />}
                </div>
              </Card>

              {/* ACTIVATION READINESS */}
              <Card className="border-none glass-card p-10 flex flex-col h-full rounded-[3rem]">
                <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary flex items-center gap-3 mb-8"><ShieldCheck className="w-5 h-5 text-primary" /> Readiness</h3>
                <div className="space-y-2 flex-1">
                   {Object.entries(project.onboardingChecklist || {}).map(([key, val]) => (
                     <div key={key} className="flex items-center justify-between p-2 rounded-lg bg-secondary/5 border border-transparent">
                        <span className="text-[9px] font-black uppercase tracking-tighter opacity-60">{key.replace(/_/g, ' ')}</span>
                        {val === 'COMPLETED' ? <CheckCircle2 className="w-3.5 h-3.5 text-green-500" /> : <div className="w-3 h-3 rounded-full border-2 border-border" />}
                     </div>
                   ))}
                </div>
              </Card>
           </div>
        </TabsContent>

        {/* --- 02. TIMELINE HUB --- */}
        <TabsContent value="timeline" className="animate-fade-in-up mt-0 space-y-12">
           <Card className="border-none glass-card p-10 rounded-[3rem]">
              <header className="flex justify-between items-center mb-12">
                 <div className="flex items-center gap-4"><Workflow className="w-6 h-6 text-primary" /><h3 className="text-2xl font-black uppercase tracking-tight leading-none">Project Lifecycle</h3></div>
              </header>
              <div className="relative pt-10 pb-20">
                 <div className="absolute top-[68px] left-[5%] right-[5%] h-1 bg-border/20 z-0 rounded-full" />
                 <div className="relative z-10 flex overflow-x-auto no-scrollbar justify-between px-2 gap-8">
                    {LIFECYCLE_NODES.map((node, i) => (
                      <div key={node} className="flex flex-col items-center gap-5 shrink-0">
                         <div className={cn("w-14 h-14 rounded-[1.2rem] flex items-center justify-center border-4 transition-all", project.status === node ? "bg-primary border-background text-white shadow-2xl scale-125 z-20" : "bg-background border-border/50 text-muted-foreground opacity-40")}>
                            <span className="text-xs font-black">{i + 1}</span>
                         </div>
                         <p className="text-[9px] font-black uppercase tracking-widest">{node.replace(/_/g, ' ')}</p>
                      </div>
                    ))}
                 </div>
              </div>
           </Card>

           <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-8 space-y-8">
                 <Card className="border-none glass-card p-10 rounded-[3rem] h-[400px] flex flex-col items-center justify-center space-y-8">
                    <div className="w-32 h-32 bg-primary/10 rounded-[3rem] flex items-center justify-center border-4 border-dashed border-primary/20"><Calendar className="w-12 h-12 text-primary opacity-30" /></div>
                    <div className="text-center space-y-2"><h4 className="text-2xl font-black uppercase">Schedule Ledger</h4><p className="text-sm font-medium text-muted-foreground">No milestones established for current mission node.</p></div>
                    <Button variant="outline" className="rounded-2xl h-12 px-10 font-black uppercase text-[10px] tracking-widest border-primary/20 text-primary">+ ADD MILESTONE</Button>
                 </Card>
              </div>
              <div className="lg:col-span-4 space-y-8">
                 <Card className="border-none glass-card p-10 rounded-[3rem] space-y-8">
                    <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Deadline Alert Schedule</h4>
                    <div className="space-y-4">
                       {[30, 14, 7, 3, 1].map(d => (
                         <div key={d} className="p-4 bg-secondary/5 rounded-2xl border border-border/50 flex justify-between items-center"><span className="text-[10px] font-black uppercase tracking-widest">{d} Days Trigger</span><Badge variant="outline" className="text-[7px]">CONFIGURABLE</Badge></div>
                       ))}
                    </div>
                 </Card>
              </div>
           </div>
        </TabsContent>

        {/* --- 03. TASKS HUB --- */}
        <TabsContent value="tasks" className="animate-fade-in-up mt-0 space-y-8">
            <div className="flex flex-col lg:flex-row items-center justify-between gap-6 bg-secondary/5 p-4 rounded-[2rem] border border-border/40">
               <div className="flex items-center gap-3">
                  <LayoutGrid className={cn("p-2 h-10 w-10 rounded-xl cursor-pointer transition-all", viewMode === 'BOARD' ? "bg-primary text-white shadow-xl" : "bg-background border border-border/50 text-muted-foreground")} onClick={() => setViewMode('BOARD')} />
                  <List className={cn("p-2 h-10 w-10 rounded-xl cursor-pointer transition-all", viewMode === 'LIST' ? "bg-primary text-white shadow-xl" : "bg-background border border-border/50 text-muted-foreground")} onClick={() => setViewMode('LIST')} />
               </div>
               <div className="flex-1 max-w-xl relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground opacity-40" />
                  <Input placeholder="Search tasks..." className="pl-12 h-12 rounded-2xl bg-background shadow-inner" value={taskSearchQuery} onChange={e => setTaskSearchQuery(e.target.value)} />
               </div>
               <div className="flex items-center gap-3">
                  <Button onClick={() => setIsTaskDialogOpen(true)} className="rounded-xl h-11 px-8 bg-primary text-white uppercase text-[10px] font-black shadow-3xl">+ ADD TASK</Button>
               </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
               <div className="lg:col-span-8 space-y-8">
                  {tasksLoading ? (
                    <div className="py-24 flex justify-center"><Loader2 className="animate-spin text-primary w-10 h-10" /></div>
                  ) : tasks.length === 0 ? (
                    <Card className="border-none glass-card p-24 text-center space-y-8 rounded-[3rem] relative overflow-hidden">
                       <div className="w-32 h-32 bg-primary/10 rounded-[3rem] flex items-center justify-center mx-auto border-4 border-dashed border-primary/20">
                          <ClipboardList className="w-12 h-12 text-primary opacity-40" />
                       </div>
                       <div className="space-y-4">
                          <h3 className="text-4xl font-black uppercase tracking-tight">No tasks created yet</h3>
                          <p className="text-muted-foreground text-sm font-medium max-w-md mx-auto leading-relaxed">Add a task to define work and assign it to the personnel mesh.</p>
                       </div>
                    </Card>
                  ) : (
                    <div className="grid grid-cols-1 gap-4">
                       {tasks.map(task => (
                         <Card key={task.id} className="border-none glass-card p-6 flex items-center justify-between group hover:bg-primary/[0.02] transition-all">
                            <div className="flex items-center gap-4 min-w-0">
                               <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center border", task.status === 'DONE' ? "bg-green-500/10 border-green-500/20 text-green-600" : "bg-primary/5 border-primary/20 text-primary")}>
                                  {task.status === 'DONE' ? <CheckCircle2 className="w-5 h-5" /> : <ClipboardList className="w-5 h-5" />}
                               </div>
                               <div className="min-w-0">
                                  <p className="font-bold text-sm truncate">{task.title}</p>
                                  <div className="flex items-center gap-3 mt-1 text-[9px] font-black uppercase tracking-widest text-muted-foreground opacity-60">
                                     <span>{task.displayId}</span>
                                     <span>•</span>
                                     <span className={cn(task.priority === 'CRITICAL' ? 'text-destructive' : '')}>{task.priority}</span>
                                  </div>
                               </div>
                            </div>
                            <div className="flex items-center gap-4">
                               <StatusIndicator status={task.status} label={task.status} />
                               <Button variant="ghost" size="icon" className="rounded-xl opacity-0 group-hover:opacity-100 transition-opacity"><ChevronRight className="w-4 h-4" /></Button>
                            </div>
                         </Card>
                       ))}
                    </div>
                  )}
               </div>

               <div className="lg:col-span-4 space-y-8">
                  <Card className="border-none glass-card p-8 rounded-[3rem] space-y-6">
                     <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Time Tracking</h3>
                     <div className="p-8 bg-secondary/5 rounded-3xl border border-border/50 flex flex-col items-center text-center gap-6">
                        <div className="w-14 h-14 bg-background border border-border/50 rounded-2xl flex items-center justify-center opacity-40 shadow-inner"><Clock className="w-7 h-7" /></div>
                        <p className="text-xs font-black uppercase">No active timer</p>
                        <Button variant="outline" className="w-full rounded-xl">Manual Log</Button>
                     </div>
                  </Card>
               </div>
            </div>
        </TabsContent>

        {/* --- 04. CASES HUB --- */}
        <TabsContent value="cases" className="animate-fade-in-up mt-0 space-y-8">
           <div className="flex justify-between items-center bg-secondary/5 p-4 rounded-[2rem] border border-border/40">
              <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-3 ml-4"><Zap className="w-6 h-6 text-primary" /> Discovery Cases</h3>
              <Button onClick={() => setIsCaseDialogOpen(true)} className="rounded-xl h-11 px-8 bg-primary text-white uppercase text-[10px] font-black">+ NEW CASE</Button>
           </div>
           {cases.length === 0 ? (
             <EmptyState icon={ShieldCheck} title="No Active Cases" description="System registry is currently clear of incidents." />
           ) : (
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {cases.map(c => (
                  <Card key={c.id} className="border-none glass-card p-8 group hover:scale-[1.01] transition-all">
                     <div className="flex justify-between items-start mb-6">
                        <Badge variant="outline" className="text-[8px] font-mono opacity-60 uppercase">{c.displayId}</Badge>
                        <StatusIndicator status={c.status} label={c.status} />
                     </div>
                     <h4 className="text-xl font-black uppercase tracking-tight group-hover:text-primary transition-colors">{c.title}</h4>
                     <p className="text-xs font-medium text-muted-foreground mt-2 line-clamp-2">{c.description}</p>
                     <div className="mt-8 pt-6 border-t border-border/10 flex items-center justify-between">
                        <span className="text-[9px] font-black uppercase text-primary/60">{c.type} PROTOCOL</span>
                        <ChevronRight className="w-4 h-4 opacity-20 group-hover:opacity-100 transition-all" />
                     </div>
                  </Card>
                ))}
             </div>
           )}
        </TabsContent>

        {/* --- 05. TEAM MESH --- */}
        <TabsContent value="team" className="animate-fade-in-up mt-0 space-y-8">
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {projectMembers.map((member: any) => (
                <Card key={member.id} className="border-none glass-card p-8 group hover:border-primary/20 transition-all">
                   <div className="flex items-center gap-6">
                      <Avatar className="h-16 w-16 border-2 border-primary/20 shadow-lg"><AvatarImage src={normalizeStorageUrl(member.photoURL)} className="object-cover" /><AvatarFallback className="font-black">{member.name?.charAt(0)}</AvatarFallback></Avatar>
                      <div>
                         <p className="font-black text-lg uppercase tracking-tight">{member.name}</p>
                         <p className="text-[10px] font-black uppercase text-muted-foreground opacity-60 tracking-widest">{member.designation}</p>
                         <div className="mt-4 flex gap-2"><Badge variant="outline" className="text-[8px] uppercase">{member.category}</Badge></div>
                      </div>
                   </div>
                </Card>
              ))}
              <Card className="border-none bg-primary/5 border-2 border-dashed border-primary/20 p-8 rounded-[2.5rem] flex flex-col items-center justify-center text-center gap-4 cursor-pointer hover:bg-primary/10 transition-all">
                 <UserPlus className="w-10 h-10 text-primary opacity-40" />
                 <p className="text-[10px] font-black uppercase tracking-widest text-primary">Assign Team Member</p>
              </Card>
           </div>
        </TabsContent>

        {/* --- 06. FILES REGISTRY --- */}
        <TabsContent value="files" className="animate-fade-in-up mt-0">
           <Card className="border-none glass-card overflow-hidden">
              <Table>
                <TableHeader><TableRow><TableHead>Artifact Node</TableHead><TableHead>Type</TableHead><TableHead>Weight</TableHead><TableHead>Stabilized</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
                <TableBody>
                  {documents.length === 0 ? (<TableRow><TableCell colSpan={5} className="text-center p-24 text-xs font-black uppercase opacity-20">No binary artifacts resolved</TableCell></TableRow>) : documents.map(doc => (
                    <TableRow key={doc.id} className="group hover:bg-primary/[0.02]">
                       <TableCell><div className="flex items-center gap-4"><FileText className="w-5 h-5 text-primary/40" /><div><p className="font-bold text-sm">{doc.title}</p><p className="text-[9px] font-mono opacity-40 uppercase">{doc.displayId}</p></div></div></TableCell>
                       <TableCell><Badge variant="outline" className="text-[8px] uppercase">{doc.category}</Badge></TableCell>
                       <TableCell className="text-xs font-bold opacity-60">-</TableCell>
                       <TableCell className="text-[10px] font-bold uppercase opacity-60">{format(resolveDate(doc.createdAt) || new Date(), 'MMM dd, yyyy')}</TableCell>
                       <TableCell className="text-right"><Button variant="ghost" size="icon" className="rounded-xl"><Download className="w-4 h-4" /></Button></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
           </Card>
        </TabsContent>

        {/* --- 07. BLUEPRINT --- */}
        <TabsContent value="blueprint" className="animate-fade-in-up mt-0">
           <Card className="border-none glass-card p-12 space-y-12">
              <div className="space-y-6">
                 <h3 className="text-2xl font-black uppercase tracking-tight font-headline">Technical Narrative</h3>
                 <p className="text-lg text-muted-foreground leading-relaxed font-medium italic border-l-4 border-primary/20 pl-8 py-2">
                    {project.description || "The technical blueprint for this mission node is currently being stabilized."}
                 </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-12 pt-12 border-t border-border/10">
                 <div className="space-y-6"><h4 className="text-[10px] font-black uppercase tracking-widest text-primary">Core Objectives</h4><div className="space-y-4">{[1,2,3].map(i => (<div key={i} className="flex items-start gap-4 p-4 bg-secondary/5 rounded-2xl border border-border/30"><CheckCircle2 className="w-5 h-5 text-green-500 shrink-0 mt-0.5" /><p className="text-xs font-bold leading-relaxed">System node objective {i} established in registry.</p></div>))}</div></div>
                 <div className="space-y-6"><h4 className="text-[10px] font-black uppercase tracking-widest text-primary">Technical Specs</h4><div className="p-8 bg-slate-950 rounded-[2.5rem] border border-white/10 text-white font-mono text-[10px] leading-relaxed"><p className="text-primary">// NODE_CONFIG_SYNC</p><p>MODEL: APN_V8_ORCHESTRATOR</p><p>KERNEL: 1.15.5</p><p>UI_MESH: LIQUID_GLASS</p></div></div>
              </div>
           </Card>
        </TabsContent>

        {/* --- 08. FINANCE HUB --- */}
        <TabsContent value="finance" className="animate-fade-in-up mt-0 space-y-8">
           <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <Card className="border-none glass-card p-10 flex flex-col items-center text-center space-y-4">
                 <DollarSign className="w-10 h-10 text-primary" />
                 <div><p className="text-[10px] font-black uppercase text-muted-foreground">Total Budget</p><p className="text-4xl font-black">${project.budget?.toLocaleString()}</p></div>
              </Card>
              <Card className="border-none glass-card p-10 flex flex-col items-center text-center space-y-4">
                 <TrendingUp className="w-10 h-10 text-green-500" />
                 <div><p className="text-[10px] font-black uppercase text-muted-foreground">Capital Settled</p><p className="text-4xl font-black text-green-600">${projectInvoices.reduce((acc, curr) => acc + (curr.amountPaid || 0), 0).toLocaleString()}</p></div>
              </Card>
              <Card className="border-none glass-card p-10 flex flex-col items-center text-center space-y-4">
                 <TargetIcon className="w-10 h-10 text-accent" />
                 <div><p className="text-[10px] font-black uppercase text-muted-foreground">Budget Burn</p><p className="text-4xl font-black text-accent">25.4%</p></div>
              </Card>
           </div>
        </TabsContent>

        {/* --- 09. INVOICES --- */}
        <TabsContent value="invoices" className="animate-fade-in-up mt-0">
           <Card className="border-none glass-card overflow-hidden">
              <Table>
                <TableHeader><TableRow><TableHead>Invoice ID</TableHead><TableHead>Status</TableHead><TableHead>Value</TableHead><TableHead>Settled</TableHead><TableHead className="text-right">Action</TableHead></TableRow></TableHeader>
                <TableBody>
                  {projectInvoices.length === 0 ? (<TableRow><TableCell colSpan={5} className="text-center p-24 text-xs font-black uppercase opacity-20">No financial nodes resolved</TableCell></TableRow>) : projectInvoices.map(inv => (
                    <TableRow key={inv.id}>
                       <TableCell className="font-black text-sm">{inv.displayId}</TableCell>
                       <TableCell><StatusIndicator status={inv.status} label={inv.status} /></TableCell>
                       <TableCell className="font-bold text-sm">${inv.total?.toLocaleString()}</TableCell>
                       <TableCell className="font-bold text-sm text-green-600">${inv.amountPaid?.toLocaleString()}</TableCell>
                       <TableCell className="text-right"><Link href={`/dashboard/finances/invoices/${inv.id}`}><Button variant="ghost" size="icon" className="rounded-xl"><ArrowUpRight className="w-4 h-4" /></Button></Link></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
           </Card>
        </TabsContent>

        {/* --- 10. AGREEMENT --- */}
        <TabsContent value="agreement" className="animate-fade-in-up mt-0">
           <Card className="border-none glass-card p-12 max-w-4xl mx-auto space-y-12">
              <div className="flex flex-col items-center text-center space-y-6">
                 <div className="w-24 h-24 bg-primary/10 rounded-[2.5rem] flex items-center justify-center border border-primary/20"><FileSignature className="w-12 h-12 text-primary" /></div>
                 <div className="space-y-2">
                    <h3 className="text-3xl font-black uppercase tracking-tight">Service Agreement</h3>
                    <p className="text-sm font-medium text-muted-foreground">Strategic instrument and legal compliance mesh.</p>
                 </div>
                 {agreements.length > 0 ? (
                   <div className="w-full space-y-4">
                      {agreements.map(a => (
                        <div key={a.id} className="p-6 bg-secondary/5 rounded-3xl border border-border/50 flex items-center justify-between">
                           <div className="text-left"><p className="font-black text-lg">{a.title}</p><StatusIndicator status={a.status} label={a.status} /></div>
                           <Link href={`/dashboard/agreements/${a.id}`}><Button className="rounded-xl h-12 px-8">Open Instrument</Button></Link>
                        </div>
                      ))}
                   </div>
                 ) : <EmptyState icon={FileSearch} title="Pending" description="Strategic instrument pending initialization." />}
              </div>
           </Card>
        </TabsContent>

        {/* --- 11. COMMUNICATION --- */}
        <TabsContent value="communication" className="animate-fade-in-up mt-0">
           <Card className="border-none glass-card p-24 text-center space-y-8 rounded-[3rem] relative overflow-hidden">
              <div className="w-32 h-32 bg-primary/10 rounded-[3rem] flex items-center justify-center mx-auto border-4 border-dashed border-primary/20">
                 <MessageSquare className="w-12 h-12 text-primary opacity-40" />
              </div>
              <div className="space-y-4">
                 <h3 className="text-3xl font-black uppercase tracking-tight">Chat Integration</h3>
                 <p className="text-muted-foreground text-sm font-medium max-w-md mx-auto leading-relaxed">Real-time communication mesh linked to this project node.</p>
                 <Link href="/dashboard/chat"><Button className="mt-8 rounded-xl h-12 px-10 shadow-xl bg-primary text-white">Initialize Hub Access</Button></Link>
              </div>
           </Card>
        </TabsContent>

        {/* --- 12. CHANGES --- */}
        <TabsContent value="changes" className="animate-fade-in-up mt-0 space-y-8">
           {versions.length === 0 ? (
             <EmptyState icon={RotateCcw} title="No Snapshot Nodes" description="Production versioning has not been initialized." />
           ) : (
             <div className="space-y-6">
                {versions.map(v => (
                  <Card key={v.id} className="border-none glass-card p-8 group hover:border-primary/20 transition-all">
                     <div className="flex justify-between items-start">
                        <div className="flex gap-6 items-center">
                           <div className="w-12 h-12 rounded-2xl bg-secondary/10 flex items-center justify-center border"><HistoryIcon className="w-6 h-6 text-muted-foreground" /></div>
                           <div><p className="font-black text-xl">Version {v.versionNumber}</p><p className="text-[9px] font-black uppercase text-muted-foreground mt-1">Captured At: {format(resolveDate(v.capturedAt) || new Date(), 'PPpp')}</p></div>
                        </div>
                        <Button variant="ghost" size="icon" className="rounded-xl opacity-0 group-hover:opacity-100 transition-opacity"><ExternalLink className="w-5 h-5" /></Button>
                     </div>
                  </Card>
                ))}
             </div>
           )}
        </TabsContent>

        {/* --- 13. DEVOPS --- */}
        <TabsContent value="devops" className="animate-fade-in-up mt-0 space-y-8">
           <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-8">
                 <Card className="border-none glass-card p-10 space-y-10">
                    <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-3"><Monitor className="w-6 h-6 text-primary" /> Endpoint Health</h3>
                    <div className="space-y-4">
                       {domains.map(d => (
                         <div key={d.id} className="p-6 bg-secondary/5 rounded-3xl border border-border/50 flex items-center justify-between group hover:border-primary/20 transition-all">
                            <div className="flex items-center gap-6"><Globe className="w-8 h-8 text-primary/40 group-hover:text-primary transition-colors" /><div><p className="font-black text-sm uppercase">{d.domain}</p><StatusIndicator status={d.monitoringTelemetry?.status} label={d.monitoringTelemetry?.status || 'OFFLINE'} /></div></div>
                            <Button variant="ghost" size="icon" onClick={() => window.open(d.productionUrl, '_blank')} className="rounded-xl"><ExternalLink className="w-5 h-5" /></Button>
                         </div>
                      ))}
                      {domains.length === 0 && <p className="text-xs font-black uppercase opacity-20 text-center py-12">No active endpoints managed</p>}
                    </div>
                 </Card>
              </div>
              <Card className="border-none glass-card p-10 space-y-6 h-fit">
                 <h4 className="text-[10px] font-black uppercase tracking-widest text-primary">Infrastructure Mesh</h4>
                 <div className="space-y-4">
                    <div className="flex justify-between items-center text-xs"><span className="opacity-40 uppercase font-black text-[9px]">Uptime Goal</span><span className="font-black">99.9%</span></div>
                    <div className="flex justify-between items-center text-xs"><span className="opacity-40 uppercase font-black text-[9px]">Edge Region</span><span className="font-black">AWS-US-EAST-1</span></div>
                 </div>
              </Card>
           </div>
        </TabsContent>

        {/* --- 14. ACTIVITY LEDGER --- */}
        <TabsContent value="activity" className="animate-fade-in-up mt-0 space-y-4">
           {projectLogs.map(log => (
             <Card key={log.id} className="border-none glass-card p-6 flex items-center justify-between group hover:border-primary/20 transition-all">
                <div className="flex items-center gap-6">
                   <div className="w-10 h-10 rounded-xl bg-primary/5 border border-primary/20 flex items-center justify-center"><Activity className="w-5 h-5 text-primary" /></div>
                   <div>
                      <p className="font-black text-sm uppercase">{log.action?.replace(/_/g, ' ')}</p>
                      <p className="text-[9px] font-black uppercase text-muted-foreground opacity-60 mt-1">{log.actorEmail} • {format(resolveDate(log.createdAt) || new Date(), 'MMM dd, HH:mm:ss')}</p>
                   </div>
                </div>
                <Badge variant="outline" className="text-[7px] font-mono opacity-20 uppercase">{log.displayId}</Badge>
             </Card>
           ))}
        </TabsContent>

        {/* --- 15. COMPLETION PROTOCOL --- */}
        <TabsContent value="completion" className="animate-fade-in-up mt-0">
           <Card className="border-none glass-card p-24 text-center space-y-8 rounded-[3rem] relative overflow-hidden">
              <div className="w-32 h-32 bg-primary/10 rounded-[3rem] flex items-center justify-center mx-auto border-4 border-dashed border-primary/20 shadow-inner">
                 <Rocket className="w-12 h-12 text-primary animate-pulse" />
              </div>
              <div className="space-y-4">
                 <h3 className="text-4xl font-black tracking-tighter uppercase leading-none">Mission Finalization</h3>
                 <p className="text-muted-foreground text-sm font-medium max-w-md mx-auto leading-relaxed">
                    Executing the completion protocol will stabilize the mission node, generate final delivery artifacts, and initialize the maintenance cycle.
                 </p>
                 <Button onClick={() => setIsCompletionDialogOpen(true)} className="mt-8 rounded-2xl h-14 px-12 shadow-3xl bg-primary text-white font-black uppercase tracking-widest text-xs">Initialize Terminus Protocol</Button>
              </div>
           </Card>
        </TabsContent>
      </Tabs>

      {/* --- INTAKE & DIALOG REGISTRY --- */}
      
      {/* TASK INTAKE */}
      <Dialog open={isTaskDialogOpen} onOpenChange={setIsTaskDialogOpen}>
        <DialogContent className="glass-card border-none max-w-5xl rounded-[3rem] p-0 overflow-hidden h-[90vh] flex flex-col shadow-3xl">
          <header className="p-8 md:p-12 border-b bg-secondary/5 flex justify-between items-center shrink-0">
             <div className="space-y-3 flex-1"><div className="flex items-center gap-3"><TargetIcon className="w-6 h-6 text-primary" /><span className="text-[10px] font-black uppercase text-primary">Workflow Info</span></div><div className="flex items-center gap-4"><DialogTitle className="text-4xl font-black tracking-tight uppercase leading-none">Create New Task</DialogTitle></div></div>
             <Button variant="ghost" size="icon" onClick={() => setIsTaskDialogOpen(false)} className="rounded-xl h-12 w-12"><X className="w-6 h-6" /></Button>
          </header>
          <div className="flex-1 overflow-y-auto p-8 md:p-12 space-y-16 custom-scrollbar pr-4 bg-background">
             <div className="space-y-8">
                <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-foreground/60 ml-1">Task Designation (Title)</Label><Input placeholder="Enter task title..." value={taskForm.title} onChange={e => setTaskForm({...taskForm, title: e.target.value})} className="h-14 text-lg font-bold rounded-xl" /></div>
                <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-foreground/60 ml-1">Technical Narrative (Description)</Label><Textarea placeholder="Describe the task scope..." value={taskForm.description} onChange={e => setTaskForm({...taskForm, description: e.target.value})} className="min-h-[180px] rounded-2xl p-8" /></div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-foreground/60 ml-1">Entity Hub (Client)</Label><Select value={taskForm.clientId} onValueChange={handleClientSelect}><SelectTrigger className="h-12 rounded-xl"><SelectValue placeholder="Select Client" /></SelectTrigger><SelectContent className="rounded-xl">{clientsRegistry.map(c => <SelectItem key={c.id} value={c.id}>{c.company?.toUpperCase()}</SelectItem>)}</SelectContent></Select></div>
                   <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-foreground/60 ml-1">Production Mission (Project)</Label><Select value={taskForm.projectId} onValueChange={handleProjectSelect}><SelectTrigger className="h-12 rounded-xl"><SelectValue placeholder="Select Project" /></SelectTrigger><SelectContent className="rounded-xl">{allProjects.map(p => <SelectItem key={p.id} value={p.id}>{p.title?.toUpperCase()}</SelectItem>)}</SelectContent></Select></div>
                </div>
             </div>
          </div>
          <DialogFooter className="p-8 border-t bg-secondary/5 shrink-0"><Button variant="ghost" onClick={() => setIsTaskDialogOpen(false)} className="rounded-xl h-12 px-8">Abort</Button><Button onClick={handleSaveTask} disabled={isProcessing === 'save'} className="px-12 shadow-3xl h-14 rounded-2xl bg-primary text-white font-black uppercase text-xs">{isProcessing === 'save' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />} Stabilize Node</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* CASE INTAKE */}
      <Dialog open={isCaseDialogOpen} onOpenChange={setIsCaseDialogOpen}>
        <DialogContent className="glass-card border-none max-w-5xl rounded-[3rem] p-12 shadow-3xl">
           <DialogHeader><div className="flex items-center gap-4"><DialogTitle className="text-4xl font-black tracking-tight uppercase leading-none">Create New Case</DialogTitle><Badge variant="outline" className="font-mono text-[10px] opacity-40 bg-background/50 px-4 h-8 flex items-center uppercase tracking-widest">ID: {generateAPNId('CSE', Math.floor(Math.random() * 100000))}</Badge></div></DialogHeader>
           <div className="py-8 space-y-8"><div className="space-y-2"><Label className="text-[10px] font-black uppercase text-primary ml-1">Title</Label><Input value={caseForm.title} onChange={e => setCaseForm({...caseForm, title: e.target.value})} className="h-12 rounded-xl" /></div><div className="space-y-2"><Label className="text-[10px] font-black uppercase text-primary ml-1">Description</Label><Textarea value={caseForm.description} onChange={e => setCaseForm({...caseForm, description: e.target.value})} className="min-h-[120px] rounded-2xl" /></div></div>
           <DialogFooter className="pt-8 border-t border-border/20"><Button variant="ghost" onClick={() => setIsCaseDialogOpen(false)} className="rounded-xl">Abort</Button><Button onClick={handleSaveCase} disabled={isProcessing === 'save_case'} className="px-12 shadow-2xl h-14 rounded-2xl bg-primary text-white font-black uppercase text-xs">Stabilize Case</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* COMPLETION DIALOG */}
      <Dialog open={isCompletionDialogOpen} onOpenChange={setIsCompletionDialogOpen}>
        <DialogContent className="glass-card border-none max-md rounded-[2.5rem] p-12 text-center shadow-3xl">
           <DialogHeader className="space-y-6"><div className="w-20 h-20 bg-primary/10 rounded-[3rem] flex items-center justify-center border border-primary/20 mx-auto shadow-inner"><Rocket className="w-12 h-12 text-primary animate-pulse" /></div><div className="space-y-2"><DialogTitle className="text-4xl font-black uppercase tracking-tighter">Mission Terminus</DialogTitle><DialogDescription className="text-center font-medium">Execute the final stabilization protocol.</DialogDescription></div></DialogHeader>
           <div className="py-8 space-y-6">
              <div className="p-8 bg-primary/5 rounded-[2.5rem] border border-primary/20 flex flex-col items-center gap-6">
                 <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-primary">Final Production URL</Label><Input placeholder="https://..." className="h-12 text-center rounded-xl bg-background font-bold text-primary" value={completionForm.liveApplicationUrl || ''} onChange={e => setCompletionForm({...completionForm, liveApplicationUrl: e.target.value})} /></div>
              </div>
           </div>
           <DialogFooter className="gap-3"><Button variant="ghost" onClick={() => setIsCompletionDialogOpen(false)} className="flex-1">Abort</Button><Button onClick={handleFinalizeCompletion} disabled={!completionForm.liveApplicationUrl} className="flex-1 shadow-3xl bg-primary text-white rounded-xl h-14 font-black uppercase text-xs tracking-widest">Confirm Stabilization</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="pt-20 text-center space-y-6 opacity-30 select-none border-t border-border/20">
         <ShieldCheck className="w-6 h-6 text-primary mx-auto mb-4" />
         <p className="text-[9px] font-black uppercase tracking-[0.5em] px-4">APN BUSINESS OS • GLOBAL MISSION REGISTRY • PROTECTED IDENTITY MESH</p>
      </div>
    </div>
  );
}