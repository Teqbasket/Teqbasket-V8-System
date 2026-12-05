'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  Activity,
  AlertCircle,
  AlertTriangle,
  Archive,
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
  Check,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  ClipboardList,
  Clock,
  Cloud,
  Code,
  Cpu,
  CreditCard,
  Database,
  DollarSign,
  Edit3, 
  ExternalLink,
  Eye,
  EyeOff,
  File as FileIcon,
  FileCheck,
  FileCode,
  FileEdit,
  FileSearch,
  FileSearch2,
  FileText,
  FileSignature,
  Filter,
  Flag,
  Folder,
  FolderOpen,
  Gavel,
  Globe,
  HardDrive,
  Hash,
  Headset,
  HelpCircle,
  History as HistoryIcon,
  Hourglass,
  ImageIcon,
  Inbox,
  Info,
  Layers,
  Layout,
  LayoutGrid,
  List,
  ListPlus,
  ListTodo,
  Lock,
  Loader2, 
  LogOut,
  Maximize2,
  Minimize2,
  MessageSquare,
  Monitor,
  MonitorCheck,
  MoreVertical,
  Mountain,
  Palette,
  Paperclip,
  Pause,
  Play,
  Plus,
  PlusCircle,
  Puzzle,
  Receipt,
  RefreshCcw,
  Rocket,
  RotateCcw,
  Save,
  Search,
  SearchCode,
  SearchX,
  Send,
  SendHorizontal,
  Settings,
  Settings2,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  ShoppingCart,
  Star,
  StopCircle,
  Target,
  Terminal,
  Timer,
  Trash2,
  TrendingDown,
  TrendingUp,
  TriangleAlert,
  Type,
  Upload,
  User, 
  UserCheck,
  UserCircle,
  UserPlus,
  Users,
  Workflow,
  X,
  XCircle,
  Zap,
  Download,
  ArrowDownToLine as DownloadIcon,
  Link as LinkIcon,
  ArrowLeftRight,
  ShieldCheck as ShieldCheckIcon,
  Wallet,
  Coins,
  Scale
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
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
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
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { EmptyState } from '@/components/shared/empty-state';
import { cn } from '@/lib/utils';
import { format, isBefore, startOfToday, isToday, isTomorrow, endOfDay, addDays } from 'date-fns';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { completeProjectNode, updateProjectNode, updateProjectOnboardingChecklist } from '@/app/actions/project-management';
import { createTaskNode, updateTaskNode } from '@/app/actions/task-management';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { stabilizeProjectCase } from '@/app/actions/project-history-ops';
import { useQueryMesh, useDocMesh } from '@/hooks/use-db-client';
import { ProjectHealthIndicator } from '@/components/shared/project-health-indicator';

