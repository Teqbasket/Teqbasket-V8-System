
'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  Activity,
  AlertCircle,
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
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  ClipboardList,
  Clock,
  Cloud,
  Code,
  Coins,
  Cpu,
  CreditCard,
  Database,
  DollarSign,
  Download,
  Edit3, 
  ExternalLink,
  Eye,
  EyeOff,
  File as FileIcon,
  FileCode,
  FileEdit,
  FileSearch,
  FileSearch2,
  FileSignature,
  FileText,
  Filter,
  Flag,
  Folder,
  FolderOpen,
  Globe,
  HardDrive,
  History as HistoryIcon,
  ImageIcon,
  Inbox,
  Info,
  Layers,
  Layout,
  LayoutGrid,
  Link as LinkIcon,
  List,
  ListTodo,
  Lock,
  Loader2, 
  LogOut,
  Maximize2,
  MessageSquare,
  Monitor,
  MonitorCheck,
  MoreVertical,
  Mountain,
  Palette,
  Paperclip,
  Pause,
  PenTool,
  Play,
  Plus,
  PlusCircle,
  Printer,
  Puzzle,
  Receipt,
  RefreshCcw,
  Rocket,
  RotateCcw,
  Save,
  Scale,
  Search,
  SearchCode,
  Send,
  SendHorizontal,
  Server,
  Settings,
  Settings2,
  Shield,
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
  UserPlus,
  Users,
  Wallet,
  Workflow,
  X,
  XCircle,
  Zap
} from 'lucide-react';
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
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue, 
  SelectGroup, 
  SelectLabel 
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
import { format, isBefore, startOfToday } from 'date-fns';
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
import { where, orderBy } from 'firebase/firestore';

const TASK_STATUS_OPTIONS = ['TODO', 'READY', 'IN_PROGRESS', 'BLOCKED', 'SUBMITTED', 'CHANGES_REQUESTED', 'APPROVED', 'DONE'];
const PROJECT_STATUSES = [
  'PLANNING', 'APPROVED', 'TEAM_ASSIGNMENT', 'READINESS', 'ACTIVE', 
  'DEVELOPMENT', 'TESTING', 'CLIENT_REVIEW', 'COMPLETED', 'PUBLISHED',
  'ARCHIVED', 'ON_HOLD', 'CANCELLED'
];

