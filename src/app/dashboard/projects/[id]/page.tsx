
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
  TrendingUp,
  TrendingDown,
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
  Zap,
  FilePlus2,
  Gavel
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue,
  SelectGroup,
  SelectLabel
} from '@/components/ui/select';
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
  
  // --- STATE REGISTRY ---
  const [taskSearchQuery, setTaskSearchQuery] = useState('');
  const [taskStatusFilter, setTaskStatusFilter] = useState('ALL');
  const [invoiceSearchQuery, setInvoiceSearchQuery] = useState('');
  const [invoiceStatusFilter, setInvoiceStatusFilter] = useState('ALL');
  const [caseSearchQuery, setCaseSearchQuery] = useState('');
  const [selectedCase, setSelectedCase] = useState<any>(null);
  const [selectedTask, setSelectedTask] = useState<any>(null);
  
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

  useEffect(() => {
    setHasMounted(true);
  }, []);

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
  const { data: documents } = useQueryMesh<any>('documents', [where('projectId', '==', id), where('isDeleted', '==', false)], 100, !!id);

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

  const handleOpenTask = (task: any = null) => {
    if (task) {
      setSelectedTask(task);
      setTaskForm({
        title: task.title || '',
        description: task.description || '',
        priority: task.priority || 'NORMAL',
        status: task.status || 'TODO',
        assignees: task.assignees || [],
        projectId: task.projectId || id,
        clientId: task.clientId || project?.clientId,
        systemId: task.systemId || 'CORE',
        checklist: task.checklist || [],
        attachments: task.attachments || [],
        estimatedHours: task.estimatedHours?.toString() || '',
        startDate: task.startDate || '',
        dueDate: task.dueDate || ''
      });
    } else {
      setSelectedTask(null);
      setTaskForm({ 
        title: '', description: '', priority: 'NORMAL', status: 'TODO', assignees: [], projectId: id,
        clientId: project?.clientId, systemId: 'CORE', checklist: [], attachments: [], estimatedHours: '', startDate: '', dueDate: ''
      });
    }
    setIsTaskDialogOpen(true);
  };

  const handleSaveTask = async () => {
    if (!user || !id) return;
    setIsProcessing('save_task');
    try {
      const payload = { ...taskForm, projectId: id, clientId: project?.clientId };
      const result = selectedTask?.id 
        ? await updateTaskNode(selectedTask.id, payload)
        : await createTaskNode(payload);

      if (result.success) { 
        toast({ title: selectedTask?.id ? "Task Updated" : "Task Initialized" }); 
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
              <Button onClick={() => handleOpenTask()} className="rounded-xl gap-2 font-black uppercase text-[10px] h-11 bg-primary text-white shadow-xl"><Plus className="w-4 h-4" /> Add Task</Button>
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
              <div className="flex items-center gap-4 mb-10"><div className="p-3 bg-primary/10 rounded-xl"><LucideWorkflow className="w-6 h-6 text-primary" /></div><h3 className="text-xl font-black uppercase">Project Lifecycle</h3></div>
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
           <Card className="border-none glass-card overflow-hidden">
             <Table>
               <TableHeader>
                 <TableRow>
                   <TableHead className="pl-10">Task Node</TableHead>
                   <TableHead>Assignees</TableHead>
                   <TableHead>Priority</TableHead>
                   <TableHead>Due Date</TableHead>
                   <TableHead>Status</TableHead>
                   <TableHead className="text-right pr-10">Actions</TableHead>
                 </TableRow>
               </TableHeader>
               <TableBody>
                 {tasks.length === 0 ? (
                   <TableRow><TableCell colSpan={6} className="text-center p-20 opacity-20 uppercase font-black">No tasks resolved</TableCell></TableRow>
                 ) : (
                   tasks.map(t => (
                     <TableRow key={t.id} className="h-11">
                       <TableCell className="pl-10"><p className="font-bold text-sm">{t.title}</p><p className="text-[9px] font-mono opacity-40">{t.displayId}</p></TableCell>
                       <TableCell><div className="flex -space-x-2">{t.assignees?.map((uid: string) => (<Avatar key={uid} className="h-7 w-7 border-2 border-background"><AvatarFallback className="text-[7px] font-black bg-primary/10 text-primary">{(staffMembers.find(s => s.uid === uid || s.id === uid)?.name || '?').charAt(0)}</AvatarFallback></Avatar>))}</div></TableCell>
                       <TableCell><Badge variant={t.priority === 'CRITICAL' ? 'destructive' : 'secondary'} className="text-[8px] font-black">{t.priority}</Badge></TableCell>
                       <TableCell className="text-10px font-bold uppercase">{t.dueDate || 'TBD'}</TableCell>
                       <TableCell><StatusIndicator status={t.status} label={t.status} /></TableCell>
                       <TableCell className="text-right pr-10">
                          <Button variant="ghost" size="icon" onClick={() => handleOpenTask(t)} className="rounded-xl h-8 w-8 text-primary hover:bg-primary/10"><Eye className="w-4 h-4" /></Button>
                       </TableCell>
                     </TableRow>
                   ))
                 )}
               </TableBody>
             </Table>
           </Card>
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
           </header>
           <div className="grid grid-cols-1 gap-4">
              {documents.map(doc => (
                <Card key={doc.id} className="border-none glass-card p-6 flex items-center justify-between group hover:border-primary/20 transition-all">
                   <div className="flex items-center gap-6">
                      <div className="w-10 h-10 rounded-xl bg-primary/5 flex items-center justify-center border border-primary/20">
                         <FileText className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                         <p className="font-bold text-sm uppercase">{doc.title}</p>
                         <p className="text-[8px] font-black uppercase opacity-40">{doc.category} • {format(resolveDate(doc.createdAt)!, 'MMM dd, yyyy')}</p>
                      </div>
                   </div>
                   <Button variant="ghost" size="icon" onClick={() => window.open(doc.url, '_blank')} className="rounded-xl"><Download className="w-4 h-4" /></Button>
                </Card>
              ))}
           </div>
        </TabsContent>

        {/* 07. BLUEPRINT HUB */}
        <TabsContent value="blueprint" className="animate-fade-in-up mt-0 space-y-6">
           <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-full">
              <div className="lg:col-span-8 space-y-8">
                 <Card className="border-none glass-card p-10 space-y-8 rounded-[2.5rem] shadow-3xl">
                    <div className="flex items-center gap-4 border-b border-border/20 pb-4"><Target className="w-6 h-6 text-primary" /><h3 className="text-xl font-black uppercase tracking-tight">Objectives & Scope</h3></div>
                    <div className="space-y-10">
                       <div className="space-y-4">
                          <h4 className="text-xs font-black uppercase tracking-[0.25em] text-primary">Primary Mission Objectives</h4>
                          <ul className="space-y-4 list-none">
                             <li className="flex items-start gap-4 text-sm font-medium text-foreground/80"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shrink-0" /> Launch mission with zero-latency discovery.</li>
                             <li className="flex items-start gap-4 text-sm font-medium text-foreground/80"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shrink-0" /> Synchronize database mesh and technical protocol.</li>
                          </ul>
                       </div>
                    </div>
                 </Card>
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
        </TabsContent>

        {/* 09. INVOICES HUB */}
        <TabsContent value="invoices" className="animate-fade-in-up mt-0 space-y-6">
           <Card className="border-none glass-card overflow-hidden shadow-2xl rounded-[1.5rem]">
              <Table className="text-[11px]">
                 <TableHeader className="bg-secondary/5 border-b border-border/30">
                    <TableRow>
                       <TableHead className="pl-8 text-[9px] font-black uppercase">INVOICE NUMBER</TableHead>
                       <TableHead className="text-[9px] font-black uppercase">TOTAL</TableHead>
                       <TableHead className="text-[9px] font-black uppercase">PAID</TableHead>
                       <TableHead className="text-[9px] font-black uppercase">STATUS</TableHead>
                       <TableHead className="text-right pr-8 text-[9px] font-black uppercase">ACTIONS</TableHead>
                    </TableRow>
                 </TableHeader>
                 <TableBody>
                    {projectInvoices.map(inv => (
                      <TableRow key={inv.id} className="h-12 border-b border-border/10 group hover:bg-primary/[0.02] transition-all">
                         <TableCell className="pl-8 font-black text-green-600">{inv.displayId}</TableCell>
                         <TableCell className="font-black text-xs">${inv.total?.toLocaleString()}</TableCell>
                         <TableCell className="font-bold text-xs opacity-60">${inv.amountPaid?.toLocaleString()}</TableCell>
                         <TableCell><StatusIndicator status={inv.status} label={inv.status} className="h-5 text-[7px]" /></TableCell>
                         <TableCell className="text-right pr-8">
                           <Link href={`/dashboard/finances/invoices/${inv.id}`}><Button variant="outline" size="sm" className="h-8 px-3 rounded-xl text-[8px] font-black uppercase">View</Button></Link>
                         </TableCell>
                      </TableRow>
                    ))}
                 </TableBody>
              </Table>
           </Card>
        </TabsContent>

        {/* 10. AGREEMENT HUB */}
        <TabsContent value="agreement" className="animate-fade-in-up mt-0 space-y-8">
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {agreements.map(a => (
                <Card key={a.id} className="border-none glass-card p-8 rounded-[2rem] shadow-xl space-y-6">
                   <div className="flex justify-between items-start">
                      <div className="space-y-1"><Badge variant="outline" className="font-mono text-[9px] uppercase">{a.displayId}</Badge><h4 className="text-xl font-black uppercase leading-tight">{a.title}</h4></div>
                      <StatusIndicator status={a.status} label={a.status} />
                   </div>
                   <Link href={`/dashboard/agreements/${a.id}`} className="block"><Button className="w-full h-11 rounded-xl font-black uppercase text-[10px] bg-primary text-white shadow-xl">Open Instrument</Button></Link>
                </Card>
              ))}
           </div>
        </TabsContent>

        {/* 11. COMMUNICATION HUB */}
        <TabsContent value="communication" className="animate-fade-in-up mt-0 space-y-6">
           <Card className="border-none glass-card p-16 text-center space-y-8 rounded-[3rem] shadow-3xl">
              <div className="w-24 h-24 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 mx-auto shadow-inner">
                 <MessageSquare className="w-10 h-10 text-primary" />
              </div>
              <div className="space-y-2">
                 <h3 className="text-2xl font-black uppercase tracking-tight font-headline">Chat Channels Synchronized</h3>
                 <p className="text-sm font-medium text-muted-foreground">Real-time mission coordination mesh active.</p>
              </div>
              <Button onClick={() => router.push('/dashboard/chat')} className="h-14 px-10 rounded-[1.5rem] bg-primary text-white font-black uppercase text-xs tracking-widest shadow-2xl">
                 Open Channel Mesh <ArrowRight className="w-4 h-4" />
              </Button>
           </Card>
        </TabsContent>
        
        {/* 12. CHANGES HUB */}
        <TabsContent value="changes" className="animate-fade-in-up mt-0 space-y-8">
           <Card className="border-none glass-card p-10"><div className="flex items-center gap-4 mb-8"><div className="p-3 bg-primary/10 rounded-xl"><HistoryIcon className="w-6 h-6 text-primary" /></div><h3 className="text-xl font-black uppercase">Version Snapshots Registry</h3></div><p className="text-xs font-black uppercase opacity-20 text-center p-12">Registry history mesh initializing...</p></Card>
        </TabsContent>

        {/* 13. DEVOPS HUB */}
        <TabsContent value="devops" className="animate-fade-in-up mt-0 space-y-8">
           <Card className="border-none glass-card p-10 space-y-6 rounded-[2rem]"><div className="flex items-center gap-4"><div className="w-12 h-12 bg-green-500/10 rounded-2xl flex items-center justify-center"><Globe className="w-6 h-6 text-green-600" /></div><h4 className="text-xl font-black uppercase">Infrastructure Mesh</h4></div><p className="text-xs font-bold opacity-40 uppercase">Node health telemetry active.</p></Card>
        </TabsContent>

        {/* 14. ACTIVITY HUB */}
        <TabsContent value="activity" className="animate-fade-in-up mt-0 space-y-8">
           <Card className="border-none glass-card overflow-hidden"><header className="p-8 border-b border-border/20 bg-secondary/5 flex items-center gap-4"><Activity className="w-6 h-6 text-primary" /><h3 className="text-xl font-black uppercase">Forensic Audit Ledger</h3></header><p className="text-xs font-black opacity-20 text-center p-20 uppercase">No history nodes resolved</p></Card>
        </TabsContent>

        {/* 15. COMPLETION HUB */}
        <TabsContent value="completion" className="animate-fade-in-up mt-0"><Card className="border-none glass-card p-16 text-center space-y-10 rounded-[3rem]"><LucideRocket className="w-12 h-12 text-primary mx-auto animate-pulse" /><h3 className="text-4xl font-black uppercase tracking-tight">Mission Stabilization</h3><Button onClick={() => setIsCompletionDialogOpen(true)} className="h-16 px-16 rounded-[2rem] bg-primary text-white font-black uppercase text-xs tracking-widest">Execute Final Stabilization</Button></Card></TabsContent>
      </Tabs>

      {/* DIALOG REGISTRY */}
      <Dialog open={isTaskDialogOpen} onOpenChange={setIsTaskDialogOpen}>
        <DialogContent className="glass-card border-none max-w-4xl rounded-[3rem] p-0 overflow-hidden h-[80vh] flex flex-col shadow-3xl">
          <header className="p-8 md:p-12 border-b bg-background flex justify-between items-center shrink-0">
             <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-secondary/20 rounded-2xl flex items-center justify-center border border-border/50">
                   <LucideClipboardList className="w-7 h-7 text-foreground" />
                </div>
                <div>
                   <DialogTitle className="text-2xl font-black uppercase tracking-tight font-headline">Task Ingestion Hub</DialogTitle>
                   <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-1">Stabilize technical node for mission {project?.displayId}.</p>
                </div>
             </div>
             <Button variant="ghost" size="icon" onClick={() => setIsTaskDialogOpen(false)} className="rounded-xl h-10 w-10"><X className="h-6 h-6" /></Button>
          </header>
          <div className="flex-1 overflow-y-auto custom-scrollbar p-8 space-y-10">
             <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-primary ml-1">Title</Label><Input value={taskForm.title} onChange={e => setTaskForm({...taskForm, title: e.target.value})} className="h-12 rounded-xl font-bold" /></div>
             <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-primary ml-1">Description</Label><Textarea value={taskForm.description} onChange={e => setTaskForm({...taskForm, description: e.target.value})} className="min-h-[120px] rounded-2xl" /></div>
             <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-primary ml-1">Status</Label><Select value={taskForm.status} onValueChange={v => setTaskForm({...taskForm, status: v})}><SelectTrigger className="h-11 rounded-xl"><SelectValue /></SelectTrigger><SelectContent>{TASK_STATUS_OPTIONS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select></div>
                <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-primary ml-1">Priority</Label><Select value={taskForm.priority} onValueChange={v => setTaskForm({...taskForm, priority: v})}><SelectTrigger className="h-11 rounded-xl"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="LOW">LOW</SelectItem><SelectItem value="NORMAL">NORMAL</SelectItem><SelectItem value="HIGH">HIGH</SelectItem><SelectItem value="CRITICAL">CRITICAL</SelectItem><SelectItem value="URGENT">URGENT</SelectItem></SelectContent></Select></div>
             </div>
          </div>
          <DialogFooter className="p-8 border-t border-border/30 bg-secondary/5 shrink-0"><Button variant="ghost" onClick={() => setIsTaskDialogOpen(false)}>Abort</Button><Button onClick={handleSaveTask} disabled={isProcessing === 'save_task'} className="px-12 bg-primary text-white font-black uppercase text-xs">Stabilize Node</Button></DialogFooter>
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
           <DialogHeader className="space-y-6"><LucideRocket className="w-12 h-12 text-primary animate-pulse" /><DialogTitle className="text-4xl font-black uppercase">Mission Terminus</DialogTitle></DialogHeader>
           <div className="py-8 space-y-2 text-left"><Label className="text-[10px] font-black uppercase text-primary ml-1">Final Production URL</Label><Input placeholder="https://..." value={completionForm.liveApplicationUrl} onChange={e => setCompletionForm({liveApplicationUrl: e.target.value})} className="h-12 rounded-xl" /></div>
           <DialogFooter className="gap-3"><Button variant="ghost" onClick={() => setIsCompletionDialogOpen(false)} className="flex-1">Abort</Button><Button onClick={handleFinalizeCompletion} disabled={!completionForm.liveApplicationUrl} className="flex-1 shadow-3xl bg-primary text-white rounded-xl h-14 font-black uppercase text-xs tracking-widest">Confirm Stabilization</Button></DialogFooter>
        </DialogContent>
      </Dialog>
      
      <div className="pt-20 text-center space-y-6 opacity-30 select-none border-t border-border/20">
         <LucideShieldCheck className="w-6 h-6 text-primary mx-auto mb-4" />
         <p className="text-[9px] font-black uppercase tracking-[0.5em] px-4 leading-loose">APN BUSINESS OS • GLOBAL MISSION REGISTRY • PROTECTED IDENTITY MESH</p>
      </div>
    </div>
  );
}

// Re-using local ClipboardList icon with correct Lucide identifier
const LucideClipboardList = ClipboardList;
const LucideRocket = Rocket;
const LucideShieldCheck = ShieldCheck;
const LucideWorkflow = Workflow;