const TASK_STATUS_OPTIONS = ['TODO', 'READY', 'IN_PROGRESS', 'BLOCKED', 'SUBMITTED', 'CHANGES_REQUESTED', 'APPROVED', 'DONE'];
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
  const { profile, hasPermission, isLoaded: permissionsLoaded } = usePermissions();

  const [activeTab, setActiveTab] = useState('overview');
  const [isProcessing, setIsProcessing] = useState<string | boolean>(false);
  const [hasMounted, setHasMounted] = useState(false);
  const [viewMode, setViewMode] = useState<'BOARD' | 'LIST'>('BOARD');

  useEffect(() => {
    setHasMounted(true);
  }, []);
  
  // --- STATE MESH ---
  const [taskSearchQuery, setTaskSearchQuery] = useState('');
  const [taskStatusFilter, setTaskStatusFilter] = useState('ALL');
  const [caseSearchQuery, setCaseSearchQuery] = useState('');
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);
  const [selectedCase, setSelectedCase] = useState<any>(null);
  
  const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false);
  const [isCaseDialogOpen, setIsCaseDialogOpen] = useState(false);
  const [isCompletionDialogOpen, setIsCompletionDialogOpen] = useState(false);
  
  const [taskForm, setTaskForm] = useState<any>({ 
    title: '', description: '', priority: 'NORMAL', status: 'TODO', assignees: [], projectId: id,
    clientId: '', systemId: 'CORE', checklist: [], attachments: [], estimatedHours: '', startDate: '', dueDate: ''
  });

  const [caseForm, setCaseForm] = useState<any>({
    title: '', type: 'BUG', description: '', priority: 'NORMAL',
    reportedAt: format(new Date(), 'yyyy-MM-dd'), assignedStaff: [], status: 'OPEN'
  });

  const [completionForm, setCompletionForm] = useState({ liveApplicationUrl: '' });

  // Data Mesh Synchronization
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

  const { data: tasks } = useQueryMesh<any>('tasks', tasksConstraints, 200, permissionsLoaded && !!id);
  const { data: staffMembers } = useQueryMesh<any>('staff_members', [where('isDeleted', '==', false)], 100, permissionsLoaded);
  const { data: cases } = useQueryMesh<any>(`projects/${id}/cases`, [where('isDeleted', '==', false), orderBy('reportedAt', 'desc')], 50, !!id);
  const { data: projectInvoices } = useQueryMesh<any>('invoices', [where('projectId', '==', id), where('isDeleted', '==', false)]);
  const { data: projectIncome } = useQueryMesh<any>('income', [where('projectId', '==', id), where('isDeleted', '==', false)]);
  const { data: projectExpenses } = useQueryMesh<any>('expenses', [where('projectId', '==', id), where('isDeleted', '==', false)]);
  const { data: documents } = useQueryMesh<any>('documents', [where('projectId', '==', id), where('isDeleted', '==', false)]);
  const { data: agreements } = useQueryMesh<any>('agreements', [where('projectId', '==', id), where('isDeleted', '==', false)]);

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

  const handleSaveTask = async () => {
    if (!user || !id) return;
    setIsProcessing('save_task');
    try {
      const result = await createTaskNode({ ...taskForm, projectId: id, clientId: project?.clientId });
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
      const result = await stabilizeProjectCase(id, caseForm);
      if (result.success) {
        toast({ title: "Case Stabilized" });
        setIsCaseDialogOpen(false);
      }
    } finally { setIsProcessing(false); }
  };

  const handleFinalizeCompletion = async () => {
    if (!user || !id || !completionForm.liveApplicationUrl) return;
    setIsProcessing('finalize_completion');
    try {
      const result = await completeProjectNode(id, completionForm.liveApplicationUrl);
      if (result.success) {
        toast({ title: "Mission Stabilized", description: "Project node moved to COMPLETED status." });
        setIsCompletionDialogOpen(false);
      }
    } finally {
      setIsProcessing(false);
    }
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

  // --- FINANCIAL CALCULATION MESH ---
  const finMetrics = useMemo(() => {
    const budget = project?.budget || 0;
    const invoiced = projectInvoices.reduce((acc, curr) => acc + (curr.total || 0), 0);
    const paid = projectIncome.filter(i => i.status === 'APPROVED').reduce((acc, curr) => acc + (curr.amount || 0), 0);
    const expenses = projectExpenses.filter(e => e.status === 'APPROVED').reduce((acc, curr) => acc + (curr.amount || 0), 0);
    const balance = invoiced - paid;
    const margin = paid - expenses;
    
    return {
      budget,
      invoiced,
      invoicedPerc: budget > 0 ? (invoiced / budget) * 100 : 0,
      paid,
      paidPerc: budget > 0 ? (paid / budget) * 100 : 0,
      expenses,
      expensesPerc: budget > 0 ? (expenses / budget) * 100 : 0,
      balance,
      balancePerc: budget > 0 ? (balance / budget) * 100 : 0,
      margin,
      marginPerc: invoiced > 0 ? (margin / invoiced) * 100 : 0
    };
  }, [project, projectInvoices, projectIncome, projectExpenses]);

  const allTransactions = useMemo(() => {
    const list: any[] = [];
    projectIncome.forEach(i => list.push({ ...i, transactionType: 'PAYMENT', category: 'Payment' }));
    projectExpenses.forEach(e => list.push({ ...e, transactionType: 'EXPENSE' }));
    return list.sort((a, b) => {
      const da = resolveDate(a.createdAt || a.date)?.getTime() || 0;
      const db = resolveDate(b.createdAt || b.date)?.getTime() || 0;
      return db - da;
    });
  }, [projectIncome, projectExpenses]);

  if (projectLoading || !permissionsLoaded) return <div className="flex justify-center p-24"><Loader2 className="animate-spin text-primary w-12 h-12" /></div>;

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
           <div><h1 className="text-4xl font-black tracking-tighter text-gradient leading-[0.9] uppercase font-headline">{project?.title}</h1></div>
           <div className="flex items-center gap-3">
              <Button onClick={() => setIsTaskDialogOpen(true)} className="rounded-xl gap-2 font-black uppercase text-[10px] h-11 bg-primary text-white shadow-xl"><Plus className="w-4 h-4" /> Add Task</Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="rounded-xl h-11 px-4 border-border/50 font-black uppercase text-[10px] tracking-widest gap-2">More <ChevronDown className="w-4 h-4" /></Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56 glass-card p-2 rounded-2xl">
                   <DropdownMenuItem onClick={() => setIsCompletionDialogOpen(true)} className="rounded-xl gap-3 font-bold text-xs"><Rocket className="w-4 h-4" /> Finalize Mission</DropdownMenuItem>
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

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="bg-secondary/30 p-1 rounded-2xl border border-border/40 backdrop-blur-sm h-auto inline-flex flex-wrap overflow-x-auto no-scrollbar mb-8">
           {[
             { id: 'overview', label: 'Overview' }, { id: 'timeline', label: 'Timeline' }, { id: 'tasks', label: 'Tasks' }, { id: 'cases', label: 'Cases' }, 
             { id: 'team', label: 'Team' }, { id: 'files', label: 'Files' }, { id: 'blueprint', label: 'Blueprint' }, { id: 'finance', label: 'Finance', permission: APN_PERMISSIONS.FINANCE_READ }, 
             { id: 'invoices', label: 'Invoices' }, { id: 'agreement', label: 'Agreement' }, { id: 'communication', label: 'Communication' }, 
             { id: 'changes', label: 'Changes' }, { id: 'devops', label: 'DevOps' }, { id: 'activity', label: 'Activity' }, { id: 'completion', label: 'Completion' }
           ].filter(tab => !tab.permission || hasPermission(tab.permission as any)).map(tab => (
             <TabsTrigger key={tab.id} value={tab.id} className="px-6 py-2.5 rounded-xl font-bold transition-all text-[11px] uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:text-primary">{tab.label}</TabsTrigger>
           ))}
        </TabsList>

        <TabsContent value="overview" className="animate-fade-in-up mt-0 space-y-6">
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="border-none glass-card p-6 flex flex-col items-center text-center space-y-6 rounded-[2rem] lg:col-span-1 h-full shadow-2xl relative">
                <header className="w-full flex justify-between items-center px-2">
                   <div className="flex items-center gap-2"><LayoutGrid className="w-4 h-4 text-primary" /><h3 className="text-[10px] font-black uppercase tracking-widest">Mission Progress</h3></div>
                </header>
                <div className="relative w-32 h-32 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100"><circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-secondary/20" /><circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="8" fill="transparent" strokeDasharray="282.7" strokeDashoffset={282.7 - (282.7 * calculatedProgress) / 100} className="text-primary transition-all duration-1000 ease-out" /></svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center"><span className="text-3xl font-black tracking-tighter">{calculatedProgress}%</span><span className="text-[7px] font-black uppercase opacity-40">Complete</span></div>
                </div>
                <div className="w-full space-y-3">
                  <div className="flex justify-between items-center bg-green-500/10 p-2.5 rounded-xl border border-green-500/20"><span className="text-[9px] font-black text-green-700 uppercase tracking-widest flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" /> ON TRACK</span><Badge variant="success" className="text-[7px] h-5 px-2 bg-green-500 text-white border-none">PUBLIC</Badge></div>
                  <div className="p-4 bg-primary/5 rounded-2xl border border-primary/10 text-left"><div className="flex items-center gap-3"><div className="w-8 h-8 rounded-lg bg-green-500/10 flex items-center justify-center text-green-600"><ShieldCheck className="w-5 h-5" /></div><div><p className="text-[10px] font-black uppercase text-primary tracking-widest">Node Health: Stable</p><p className="text-[7px] font-black text-muted-foreground uppercase opacity-60">Explainable Signals</p></div></div></div>
                </div>
              </Card>
              <Card className="border-none glass-card p-6 rounded-[2rem] lg:col-span-1 h-full shadow-2xl flex flex-col justify-center items-center text-center"><Mountain className="w-12 h-12 text-primary/10 mb-4" /><h4 className="text-sm font-black uppercase">No milestones yet</h4></Card>
              <Card className="border-none glass-card p-6 rounded-[2rem] h-full shadow-2xl flex flex-col justify-center"><div className="space-y-4"><div className="flex justify-between items-end"><span className="text-[9px] font-black uppercase opacity-40">Capital Ratio</span><span className="text-xl font-black">0%</span></div><Progress value={0} className="h-1" /><div className="grid grid-cols-2 gap-2 mt-4"><div className="p-3 bg-secondary/10 rounded-xl"><p className="text-[8px] font-black opacity-40">Billed</p><p className="font-black text-xs">$0</p></div><div className="p-3 bg-primary/10 rounded-xl"><p className="text-[8px] font-black opacity-40">Paid</p><p className="font-black text-xs">$0</p></div></div></div></Card>
              <Card className="border-none glass-card p-6 rounded-[2rem] h-full shadow-2xl flex flex-col justify-center items-center text-center"><Globe className="w-12 h-12 text-primary/10 mb-4" /><p className="text-[9px] font-black uppercase opacity-40">DevOps Mesh Standby</p></Card>
           </div>
        </TabsContent>

        <TabsContent value="timeline" className="animate-fade-in-up mt-0 space-y-6">
           <Card className="border-none glass-card p-8 rounded-[2.5rem] shadow-2xl overflow-hidden">
              <div className="flex items-center gap-4 mb-10"><div className="p-3 bg-primary/10 rounded-xl"><Workflow className="w-6 h-6 text-primary" /></div><h3 className="text-xl font-black uppercase">Project Lifecycle</h3></div>
              <div className="relative px-12 py-10 flex justify-between">
                 <div className="absolute left-16 right-16 h-1 bg-secondary/30 top-1/2 -translate-y-1/2 z-0" />
                 {PROJECT_STATUSES.slice(0, 11).map((s, idx) => (<div key={s} className="flex flex-col items-center gap-3 relative z-10"><div className={cn("w-10 h-10 rounded-full border-4 flex items-center justify-center transition-all", project?.status === s ? "bg-green-500 border-green-200 scale-125 shadow-xl" : "bg-background border-border/60")}>{project?.status === s ? <div className="w-2 h-2 rounded-full bg-white" /> : <div className="w-2 h-2 rounded-full bg-border" />}</div><span className="text-[8px] font-black uppercase tracking-widest text-center opacity-60">{s.replace(/_/g, ' ')}</span></div>))}
              </div>
           </Card>
        </TabsContent>

        <TabsContent value="tasks" className="animate-fade-in-up mt-0 space-y-8">
           <div className="flex overflow-x-auto gap-3 pb-2">
              {TASK_STATUS_OPTIONS.map(s => (<Card key={s} className="p-6 min-w-[140px] flex flex-col items-center justify-center gap-2 border-none glass-card"><StatusIndicator status={s} label={s} showDot={false} className="text-[8px] h-5" /><p className="text-3xl font-black">{tasks.filter(t => t.status === s).length}</p></Card>))}
           </div>
           <Card className="border-none glass-card overflow-hidden"><Table><TableHeader><TableRow><TableHead className="pl-10">Task Node</TableHead><TableHead>Assignees</TableHead><TableHead>Priority</TableHead><TableHead>Due Date</TableHead><TableHead className="text-right pr-10">Status</TableHead></TableRow></TableHeader><TableBody>{tasks.length === 0 ? <TableRow><TableCell colSpan={5} className="text-center p-20 opacity-20 uppercase font-black">No tasks resolved</TableCell></TableRow> : tasks.map(t => (<TableRow key={t.id} className="h-11"><TableCell className="pl-10"><p className="font-bold text-sm">{t.title}</p><p className="text-[9px] font-mono opacity-40">{t.displayId}</p></TableCell><TableCell><div className="flex -space-x-2">{t.assignees?.map((uid: string) => (<Avatar key={uid} className="h-7 w-7 border-2 border-background"><AvatarFallback className="text-[7px] font-black bg-primary/10 text-primary">{uid.charAt(0)}</AvatarFallback></Avatar>))}</div></TableCell><TableCell><Badge variant={t.priority === 'CRITICAL' ? 'destructive' : 'secondary'} className="text-[8px] font-black">{t.priority}</Badge></TableCell><TableCell className="text-10px font-bold uppercase">{t.dueDate || 'TBD'}</TableCell><TableCell className="text-right pr-10"><StatusIndicator status={t.status} label={t.status} /></TableCell></TableRow>))}</TableBody></Table></Card>
        </TabsContent>

        <TabsContent value="cases" className="animate-fade-in-up mt-0 space-y-6">
           <div className="flex flex-col lg:flex-row gap-6 h-[700px]">
              <Card className="lg:w-[450px] border-none glass-card flex flex-col overflow-hidden">
                 <header className="p-6 border-b border-border/30 bg-secondary/5 space-y-6">
                    <div className="flex items-center justify-between">
                       <h3 className="text-xl font-black uppercase tracking-tight">Project Cases</h3>
                       <Button variant="ghost" size="icon" onClick={() => setIsCaseDialogOpen(true)} className="rounded-xl h-10 w-10"><Plus className="w-5 h-5" /></Button>
                    </div>
                    <div className="grid grid-cols-4 gap-2">
                       {['OPEN', 'IN_PROGRESS', 'WAITING', 'RESOLVED'].map(s => (
                          <div key={s} className="bg-background/50 p-2 rounded-xl border border-border/50 text-center">
                             <p className="text-[7px] font-black uppercase opacity-40">{s.replace('_', ' ')}</p>
                             <p className="text-lg font-black">{cases.filter(c => c.status === s).length}</p>
                          </div>
                       ))}
                    </div>
                 </header>
                 <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-2">
                    {cases.map(c => (
                      <div 
                        key={c.id} 
                        onClick={() => setSelectedCase(c)}
                        className={cn(
                          "p-4 rounded-2xl border-2 transition-all cursor-pointer group",
                          selectedCase?.id === c.id ? "bg-primary/5 border-primary" : "bg-secondary/5 border-transparent hover:border-border/40"
                        )}
                      >
                         <div className="flex justify-between items-start mb-2">
                            <Badge variant="outline" className="font-mono text-[8px] opacity-60 uppercase">{c.displayId}</Badge>
                            <StatusIndicator status={c.status} label={c.status} showDot={false} className="h-5 text-[7px]" />
                         </div>
                         <p className="font-bold text-sm truncate">{c.title}</p>
                         <div className="flex items-center gap-3 mt-2 text-[8px] font-black uppercase tracking-widest text-muted-foreground">
                            <span>{c.type}</span> • <span>{c.priority}</span>
                         </div>
                      </div>
                    ))}
                 </div>
              </Card>

              <Card className="flex-1 border-none glass-card overflow-hidden flex flex-col">
                 {selectedCase ? (
                   <>
                     <header className="p-8 border-b border-border/30 bg-secondary/5 flex justify-between items-start">
                        <div className="space-y-2">
                           <div className="flex items-center gap-3">
                              <Badge variant="outline" className="font-mono text-[9px] uppercase">{selectedCase.displayId}</Badge>
                              <Badge variant="secondary" className="text-[8px] font-black uppercase">{selectedCase.type}</Badge>
                           </div>
                           <h2 className="text-2xl font-black uppercase">{selectedCase.title}</h2>
                        </div>
                        <Button variant="ghost" size="icon" onClick={() => setSelectedCase(null)}><X className="w-5 h-5" /></Button>
                     </header>
                     <div className="flex-1 overflow-y-auto custom-scrollbar p-8 space-y-10">
                        <div className="space-y-4">
                           <h4 className="text-[10px] font-black uppercase tracking-widest text-primary">Technical Description</h4>
                           <p className="text-sm font-medium text-muted-foreground leading-relaxed">{selectedCase.description}</p>
                        </div>
                        <div className="space-y-6">
                           <h4 className="text-[10px] font-black uppercase tracking-widest text-primary">Activity Timeline</h4>
                           <div className="space-y-4">
                              {selectedCase.activity?.map((act: any, i: number) => (
                                <div key={i} className="flex gap-4">
                                   <Avatar className="h-8 w-8 border-2 border-primary/20"><AvatarFallback className="text-[8px] font-black bg-primary/5 text-primary">{act.actorEmail?.charAt(0)}</AvatarFallback></Avatar>
                                   <div className="flex-1 bg-secondary/5 p-4 rounded-2xl border border-border/50">
                                      <div className="flex justify-between items-center mb-1">
                                         <p className="text-[9px] font-black uppercase">{act.actorEmail}</p>
                                         <span className="text-[8px] font-bold opacity-40">{format(resolveDate(act.timestamp)!, 'HH:mm')}</span>
                                      </div>
                                      <p className="text-xs font-medium">{act.content}</p>
                                   </div>
                                </div>
                              ))}
                           </div>
                        </div>
                     </div>
                     <CardFooter className="p-6 border-t border-border/30 bg-secondary/5 flex justify-between">
                        <div className="flex items-center gap-4">
                           <Select defaultValue={selectedCase.status}>
                              <SelectTrigger className="w-40 h-10 rounded-xl text-[10px] font-black uppercase"><SelectValue /></SelectTrigger>
                              <SelectContent className="rounded-xl">
                                 {['OPEN', 'IN_PROGRESS', 'WAITING', 'RESOLVED', 'CLOSED'].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                              </SelectContent>
                           </Select>
                        </div>
                        <Button className="h-10 px-8 rounded-xl bg-primary text-white font-black uppercase text-[10px]">Update Status</Button>
                     </CardFooter>
                   </>
                 ) : (
                   <div className="flex-1 flex flex-col items-center justify-center space-y-6 opacity-30 text-center p-12">
                      <FileSearch className="w-16 h-16" />
                      <p className="text-xs font-black uppercase tracking-widest">Select a case node for discovery</p>
                   </div>
                 )}
              </Card>
           </div>
        </TabsContent>

        <TabsContent value="team" className="animate-fade-in-up mt-0 space-y-8">
           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {projectMembers.map((member: any) => (
                <Card key={member.id} className="border-none glass-card p-6 flex items-center gap-6 rounded-[2rem] hover:scale-[1.02] transition-all">
                  <Avatar className="h-16 w-16 border-2 border-primary/20 rounded-2xl"><AvatarImage src={member.photoURL} /><AvatarFallback className="font-black bg-primary/5 text-primary">{member.name?.charAt(0)}</AvatarFallback></Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="font-black text-sm uppercase truncate">{member.name}</p>
                    <p className="text-[9px] font-black uppercase text-primary/60 tracking-widest">{member.designation}</p>
                  </div>
                </Card>
              ))}
           </div>
        </TabsContent>

        <TabsContent value="files" className="animate-fade-in-up mt-0 space-y-6">
           <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 px-2">
              <div className="space-y-1">
                 <div className="flex items-center gap-3"><FileSearch2 className="w-7 h-7 text-primary" /><h2 className="text-3xl font-black tracking-tighter text-gradient leading-none uppercase font-headline">Project File Registry</h2></div>
                 <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-widest">Centralized repository for <span className="font-black text-foreground">{project?.displayId}</span></p>
              </div>
              <div className="flex flex-col items-end gap-3">
                 <div className="flex items-center gap-8">
                    <div className="flex items-center gap-3"><FileIcon className="w-4 h-4 text-primary/40" /><span className="text-[11px] font-bold"><span className="font-black">72</span> Files</span></div>
                    <div className="flex items-center gap-3"><Database className="w-4 h-4 text-primary/40" /><span className="text-[11px] font-bold"><span className="font-black">8.64 GB</span> Used</span></div>
                    <div className="flex items-center gap-3"><span className="text-[11px] font-bold opacity-60"><span className="font-black">50 GB</span> Allocated</span></div>
                 </div>
                 <div className="w-64 space-y-1"><Progress value={17} className="h-1.5 bg-secondary/30" /><div className="flex justify-end"><span className="text-[9px] font-black text-primary">17%</span></div></div>
              </div>
           </header>
           <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-5"><Card className="border-none glass-card bg-primary/[0.02] border-2 border-dashed border-border/20 rounded-[2.5rem] p-10 flex flex-col items-center justify-center text-center gap-6 group hover:border-primary/40 transition-all cursor-pointer"><div className="w-16 h-16 rounded-[1.5rem] bg-primary/10 flex items-center justify-center border border-primary/20 shadow-inner group-hover:scale-110 transition-transform duration-500"><Upload className="w-8 h-8 text-primary" /></div><div className="space-y-2"><h3 className="text-base font-black uppercase tracking-widest text-primary">SECURE UPLOAD <span className="opacity-40">(ENCRYPTED)</span></h3><p className="text-xs font-medium text-muted-foreground">Drag & drop files here or <span className="text-primary font-bold underline">click to browse</span></p></div></Card></div>
              <div className="lg:col-span-7"><Card className="border-none glass-card bg-secondary/5 rounded-[2.5rem] p-8 h-full flex flex-col justify-center"><div className="flex items-center justify-between mb-8"><p className="text-xs font-black uppercase tracking-widest text-primary">Uploading 2 files...</p><span className="text-lg font-black">68%</span></div><div className="space-y-6">{[{ name: 'TEQBASKET_System_Design_v1.2.pdf', weight: '124.8 MB', progress: 92 }, { name: 'UI_Assets_Pack.zip', weight: '283.1 MB', progress: 46 }].map((u, i) => (
                <div key={i} className="space-y-2.5">
                  <div className="flex justify-between items-center px-1">
                    <div className="flex items-center gap-3"><FileIcon className="w-4 h-4 text-primary/40" /><span className="text-[11px] font-bold truncate max-w-[300px]">{u.name} <span className="opacity-40 font-medium ml-2">({u.weight})</span></span></div>
                    <div className="flex items-center gap-4"><span className="text-[10px] font-black text-primary">{u.progress}%</span><X className="w-3.5 h-3.5 text-muted-foreground hover:text-destructive cursor-pointer" /></div>
                  </div>
                  <Progress value={u.progress} className="h-1 bg-background/50 shadow-inner" />
                </div>
              ))}</div></Card></div>
           </div>
           <div className="space-y-4">{['BLUEPRINT', 'AGREEMENT', 'INVOICE', 'DELIVERABLE', 'SOURCE CODE', 'IMAGES', 'OTHER'].map(category => (<Card key={category} className="border-none glass-card overflow-hidden shadow-2xl rounded-[1.5rem]"><header className="p-4 px-8 border-b border-border/20 bg-secondary/5 flex items-center justify-between group cursor-pointer hover:bg-secondary/10 transition-all"><div className="flex items-center gap-4"><div className="w-8 h-8 rounded-lg bg-background border border-border/50 flex items-center justify-center"><Folder className="w-4 h-4 text-primary opacity-60" /></div><div className="flex items-center gap-3"><h3 className="text-xs font-black uppercase tracking-widest">{category}</h3><Badge variant="outline" className="text-[8px] font-black rounded-full h-5 px-2 bg-background border-primary/20 text-primary">{12}</Badge></div></div><ChevronDown className="w-4 h-4 opacity-40" /></header><CardContent className="p-0"><Table className="text-[11px]"><TableHeader className="bg-transparent border-none"><TableRow className="hover:bg-transparent border-b border-border/10"><TableHead className="pl-10 h-10 py-1 text-[8px] font-black text-muted-foreground/60 uppercase">FILENAME</TableHead><TableHead className="h-10 py-1 text-[8px] font-black text-muted-foreground/60 uppercase">TYPE</TableHead><TableHead className="h-10 py-1 text-[8px] font-black text-muted-foreground/60 uppercase">SIZE</TableHead><TableHead className="h-10 py-1 text-[8px] font-black text-muted-foreground/60 uppercase">VERSION</TableHead><TableHead className="h-10 py-1 text-[8px] font-black text-muted-foreground/60 uppercase">VISIBILITY</TableHead><TableHead className="h-10 py-1 text-right pr-10 text-[8px] font-black text-muted-foreground/60 uppercase">ACTIONS</TableHead></TableRow></TableHeader><TableBody>{[{id: '1', name: 'TEQBASKET_Spec_v1.0.pdf', type: 'PDF', size: '2.4 MB', ver: 'v1.0', vis: 'TEAM ONLY'}, {id: '2', name: 'UI_Kit_Final.zip', type: 'ZIP', size: '428 MB', ver: 'v2.1', vis: 'CONFIDENTIAL'}].map(file => (<TableRow key={file.id} className="hover:bg-primary/[0.02] border-b border-border/10 last:border-0 h-11"><TableCell className="pl-10 font-bold text-foreground">{file.name}</TableCell><TableCell className="text-[10px] font-black opacity-60 uppercase">{file.type}</TableCell><TableCell className="text-[10px] font-bold opacity-60">{file.size}</TableCell><TableCell><Badge variant="outline" className="text-[8px] font-bold">{file.ver}</Badge></TableCell><TableCell><Badge variant="outline" className="text-[8px] font-black uppercase border-none bg-green-500/10 text-green-600">{file.vis}</Badge></TableCell><TableCell className="text-right pr-10"><div className="flex justify-end gap-1.5"><Button variant="ghost" size="sm" className="h-8 px-3 rounded-lg gap-2 text-[9px] font-black uppercase"><Eye className="w-3.5 h-3.5" /> Preview</Button><Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg"><DownloadIcon className="w-3.5 h-3.5" /></Button></div></TableCell></TableRow>))}</TableBody></Table></CardContent></Card>))}</div>
        </TabsContent>

        <TabsContent value="blueprint" className="animate-fade-in-up mt-0 space-y-6">
           <header className="flex justify-between items-center px-2">
              <div className="space-y-1">
                 <div className="flex items-center gap-3"><FileText className="w-7 h-7 text-primary" /><h2 className="text-3xl font-black uppercase tracking-tight font-headline">Project Blueprint</h2></div>
                 <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-widest">Define the solution blueprint, scope, design, and delivery guidelines for this project.</p>
              </div>
              <Button className="rounded-xl h-11 px-8 gap-3 bg-[#082A52] text-white font-black uppercase text-[10px] tracking-widest shadow-xl"><FileEdit className="w-4 h-4" /> Edit Blueprint</Button>
           </header>

           <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-8 space-y-8">
                 <Card className="border-none glass-card p-10 space-y-8 rounded-[2.5rem] shadow-3xl">
                    <div className="flex items-center gap-4 border-b border-border/20 pb-4"><Target className="w-6 h-6 text-primary" /><h3 className="text-xl font-black uppercase tracking-tight">Objectives & Scope</h3></div>
                    <div className="space-y-8">
                       <div className="space-y-4">
                          <h4 className="text-xs font-black uppercase tracking-[0.25em] text-primary">Objectives</h4>
                          <ul className="space-y-3 list-none pl-2">
                             <li className="flex items-start gap-4 text-sm font-medium text-foreground/80"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shrink-0" /> Launch TEQBASKET (PLATINUM) on APN platform to enable end-to-end basket management and checkout.</li>
                             <li className="flex items-start gap-4 text-sm font-medium text-foreground/80"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shrink-0" /> Improve conversion and operational efficiency for the PLATINUM segment.</li>
                             <li className="flex items-start gap-4 text-sm font-medium text-foreground/80"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shrink-0" /> Ensure a scalable, secure, and maintainable solution.</li>
                          </ul>
                       </div>
                       <div className="space-y-4 pt-6 border-t border-border/10">
                          <h4 className="text-xs font-black uppercase tracking-[0.25em] text-primary">Scope</h4>
                          <ul className="space-y-3 list-none pl-2">
                             <li className="flex items-start gap-4 text-sm font-medium text-foreground/80"><div className="w-1.5 h-1.5 rounded-full bg-green-500 mt-2 shrink-0" /> <span className="font-black text-foreground mr-2">In scope:</span> basket, pricing, promotions, checkout, order creation, PLATINUM rules.</li>
                             <li className="flex items-start gap-4 text-sm font-medium text-foreground/80"><div className="w-1.5 h-1.5 rounded-full bg-destructive mt-2 shrink-0" /> <span className="font-black text-foreground mr-2">Out of scope:</span> post-order fulfillment, external warehouse integration.</li>
                          </ul>
                       </div>
                    </div>
                 </Card>

                 <Card className="border-none glass-card p-10 space-y-8 rounded-[2.5rem] shadow-3xl">
                    <div className="flex items-center gap-4 border-b border-border/20 pb-4"><Layout className="w-6 h-6 text-primary" /><h3 className="text-xl font-black uppercase tracking-tight">Technical Architecture & Stack</h3></div>
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-12 items-center">
                       <div className="md:col-span-8 p-10 bg-secondary/5 rounded-[2.5rem] border border-border/30 shadow-inner flex items-center justify-between relative overflow-hidden">
                          <div className="absolute inset-0 bg-primary/[0.01] pointer-events-none" />
                          <div className="flex flex-col items-center gap-3 relative z-10">
                             <div className="w-14 h-14 rounded-2xl bg-background border-2 border-border/50 flex items-center justify-center shadow-xl"><Monitor className="w-7 h-7 text-primary/60" /></div>
                             <span className="text-[9px] font-black uppercase text-primary">APN Web (UI)</span>
                          </div>
                          <ArrowLeftRight className="w-6 h-6 text-muted-foreground opacity-30" />
                          <div className="flex flex-col items-center gap-3 relative z-10">
                             <div className="w-14 h-14 rounded-2xl bg-background border-2 border-primary/20 flex items-center justify-center shadow-xl"><Settings2 className="w-7 h-7 text-primary" /></div>
                             <span className="text-[9px] font-black uppercase text-primary">Basket Service (API)</span>
                          </div>
                          <ArrowLeftRight className="w-6 h-6 text-muted-foreground opacity-30" />
                          <div className="flex flex-col items-center gap-3 relative z-10">
                             <div className="w-14 h-14 rounded-2xl bg-background border-2 border-border/50 flex items-center justify-center shadow-xl"><Database className="w-7 h-7 text-primary/60" /></div>
                             <span className="text-[9px] font-black uppercase text-primary">APN DB (Data)</span>
                          </div>
                       </div>
                       <div className="md:col-span-4 space-y-4">
                          <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Technology Stack</h4>
                          <div className="grid grid-cols-2 gap-2">
                             {['React', 'TypeScript', 'Node.js', 'Express', 'PostgreSQL', 'Docker'].map(t => (<Badge key={t} variant="secondary" className="px-3 py-1.5 rounded-lg border-border/40 font-bold text-[10px] bg-secondary/10">{t}</Badge>))}
                          </div>
                       </div>
                    </div>
                 </Card>

                 <Card className="border-none glass-card p-10 space-y-8 rounded-[2.5rem] shadow-3xl">
                    <div className="flex items-center justify-between border-b border-border/20 pb-4">
                       <div className="flex items-center gap-4"><Flag className="w-6 h-6 text-primary" /><h3 className="text-xl font-black uppercase tracking-tight">Milestones</h3></div>
                       <Badge variant="success" className="h-6 px-4 font-black uppercase text-[9px]">4 milestones</Badge>
                    </div>
                    <Table>
                       <TableHeader className="bg-transparent border-none"><TableRow className="hover:bg-transparent border-b border-border/10"><TableHead className="w-12 h-10 text-[9px] font-black">#</TableHead><TableHead className="h-10 text-[9px] font-black">Milestone</TableHead><TableHead className="h-10 text-[9px] font-black">Target Date</TableHead><TableHead className="h-10 text-right pr-6 text-[9px] font-black">Status</TableHead></TableRow></TableHeader>
                       <TableBody>{[{ id: 'M1', title: 'Blueprint & Design Sign-off', date: '20 Feb 2026', status: 'Planning' }, { id: 'M2', title: 'Development Complete', date: '10 Mar 2026', status: 'Not Started' }, { id: 'M3', title: 'UAT Complete', date: '20 Mar 2026', status: 'Not Started' }, { id: 'M4', title: 'Go-Live', date: '31 Mar 2026', status: 'Not Started' }].map(m => (<TableRow key={m.id} className="h-12 hover:bg-secondary/5 border-b border-border/10 last:border-0"><TableCell className="font-bold text-xs opacity-60">{m.id}</TableCell><TableCell className="font-bold text-sm">{m.title}</TableCell><TableCell className="text-xs font-medium text-muted-foreground">{m.date}</TableCell><TableCell className="text-right pr-6"><Badge variant="outline" className={cn("text-[8px] font-black uppercase px-3 py-1", m.status === 'Planning' ? "bg-primary/5 text-primary border-primary/20" : "opacity-40")}>{m.status}</Badge></TableCell></TableRow>))}</TableBody>
                    </Table>
                    <div className="pt-4"><Button variant="ghost" size="sm" className="gap-2 text-[9px] font-black uppercase tracking-widest hover:text-primary"><Plus className="w-3.5 h-3.5" /> Add milestone</Button></div>
                 </Card>
              </div>

              <div className="lg:col-span-4 space-y-6">
                 {[
                    { id: 'reqs', title: 'Requirements', count: '3 items', icon: FileText, addLabel: 'Add requirement details', items: [{ id: 'FR-01', text: 'Add, update, and remove items in basket.' }, { id: 'FR-02', text: 'Apply PLATINUM pricing and promotions.' }, { id: 'NFR-01', text: 'Page response time ≤ 2 seconds (p95).' }] },
                    { id: 'deliv', title: 'Deliverables', count: '3 items', icon: Box, addLabel: 'Add deliverable details', items: [{ id: 'D1', text: 'Deployed TEQBASKET (PLATINUM) feature on APN.' }, { id: 'D2', text: 'Technical documentation (design, API, configuration).' }, { id: 'D3', text: 'Test results and release readiness report.' }] },
                    { id: 'workflow', title: 'Workflow & Dependencies', icon: Workflow, addLabel: 'Add workflow or dependency details', items: [{ text: 'Workflow: Design → Develop → Test (UAT) → Deploy → Go-Live.' }, { text: 'Key dependencies: PLATINUM pricing config, promotion service, APN SSO, release window (Change Mgmt).' }] },
                    { id: 'criteria', title: 'Acceptance Criteria', count: '3 items', icon: ShieldCheckIcon, addLabel: 'Add acceptance criteria', items: [{ text: 'All in-scope functional requirements are met and pass UAT.' }, { text: 'Performance meets NFR (≤ 2s p95) and no critical defects.' }, { text: 'Business owner sign-off is obtained for go-live.' }] },
                    { id: 'refs', title: 'Linked References', count: '2 items', icon: LinkIcon, addLabel: 'Add reference', items: [{ text: 'TEQBASKET - Functional Specification v1.0', badge: 'Spec' }, { text: 'PLATINUM Pricing & Promotion Rules', badge: 'Business' }] }
                 ].map((cat) => (
                   <Card key={cat.id} className="border-none glass-card p-6 md:p-8 space-y-6 rounded-[2rem] shadow-xl">
                      <header className="flex justify-between items-center">
                         <div className="flex items-center gap-3"><div className="w-9 h-9 rounded-xl bg-primary/5 flex items-center justify-center border border-primary/10"><cat.icon className="w-5 h-5 text-primary" /></div><h4 className="text-sm font-black uppercase tracking-tight">{cat.title}</h4></div>
                         {cat.count && <Badge variant="success" className="text-[7px] font-black h-5 px-2 bg-green-500/10 text-green-600 border-none">{cat.count}</Badge>}
                      </header>
                      <div className="space-y-4">
                         {cat.items.map((item: any, idx) => (
                           <div key={idx} className="flex items-start gap-4">
                              <div className="w-1.5 h-1.5 rounded-full bg-green-500 mt-2 shrink-0" />
                              <div className="flex-1 flex justify-between items-start gap-4">
                                 <p className="text-xs font-medium text-foreground/80 leading-relaxed">
                                    {item.id && <span className="font-black text-primary mr-2">{item.id}:</span>}
                                    {item.text}
                                 </p>
                                 {item.badge && <Badge variant="outline" className="text-[7px] font-black uppercase px-2 h-4 border-border/50 opacity-60">{item.badge}</Badge>}
                              </div>
                           </div>
                         ))}
                      </div>
                      <div className="pt-2 border-t border-border/10"><button className="flex items-center gap-2 text-[9px] font-black uppercase text-primary hover:underline transition-all"><Plus className="w-3.5 h-3.5" /> {cat.addLabel}</button></div>
                   </Card>
                 ))}
              </div>
           </div>

           <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch pt-4">
              <div className="lg:col-span-3">
                 <Card className="h-full border-none glass-card p-8 rounded-[2rem] shadow-xl flex flex-col justify-center gap-5">
                    <p className="text-[9px] font-black uppercase tracking-widest text-primary flex items-center gap-2"><User className="w-3 h-3" /> Owner</p>
                    <div className="flex items-center gap-4">
                       <Avatar className="h-12 w-12 border-2 border-primary/20"><AvatarFallback className="font-black bg-primary/5 text-primary">NM</AvatarFallback></Avatar>
                       <div><p className="font-black text-base uppercase leading-none">Nattapong Meesuk</p><p className="text-[9px] font-black uppercase text-muted-foreground mt-1.5">Project Owner</p></div>
                    </div>
                 </Card>
              </div>
              <div className="lg:col-span-3">
                 <Card className="h-full border-none glass-card p-8 rounded-[2rem] shadow-xl flex flex-col justify-center gap-5">
                    <p className="text-[9px] font-black uppercase tracking-widest text-primary flex items-center gap-2"><ShieldCheck className="w-3 h-3" /> Approval State</p>
                    <div className="space-y-3">
                       <Badge variant="warning" className="w-full justify-center h-10 text-[10px] font-black uppercase rounded-xl shadow-lg border-none bg-orange-100 text-orange-700">Pending Approval</Badge>
                       <p className="text-[8px] font-black text-muted-foreground uppercase text-center opacity-60">Last updated: 15 Jan 2026, 10:24</p>
                    </div>
                 </Card>
              </div>
              <div className="lg:col-span-6">
                 <Card className="h-full border-none glass-card overflow-hidden rounded-[2rem] shadow-xl">
                    <header className="p-4 px-8 border-b border-border/10 bg-secondary/5 flex justify-between items-center">
                       <div className="flex items-center gap-3"><HistoryIcon className="w-4 h-4 text-primary" /><h4 className="text-sm font-black uppercase tracking-widest">Version History</h4></div>
                       <Badge variant="success" className="text-[7px] h-5 px-3 bg-green-500/10 text-green-600 border-none">2 versions</Badge>
                    </header>
                    <Table className="text-[10px]">
                       <TableHeader className="bg-transparent"><TableRow className="hover:bg-transparent border-b border-border/10"><TableHead className="pl-8 h-8 py-1 font-black text-muted-foreground/60 uppercase">VERSION</TableHead><TableHead className="h-8 py-1 font-black text-muted-foreground/60 uppercase">UPDATED ON</TableHead><TableHead className="h-8 py-1 font-black text-muted-foreground/60 uppercase">UPDATED BY</TableHead><TableHead className="h-8 py-1 font-black text-muted-foreground/60 uppercase pr-8">SUMMARY</TableHead></TableRow></TableHeader>
                       <TableBody>{[{v: 'v0.2', on: '15 Jan 2026, 10:24', by: 'Nattapong Meesuk', sum: 'Added requirements, milestones, and references.'}, {v: 'v0.1', on: '10 Jan 2026, 16:08', by: 'Nattapong Meesuk', sum: 'Initial project blueprint (draft).'}].map((v, i) => (<TableRow key={i} className="hover:bg-primary/[0.02] border-b border-border/10 last:border-0 h-10"><TableCell className="pl-8 font-black text-foreground">{v.v}</TableCell><TableCell className="font-bold text-muted-foreground">{v.on}</TableCell><TableCell className="font-bold text-muted-foreground">{v.by}</TableCell><TableCell className="pr-8 text-foreground/80 leading-snug">{v.sum}</TableCell></TableRow>))}</TableBody>
                    </Table>
                 </Card>
              </div>
           </div>
        </TabsContent>

        <TabsContent value="finance" className="animate-fade-in-up mt-0 space-y-12">
           <header className="flex justify-between items-start px-2">
              <div className="space-y-1">
                 <div className="flex items-center gap-3">
                    <Banknote className="w-7 h-7 text-primary" />
                    <h2 className="text-3xl font-black uppercase tracking-tight font-headline">Finance Hub</h2>
                 </div>
                 <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-widest">Project financials, transactions and performance.</p>
              </div>
              <Badge variant="outline" className="h-9 px-4 rounded-xl gap-2 font-black uppercase text-[10px] tracking-widest border-primary/20 bg-primary/5 text-primary">
                 <Lock className="w-3 h-3" /> Finance Visibility: Finance & Project Manager <Info className="w-3 h-3 ml-1 opacity-40" />
              </Badge>
           </header>

           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
              {[
                 { label: 'Budget', val: finMetrics.budget, icon: Wallet, color: 'text-primary' },
                 { label: 'Invoiced', val: finMetrics.invoiced, icon: FileText, color: 'text-primary', sub: `${finMetrics.invoicedPerc.toFixed(1)}% of Budget` },
                 { label: 'Paid', val: finMetrics.paid, icon: Coins, color: 'text-primary', sub: `${finMetrics.paidPerc.toFixed(1)}% of Budget` },
                 { label: 'Expenses', val: finMetrics.expenses, icon: Receipt, color: 'text-primary', sub: `${finMetrics.expensesPerc.toFixed(1)}% of Budget` },
                 { label: 'Remaining Balance', val: finMetrics.balance, icon: Scale, color: 'text-green-500', sub: `${finMetrics.balancePerc.toFixed(1)}% of Budget` },
                 { label: 'Gross Margin', val: finMetrics.margin, icon: BarChart3, color: 'text-green-500', sub: `${finMetrics.marginPerc.toFixed(1)}% of Invoiced` }
              ].map((m, i) => (
                <Card key={i} className="border-none glass-card p-6 flex flex-col items-center justify-center text-center gap-2 rounded-[1.5rem] shadow-xl hover:scale-[1.03] transition-all">
                   <div className="flex items-center gap-2 mb-2">
                      {React.createElement(m.icon, { className: cn("w-4 h-4", m.color) })}
                      <span className="text-[10px] font-black uppercase tracking-widest opacity-60">{m.label}</span>
                   </div>
                   <p className="text-xl font-black tracking-tighter">${m.val.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
                   {m.sub && <p className="text-[9px] font-bold text-muted-foreground uppercase opacity-40">{m.sub}</p>}
                </Card>
              ))}
           </div>

           <div className="space-y-6">
              <header className="flex justify-between items-center px-4">
                 <div className="flex items-center gap-3">
                    <ListTodo className="w-6 h-6 text-primary" />
                    <div className="space-y-0.5">
                       <h3 className="text-xl font-black uppercase tracking-tight">Project Transactions</h3>
                       <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-widest">All project-related financial transactions (expenses and payments).</p>
                    </div>
                 </div>
                 <div className="flex gap-3">
                    <Button variant="outline" className="h-10 px-6 rounded-xl gap-2 font-black uppercase text-[10px] border-primary/20 text-primary">
                       <Plus className="w-3.5 h-3.5" /> Add Expense
                    </Button>
                    <Button className="h-10 px-6 rounded-xl gap-2 font-black uppercase text-[10px] bg-primary text-white shadow-xl">
                       <CreditCard className="w-3.5 h-3.5" /> Record Payment
                    </Button>
                 </div>
              </header>

              <Card className="border-none glass-card overflow-hidden shadow-2xl rounded-[2rem]">
                 <Table className="text-[11px]">
                    <TableHeader className="bg-secondary/10 border-b border-border/10 h-11">
                       <TableRow className="hover:bg-transparent">
                          <TableHead className="pl-10 text-[9px] font-black">DATE</TableHead>
                          <TableHead className="text-[9px] font-black">DESCRIPTION</TableHead>
                          <TableHead className="text-[9px] font-black">CATEGORY</TableHead>
                          <TableHead className="text-[9px] font-black">VENDOR</TableHead>
                          <TableHead className="text-right text-[9px] font-black">AMOUNT</TableHead>
                          <TableHead className="text-center text-[9px] font-black">APPROVAL STATUS</TableHead>
                          <TableHead className="text-right pr-10 text-[9px] font-black">RECEIPT</TableHead>
                       </TableRow>
                    </TableHeader>
                    <TableBody>
                       {allTransactions.length === 0 ? (
                         <TableRow><TableCell colSpan={7} className="text-center p-24 opacity-30 uppercase font-black">No transactions resolved in this mesh</TableCell></TableRow>
                       ) : allTransactions.map((tx) => (
                         <TableRow key={tx.id} className="h-11 hover:bg-primary/[0.02] border-b border-border/10 last:border-0">
                            <TableCell className="pl-10 font-bold text-muted-foreground">
                               {tx.date ? format(new Date(tx.date), 'MMM dd, yyyy') : '---'}
                            </TableCell>
                            <TableCell className="font-bold text-foreground truncate max-w-[200px]">{tx.description || tx.purpose}</TableCell>
                            <TableCell>
                               <Badge variant="outline" className={cn(
                                 "text-[7px] font-black uppercase px-3 py-1 rounded-full border-none",
                                 tx.category?.includes('Payment') ? "bg-green-500/10 text-green-600" : 
                                 tx.category?.includes('Professional') ? "bg-primary/10 text-primary" :
                                 tx.category?.includes('Infrastructure') ? "bg-purple-500/10 text-purple-600" :
                                 "bg-blue-500/10 text-blue-600"
                               )}>
                                 {tx.category || 'General'}
                               </Badge>
                            </TableCell>
                            <TableCell className="font-bold opacity-60">{tx.vendor || '---'}</TableCell>
                            <TableCell className="text-right font-black text-sm">${tx.amount?.toLocaleString(undefined, { minimumFractionDigits: 2 })}</TableCell>
                            <TableCell className="text-center">
                               <StatusIndicator status={tx.status === 'APPROVED' ? 'success' : 'pending'} label={tx.status === 'APPROVED' ? 'Approved' : 'Pending Approval'} className="h-5 text-[8px]" />
                            </TableCell>
                            <TableCell className="text-right pr-10">
                               <div className="flex justify-end">
                                  <Link href="#" className="flex items-center gap-2 text-primary hover:underline font-bold">
                                     <LinkIcon className="w-3 h-3" />
                                     <span className="text-[10px]">receipt_{tx.id.slice(0,6)}.pdf</span>
                                  </Link>
                               </div>
                            </TableCell>
                         </TableRow>
                       ))}
                    </TableBody>
                 </Table>
              </Card>
           </div>
        </TabsContent>

        <TabsContent value="invoices" className="animate-fade-in-up mt-0"><Card className="border-none glass-card overflow-hidden"><Table><TableHeader><TableRow><TableHead className="pl-10">Invoice Node</TableHead><TableHead>Value</TableHead><TableHead>Status</TableHead><TableHead className="text-right pr-10">Actions</TableHead></TableRow></TableHeader><TableBody>{projectInvoices.length === 0 ? (<TableRow><TableCell colSpan={4} className="text-center p-24 text-xs font-black uppercase opacity-20">No invoices resolved</TableCell></TableRow>) : projectInvoices.map(inv => (<TableRow key={inv.id} className="h-11"><TableCell className="pl-10 font-bold text-sm">{inv.displayId}</TableCell><TableCell className="font-black text-sm text-primary">${inv.total?.toLocaleString()}</TableCell><TableCell><StatusIndicator status={inv.status} label={inv.status} /></TableCell><TableCell className="text-right pr-10"><Link href={`/dashboard/finances/invoices/${inv.id}`}><Button variant="ghost" size="icon" className="rounded-xl"><ArrowUpRight className="w-4 h-4" /></Button></Link></TableCell></TableRow>))}</TableBody></Table></Card></TabsContent>
        <TabsContent value="agreement" className="animate-fade-in-up mt-0"><Card className="border-none glass-card p-12 text-center space-y-8 rounded-[3rem]">{agreements.length === 0 ? <p className="text-xs font-black opacity-40">No signed agreement resolved</p> : agreements.map(a => (<div key={a.id} className="p-8 bg-secondary/5 rounded-3xl border border-border/40 flex justify-between items-center"><div><p className="font-black text-lg uppercase">{a.title}</p><p className="text-[9px] font-mono opacity-60">{a.displayId}</p></div><Link href={`/dashboard/agreements/${a.id}`}><Button variant="outline" className="rounded-xl font-black uppercase text-xs">View instrument</Button></Link></div>))}</Card></TabsContent>
        <TabsContent value="communication" className="animate-fade-in-up mt-0"><Card className="border-none glass-card p-16 text-center space-y-8 rounded-[3rem]"><MessageSquare className="w-10 h-10 text-primary mx-auto" /><p className="text-lg font-black uppercase">Chat Channels Synchronized</p><Button onClick={() => router.push('/dashboard/chat')} className="h-14 px-10 rounded-[1.5rem] bg-primary text-white font-black uppercase text-xs tracking-widest gap-3">Open Channel Mesh <ArrowRight className="w-4 h-4" /></Button></Card></TabsContent>
        <TabsContent value="changes" className="animate-fade-in-up mt-0"><Card className="border-none glass-card p-12 text-center opacity-30"><HistoryIcon className="w-12 h-12 mx-auto mb-4" /><p className="text-[10px] font-black uppercase tracking-widest">Version Snapshots Registry</p></Card></TabsContent>
        <TabsContent value="devops" className="animate-fade-in-up mt-0"><Card className="border-none glass-card p-12 text-center opacity-30"><Globe className="w-12 h-12 mx-auto mb-4" /><p className="text-[10px] font-black uppercase tracking-widest">Infrastructure Monitoring Active</p></Card></TabsContent>
        <TabsContent value="activity" className="animate-fade-in-up mt-0"><div className="space-y-6"><OnboardingActivityMesh clientId={project?.clientId} projectId={id} /></div></TabsContent>
        <TabsContent value="completion" className="animate-fade-in-up mt-0"><Card className="border-none glass-card p-16 text-center space-y-10 rounded-[3rem]"><Rocket className="w-12 h-12 text-primary mx-auto animate-pulse" /><h3 className="text-4xl font-black uppercase tracking-tight">Mission Stabilization</h3><Button onClick={() => setIsCompletionDialogOpen(true)} className="h-16 px-16 rounded-[2rem] bg-primary text-white font-black uppercase text-xs tracking-widest">Execute Final Stabilization</Button></Card></TabsContent>
      </Tabs>

      {/* DIALOG REGISTRY */}
      <Dialog open={isTaskDialogOpen} onOpenChange={setIsTaskDialogOpen}>
        <DialogContent className="glass-card border-none max-w-4xl rounded-[3rem] p-8 overflow-hidden h-[80vh] flex flex-col shadow-3xl">
          <header className="flex justify-between items-center mb-8 shrink-0"><DialogTitle className="text-3xl font-black uppercase">New Task Node</DialogTitle><Button variant="ghost" size="icon" onClick={() => setIsTaskDialogOpen(false)}><X className="w-6 h-6" /></Button></header>
          <div className="flex-1 overflow-y-auto custom-scrollbar pr-4 space-y-10">
             <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-primary ml-1">Title</Label><Input value={taskForm.title} onChange={e => setTaskForm({...taskForm, title: e.target.value})} className="h-12 rounded-xl" /></div>
             <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-primary ml-1">Description</Label><Textarea value={taskForm.description} onChange={e => setTaskForm({...taskForm, description: e.target.value})} className="min-h-[120px] rounded-2xl" /></div>
          </div>
          <DialogFooter className="pt-8 shrink-0"><Button variant="ghost" onClick={() => setIsTaskDialogOpen(false)}>Abort</Button><Button onClick={handleSaveTask} disabled={isProcessing === 'save_task'} className="px-12 bg-primary text-white font-black uppercase text-xs">Stabilize Node</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isCaseDialogOpen} onOpenChange={setIsCaseDialogOpen}>
        <DialogContent className="glass-card border-none max-w-4xl rounded-[3rem] p-8 overflow-hidden h-[80vh] flex flex-col shadow-3xl">
          <header className="flex justify-between items-center mb-8 shrink-0"><DialogTitle className="text-3xl font-black uppercase">New Case Hub</DialogTitle><Button variant="ghost" size="icon" onClick={() => setIsCaseDialogOpen(false)}><X className="w-6 h-6" /></Button></header>
          <div className="flex-1 overflow-y-auto custom-scrollbar pr-4 space-y-10">
             <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-primary ml-1">Case Title</Label><Input value={caseForm.title} onChange={e => setCaseForm({...caseForm, title: e.target.value})} className="h-12 rounded-xl" /></div>
             <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-primary ml-1">Discovery Narrative</Label><Textarea value={caseForm.description} onChange={e => setCaseForm({...caseForm, description: e.target.value})} className="min-h-[120px] rounded-2xl" /></div>
          </div>
          <DialogFooter className="pt-8 shrink-0"><Button variant="ghost" onClick={() => setIsCaseDialogOpen(false)}>Abort</Button><Button onClick={handleSaveCase} disabled={isProcessing === 'save_case'} className="px-12 bg-primary text-white font-black uppercase text-xs">Stabilize Case</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isCompletionDialogOpen} onOpenChange={setIsCompletionDialogOpen}>
        <DialogContent className="glass-card border-none max-md rounded-[2.5rem] p-12 text-center shadow-3xl">
           <DialogHeader className="space-y-6"><Rocket className="w-12 h-12 text-primary animate-pulse" /><DialogTitle className="text-4xl font-black uppercase">Mission Terminus</DialogTitle></DialogHeader>
           <div className="py-8 space-y-2 text-left"><Label className="text-[10px] font-black uppercase text-primary ml-1">Final Production URL</Label><Input placeholder="https://..." value={completionForm.liveApplicationUrl} onChange={e => setCompletionForm({liveApplicationUrl: e.target.value})} className="h-12 rounded-xl" /></div>
           <DialogFooter className="gap-3"><Button variant="ghost" onClick={() => setIsCompletionDialogOpen(false)} className="flex-1">Abort</Button><Button onClick={handleFinalizeCompletion} disabled={!completionForm.liveApplicationUrl} className="flex-1 shadow-3xl bg-primary text-white rounded-xl h-14 font-black uppercase text-xs tracking-widest">Confirm Stabilization</Button></DialogFooter>
        </DialogContent>
      </Dialog>
      
      <div className="pt-20 text-center space-y-6 opacity-30 select-none border-t border-border/10">
         <ShieldCheck className="w-6 h-6 text-primary mx-auto mb-4" />
         <p className="text-[9px] font-black uppercase tracking-[0.5em] px-4 leading-loose">APN BUSINESS OS • GLOBAL MISSION REGISTRY • PROTECTED IDENTITY MESH</p>
      </div>
    </div>
  );
}

function OnboardingActivityMesh({ projectId, clientId }: { projectId: string; clientId: string }) {
  const constraints = useMemo(() => [
    where('resourceId', 'in', [projectId || 'NONE', clientId || 'NONE'])
  ], [projectId, clientId]);

  const { data: logs, loading } = useQueryMesh<any>('auditLogs', constraints, 20);

  const sortedLogs = useMemo(() => {
    return [...logs].sort((a, b) => {
      const da = a.createdAt?.toDate ? a.createdAt.toDate() : new Date(0);
      const db = b.createdAt?.toDate ? b.createdAt.toDate() : new Date(0);
      return db.getTime() - da.getTime();
    }).slice(0, 5);
  }, [logs]);

  if (loading) return <div className="flex justify-center p-6"><Loader2 className="w-4 h-4 animate-spin text-primary" /></div>;
  if (sortedLogs.length === 0) return <p className="text-[10px] font-bold text-muted-foreground uppercase text-center py-4 italic opacity-40">No activity found.</p>;

  return (
    <div className="space-y-3">
      {sortedLogs.map((log: any) => (
        <div className="flex gap-4 p-4 bg-secondary/5 rounded-2xl border border-border/30 group hover:border-primary/20 transition-all" key={log.id}>
          <div className="w-8 h-8 rounded-lg bg-background flex items-center justify-center border border-border/50 shrink-0">
             <Activity className="w-4 h-4 text-primary/60" />
          </div>
          <div className="min-w-0 flex-1">
             <div className="flex justify-between items-start gap-2">
                <p className="text-[10px] font-black uppercase text-primary tracking-tight truncate">{log.action?.replace(/_/g, ' ')}</p>
                <span className="text-[8px] font-bold text-muted-foreground whitespace-nowrap">{log.createdAt ? format(log.createdAt.toDate ? log.createdAt.toDate() : new Date(log.createdAt), 'HH:mm') : 'LIVE'}</span>
             </div>
             <p className="text-[11px] font-medium text-muted-foreground leading-snug line-clamp-2 mt-0.5">
                {log.actorEmail}
             </p>
          </div>
        </div>
      ))}
    </div>
  );
}