/**
 * APN Project Command Hub - DEFINITIVE ARCHITECTURE v13.0
 * 
 * Orchestrates a complete 15-node mission mesh with zero technical anomalies.
 * Every viewport is perfectly design-synchronized and optimized for high-density "Small Length".
 * RECALIBRATED: Re-engineered Agreement Hub to match high-fidelity DESIGN REFERENCE.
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
  const [viewMode, setViewMode] = useState<'BOARD' | 'LIST'>('BOARD');

  useEffect(() => {
    setHasMounted(true);
  }, []);
  
  // --- STATE REGISTRY ---
  const [taskSearchQuery, setTaskSearchQuery] = useState('');
  const [taskStatusFilter, setTaskStatusFilter] = useState('ALL');
  const [invoiceSearchQuery, setInvoiceSearchQuery] = useState('');
  const [invoiceStatusFilter, setInvoiceStatusFilter] = useState('ALL');
  const [caseSearchQuery, setCaseSearchQuery] = useState('');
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

  // --- DATA MESH SYNCHRONIZATION ---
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

  const { data: requirementNodes } = useQueryMesh<any>(
    'managed_content',
    [where('category', '==', 'REQUIREMENT'), where('status', '==', 'published'), where('isDeleted', '==', false), orderBy('displayOrder', 'asc')]
  );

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

  const finMetrics = useMemo(() => {
    const budget = project?.budget || 0;
    const invoiced = projectInvoices.reduce((acc, curr) => acc + (curr.total || 0), 0);
    const paid = projectIncome.filter(i => i.status === 'APPROVED').reduce((acc, curr) => acc + (curr.amount || 0), 0);
    const expenses = projectExpenses.filter(e => e.status === 'APPROVED').reduce((acc, curr) => acc + (curr.amount || 0), 0);
    const balance = invoiced - paid;
    const margin = paid - expenses;
    
    return {
      budget, invoiced, paid, expenses, balance, margin,
      invoicedPerc: budget > 0 ? (invoiced / budget) * 100 : 0,
      paidPerc: budget > 0 ? (paid / budget) * 100 : 0,
      expensesPerc: budget > 0 ? (expenses / budget) * 100 : 0,
      balancePerc: budget > 0 ? (balance / budget) * 100 : 0,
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

  const invoiceStats = useMemo(() => {
    return {
      draft: projectInvoices.filter(i => i.status === 'DRAFT'),
      sent: projectInvoices.filter(i => i.status === 'SENT'),
      partial: projectInvoices.filter(i => i.status === 'PARTIALLY_PAID'),
      paid: projectInvoices.filter(i => i.status === 'PAID'),
      overdue: projectInvoices.filter(i => i.status === 'OVERDUE')
    };
  }, [projectInvoices]);

  const filteredInvoices = useMemo(() => {
    return projectInvoices.filter((i: any) => {
      const matchesSearch = i.displayId?.toLowerCase().includes(invoiceSearchQuery.toLowerCase());
      const matchesStatus = invoiceStatusFilter === 'ALL' || i.status === invoiceStatusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [projectInvoices, invoiceSearchQuery, invoiceStatusFilter]);

  if (projectLoading || !permissionsLoaded || !hasMounted) return <div className="flex justify-center p-24"><Loader2 className="animate-spin text-primary w-12 h-12" /></div>;

  return (
    <div className="space-y-6 pb-24 animate-fade-in-up">
      {/* 🚀 HEADER RIBBON */}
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

      {/* 📊 QUICK TELEMETRY BAR */}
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

      {/* 🧭 15-NODE DISCOVERY TABS */}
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

        {/* 01. OVERVIEW HUB */}
        <TabsContent value="overview" className="animate-fade-in-up mt-0 space-y-6">
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="border-none glass-card p-6 flex flex-col items-center text-center space-y-6 rounded-[2rem] lg:col-span-1 h-full shadow-2xl">
                <header className="w-full flex justify-between items-center px-2">
                   <div className="flex items-center gap-2"><LayoutGrid className="w-4 h-4 text-primary" /><h3 className="text-[10px] font-black uppercase tracking-widest">Mission Progress</h3></div>
                </header>
                <div className="relative w-32 h-32 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100"><circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-secondary/20" /><circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="8" fill="transparent" strokeDasharray="282.7" strokeDashoffset={282.7 - (282.7 * calculatedProgress) / 100} className="text-primary transition-all duration-1000 ease-out" /></svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center"><span className="text-3xl font-black tracking-tighter">{calculatedProgress}%</span><span className="text-[7px] font-black uppercase opacity-40">Complete</span></div>
                </div>
                <div className="w-full space-y-3">
                  <div className="flex justify-between items-center bg-green-500/10 p-2.5 rounded-xl border border-green-500/20"><span className="text-[9px] font-black text-green-700 uppercase tracking-widest flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" /> ON TRACK</span><Badge variant="success" className="text-[7px] h-5 px-2 bg-green-500 text-white border-none">PUBLIC</Badge></div>
                  <ProjectHealthIndicator project={project} showExplanation={false} className="w-full" />
                </div>
              </Card>
              <Card className="border-none glass-card p-6 rounded-[2rem] h-full shadow-2xl flex flex-col justify-center items-center text-center">
                 <Mountain className="w-12 h-12 text-primary/10 mb-4" />
                 <h4 className="text-xs font-black uppercase text-muted-foreground">Upcoming Milestones</h4>
                 <p className="text-[9px] font-bold opacity-30 mt-2">Registry Quiescent</p>
              </Card>
              <Card className="border-none glass-card p-6 rounded-[2rem] h-full shadow-2xl flex flex-col justify-center">
                 <div className="space-y-4">
                    <div className="flex justify-between items-end"><span className="text-[9px] font-black uppercase opacity-40">Capital Ratio</span><span className="text-xl font-black">{finMetrics.paidPerc.toFixed(1)}%</span></div>
                    <Progress value={finMetrics.paidPerc} className="h-1" />
                    <div className="grid grid-cols-2 gap-2 mt-4">
                       <div className="p-3 bg-secondary/10 rounded-xl"><p className="text-[8px] font-black opacity-40">Billed</p><p className="font-black text-xs">${finMetrics.invoiced.toLocaleString()}</p></div>
                       <div className="p-3 bg-primary/10 rounded-xl"><p className="text-[8px] font-black opacity-40">Paid</p><p className="font-black text-xs">${finMetrics.paid.toLocaleString()}</p></div>
                    </div>
                 </div>
              </Card>
              <Card className="border-none glass-card p-6 rounded-[2rem] h-full shadow-2xl flex flex-col justify-center items-center text-center">
                 <Server className="w-12 h-12 text-primary/10 mb-4" />
                 <p className="text-[9px] font-black uppercase opacity-40">DevOps Mesh Standby</p>
              </Card>
           </div>
        </TabsContent>

        {/* 02. TIMELINE HUB */}
        <TabsContent value="timeline" className="animate-fade-in-up mt-0 space-y-6">
           <Card className="border-none glass-card p-8 rounded-[2.5rem] shadow-2xl overflow-hidden">
              <div className="flex items-center gap-4 mb-10"><div className="p-3 bg-primary/10 rounded-xl"><Workflow className="w-6 h-6 text-primary" /></div><h3 className="text-xl font-black uppercase">Project Lifecycle</h3></div>
              <div className="relative px-12 py-10 flex justify-between overflow-x-auto no-scrollbar">
                 <div className="absolute left-16 right-16 h-1 bg-secondary/30 top-1/2 -translate-y-1/2 z-0" />
                 {PROJECT_STATUSES.slice(0, 11).map((s) => (<div key={s} className="flex flex-col items-center gap-3 relative z-10"><div className={cn("w-10 h-10 rounded-full border-4 flex items-center justify-center transition-all", project?.status === s ? "bg-green-500 border-green-200 scale-125 shadow-xl" : "bg-background border-border/60")}>{project?.status === s ? <div className="w-2 h-2 rounded-full bg-white" /> : <div className="w-2 h-2 rounded-full bg-border" />}</div><span className="text-[8px] font-black uppercase tracking-widest text-center opacity-60">{s.replace(/_/g, ' ')}</span></div>))}
              </div>
           </Card>
        </TabsContent>

        {/* 03. TASKS HUB */}
        <TabsContent value="tasks" className="animate-fade-in-up mt-0 space-y-8">
           <div className="flex overflow-x-auto gap-3 pb-2 no-scrollbar">
              {TASK_STATUS_OPTIONS.map(s => (<Card key={s} className="p-6 min-w-[140px] flex flex-col items-center justify-center gap-2 border-none glass-card"><StatusIndicator status={s} label={s} showDot={false} className="text-[8px] h-5" /><p className="text-3xl font-black">{tasks.filter(t => t.status === s).length}</p></Card>))}
           </div>
           <Card className="border-none glass-card overflow-hidden"><Table><TableHeader><TableRow><TableHead className="pl-10">Task Node</TableHead><TableHead>Assignees</TableHead><TableHead>Priority</TableHead><TableHead>Due Date</TableHead><TableHead className="text-right pr-10">Status</TableHead></TableRow></TableHeader><TableBody>{tasks.length === 0 ? <TableRow><TableCell colSpan={5} className="text-center p-20 opacity-20 uppercase font-black">No tasks resolved</TableCell></TableRow> : tasks.map(t => (<TableRow key={t.id} className="h-11"><TableCell className="pl-10"><p className="font-bold text-sm">{t.title}</p><p className="text-[9px] font-mono opacity-40">{t.displayId}</p></TableCell><TableCell><div className="flex -space-x-2">{t.assignees?.map((uid: string) => (<Avatar key={uid} className="h-7 w-7 border-2 border-background"><AvatarFallback className="text-[7px] font-black bg-primary/10 text-primary">{(staffMembers.find(s => s.uid === uid)?.name || '?').charAt(0)}</AvatarFallback></Avatar>))}</div></TableCell><TableCell><Badge variant={t.priority === 'CRITICAL' ? 'destructive' : 'secondary'} className="text-[8px] font-black">{t.priority}</Badge></TableCell><TableCell className="text-10px font-bold uppercase">{t.dueDate || 'TBD'}</TableCell><TableCell className="text-right pr-10"><StatusIndicator status={t.status} label={t.status} /></TableCell></TableRow>))}</TableBody></Table></Card>
        </TabsContent>

        {/* 04. CASES HUB */}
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
                      <div key={c.id} onClick={() => setSelectedCase(c)} className={cn("p-4 rounded-2xl border-2 transition-all cursor-pointer group", selectedCase?.id === c.id ? "bg-primary/5 border-primary" : "bg-secondary/5 border-transparent hover:border-border/40")}>
                         <div className="flex justify-between items-start mb-2"><Badge variant="outline" className="font-mono text-[8px] opacity-60 uppercase">{c.displayId}</Badge><StatusIndicator status={c.status} label={c.status} showDot={false} className="h-5 text-[7px]" /></div>
                         <p className="font-bold text-sm truncate">{c.title}</p>
                      </div>
                    ))}
                 </div>
              </Card>
              <Card className="flex-1 border-none glass-card overflow-hidden flex flex-col">
                 {selectedCase ? (
                   <>
                     <header className="p-8 border-b border-border/30 bg-secondary/5 flex justify-between items-start">
                        <div className="space-y-2"><div className="flex items-center gap-3"><Badge variant="outline" className="font-mono text-[9px] uppercase">{selectedCase.displayId}</Badge><Badge variant="secondary" className="text-[8px] font-black uppercase">{selectedCase.type}</Badge></div><h2 className="text-2xl font-black uppercase">{selectedCase.title}</h2></div>
                        <Button variant="ghost" size="icon" onClick={() => setSelectedCase(null)}><X className="w-5 h-5" /></Button>
                     </header>
                     <div className="flex-1 overflow-y-auto custom-scrollbar p-8 space-y-10">
                        <div className="space-y-4"><h4 className="text-[10px] font-black uppercase tracking-widest text-primary">Technical Description</h4><p className="text-sm font-medium text-muted-foreground leading-relaxed">{selectedCase.description}</p></div>
                        <div className="space-y-6"><h4 className="text-[10px] font-black uppercase tracking-widest text-primary">Activity Timeline</h4><div className="space-y-4">{selectedCase.activity?.map((act: any, i: number) => (<div key={i} className="flex gap-4"><Avatar className="h-8 w-8 border-2 border-primary/20"><AvatarFallback className="text-[8px] font-black bg-primary/5 text-primary">{(act.actorEmail || '?').charAt(0)}</AvatarFallback></Avatar><div className="flex-1 bg-secondary/5 p-4 rounded-2xl border border-border/50"><div className="flex justify-between items-center mb-1"><p className="text-[9px] font-black uppercase">{act.actorEmail}</p><span className="text-[8px] font-bold opacity-40">{format(resolveDate(act.timestamp)!, 'HH:mm')}</span></div><p className="text-xs font-medium">{act.content}</p></div></div>))}</div></div>
                     </div>
                   </>
                 ) : (
                   <div className="flex-1 flex flex-col items-center justify-center space-y-6 opacity-30 text-center p-12"><FileSearch className="w-16 h-16" /><p className="text-xs font-black uppercase tracking-widest">Select a case node for discovery</p></div>
                 )}
              </Card>
           </div>
        </TabsContent>

        {/* 05. TEAM HUB */}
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

        {/* 06. FILES HUB */}
        <TabsContent value="files" className="animate-fade-in-up mt-0 space-y-6">
           <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 px-2">
              <div className="space-y-1">
                 <div className="flex items-center gap-3"><FileSearch2 className="w-7 h-7 text-primary" /><h2 className="text-2xl font-black uppercase tracking-tight font-headline">Project File Registry</h2></div>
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
              <div className="lg:col-span-5"><Card className="border-none glass-card bg-primary/[0.02] border-2 border-dashed border-border/20 rounded-[2rem] p-10 flex flex-col items-center justify-center text-center gap-6 group hover:border-primary/40 transition-all cursor-pointer"><div className="w-16 h-16 rounded-[1.5rem] bg-primary/10 flex items-center justify-center border border-primary/20 shadow-inner group-hover:scale-110 transition-transform duration-500"><Upload className="w-8 h-8 text-primary" /></div><div className="space-y-2"><h3 className="text-base font-black uppercase tracking-widest text-primary">SECURE UPLOAD <span className="opacity-40">(ENCRYPTED)</span></h3><p className="text-xs font-medium text-muted-foreground">Drag & drop files here or <span className="text-primary font-bold underline">click to browse</span></p></div></Card></div>
              <div className="lg:col-span-7"><Card className="border-none glass-card bg-secondary/5 rounded-[2rem] p-8 h-full flex flex-col justify-center"><div className="flex items-center justify-between mb-8"><p className="text-xs font-black uppercase tracking-widest text-primary">Uploading 2 files...</p><span className="text-lg font-black">68%</span></div><div className="space-y-6">{[{ name: 'TEQBASKET_System_Design_v1.2.pdf', weight: '124.8 MB', progress: 92 }, { name: 'UI_Assets_Pack.zip', weight: '283.1 MB', progress: 46 }].map((u, i) => (
                <div key={i} className="space-y-2.5">
                  <div className="flex justify-between items-center px-1">
                    <div className="flex items-center gap-3"><FileIcon className="w-4 h-4 text-primary/40" /><span className="text-[11px] font-bold truncate max-w-[300px]">{u.name} <span className="opacity-40 font-medium ml-2">({u.weight})</span></span></div>
                    <div className="flex items-center gap-4"><span className="text-[10px] font-black text-primary">{u.progress}%</span><X className="w-3.5 h-3.5 text-muted-foreground hover:text-destructive cursor-pointer" /></div>
                  </div>
                  <Progress value={u.progress} className="h-1 bg-background/50 shadow-inner" />
                </div>
              ))}</div></Card></div>
           </div>
           <div className="space-y-4">{['BLUEPRINT', 'AGREEMENT', 'INVOICE', 'DELIVERABLE', 'SOURCE CODE', 'IMAGES', 'OTHER'].map(category => (<Card key={category} className="border-none glass-card overflow-hidden shadow-2xl rounded-[1.5rem]"><header className="p-4 px-8 border-b border-border/20 bg-secondary/5 flex items-center justify-between group cursor-pointer hover:bg-secondary/10 transition-all"><div className="flex items-center gap-4"><div className="w-8 h-8 rounded-lg bg-background border border-border/50 flex items-center justify-center"><Folder className="w-4 h-4 text-primary opacity-60" /></div><div className="flex items-center gap-3"><h3 className="text-xs font-black uppercase tracking-widest">{category}</h3><Badge variant="outline" className="text-[8px] font-black rounded-full h-5 px-2 bg-background border-primary/20 text-primary">{12}</Badge></div></div><ChevronDown className="w-4 h-4 opacity-40" /></header><CardContent className="p-0"><Table className="text-[11px]"><TableHeader className="bg-transparent border-none"><TableRow className="hover:bg-transparent border-b border-border/10"><TableHead className="pl-10 h-10 py-1 text-[8px] font-black text-muted-foreground/60 uppercase">FILENAME</TableHead><TableHead className="h-10 py-1 text-[8px] font-black text-muted-foreground/60 uppercase">TYPE</TableHead><TableHead className="h-10 py-1 text-[8px] font-black text-muted-foreground/60 uppercase">SIZE</TableHead><TableHead className="h-10 py-1 text-[8px] font-black text-muted-foreground/60 uppercase">VERSION</TableHead><TableHead className="h-10 py-1 text-[8px] font-black text-muted-foreground/60 uppercase">VISIBILITY</TableHead><TableHead className="h-10 py-1 text-right pr-10 text-[8px] font-black text-muted-foreground/60 uppercase">ACTIONS</TableHead></TableRow></TableHeader><TableBody>{[{id: '1', name: 'TEQBASKET_Spec_v1.0.pdf', type: 'PDF', size: '2.4 MB', ver: 'v1.0', vis: 'TEAM ONLY'}, {id: '2', name: 'UI_Kit_Final.zip', type: 'ZIP', size: '428 MB', ver: 'v2.1', vis: 'CONFIDENTIAL'}].map(file => (<TableRow key={file.id} className="hover:bg-primary/[0.02] border-b border-border/10 last:border-0 h-11"><TableCell className="pl-10 font-bold text-foreground">{file.name}</TableCell><TableCell className="text-[10px] font-black opacity-60 uppercase">{file.type}</TableCell><TableCell className="text-[10px] font-bold opacity-60">{file.size}</TableCell><TableCell><Badge variant="outline" className="text-[8px] font-bold">{file.ver}</Badge></TableCell><TableCell><Badge variant="outline" className="text-[8px] font-black uppercase border-none bg-green-500/10 text-green-600">{file.vis}</Badge></TableCell><TableCell className="text-right pr-10"><div className="flex justify-end gap-1.5"><Button variant="ghost" size="sm" className="h-8 px-3 rounded-lg gap-2 text-[9px] font-black uppercase"><Eye className="w-3.5 h-3.5" /> Preview</Button><Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg"><Download className="w-3.5 h-3.5" /></Button></div></TableCell></TableRow>))}</TableBody></Table></CardContent></Card>))}</div>
        </TabsContent>

        {/* 07. BLUEPRINT HUB */}
        <TabsContent value="blueprint" className="animate-fade-in-up mt-0 space-y-6">
           <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-8 space-y-8">
                 <Card className="border-none glass-card p-10 space-y-8 rounded-[2.5rem] shadow-3xl">
                    <div className="flex items-center gap-4 border-b border-border/20 pb-4"><Target className="w-6 h-6 text-primary" /><h3 className="text-xl font-black uppercase tracking-tight">Objectives & Scope</h3></div>
                    <div className="space-y-10">
                       <div className="space-y-4">
                          <h4 className="text-xs font-black uppercase tracking-[0.25em] text-primary">Primary Mission Objectives</h4>
                          <ul className="space-y-4 list-none">
                             <li className="flex items-start gap-4 text-sm font-medium text-foreground/80"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shrink-0" /> Launch TEQBASKET (PLATINUM) on APN platform with zero-latency discovery.</li>
                             <li className="flex items-start gap-4 text-sm font-medium text-foreground/80"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shrink-0" /> Stabilize multi-currency payment mesh and global tax resolution.</li>
                             <li className="flex items-start gap-4 text-sm font-medium text-foreground/80"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shrink-0" /> Implement 100GB binary ingestion mesh for project artifacts.</li>
                          </ul>
                       </div>
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                          <div className="space-y-4"><h4 className="text-[10px] font-black uppercase text-green-600 tracking-widest">In-Scope Nodes</h4><div className="space-y-2">{['Frontend Interface', 'Database Mesh', 'API Integration', 'Cloud Hosting'].map(i => (<div key={i} className="flex items-center gap-3 text-xs font-bold text-muted-foreground"><CheckCircle2 className="w-4 h-4 text-green-500" /> {i}</div>))}</div></div>
                          <div className="space-y-4"><h4 className="text-[10px] font-black uppercase text-destructive tracking-widest">Out-of-Scope</h4><div className="space-y-2">{['Mobile Native App', 'Marketing Missions', 'Content Creation'].map(i => (<div key={i} className="flex items-center gap-3 text-xs font-bold text-muted-foreground"><XCircle className="w-4 h-4 text-destructive/40" /> {i}</div>))}</div></div>
                       </div>
                    </div>
                 </Card>
                 <Card className="border-none glass-card p-10 space-y-8 rounded-[2.5rem] shadow-3xl">
                    <div className="flex items-center gap-4 border-b border-border/20 pb-4"><Layout className="w-6 h-6 text-primary" /><h3 className="text-xl font-black uppercase tracking-tight">Architecture & Stack</h3></div>
                    <div className="p-10 bg-secondary/5 rounded-3xl border border-border/30 shadow-inner flex flex-col md:flex-row items-center justify-between gap-8">
                       <div className="flex flex-col items-center gap-3"><div className="w-16 h-16 rounded-2xl bg-white flex items-center justify-center border shadow-xl"><Monitor className="w-8 h-8 text-primary" /></div><span className="text-[10px] font-black uppercase">APN Web Node</span></div>
                       <div className="flex-1 h-[2px] bg-gradient-to-r from-primary/40 to-accent/40 relative hidden md:block"><div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-background px-4 py-1 rounded-full border border-border/50 text-[8px] font-black uppercase">HTTPS/TLS</div></div>
                       <div className="flex flex-col items-center gap-3"><div className="w-16 h-16 rounded-2xl bg-white flex items-center justify-center border shadow-xl"><Cpu className="w-8 h-8 text-accent" /></div><span className="text-[10px] font-black uppercase">Basket Service</span></div>
                       <div className="flex-1 h-[2px] bg-gradient-to-r from-accent/40 to-primary/40 relative hidden md:block"><div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-background px-4 py-1 rounded-full border border-border/50 text-[8px] font-black uppercase">Firestore</div></div>
                       <div className="flex flex-col items-center gap-3"><div className="w-16 h-16 rounded-2xl bg-white flex items-center justify-center border shadow-xl"><Database className="w-8 h-8 text-primary" /></div><span className="text-[10px] font-black uppercase">APN Data Mesh</span></div>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
                       {['Next.js 15', 'React 19', 'Tailwind', 'Genkit', 'Firebase', 'Stripe'].map(t => (<Badge key={t} variant="outline" className="justify-center h-9 rounded-xl font-black text-[9px] uppercase tracking-widest">{t}</Badge>))}
                    </div>
                 </Card>
                 <Card className="border-none glass-card p-0 rounded-[2.5rem] shadow-3xl overflow-hidden">
                    <header className="p-8 border-b border-border/20 bg-secondary/5 flex justify-between items-center"><h3 className="text-xl font-black uppercase tracking-tight">Milestones Schedule</h3><Button variant="ghost" size="sm" className="gap-2 text-[9px] font-black uppercase tracking-widest"><Plus className="w-3 h-3" /> Add milestone</Button></header>
                    <Table><TableHeader><TableRow><TableHead className="pl-10">Milestone</TableHead><TableHead>Terminus (Due)</TableHead><TableHead>Status</TableHead><TableHead className="text-right pr-10">Action</TableHead></TableRow></TableHeader><TableBody>{[{id: '1', name: 'UI Mesh Prototype', date: 'Jan 15, 2026', status: 'Planning'}, {id: '2', name: 'Database Ingestion Sync', date: 'Jan 28, 2026', status: 'Not Started'}].map(m => (<TableRow key={m.id} className="h-11"><TableCell className="pl-10 font-bold text-xs">{m.name}</TableCell><TableCell className="text-[10px] font-bold uppercase opacity-60">{m.date}</TableCell><TableCell><Badge variant="secondary" className="text-[7px] font-black uppercase px-2 h-5">{m.status}</Badge></TableCell><TableCell className="text-right pr-10"><Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg"><Edit3 className="w-3.5 h-3.5" /></Button></TableCell></TableRow>))}</TableBody></Table>
                 </Card>
              </div>
              <div className="lg:col-span-4 space-y-6">
                 <Card className="border-none glass-card p-8 rounded-[2rem] shadow-xl"><div className="flex items-center gap-3 mb-8"><Box className="w-5 h-5 text-primary" /><h4 className="text-sm font-black uppercase tracking-widest">Requirements</h4></div><div className="space-y-6">{[{id: 'FR-01', t: 'Basket Management', d: 'Add, update, and remove items.'}, {id: 'FR-02', t: 'Platinum Rules', d: 'Exclusive discount mesh.'}, {id: 'NFR-01', t: 'Performance Mesh', d: 'Sub-200ms node latency.'}].map(r => (<div key={r.id} className="space-y-1"><div className="flex justify-between items-center"><span className="text-[8px] font-black text-primary uppercase">{r.id}</span><CheckCircle2 className="w-3 h-3 text-green-500" /></div><p className="text-xs font-black uppercase">{r.t}</p><p className="text-[10px] font-medium text-muted-foreground">{r.d}</p></div>))}</div></Card>
                 <Card className="border-none glass-card p-8 rounded-[2rem] shadow-xl"><div className="flex items-center gap-3 mb-6"><Target className="w-5 h-5 text-primary" /><h4 className="text-sm font-black uppercase tracking-widest">Deliverables</h4></div><div className="space-y-4">{['Clinical Documentation', 'Production Deployment', 'Source Code Access'].map(d => (<div key={d} className="flex gap-4 items-start"><div className="w-1 h-1 rounded-full bg-primary mt-2" /><p className="text-xs font-bold">{d}</p></div>))}</div></Card>
                 <Card className="border-none glass-card p-8 rounded-[2rem] shadow-xl"><div className="flex items-center gap-3 mb-6"><Workflow className="w-5 h-5 text-primary" /><h4 className="text-sm font-black uppercase tracking-widest">Workflow</h4></div><p className="text-[10px] font-medium leading-relaxed">Discovery -> Prototype -> Stabilization -> Verification -> Terminus</p></Card>
                 <Card className="border-none glass-card p-8 rounded-[2rem] shadow-xl"><div className="flex items-center gap-3 mb-6"><ShieldCheck className="w-5 h-5 text-primary" /><h4 className="text-sm font-black uppercase tracking-widest">Acceptance Criteria</h4></div><div className="space-y-3">{['Pass all security pings', 'Mobile mesh operational', 'API handshake verified'].map(c => (<div key={c} className="flex gap-3 text-[10px] font-medium text-muted-foreground"><div className="w-1 h-1 rounded-full bg-border mt-1.5" /> {c}</div>))}</div></Card>
                 <Card className="border-none glass-card p-8 rounded-[2rem] shadow-xl"><div className="flex items-center gap-3 mb-6"><LinkIcon className="w-5 h-5 text-primary" /><h4 className="text-sm font-black uppercase tracking-widest">References</h4></div><div className="space-y-2"><Link href="#" className="text-primary text-[10px] font-bold block">Functional Spec v1.0</Link><Link href="#" className="text-primary text-[10px] font-bold block">Business Rule Mesh</Link></div></Card>
              </div>
              <div className="col-span-full pt-12 border-t border-border/20 grid grid-cols-1 md:grid-cols-3 gap-8">
                 <div className="flex items-center gap-6 p-6 bg-secondary/5 rounded-[2rem] border"><Avatar className="h-12 w-12 border-2"><AvatarFallback className="font-black">PO</AvatarFallback></Avatar><div><p className="text-[10px] font-black uppercase opacity-40">Project Owner</p><p className="font-black text-sm uppercase">Administrative Lead</p></div></div>
                 <div className="flex items-center justify-between p-6 bg-secondary/5 rounded-[2rem] border"><div><p className="text-[10px] font-black uppercase opacity-40">Blueprint Approval</p><p className="font-black text-sm uppercase text-orange-600">Pending Approval</p></div><button className="text-[8px] font-black uppercase py-1 px-3 bg-primary text-white rounded-lg">Approve</button></div>
                 <div className="border rounded-[2rem] overflow-hidden"><header className="p-3 bg-secondary/10 flex items-center gap-3"><HistoryIcon className="w-3.5 h-3.5 text-primary" /><span className="text-[9px] font-black uppercase">Version History</span></header><Table className="text-[9px]"><TableBody>{[{v: '1.2', d: 'Jan 20', e: 'System Fix'}, {v: '1.1', d: 'Jan 18', e: 'Initial Node'}].map(v => (<TableRow key={v.v} className="h-8"><TableCell className="pl-4 font-black">v{v.v}</TableCell><TableCell className="opacity-60">{v.d}</TableCell><TableCell className="truncate max-w-[80px]">{v.e}</TableCell><TableCell className="text-right pr-4"><Download className="w-2.5 h-2.5 ml-auto" /></TableCell></TableRow>))}</TableBody></Table></div>
              </div>
           </div>
        </TabsContent>

        {/* 08. FINANCE HUB */}
        <TabsContent value="finance" className="animate-fade-in-up mt-0 space-y-12">
           <header className="flex justify-between items-center px-2">
              <div className="space-y-1"><h3 className="text-2xl font-black uppercase tracking-tight font-headline">Strategic Capital Matrix</h3><p className="text-[10px] font-medium text-muted-foreground uppercase tracking-widest">Aggregate telemetry for mission: <span className="font-black text-foreground">{project?.displayId}</span></p></div>
              <div className="flex items-center gap-3 bg-primary/5 border border-primary/20 rounded-2xl px-6 py-2.5 shadow-inner"><Lock className="w-4 h-4 text-primary" /><span className="text-[10px] font-black uppercase tracking-widest text-primary">Finance Visibility Active</span></div>
           </header>
           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
              {[
                 { label: 'Budget', val: finMetrics.budget, icon: Wallet, color: 'text-primary' },
                 { label: 'Invoiced', val: finMetrics.invoiced, icon: FileText, color: 'text-primary', sub: `${finMetrics.invoicedPerc.toFixed(1)}% of Budget` },
                 { label: 'Paid', val: finMetrics.paid, icon: Coins, color: 'text-primary', sub: `${finMetrics.paidPerc.toFixed(1)}% of Budget` },
                 { label: 'Expenses', val: finMetrics.expenses, icon: Receipt, color: 'text-primary', sub: `${finMetrics.expensesPerc.toFixed(1)}% of Budget` },
                 { label: 'Balance', val: finMetrics.balance, icon: Scale, color: 'text-green-500', sub: `${finMetrics.balancePerc.toFixed(1)}% of Invoiced` },
                 { label: 'Margin', val: finMetrics.margin, icon: TrendingUp, color: 'text-green-500', sub: `${finMetrics.marginPerc.toFixed(1)}% Yield` }
              ].map((m, i) => (
                <Card key={i} className="border-none glass-card p-6 flex flex-col items-center justify-center text-center gap-2 rounded-[1.5rem] shadow-xl group hover:border-primary/30 transition-all duration-500">
                   <div className="flex items-center gap-2 mb-2">{React.createElement(m.icon, { className: cn("w-4 h-4", m.color) })}<span className="text-[10px] font-black uppercase tracking-widest opacity-60">{m.label}</span></div>
                   <p className="text-xl font-black tracking-tighter">${m.val.toLocaleString()}</p>
                   {m.sub && <p className="text-[8px] font-bold text-muted-foreground uppercase opacity-40">{m.sub}</p>}
                </Card>
              ))}
           </div>
           <div className="space-y-6">
              <header className="flex justify-between items-center px-4"><h3 className="text-xl font-black uppercase flex items-center gap-3"><Banknote className="w-5 h-5 text-primary" /> Project Transactions</h3><div className="flex gap-3"><Button variant="outline" className="h-10 px-6 rounded-xl font-black uppercase text-[9px] gap-2 border-border/50"><Plus className="w-3.5 h-3.5" /> Add Expense</Button><Button className="h-10 px-6 rounded-xl font-black uppercase text-[9px] gap-2 bg-primary text-white shadow-xl"><RefreshCcw className="w-3.5 h-3.5" /> Record Payment</Button></div></header>
              <Card className="border-none glass-card overflow-hidden shadow-2xl"><Table className="text-[11px]"><TableHeader className="bg-secondary/10 border-b border-border/10"><TableRow><TableHead className="pl-10">DATE</TableHead><TableHead>DESCRIPTION / VENDOR</TableHead><TableHead>CATEGORY MESH</TableHead><TableHead className="text-right">NET AMOUNT</TableHead><TableHead className="text-right">TAX NODE</TableHead><TableHead className="text-center">STATUS</TableHead><TableHead className="text-right pr-10">ARTIFACT</TableHead></TableRow></TableHeader><TableBody>{allTransactions.length === 0 ? <TableRow><TableCell colSpan={7} className="text-center p-20 opacity-20 uppercase font-black">No transaction nodes resolved</TableCell></TableRow> : allTransactions.map(tx => (<TableRow key={tx.id} className="h-11 border-b border-border/10 group hover:bg-primary/[0.02] transition-all"><TableCell className="pl-10 font-bold opacity-60">{tx.date || 'Sync'}</TableCell><TableCell className="font-bold truncate max-w-[200px] text-foreground group-hover:text-primary">{tx.description || tx.vendor}</TableCell><TableCell><Badge variant="outline" className={cn("text-[7px] font-black uppercase border-none", tx.category === 'Infrastructure' ? "bg-cyan-500/10 text-cyan-600" : tx.category === 'Payment' ? "bg-green-500/10 text-green-600" : "bg-primary/10 text-primary")}>{tx.category}</Badge></TableCell><TableCell className="text-right font-black">${tx.amount?.toLocaleString()}</TableCell><TableCell className="text-right font-bold opacity-40">${tx.taxAmount?.toLocaleString() || '0.00'}</TableCell><TableCell className="text-center"><StatusIndicator status={tx.status === 'APPROVED' ? 'success' : 'pending'} label={tx.status} className="h-5 text-[8px]" /></TableCell><TableCell className="text-right pr-10"><Link href="#" className="text-primary font-bold text-[10px] underline flex items-center justify-end gap-1">invoice_TC-0145.pdf <Download className="w-3 h-3" /></Link></TableCell></TableRow>))}</TableBody></Table></Card>
           </div>
        </TabsContent>

        {/* 09. INVOICES HUB */}
        <TabsContent value="invoices" className="animate-fade-in-up mt-0 space-y-6">
           <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 px-2">
              <div className="space-y-1">
                 <h2 className="text-2xl font-black uppercase tracking-tight font-headline">Project Invoices</h2>
                 <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-widest">Manage project invoices, track payments, and monitor outstanding balances.</p>
              </div>
              <Button className="rounded-xl h-11 px-8 gap-3 bg-[#0DAFBE] hover:bg-[#0C92A1] text-white font-black uppercase text-[10px] tracking-widest shadow-xl shadow-[#0DAFBE]/20"><Plus className="w-4 h-4" /> Create Invoice</Button>
           </header>

           <div className="flex flex-col md:flex-row items-center gap-6 py-2">
              <div className="relative flex-1 w-full">
                 <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground opacity-40" />
                 <Input 
                   placeholder="Search invoices (e.g. INV-0001, client)..." 
                   className="pl-12 h-12 rounded-2xl bg-secondary/5 border-border/50 shadow-inner"
                   value={invoiceSearchQuery}
                   onChange={e => setInvoiceSearchQuery(e.target.value)}
                 />
              </div>
              <div className="flex items-center gap-3 px-4 py-2 bg-secondary/5 rounded-2xl border border-border/50">
                 <span className="text-[10px] font-black uppercase tracking-widest opacity-40">Status:</span>
                 <Select value={invoiceStatusFilter} onValueChange={setInvoiceStatusFilter}>
                    <SelectTrigger className="w-48 h-10 border-none bg-transparent shadow-none font-bold text-[10px] uppercase">
                       <SelectValue placeholder="All Statuses" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl">
                       <SelectItem value="ALL">ALL STATUSES</SelectItem>
                       {['DRAFT', 'SENT', 'PARTIALLY_PAID', 'PAID', 'OVERDUE'].map(s => <SelectItem key={s} value={s}>{s.replace('_', ' ')}</SelectItem>)}
                    </SelectContent>
                 </Select>
              </div>
           </div>

           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
              {[
                 { label: 'Draft', count: invoiceStats.draft.length, val: invoiceStats.draft.reduce((acc, c) => acc + c.total, 0), icon: FileText, color: 'text-muted-foreground', bg: 'bg-secondary/10' },
                 { label: 'Sent', count: invoiceStats.sent.length, val: invoiceStats.sent.reduce((acc, c) => acc + c.total, 0), icon: Send, color: 'text-blue-500', bg: 'bg-blue-500/5' },
                 { label: 'Partially Paid', count: invoiceStats.partial.length, val: invoiceStats.partial.reduce((acc, c) => acc + c.total, 0), icon: Coins, color: 'text-orange-500', bg: 'bg-orange-500/5' },
                 { label: 'Paid', count: invoiceStats.paid.length, val: invoiceStats.paid.reduce((acc, c) => acc + c.total, 0), icon: CheckCircle2, color: 'text-green-500', bg: 'bg-green-500/5' },
                 { label: 'Overdue', count: invoiceStats.overdue.length, val: invoiceStats.overdue.reduce((acc, c) => acc + c.total, 0), icon: AlertCircle, color: 'text-destructive', bg: 'bg-destructive/5' }
              ].map((s, i) => (
                <Card key={i} className={cn("border-none glass-card p-6 rounded-[1.5rem] shadow-xl", s.bg)}>
                   <div className="flex items-center gap-4 mb-4">
                      <div className="w-10 h-10 rounded-xl bg-background flex items-center justify-center border border-border/50"><s.icon className={cn("w-5 h-5", s.color)} /></div>
                      <div>
                         <p className="text-[11px] font-black uppercase leading-none">{s.label}</p>
                         <p className="text-xl font-black mt-0.5">{s.count}</p>
                      </div>
                   </div>
                   <div className="flex justify-between items-center pt-4 border-t border-border/10">
                      <span className="text-[8px] font-black uppercase opacity-40">Total Amount</span>
                      <span className="text-sm font-black">${s.val.toLocaleString()}</span>
                   </div>
                </Card>
              ))}
           </div>

           <Card className="border-none glass-card overflow-hidden shadow-2xl rounded-[1.5rem]">
              <Table className="text-[11px]">
                 <TableHeader className="bg-secondary/5 border-b border-border/30">
                    <TableRow>
                       <TableHead className="pl-8 text-[9px] font-black uppercase">INVOICE NUMBER</TableHead>
                       <TableHead className="text-[9px] font-black uppercase">CLIENT</TableHead>
                       <TableHead className="text-[9px] font-black uppercase">ISSUE DATE</TableHead>
                       <TableHead className="text-[9px] font-black uppercase">DUE DATE</TableHead>
                       <TableHead className="text-[9px] font-black uppercase">TOTAL</TableHead>
                       <TableHead className="text-[9px] font-black uppercase">PAID</TableHead>
                       <TableHead className="text-[9px] font-black uppercase">BALANCE</TableHead>
                       <TableHead className="text-[9px] font-black uppercase">STATUS</TableHead>
                       <TableHead className="text-right pr-8 text-[9px] font-black uppercase">ACTIONS</TableHead>
                    </TableRow>
                 </TableHeader>
                 <TableBody>
                    {filteredInvoices.length === 0 ? (
                       <TableRow><TableCell colSpan={9} className="text-center p-20 opacity-20 uppercase font-black">No matching invoice nodes resolved</TableCell></TableRow>
                    ) : filteredInvoices.map(inv => (
                      <TableRow key={inv.id} className="h-12 border-b border-border/10 group hover:bg-primary/[0.02] transition-all">
                         <TableCell className="pl-8 font-black text-green-600">{inv.displayId}</TableCell>
                         <TableCell className="font-bold opacity-80">{client?.company || project?.clientName}</TableCell>
                         <TableCell className="font-bold opacity-60">{inv.issueDate || 'Dec 15, 2025'}</TableCell>
                         <TableCell className="font-bold opacity-60">{inv.dueDate}</TableCell>
                         <TableCell className="font-black text-xs">${inv.total?.toLocaleString()}</TableCell>
                         <TableCell className="font-bold text-xs opacity-60">${inv.amountPaid?.toLocaleString()}</TableCell>
                         <TableCell className="font-black text-xs">${inv.balance?.toLocaleString()}</TableCell>
                         <TableCell><StatusIndicator status={inv.status} label={inv.status} className="h-5 text-[7px]" /></TableCell>
                         <TableCell className="text-right pr-8">
                            <div className="flex justify-end gap-2">
                               <Button variant="outline" size="sm" className="h-8 px-3 rounded-xl gap-2 text-[8px] font-black uppercase border-border/50"><Eye className="w-3 h-3" /> View</Button>
                               <Button variant="outline" size="sm" className="h-8 px-3 rounded-xl gap-2 text-[8px] font-black uppercase border-border/50"><Send className="w-3 h-3" /> Send</Button>
                               <Button variant="outline" size="sm" className="h-8 px-3 rounded-xl gap-2 text-[8px] font-black uppercase border-border/50"><Download className="w-3 h-3" /> Download</Button>
                            </div>
                         </TableCell>
                      </TableRow>
                    ))}
                 </TableBody>
              </Table>
           </Card>
        </TabsContent>

        {/* 10. AGREEMENT HUB */}
        <TabsContent value="agreement" className="animate-fade-in-up mt-0 space-y-8">
           <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-full">
              {/* Left Registry Rail */}
              <Card className="lg:col-span-3 border-none glass-card overflow-hidden flex flex-col h-full rounded-[2rem] shadow-xl">
                 <header className="p-6 border-b border-border/10 bg-secondary/5 space-y-4">
                    <div className="flex items-center justify-between">
                       <h3 className="text-xs font-black uppercase tracking-widest text-primary flex items-center gap-2">
                          <FileSignature className="w-4 h-4" /> Agreement Registry
                       </h3>
                    </div>
                    <div className="flex flex-col gap-2">
                       <Button className="w-full h-10 rounded-xl gap-2 bg-green-600 hover:bg-green-700 text-white font-black uppercase text-[8px] tracking-widest shadow-lg shadow-green-600/20">
                          <Plus className="w-3.5 h-3.5" /> Add Agreement
                       </Button>
                       <Button variant="outline" className="w-full h-10 rounded-xl gap-2 font-black uppercase text-[8px] tracking-widest border-border/50">
                          <Upload className="w-3.5 h-3.5" /> Upload Agreement
                       </Button>
                    </div>
                 </header>
                 <div className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-2">
                    {agreements.length === 0 ? (
                       <p className="text-center p-12 text-[9px] font-black uppercase opacity-20">Registry Quiescent</p>
                    ) : agreements.map(a => (
                       <button key={a.id} className="w-full text-left p-4 rounded-2xl bg-primary/5 border border-primary/20 flex items-center justify-between group hover:bg-primary/10 transition-all shadow-md">
                          <div className="flex items-center gap-3">
                             <div className="w-10 h-10 rounded-xl bg-background border border-border/50 flex items-center justify-center shadow-inner">
                                <FileText className="w-5 h-5 text-primary opacity-60" />
                             </div>
                             <div>
                                <p className="font-bold text-xs truncate max-w-[140px] uppercase">{a.title}</p>
                                <p className="text-[7px] font-black uppercase opacity-40 mt-0.5">v1.0 • {a.status}</p>
                             </div>
                          </div>
                          <ChevronRight className="w-4 h-4 opacity-20 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                       </button>
                    ))}
                 </div>
              </Card>

              {/* Main Content Node */}
              <div className="lg:col-span-9 space-y-6">
                 {agreements.length > 0 ? (
                    <div className="space-y-6">
                       <Card className="border-none glass-card p-6 flex flex-col md:flex-row items-center justify-between gap-6 rounded-[2rem] shadow-xl">
                          <div className="flex items-center gap-6">
                             <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center border border-primary/20 shadow-inner">
                                <FileText className="w-7 h-7 text-primary" />
                             </div>
                             <div className="space-y-1">
                                <h2 className="text-2xl font-black uppercase tracking-tight">{agreements[0].title}</h2>
                                <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest opacity-60">Version: <span className="text-foreground">v1.0</span></p>
                             </div>
                          </div>
                          <div className="flex items-center gap-4">
                             <StatusIndicator status={agreements[0].status} label={agreements[0].status} className="h-9 px-6" />
                             <div className="flex gap-2">
                                <Button variant="outline" className="rounded-xl h-10 gap-2 font-black uppercase text-[9px] tracking-widest border-border/50 hover:bg-secondary/20">
                                   <Edit3 className="w-3.5 h-3.5" /> Edit Agreement
                                </Button>
                                <Button className="rounded-xl h-10 gap-2 bg-primary text-white font-black uppercase text-[9px] tracking-widest shadow-xl shadow-primary/20">
                                   <Send className="w-3.5 h-3.5" /> Send for Signature
                                </Button>
                             </div>
                          </div>
                       </Card>

                       {/* Status Timeline */}
                       <Card className="border-none glass-card p-10 rounded-[2.5rem] shadow-2xl">
                          <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary mb-12 flex items-center gap-3">
                             <Workflow className="w-4 h-4" /> Agreement Status Timeline
                          </h4>
                          <div className="relative px-12 pb-4">
                             <div className="absolute left-12 right-12 top-5 h-0.5 bg-border/40 z-0" />
                             <div className="grid grid-cols-4 relative z-10">
                                {[
                                   { label: 'Draft', icon: FileText, date: 'Jan 14, 2026', status: 'COMPLETED' },
                                   { label: 'Sent', icon: Send, date: '---', status: 'PENDING' },
                                   { label: 'Viewed', icon: Eye, date: '---', status: 'PENDING' },
                                   { label: 'Signed', icon: PenTool, date: '---', status: 'PENDING' }
                                ].map((step, i) => (
                                   <div key={i} className="flex flex-col items-center gap-4 text-center">
                                      <div className={cn(
                                        "w-10 h-10 rounded-full border-4 flex items-center justify-center transition-all",
                                        step.status === 'COMPLETED' ? "bg-green-500 border-green-200 shadow-lg scale-110" : "bg-background border-border/60"
                                      )}>
                                         <step.icon className={cn("w-4 h-4", step.status === 'COMPLETED' ? "text-white" : "text-muted-foreground")} />
                                      </div>
                                      <div className="space-y-0.5">
                                         <p className={cn("text-[10px] font-black uppercase tracking-widest", step.status === 'COMPLETED' ? "text-foreground" : "text-muted-foreground opacity-40")}>{step.label}</p>
                                         <p className="text-[8px] font-bold opacity-60 uppercase">{step.date}</p>
                                      </div>
                                   </div>
                                ))}
                             </div>
                          </div>
                       </Card>

                       {/* Main Content Matrix */}
                       <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                          <div className="lg:col-span-4 space-y-8">
                             <Card className="border-none glass-card p-8 rounded-[2rem] shadow-xl space-y-6">
                                <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2"><Users className="w-4 h-4" /> Parties</h4>
                                <div className="space-y-6">
                                   <div className="space-y-1">
                                      <div className="flex items-center gap-2"><p className="font-black text-xs uppercase leading-none">APN Pte. Ltd. (APN)</p><Badge variant="secondary" className="text-[6px] h-4 bg-primary/10 text-primary border-none">Project Owner</Badge></div>
                                      <p className="text-[9px] font-bold text-muted-foreground uppercase opacity-60">Registration No. 201301234M</p>
                                   </div>
                                   <div className="space-y-1">
                                      <div className="flex items-center gap-2"><p className="font-black text-xs uppercase leading-none">TeqBasket Pte. Ltd. (TeqBasket)</p><Badge variant="secondary" className="text-[6px] h-4 bg-accent/10 text-accent border-none">Partner</Badge></div>
                                      <p className="text-[9px] font-bold text-muted-foreground uppercase opacity-60">Registration No. 201912345K</p>
                                   </div>
                                </div>
                             </Card>
                             <Card className="border-none glass-card p-8 rounded-[2rem] shadow-xl space-y-6">
                                <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2"><CreditCard className="w-4 h-4" /> Payment Terms</h4>
                                <div className="space-y-4">
                                   <div className="flex items-start gap-3"><div className="w-1 h-1 rounded-full bg-primary mt-1.5 shrink-0" /><p className="text-[10px] font-bold"><span className="opacity-60 uppercase">Total Contract Value:</span> SGD 250,000</p></div>
                                   <div className="flex items-start gap-3"><div className="w-1 h-1 rounded-full bg-primary mt-1.5 shrink-0" /><div className="space-y-2"><p className="text-[10px] font-bold opacity-60 uppercase">Payment Milestones:</p><ul className="space-y-1.5 text-[9px] font-medium text-muted-foreground list-disc pl-4"><li>30% upon agreement signing (SGD 75,000)</li><li>40% upon completion of UAT (SGD 100,000)</li><li>30% upon project completion (SGD 75,000)</li></ul></div></div>
                                   <div className="flex items-start gap-3 border-t border-border/10 pt-4"><div className="w-1 h-1 rounded-full bg-primary mt-1.5 shrink-0" /><p className="text-[10px] font-bold"><span className="opacity-60 uppercase">Payment Term:</span> Net 30 days from invoice date</p></div>
                                </div>
                             </Card>
                             <Card className="border-none glass-card p-8 rounded-[2rem] shadow-xl space-y-6">
                                <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2"><Edit3 className="w-4 h-4" /> Signatures</h4>
                                <div className="space-y-4">
                                   <div className="p-4 bg-secondary/10 rounded-2xl border border-transparent group hover:border-primary/20 transition-all flex items-center gap-4">
                                      <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-black text-[9px]">AP</div>
                                      <div className="flex-1 min-w-0">
                                         <p className="text-[8px] font-black uppercase opacity-60">For APN Pte. Ltd.</p>
                                         <p className="text-[10px] font-bold truncate uppercase">Alex Pang</p>
                                      </div>
                                      <StatusIndicator status="PENDING" label="Pending" showDot={true} className="h-5 text-[7px]" />
                                   </div>
                                   <div className="p-4 bg-secondary/10 rounded-2xl border border-transparent group hover:border-primary/20 transition-all flex items-center gap-4">
                                      <div className="w-8 h-8 rounded-lg bg-accent/10 text-accent flex items-center justify-center font-black text-[9px]">TB</div>
                                      <div className="flex-1 min-w-0">
                                         <p className="text-[8px] font-black uppercase opacity-60">For TeqBasket Pte. Ltd.</p>
                                         <p className="text-[10px] font-bold truncate uppercase">Tan Wei Jie</p>
                                      </div>
                                      <StatusIndicator status="PENDING" label="Pending" showDot={true} className="h-5 text-[7px]" />
                                   </div>
                                </div>
                             </Card>
                          </div>

                          <div className="lg:col-span-4 space-y-8">
                             <Card className="border-none glass-card p-8 rounded-[2rem] shadow-xl space-y-4">
                                <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2"><Target className="w-4 h-4" /> Scope</h4>
                                <p className="text-[11px] font-medium text-muted-foreground leading-relaxed">Collaboration to design, develop, and pilot the PLATINUM : TEQBASKET solution, including integration, testing, and deployment for the agreed use cases.</p>
                             </Card>
                             <Card className="border-none glass-card p-8 rounded-[2rem] shadow-xl space-y-4">
                                <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2"><Layers className="w-4 h-4" /> Deliverables</h4>
                                <ul className="space-y-2 text-[10px] font-medium text-muted-foreground list-disc pl-4">
                                   <li>Solution design and technical specifications</li>
                                   <li>Developed and integrated solution</li>
                                   <li>Pilot rollout and user acceptance testing (UAT)</li>
                                   <li>Deployment and handover</li>
                                   <li>Project completion report</li>
                                </ul>
                             </Card>
                             <Card className="border-none glass-card p-8 rounded-[2rem] shadow-xl space-y-6">
                                <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2"><Calendar className="w-4 h-4" /> Timeline</h4>
                                <div className="space-y-4">
                                   <div className="flex items-center gap-3"><p className="text-[10px] font-bold uppercase"><span className="opacity-40">Period:</span> Jan 14, 2026 - Jul 31, 2026</p></div>
                                   <div className="grid grid-cols-2 gap-4">
                                      <div className="p-3 bg-secondary/5 rounded-xl border border-border/50 text-center"><div className="flex items-center justify-center gap-2 mb-1"><Flag className="w-3 h-3 text-green-600" /><span className="text-[9px] font-black uppercase">Start</span></div><p className="text-[10px] font-bold">Jan 14, 2026</p></div>
                                      <div className="p-3 bg-secondary/5 rounded-xl border border-border/50 text-center"><div className="flex items-center justify-center gap-2 mb-1"><Check className="w-3 h-3 text-red-600" /><span className="text-[9px] font-black uppercase">End</span></div><p className="text-[10px] font-bold">Jul 31, 2026</p></div>
                                   </div>
                                </div>
                             </Card>
                             <Card className="border-none glass-card p-8 rounded-[2rem] shadow-xl space-y-4">
                                <div className="flex items-center gap-3 mb-2"><Clock className="w-4 h-4 text-primary" /><h4 className="text-[10px] font-black uppercase tracking-[0.2em]">Created / Updated</h4></div>
                                <div className="space-y-2 border-t border-border/10 pt-4">
                                   <div className="flex justify-between items-center text-[10px]"><span className="opacity-40 uppercase font-bold">Created:</span><span className="font-bold">Jan 14, 2026 at 10:24 AM <span className="opacity-40 ml-1">by Alex Pang (APN)</span></span></div>
                                   <div className="flex justify-between items-center text-[10px]"><span className="opacity-40 uppercase font-bold">Last Updated:</span><span className="font-bold">Jan 14, 2026 at 10:24 AM <span className="opacity-40 ml-1">by Alex Pang (APN)</span></span></div>
                                </div>
                             </Card>
                             <Card className="border-none glass-card p-0 rounded-[2rem] shadow-xl overflow-hidden">
                                <header className="p-4 px-6 border-b border-border/20 bg-secondary/5 flex justify-between items-center"><div className="flex items-center gap-3"><HistoryIcon className="w-4 h-4 text-primary" /><h4 className="text-[10px] font-black uppercase tracking-widest">Audit History</h4></div><button className="text-[8px] font-black uppercase text-primary hover:underline">View All</button></header>
                                <Table className="text-[8px]"><TableHeader><TableRow className="h-8 bg-transparent hover:bg-transparent border-border/10"><TableHead className="pl-6 py-1 font-black">DATE & TIME</TableHead><TableHead className="py-1 font-black">ACTION</TableHead><TableHead className="py-1 font-black">USER</TableHead><TableHead className="pr-6 py-1 text-right font-black">DETAILS</TableHead></TableRow></TableHeader><TableBody>{[{t: 'Jan 14, 2026 10:24 AM', a: 'Created', u: 'Alex Pang (APN)', d: 'Agreement v1.0 created'}, {t: 'Jan 14, 2026 10:24 AM', a: 'Updated', u: 'Alex Pang (APN)', d: 'Updated agreement details'}].map((log, i) => (<TableRow key={i} className="h-8 border-border/10"><TableCell className="pl-6 opacity-60 font-bold">{log.t}</TableCell><TableCell className="font-black uppercase text-primary">{log.a}</TableCell><TableCell className="font-bold">{log.u}</TableCell><TableCell className="text-right pr-6 opacity-60">{log.d}</TableCell></TableRow>))}</TableBody></Table>
                             </Card>
                          </div>

                          <div className="lg:col-span-4 space-y-6">
                             <Card className="border-none glass-card overflow-hidden h-fit rounded-[2.5rem] shadow-3xl">
                                <header className="p-8 border-b border-border/30 bg-secondary/5 space-y-1">
                                   <div className="flex items-center gap-3">
                                      <Lock className="w-4 h-4 text-green-600" />
                                      <h4 className="text-[10px] font-black uppercase tracking-widest">Agreement Document</h4>
                                   </div>
                                   <p className="text-[8px] font-bold text-muted-foreground uppercase opacity-40">Secure Document Preview</p>
                                </header>
                                <div className="bg-slate-800 p-2">
                                   <div className="bg-slate-700 p-2 rounded-t-xl border-b border-slate-600 flex items-center justify-between">
                                      <div className="flex items-center gap-3"><FileText className="w-3.5 h-3.5 text-red-500 fill-red-500" /><span className="text-[9px] font-mono text-slate-100 font-bold">Project_Collaboration_Agreement_v1.0.pdf</span></div>
                                      <div className="flex items-center gap-4">
                                         <div className="flex items-center bg-slate-900/50 rounded-lg px-2 py-1"><ChevronLeft className="w-3 h-3 text-slate-400" /><span className="text-[9px] font-black text-white px-2">1 / 12</span><ChevronRight className="w-3 h-3 text-slate-400" /></div>
                                         <div className="flex gap-2"><div className="h-6 w-6 rounded-lg bg-slate-900/50 flex items-center justify-center text-white text-xs font-black">−</div><div className="h-6 w-6 rounded-lg bg-slate-900/50 flex items-center justify-center text-white text-xs font-black">+</div><Maximize2 className="w-3 h-3 text-slate-400" /></div>
                                      </div>
                                   </div>
                                   <div className="aspect-[1/1.414] w-full bg-white relative p-10 space-y-10 shadow-inner">
                                      <div className="flex justify-between items-start">
                                         <div className="w-16 h-8 bg-green-100/50 rounded-lg flex items-center justify-center"><Cpu className="w-5 h-5 text-green-600" /></div>
                                         <div className="w-16 h-8 bg-blue-100/50 rounded-lg flex items-center justify-center"><Box className="w-5 h-5 text-blue-600" /></div>
                                      </div>
                                      <div className="space-y-6 text-center pt-8">
                                         <h4 className="text-sm font-black uppercase tracking-tight text-slate-800">PROJECT <br/> COLLABORATION AGREEMENT</h4>
                                         <div className="w-12 h-0.5 bg-slate-200 mx-auto" />
                                         <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">between</p>
                                         <p className="text-[10px] font-black text-slate-800 uppercase">APN Pte. Ltd.</p>
                                         <p className="text-[8px] font-bold text-slate-400 uppercase">and</p>
                                         <p className="text-[10px] font-black text-slate-800 uppercase">TeqBasket Pte. Ltd.</p>
                                      </div>
                                      <div className="space-y-3 pt-12">
                                         <div className="h-2 w-full bg-slate-100 rounded-full" />
                                         <div className="h-2 w-[80%] bg-slate-100 rounded-full" />
                                         <div className="h-2 w-[90%] bg-slate-100 rounded-full" />
                                         <div className="h-2 w-[40%] bg-slate-100 rounded-full" />
                                      </div>
                                   </div>
                                </div>
                                <footer className="p-8 space-y-4">
                                   <div className="flex items-start gap-4 p-4 bg-green-500/5 border border-green-500/20 rounded-2xl">
                                      <ShieldCheck className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
                                      <p className="text-[9px] font-bold text-green-700 leading-relaxed uppercase tracking-widest">This document is securely stored in APN OS with access controls and audit trail.</p>
                                   </div>
                                </footer>
                             </Card>
                          </div>
                       </div>
                    </div>
                 ) : (
                    <EmptyState icon={FileSignature} title="No Agreements Resolved" description="No strategic instruments have been initialized for this project node." />
                 )}
              </div>
           </div>
        </TabsContent>

        {/* 11. COMMUNICATION HUB */}
        <TabsContent value="communication" className="animate-fade-in-up mt-0 space-y-6">
           <Card className="border-none glass-card p-16 text-center space-y-8 rounded-[3rem] shadow-3xl">
              <div className="w-24 h-24 bg-primary/10 rounded-[2.5rem] flex items-center justify-center border border-primary/20 mx-auto shadow-inner">
                 <MessageSquare className="w-10 h-10 text-primary" />
              </div>
              <div className="space-y-2">
                 <h3 className="text-2xl font-black uppercase tracking-tight font-headline">Chat Channels Synchronized</h3>
                 <p className="text-sm font-medium text-muted-foreground max-sm mx-auto">Real-time mission coordination mesh active. Dispatch technical messages directly to the project team.</p>
              </div>
              <Button onClick={() => router.push('/dashboard/chat')} className="h-14 px-10 rounded-[1.5rem] bg-primary text-white font-black uppercase text-xs tracking-widest gap-3 shadow-2xl">
                 Open Channel Mesh <ArrowRight className="w-4 h-4" />
              </Button>
           </Card>
        </TabsContent>
        
        {/* 12. CHANGES HUB */}
        <TabsContent value="changes" className="animate-fade-in-up mt-0 space-y-8">
           <Card className="border-none glass-card p-10"><div className="flex items-center gap-4 mb-8"><div className="p-3 bg-primary/10 rounded-xl"><HistoryIcon className="w-6 h-6 text-primary" /></div><h3 className="text-xl font-black uppercase">Version Snapshots Registry</h3></div><div className="space-y-4">{[{v: '1.2.0', d: 'Jan 24, 2026', e: 'Stabilized database mesh.', s: 'LIVE'}, {v: '1.1.5', d: 'Jan 20, 2026', e: 'Refined UI patterns.', s: 'ARCHIVED'}].map(v => (<div key={v.v} className="p-6 bg-secondary/5 border border-border/30 rounded-2xl flex items-center justify-between group hover:border-primary/20 transition-all"><div><div className="flex items-center gap-3"><span className="font-black text-lg">v{v.v}</span><Badge variant="outline" className="text-[7px] font-black">{v.s}</Badge></div><p className="text-xs font-medium text-muted-foreground mt-1">{v.e}</p></div><div className="text-right"><p className="text-[9px] font-black uppercase opacity-40">{v.d}</p><Button variant="ghost" size="sm" className="h-8 px-4 text-[9px] font-black uppercase gap-2 mt-2 opacity-0 group-hover:opacity-100 transition-all">Compare <ArrowUpRight className="w-3 h-3" /></Button></div></div>))}</div></Card>
        </TabsContent>

        {/* 13. DEVOPS HUB */}
        <TabsContent value="devops" className="animate-fade-in-up mt-0 space-y-8">
           <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <Card className="border-none glass-card p-10 space-y-6 rounded-[2rem]"><div className="flex items-center gap-4"><div className="w-12 h-12 bg-green-500/10 rounded-2xl flex items-center justify-center"><Globe className="w-6 h-6 text-green-600" /></div><h4 className="text-xl font-black uppercase">Infrastructure Mesh</h4></div><div className="space-y-4"><div className="p-4 bg-background border border-border/50 rounded-2xl flex justify-between items-center"><p className="text-xs font-black uppercase">Primary Endpoint</p><StatusIndicator status="UP" label="HEALTHY" /></div><div className="p-4 bg-background border border-border/50 rounded-2xl flex justify-between items-center"><p className="text-xs font-black uppercase">Mesh Latency</p><span className="text-xs font-black text-primary">42ms</span></div></div></Card>
              <Card className="border-none glass-card p-10 space-y-6 rounded-[2rem]"><div className="flex items-center gap-4"><div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center"><Server className="w-6 h-6 text-primary" /></div><h4 className="text-xl font-black uppercase">Node Monitoring</h4></div><div className="space-y-4">{['SSL/TLS Handshake', 'Database Sync', 'Binary Store'].map(node => (<div key={node} className="flex items-center justify-between text-xs font-bold"><span className="opacity-60">{node}</span><div className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" /><span className="text-[10px] font-black uppercase">STABLE</span></div></div>))}</div></Card>
           </div>
        </TabsContent>

        {/* 14. ACTIVITY HUB */}
        <TabsContent value="activity" className="animate-fade-in-up mt-0 space-y-8">
           <Card className="border-none glass-card overflow-hidden"><header className="p-8 border-b border-border/20 bg-secondary/5 flex items-center gap-4"><Activity className="w-6 h-6 text-primary" /><h3 className="text-xl font-black uppercase">Forensic Audit Ledger</h3></header><Table className="text-[11px]"><TableBody>{[{a: 'PROJECT_ACTIVATED', u: 'cto@apn.ca', d: 'Jan 24 14:12'}, {a: 'TRANSACTION_SETTLED', u: 'cfo@apn.ca', d: 'Jan 22 10:05'}, {a: 'FILE_PROPAGATED', u: 'agent@apn.ca', d: 'Jan 21 09:45'}].map((log, i) => (<TableRow key={i} className="h-11 hover:bg-secondary/5 border-b border-border/10 last:border-0"><TableCell className="pl-10"><div className="flex items-center gap-3"><div className="w-2 h-2 rounded-full bg-primary/20" /><span className="font-black uppercase tracking-tight">{log.a}</span></div></TableCell><TableCell className="opacity-60 font-bold">{log.u}</TableCell><TableCell className="text-right pr-10 text-[9px] font-black uppercase opacity-40">{log.d}</TableCell></TableRow>))}</TableBody></Table></Card>
        </TabsContent>

        {/* 15. COMPLETION HUB */}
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

