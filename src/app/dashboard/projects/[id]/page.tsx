
'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  Activity as LucideActivity,
  AlertCircle as LucideAlertCircle,
  Archive as LucideArchive,
  ArrowLeft as LucideArrowLeft,
  ArrowRight as LucideArrowRight,
  ArrowUpRight as LucideArrowUpRight,
  BadgeCheck as LucideBadgeCheck,
  Banknote as LucideBanknote,
  BarChart3 as LucideBarChart3,
  Bell as LucideBell,
  Binary as LucideBinary,
  Box as LucideBox,
  Briefcase as LucideBriefcase, 
  Building2 as LucideBuilding2,
  Calculator as LucideCalculator,
  Calendar as LucideCalendar,
  Check as LucideCheck,
  CheckCircle2 as LucideCheckCircle2,
  ChevronDown as LucideChevronDown,
  ChevronLeft as LucideChevronLeft,
  ChevronRight as LucideChevronRight,
  ClipboardCheck as LucideClipboardCheck,
  ClipboardList as LucideClipboardList,
  Clock as LucideClock,
  Cloud as LucideCloud,
  Code as LucideCode,
  Coins as LucideCoins,
  Cpu as LucideCpu,
  CreditCard as LucideCreditCard,
  Database as LucideDatabase,
  DollarSign as LucideDollarSign,
  Download as LucideDownload,
  Edit3 as LucideEdit3, 
  ExternalLink as LucideExternalLink,
  Eye as LucideEye,
  EyeOff as LucideEyeOff,
  File as LucideFileIcon,
  FileCode as LucideFileCode,
  FileEdit as LucideFileEdit,
  FileSearch as LucideFileSearch,
  FileSearch2 as LucideFileSearch2,
  FileSignature as LucideFileSignature,
  FileText as LucideFileText,
  Filter as LucideFilter,
  Flag as LucideFlag,
  Folder as LucideFolder,
  FolderOpen as LucideFolderOpen,
  Globe as LucideGlobe,
  HardDrive as LucideHardDrive,
  History as LucideHistory,
  Image as LucideImageIcon,
  Inbox as LucideInbox,
  Info as LucideInfo,
  Layers as LucideLayers,
  Layout as LucideLayout,
  LayoutGrid as LucideLayoutGrid,
  Link as LucideLinkIcon,
  List as LucideList,
  ListTodo as LucideListTodo,
  Lock as LucideLock,
  Loader2 as LucideLoader2, 
  LogOut as LucideLogOut,
  Maximize2 as LucideMaximize2,
  MessageSquare as LucideMessageSquare,
  Monitor as LucideMonitor,
  MonitorCheck as LucideMonitorCheck,
  MoreVertical as LucideMoreVertical,
  Mountain as LucideMountain,
  Palette as LucidePalette,
  Paperclip as LucidePaperclip,
  Pause as LucidePause,
  PenTool as LucidePenTool,
  Play as LucidePlay,
  Plus as LucidePlus,
  PlusCircle as LucidePlusCircle,
  Printer as LucidePrinter,
  Puzzle as LucidePuzzle,
  Receipt as LucideReceipt,
  RefreshCcw as LucideRefreshCcw,
  Rocket as LucideRocket,
  RotateCcw as LucideRotateCcw,
  Save as LucideSave,
  Scale as LucideScale,
  Search as LucideSearch,
  SearchCode as LucideSearchCode,
  Send as LucideSend,
  SendHorizontal as LucideSendHorizontal,
  Server as LucideServer,
  Settings as LucideSettings,
  Settings2 as LucideSettings2,
  Shield as LucideShield,
  ShieldAlert as LucideShieldAlert,
  ShieldCheck as LucideShieldCheck,
  Smartphone as LucideSmartphone,
  ShoppingCart as LucideShoppingCart,
  Star as LucideStar,
  StopCircle as LucideStopCircle,
  Target as LucideTarget,
  Terminal as LucideTerminal,
  Timer as LucideTimer,
  Trash2 as LucideTrash2,
  TrendingUp as LucideTrendingUp,
  TrendingDown as LucideTrendingDown,
  TriangleAlert as LucideTriangleAlert,
  Type as LucideType,
  Upload as LucideUpload,
  User as LucideUser, 
  UserCheck as LucideUserCheck,
  UserPlus as LucideUserPlus,
  Users as LucideUsers,
  Wallet as LucideWallet,
  Workflow as LucideWorkflow,
  X as LucideX,
  XCircle as LucideXCircle,
  Zap as LucideZap,
  FilePlus2 as LucideFilePlus2,
  Gavel as LucideGavel,
  Phone as LucidePhone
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
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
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
    title: '', 
    type: 'BUG', // 'BUG' | 'UPDATE' | 'NEW_VERSION'
    category: '',
    subcategory: '',
    description: '', 
    priority: 'NORMAL',
    reportedAt: format(new Date(), 'yyyy-MM-dd'), 
    assignedStaff: [], 
    status: 'OPEN',
    contactNotes: '',
    internalResolutionNotes: '',
    fixSummary: '',
    versionNumber: '',
    changeLog: '',
    remoteFileUrl: '',
    accessPermissions: 'TEAM',
    amount: '',
    paymentStatus: 'UNPAID',
    invoiceLink: ''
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
  const { data: agreements } = useQueryMesh<any>('agreements', [where('projectId', '==', id), where('isDeleted', '==', false)], 50, !!id);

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
        toast({ title: result.message || (selectedTask?.id ? "Task Updated" : "Task Initialized") }); 
        setIsTaskDialogOpen(false); 
      }
    } finally { setIsProcessing(null); }
  };

  const caseIDPreview = useMemo(() => {
    const year = new Date().getFullYear();
    const count = (cases.length + 1).toString().padStart(4, '0');
    const projectPart = project?.displayId?.split('-').pop() || '000000';
    return `APN-CASE-${year}-${projectPart}-${count}`;
  }, [cases, project]);

  const handleSaveCase = async () => {
    if (!user || !id) return;
    setIsProcessing('save_case');
    try {
      const result = await stabilizeProjectCase(id, {
        ...caseForm,
        displayId: caseIDPreview,
        projectId: id,
        clientId: project?.clientId
      });
      if (result.success) {
        toast({ title: "Case Stabilized" });
        setIsCaseDialogOpen(false);
      }
    } finally { setIsProcessing(null); }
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
      setIsProcessing(null);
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

  if (projectLoading || !permissionsLoaded || !hasMounted) return <div className="flex justify-center p-24"><LucideLoader2 className="animate-spin text-primary w-12 h-12" /></div>;

  return (
    <div className="space-y-6 pb-24 animate-fade-in-up">
      {/* 🚀 HEADER RIBBON */}
      <div className="space-y-4">
        <nav className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
          <Link href="/dashboard/projects" className="hover:text-primary transition-colors">Projects</Link>
          <LucideChevronRight className="w-3 h-3" />
          <span className="text-primary">{project?.displayId}</span>
        </nav>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
           <div><h1 className="text-4xl font-black tracking-tighter text-gradient leading-[0.9] uppercase font-headline">{project?.title}</h1></div>
           <div className="flex items-center gap-3">
              <Button onClick={() => handleOpenTask()} className="rounded-xl gap-2 font-black uppercase text-[10px] h-11 bg-primary text-white shadow-xl"><LucidePlus className="w-4 h-4" /> Add Task</Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="rounded-xl h-11 px-4 border-border/50 font-black uppercase text-[10px] tracking-widest gap-2">More <LucideChevronDown className="w-4 h-4" /></Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56 glass-card p-2 rounded-2xl">
                   <DropdownMenuItem onClick={() => setIsCompletionDialogOpen(true)} className="rounded-xl gap-3 font-bold text-xs"><LucideRocket className="w-4 h-4" /> Finalize Mission</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
           </div>
        </div>
      </div>

      {/* 📊 QUICK TELEMETRY BAR */}
      <Card className="border-none glass-card shadow-2xl overflow-hidden rounded-[2.5rem]">
        <CardContent className="p-6">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-6 items-center">
            <div className="space-y-1.5"><Label className="text-[8px] font-black opacity-40 uppercase">Entity</Label><div className="flex items-center gap-2"><LucideBuilding2 className="w-4 h-4 text-primary" /><p className="text-xs font-bold truncate">{client?.company || project?.clientName}</p></div></div>
            <div className="space-y-1.5"><Label className="text-[8px] font-black opacity-40 uppercase">Status</Label><StatusIndicator status={project?.status} label={project?.status} className="h-6" /></div>
            <div className="space-y-1.5"><Label className="text-[8px] font-black opacity-40 uppercase">Priority</Label><Badge variant={project?.priority === 'CRITICAL' ? 'destructive' : 'secondary'} className="h-6 font-black text-[9px] px-3">{project?.priority}</Badge></div>
            <div className="space-y-1.5"><Label className="text-[8px] font-black opacity-40 uppercase">Progress</Label><div className="flex flex-col gap-1"><p className="text-xs font-black leading-none">{calculatedProgress}%</p><Progress value={calculatedProgress} className="h-1" /></div></div>
            <div className="space-y-1.5"><Label className="text-[8px] font-black opacity-40 uppercase">Terminus</Label><div className="flex items-center gap-2"><LucideCalendar className="w-4 h-4 text-primary" /><p className="text-xs font-bold">{project?.targetDate ? format(resolveDate(project.targetDate)!, 'MMM dd, yyyy') : 'TBD'}</p></div></div>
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
                   <div className="flex items-center gap-2"><LucideLayoutGrid className="w-4 h-4 text-primary" /><h3 className="text-[10px] font-black uppercase tracking-widest">Mission Progress</h3></div>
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
                 <LucideMountain className="w-12 h-12 text-primary/10 mb-4" />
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
                 <LucideServer className="w-12 h-12 text-primary/10 mb-4" />
                 <p className="text-[9px] font-black uppercase opacity-40">DevOps Mesh Standby</p>
              </Card>
           </div>
        </TabsContent>

        {/* 02. TIMELINE HUB */}
        <TabsContent value="timeline" className="animate-fade-in-up mt-0 space-y-10">
           {/* Project Lifecycle Stepper */}
           <Card className="border-none glass-card p-10 space-y-8 rounded-[3rem] shadow-2xl">
              <div className="flex items-center gap-3">
                 <LucideTarget className="w-6 h-6 text-primary" />
                 <h3 className="text-xl font-black uppercase tracking-tight">Mission Lifecycle</h3>
              </div>
              <div className="relative pt-8 pb-4">
                 <div className="absolute top-[52px] left-0 h-[2px] w-full bg-border/20 z-0" />
                 <div className="flex justify-between items-start relative z-10 overflow-x-auto no-scrollbar pb-4 gap-8">
                    {PROJECT_STATUSES.map((status, idx) => {
                      const isActive = project?.status === status;
                      const isPast = PROJECT_STATUSES.indexOf(project?.status) > idx;
                      return (
                        <div key={status} className="flex flex-col items-center min-w-[100px] gap-4 group">
                           <div className={cn(
                             "w-10 h-10 rounded-full border-4 flex items-center justify-center transition-all duration-500",
                             isActive ? "bg-primary border-background ring-4 ring-primary/20 scale-125" : 
                             isPast ? "bg-green-500 border-background shadow-lg" : "bg-secondary border-background opacity-40"
                           )}>
                              {isPast ? <LucideCheck className="w-5 h-5 text-white" /> : <span className="text-[10px] font-black text-white">{idx + 1}</span>}
                           </div>
                           <p className={cn(
                             "text-[9px] font-black uppercase tracking-widest text-center transition-colors",
                             isActive ? "text-primary" : isPast ? "text-green-600" : "text-muted-foreground opacity-40"
                           )}>{status.replace('_', ' ')}</p>
                        </div>
                      );
                    })}
                 </div>
              </div>
           </Card>

           {/* Date Ribbon */}
           <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {[
                { label: 'Initialization', date: project?.startDate, icon: LucidePlay, color: 'text-primary' },
                { label: 'Target Terminus', date: project?.targetDate, icon: LucideTarget, color: 'text-accent' },
                { label: 'Stabilization', date: project?.actualCompletionDate, icon: LucideCheckCircle2, color: 'text-green-500' },
                { label: 'Next Milestone', date: null, icon: LucideFlag, color: 'text-orange-500' },
              ].map((node, i) => (
                <Card key={i} className="border-none glass-card p-6 rounded-[2rem] shadow-xl flex items-center gap-5">
                   <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center bg-secondary/10", node.color)}>
                      <node.icon className="w-6 h-6" />
                   </div>
                   <div>
                      <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest opacity-60">{node.label}</p>
                      <p className="text-sm font-black mt-0.5">{node.date ? format(resolveDate(node.date)!, 'MMM dd, yyyy') : '---'}</p>
                   </div>
                </Card>
              ))}
           </div>

           <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
              {/* Milestones Registry */}
              <Card className="border-none glass-card p-10 space-y-8 rounded-[3rem] shadow-2xl min-h-[400px] flex flex-col">
                 <div className="flex justify-between items-center">
                    <div className="flex items-center gap-3">
                       <LucideMountain className="w-6 h-6 text-primary" />
                       <h3 className="text-xl font-black uppercase tracking-tight">Technical Milestones</h3>
                    </div>
                    <Button variant="ghost" size="sm" className="rounded-xl gap-2 font-black uppercase text-[9px] tracking-widest"><LucidePlusCircle className="w-3.5 h-3.5" /> Add Node</Button>
                 </div>
                 <div className="flex-1 flex flex-col items-center justify-center text-center space-y-4 opacity-40">
                    <LucideMountain className="w-16 h-16 text-muted-foreground" />
                    <div className="space-y-1">
                       <p className="text-sm font-black uppercase tracking-widest">No Milestones Resolved</p>
                       <p className="text-[10px] font-medium max-w-[200px]">Define strategic mission milestones to track high-level progress.</p>
                    </div>
                 </div>
              </Card>

              {/* Timeline Events */}
              <Card className="border-none glass-card p-10 space-y-8 rounded-[3rem] shadow-2xl min-h-[400px] flex flex-col">
                 <div className="flex items-center gap-3">
                    <LucideMessageSquare className="w-6 h-6 text-primary" />
                    <h3 className="text-xl font-black uppercase tracking-tight">Timeline Events</h3>
                 </div>
                 <div className="flex-1 flex flex-col items-center justify-center text-center space-y-4 opacity-40">
                    <LucideMessageSquare className="w-16 h-16 text-muted-foreground" />
                    <div className="space-y-1">
                       <p className="text-sm font-black uppercase tracking-widest">Registry Quiescent</p>
                       <p className="text-[10px] font-medium max-w-[200px]">Chronological events will be forensicially recorded here.</p>
                    </div>
                 </div>
              </Card>
           </div>

           {/* Deadline Reminder Schedule */}
           <Card className="border-none glass-card p-10 space-y-8 rounded-[3rem] shadow-2xl">
              <div className="flex justify-between items-center">
                 <div className="flex items-center gap-3">
                    <LucideBell className="w-6 h-6 text-primary" />
                    <h3 className="text-xl font-black uppercase tracking-tight">Alert Architecture</h3>
                 </div>
                 <Badge variant="outline" className="text-[9px] font-black uppercase tracking-widest bg-primary/5 text-primary border-primary/20">CONFIGURABLE</Badge>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
                 {[14, 7, 3, 1, 0].map((days) => (
                   <div key={days} className="p-6 bg-secondary/10 rounded-[2.5rem] border border-border/50 text-center space-y-3 relative group overflow-hidden">
                      <div className="absolute top-0 right-0 p-3 opacity-0 group-hover:opacity-10 transition-opacity"><LucideZap className="w-10 h-10" /></div>
                      <p className="text-3xl font-black text-primary">{days === 0 ? 'D' : days}</p>
                      <p className="text-[9px] font-black uppercase tracking-widest opacity-60">{days === 0 ? 'Today' : `${days} Days`}</p>
                      <div className="pt-2"><Badge variant="outline" className="text-[7px] font-black uppercase bg-background">STANDBY</Badge></div>
                   </div>
                 ))}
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
                          <Button variant="ghost" size="icon" onClick={() => handleOpenTask(t)} className="rounded-xl h-8 w-8 text-primary hover:bg-primary/10"><LucideEye className="w-4 h-4" /></Button>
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
                       <Button variant="ghost" size="icon" onClick={() => setIsCaseDialogOpen(true)} className="rounded-xl h-10 w-10"><LucidePlus className="w-5 h-5" /></Button>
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
                        <Button variant="ghost" size="icon" onClick={() => setSelectedCase(null)}><LucideX className="w-5 h-5" /></Button>
                     </header>
                     <div className="flex-1 overflow-y-auto custom-scrollbar p-8 space-y-10">
                        <div className="space-y-4"><h4 className="text-[10px] font-black uppercase tracking-widest text-primary">Technical Description</h4><p className="text-sm font-medium text-muted-foreground leading-relaxed">{selectedCase.description}</p></div>
                        <div className="space-y-6"><h4 className="text-[10px] font-black uppercase tracking-widest text-primary">Activity Timeline</h4><div className="space-y-4">{selectedCase.activity?.map((act: any, i: number) => (<div key={i} className="flex gap-4"><Avatar className="h-8 w-8 border-2 border-primary/20"><AvatarFallback className="text-[8px] font-black bg-primary/5 text-primary">{(act.actorEmail || '?').charAt(0)}</AvatarFallback></Avatar><div className="flex-1 bg-secondary/5 p-4 rounded-2xl border border-border/50"><div className="flex justify-between items-center mb-1"><p className="text-[9px] font-black uppercase">{act.actorEmail}</p><span className="text-[8px] font-bold opacity-40">{format(resolveDate(act.timestamp)!, 'HH:mm')}</span></div><p className="text-xs font-medium">{act.content}</p></div></div>))}</div></div>
                     </div>
                   </>
                 ) : (
                   <div className="flex-1 flex flex-col items-center justify-center space-y-6 opacity-30 text-center p-12"><LucideFileSearch className="w-16 h-16" /><p className="text-xs font-black uppercase tracking-widest">Select a case node for discovery</p></div>
                 )}
              </Card>
           </div>
        </TabsContent>
      </Tabs>

      {/* --- ADD CASE DIALOG - HIGH FIDELITY v2.0 --- */}
      <Dialog open={isCaseDialogOpen} onOpenChange={setIsCaseDialogOpen}>
        <DialogContent className="glass-card border-none max-w-5xl rounded-[3rem] p-0 overflow-hidden h-[90vh] flex flex-col shadow-[0_50px_100px_rgba(0,0,0,0.5)]">
          <header className="p-8 md:p-10 border-b bg-background flex justify-between items-center shrink-0">
             <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-secondary/20 rounded-2xl flex items-center justify-center border border-border/50 shadow-inner">
                   <LucideFileEdit className="w-7 h-7 text-foreground" />
                </div>
                <div>
                   <DialogTitle className="text-2xl font-black uppercase tracking-tight font-headline">Create Case</DialogTitle>
                </div>
             </div>
             <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 px-4 py-1.5 bg-primary/5 rounded-full border border-primary/10">
                   <LucideLock className="w-3.5 h-3.5 text-primary" />
                   <span className="text-[9px] font-black text-primary uppercase tracking-widest">Internal Only</span>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setIsCaseDialogOpen(false)} className="rounded-xl h-10 w-10"><LucideX className="h-6 w-6" /></Button>
             </div>
          </header>

          <div className="flex-1 overflow-y-auto custom-scrollbar p-8 md:p-12 space-y-12">
             
             {/* 1. Case Information */}
             <div className="space-y-10">
                <div className="flex items-center justify-between border-b border-border/10 pb-4">
                   <div className="flex items-center gap-3"><LucideDatabase className="w-5 h-5 text-primary" /><h3 className="text-base font-black uppercase tracking-tight">Case Information</h3></div>
                   <LucideChevronDown className="w-4 h-4 opacity-40" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Case ID (Generated)</Label>
                      <Input value={caseIDPreview} disabled className="h-12 bg-secondary/10 border-border/50 font-mono text-[11px] font-black uppercase text-primary/60" />
                   </div>
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Linked Project ID</Label>
                      <Input value={project?.displayId} disabled className="h-12 bg-secondary/10 border-border/50 font-mono text-[11px] font-black uppercase opacity-60" />
                   </div>
                </div>

                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase text-primary ml-1">Case Title <span className="text-destructive">*</span></Label>
                   <Input 
                    placeholder="Enter a concise case title..." 
                    value={caseForm.title}
                    onChange={e => setCaseForm({...caseForm, title: e.target.value})}
                    className="h-12 rounded-xl bg-background border-border shadow-inner" 
                   />
                </div>

                <div className="space-y-4">
                   <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Type <span className="text-destructive">*</span></Label>
                   <div className="flex flex-wrap gap-4">
                      {['Bug Fix', 'Update', 'New Version'].map(type => (
                        <div key={type} onClick={() => setCaseForm({...caseForm, type: type.toUpperCase().replace(' ', '_')})} className={cn("flex items-center gap-3 px-6 py-3 rounded-full border-2 transition-all duration-300 cursor-pointer group", caseForm.type === type.toUpperCase().replace(' ', '_') ? "bg-primary/5 border-primary shadow-lg" : "bg-background border-border/50 hover:border-primary/30")}>
                           <div className={cn("w-4 h-4 rounded-full border-2 flex items-center justify-center transition-all", caseForm.type === type.toUpperCase().replace(' ', '_') ? "bg-primary border-primary" : "border-border group-hover:border-primary/40")}>
                              {caseForm.type === type.toUpperCase().replace(' ', '_') && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                           </div>
                           <span className="text-[10px] font-black uppercase tracking-widest">{type}</span>
                        </div>
                      ))}
                   </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Category</Label>
                      <Select value={caseForm.category} onValueChange={v => setCaseForm({...caseForm, category: v})}>
                         <SelectTrigger className="h-12 rounded-xl bg-secondary/10 border-border/50 shadow-inner">
                            <SelectValue placeholder="Select category..." />
                         </SelectTrigger>
                         <SelectContent className="rounded-xl">
                            <SelectItem value="INFRASTRUCTURE">Infrastructure</SelectItem>
                            <SelectItem value="FRONTEND">Frontend / UI</SelectItem>
                            <SelectItem value="BACKEND">Backend / Logic</SelectItem>
                            <SelectItem value="SECURITY">Security / Auth</SelectItem>
                         </SelectContent>
                      </Select>
                   </div>
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Subcategory</Label>
                      <Select value={caseForm.subcategory} onValueChange={v => setCaseForm({...caseForm, subcategory: v})}>
                         <SelectTrigger className="h-12 rounded-xl bg-secondary/10 border-border/50 shadow-inner">
                            <SelectValue placeholder="Select subcategory..." />
                         </SelectTrigger>
                         <SelectContent className="rounded-xl">
                            <SelectItem value="BUG_FIX">Functional Bug</SelectItem>
                            <SelectItem value="VISUAL_GLITCH">Visual Anomaly</SelectItem>
                            <SelectItem value="PERFORMANCE">Latency / Performance</SelectItem>
                            <SelectItem value="FEATURE">Enhancement</SelectItem>
                         </SelectContent>
                      </Select>
                   </div>
                </div>

                <div className="space-y-3">
                   <Label className="text-[10px] font-black uppercase text-primary ml-1">Issue / Request Description <span className="text-destructive">*</span></Label>
                   <Textarea 
                      placeholder="Describe the issue, request, or requirement in detail..." 
                      className="min-h-[140px] rounded-[2rem] p-8 text-sm font-medium leading-relaxed bg-background border-border shadow-inner"
                      value={caseForm.description}
                      onChange={e => setCaseForm({...caseForm, description: e.target.value.slice(0, 1000)})}
                   />
                   <div className="text-right px-4"><span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground opacity-40">{caseForm.description.length} / 1000</span></div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Priority <span className="text-destructive">*</span></Label>
                      <Select value={caseForm.priority} onValueChange={v => setCaseForm({...caseForm, priority: v})}>
                         <SelectTrigger className="h-12 rounded-xl"><SelectValue placeholder="Select priority..." /></SelectTrigger>
                         <SelectContent className="rounded-xl">
                            <SelectItem value="LOW">LOW</SelectItem>
                            <SelectItem value="NORMAL">NORMAL</SelectItem>
                            <SelectItem value="HIGH">HIGH</SelectItem>
                            <SelectItem value="CRITICAL">CRITICAL</SelectItem>
                         </SelectContent>
                      </Select>
                   </div>
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Reported Date <span className="text-destructive">*</span></Label>
                      <div className="relative">
                         <LucideCalendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground opacity-40" />
                         <Input type="date" value={caseForm.reportedAt} onChange={e => setCaseForm({...caseForm, reportedAt: e.target.value})} className="pl-12 h-12 rounded-xl" />
                      </div>
                   </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Assigned Team Members <span className="text-destructive">*</span></Label>
                      <div className="p-2 min-h-12 rounded-xl border border-border/50 bg-secondary/5 flex flex-wrap gap-2 items-center">
                         {caseForm.assignedStaff.length === 0 ? <span className="text-[9px] font-black uppercase opacity-40 pl-4">Select team member(s)...</span> : caseForm.assignedStaff.map((uid: string) => {
                           const staffMember = staffMembers.find((s: any) => s.id === uid || s.uid === uid);
                           return (
                             <Badge key={uid} variant="secondary" className="gap-2 rounded-lg py-1 px-3 bg-background shadow-sm border border-border/50 text-[10px] font-black uppercase">
                                {staffMember?.name}
                                <LucideX className="w-3 h-3 cursor-pointer hover:text-destructive" onClick={() => setCaseForm({...caseForm, assignedStaff: caseForm.assignedStaff.filter((id: string) => id !== uid)})} />
                             </Badge>
                           );
                         })}
                         <Select onValueChange={v => !caseForm.assignedStaff.includes(v) && setCaseForm({...caseForm, assignedStaff: [...caseForm.assignedStaff, v]})}>
                            <SelectTrigger className="w-10 h-8 p-0 border-none bg-transparent shadow-none focus:ring-0"><LucidePlusCircle className="w-4 h-4 opacity-40" /></SelectTrigger>
                            <SelectContent className="rounded-xl">{staffMembers.map((s: any) => <SelectItem key={s.id} value={s.uid || s.id}>{s.name}</SelectItem>)}</SelectContent>
                         </Select>
                      </div>
                   </div>
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Status <span className="text-destructive">*</span></Label>
                      <Select value={caseForm.status} onValueChange={v => setCaseForm({...caseForm, status: v})}>
                         <SelectTrigger className="h-12 rounded-xl"><SelectValue placeholder="Select status..." /></SelectTrigger>
                         <SelectContent className="rounded-xl">
                            <SelectItem value="OPEN">OPEN</SelectItem>
                            <SelectItem value="IN_PROGRESS">IN PROGRESS</SelectItem>
                            <SelectItem value="WAITING">WAITING</SelectItem>
                            <SelectItem value="RESOLVED">RESOLVED</SelectItem>
                         </SelectContent>
                      </Select>
                   </div>
                </div>
             </div>

             {/* 2. Customer Contact */}
             <div className="space-y-8 pt-8 border-t border-border/10">
                <div className="flex items-center justify-between">
                   <div className="flex items-center gap-3"><LucideUsers className="w-5 h-5 text-primary" /><h3 className="text-base font-black uppercase tracking-tight">Customer Contact / Appointment (Reported Issue)</h3></div>
                   <LucideChevronDown className="w-4 h-4 opacity-40" />
                </div>
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Customer Contact / Appointment Notes</Label>
                   <Textarea 
                      placeholder="Add customer communication, reported issue details, or appointment notes... (Internal reference only)" 
                      className="min-h-[120px] rounded-2xl p-6 text-sm font-medium bg-secondary/5 border-border/50"
                      value={caseForm.contactNotes}
                      onChange={e => setCaseForm({...caseForm, contactNotes: e.target.value.slice(0, 1000)})}
                   />
                   <div className="text-right px-4"><span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground opacity-40">{caseForm.contactNotes.length} / 1000</span></div>
                </div>
             </div>

             {/* 3. Internal Resolution */}
             <div className="space-y-8 pt-8 border-t border-border/10">
                <div className="flex items-center justify-between">
                   <div className="flex items-center gap-3"><LucidePenTool className="w-5 h-5 text-primary" /><h3 className="text-base font-black uppercase tracking-tight">Internal Resolution</h3></div>
                   <LucideChevronDown className="w-4 h-4 opacity-40" />
                </div>
                <div className="space-y-6">
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Internal Resolution Notes</Label>
                      <Textarea 
                        placeholder="Add internal analysis, troubleshooting steps, and resolution notes..." 
                        className="min-h-[140px] rounded-2xl p-6 text-sm font-medium bg-secondary/5"
                        value={caseForm.internalResolutionNotes}
                        onChange={e => setCaseForm({...caseForm, internalResolutionNotes: e.target.value.slice(0, 2000)})}
                      />
                      <div className="text-right px-4"><span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground opacity-40">{caseForm.internalResolutionNotes.length} / 2000</span></div>
                   </div>
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Fix Summary</Label>
                      <Textarea 
                        placeholder="Summarize the fix, update, or change..." 
                        className="min-h-[100px] rounded-2xl p-6 text-sm font-medium bg-secondary/5"
                        value={caseForm.fixSummary}
                        onChange={e => setCaseForm({...caseForm, fixSummary: e.target.value.slice(0, 1000)})}
                      />
                      <div className="text-right px-4"><span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground opacity-40">{caseForm.fixSummary.length} / 1000</span></div>
                   </div>
                </div>
             </div>

             {/* 4. Version / History */}
             <div className="space-y-8 pt-8 border-t border-border/10">
                <div className="flex items-center justify-between">
                   <div className="flex items-center gap-3"><LucideHistory className="w-5 h-5 text-primary" /><h3 className="text-base font-black uppercase tracking-tight">Version / History</h3></div>
                   <LucideChevronDown className="w-4 h-4 opacity-40" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
                   <div className="md:col-span-4 space-y-2">
                      <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Version Number</Label>
                      <Input placeholder="e.g., v1.0.0" value={caseForm.versionNumber} onChange={e => setCaseForm({...caseForm, versionNumber: e.target.value})} className="h-12 rounded-xl" />
                   </div>
                   <div className="md:col-span-8 space-y-2">
                      <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Version History / Change Log</Label>
                      <Textarea 
                        placeholder="Describe changes in this version..." 
                        className="min-h-[100px] rounded-2xl"
                        value={caseForm.changeLog}
                        onChange={e => setCaseForm({...caseForm, changeLog: e.target.value.slice(0, 1000)})}
                      />
                      <div className="text-right px-4"><span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground opacity-40">{caseForm.changeLog.length} / 1000</span></div>
                   </div>
                </div>
             </div>

             {/* 5. Remote Storage & Code File */}
             <div className="space-y-8 pt-8 border-t border-border/10">
                <div className="flex items-center justify-between">
                   <div className="flex items-center gap-3"><LucideCloud className="w-5 h-5 text-primary" /><h3 className="text-base font-black uppercase tracking-tight">Remote Storage & Code File</h3></div>
                   <LucideChevronDown className="w-4 h-4 opacity-40" />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                   <div className="space-y-4">
                      <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Upload Code File (Remote Storage)</Label>
                      <div className="p-10 border-2 border-dashed border-border/50 rounded-[2.5rem] bg-secondary/5 text-center space-y-4 group hover:border-primary/40 transition-all cursor-pointer">
                         <LucideUpload className="w-10 h-10 mx-auto text-muted-foreground opacity-30 group-hover:scale-110 group-hover:text-primary transition-all duration-500" />
                         <div className="space-y-1">
                            <p className="text-sm font-black uppercase tracking-widest opacity-80">Drag & drop a file here, or <span className="text-primary underline">browse to upload</span></p>
                            <p className="text-[9px] font-bold text-muted-foreground uppercase opacity-40">Allowed: ZIP, RAR, 7Z, TAR, etc. Max 100MB.</p>
                         </div>
                      </div>
                   </div>

                   <div className="space-y-6">
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Access Permissions <span className="text-destructive">*</span></Label>
                        <Select value={caseForm.accessPermissions} onValueChange={v => setCaseForm({...caseForm, accessPermissions: v})}>
                           <SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger>
                           <SelectContent className="rounded-xl">
                              <SelectItem value="TEAM">CORE TEAM ONLY</SelectItem>
                              <SelectItem value="CLIENT">CLIENT VISIBLE</SelectItem>
                              <SelectItem value="PRIVATE">EXECUTIVE ONLY</SelectItem>
                           </SelectContent>
                        </Select>
                      </div>

                      <div className="p-6 bg-secondary/5 rounded-3xl border border-border/50 space-y-4">
                         <div className="flex justify-between items-center mb-2">
                            <h4 className="text-[10px] font-black uppercase tracking-widest text-primary">File Details (Secure)</h4>
                            <Badge variant="success" className="bg-green-600 text-white border-none text-[8px] h-5"><LucideShieldCheck className="w-3 h-3 mr-1" /> SECURE</Badge>
                         </div>
                         <div className="space-y-3">
                            <div className="flex justify-between items-center py-2 border-b border-border/10"><span className="flex items-center gap-2 text-[9px] font-bold opacity-40"><LucideFileIcon className="w-3.5 h-3.5" /> File Name</span><span className="text-[10px] font-black">---</span></div>
                            <div className="flex justify-between items-center py-2 border-b border-border/10"><span className="flex items-center gap-2 text-[9px] font-bold opacity-40"><LucideLayers className="w-3.5 h-3.5" /> Version</span><span className="text-[10px] font-black">---</span></div>
                            <div className="flex justify-between items-center py-2"><span className="flex items-center gap-2 text-[9px] font-bold opacity-40"><LucideLinkIcon className="w-3.5 h-3.5" /> Remote Link</span><span className="text-[10px] font-black">---</span></div>
                         </div>
                      </div>
                   </div>
                </div>
             </div>

             {/* 6. Payment (Permission-Gated) */}
             <div className="space-y-8 pt-8 border-t border-border/10">
                <div className="flex items-center justify-between">
                   <div className="flex items-center gap-3"><LucideCreditCard className="w-5 h-5 text-primary" /><h3 className="text-base font-black uppercase tracking-tight">Payment (Permission-Gated)</h3></div>
                   <div className="flex items-center gap-2 px-3 py-1 bg-orange-500/10 rounded-full border border-orange-500/20">
                      <LucideShieldAlert className="w-3 h-3 text-orange-600" />
                      <span className="text-[8px] font-black text-orange-700 uppercase tracking-widest">Restricted Access</span>
                   </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Amount</Label>
                      <div className="relative">
                         <LucideDollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground opacity-40" />
                         <Input placeholder="Enter amount..." value={caseForm.amount} onChange={e => setCaseForm({...caseForm, amount: e.target.value})} className="pl-12 h-12 rounded-xl" />
                      </div>
                   </div>
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Payment Status <span className="text-destructive">*</span></Label>
                      <Select value={caseForm.paymentStatus} onValueChange={v => setCaseForm({...target, paymentStatus: v})}>
                         <SelectTrigger className="h-12 rounded-xl"><SelectValue placeholder="Select status..." /></SelectTrigger>
                         <SelectContent className="rounded-xl">
                            <SelectItem value="UNPAID">UNPAID</SelectItem>
                            <SelectItem value="PAID">PAID</SelectItem>
                            <SelectItem value="WAIVED">WAIVED</SelectItem>
                         </SelectContent>
                      </Select>
                   </div>
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Invoice Link</Label>
                      <div className="relative">
                         <LucideLinkIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground opacity-40" />
                         <Input placeholder="Paste internal invoice link..." value={caseForm.invoiceLink} onChange={e => setCaseForm({...caseForm, invoiceLink: e.target.value})} className="pl-12 h-12 rounded-xl" />
                      </div>
                   </div>
                </div>

                <div className="p-6 bg-primary/5 rounded-[2rem] border border-primary/20 flex gap-4 shadow-inner">
                   <LucideLock className="w-5 h-5 text-primary shrink-0 opacity-40" />
                   <p className="text-[10px] font-bold text-muted-foreground uppercase leading-relaxed tracking-wider">
                      Financial details are restricted to authorized team members only. Any capital stabilization node associated with this case is forensicially logged.
                   </p>
                </div>
             </div>

             {/* 7. Case Activity Timeline */}
             <div className="space-y-8 pt-8 border-t border-border/10">
                <div className="flex items-center gap-3"><LucideZap className="w-5 h-5 text-primary" /><h3 className="text-base font-black uppercase tracking-tight">Case Activity Timeline</h3></div>
                
                <div className="space-y-6 relative ml-6 pt-4">
                   <div className="absolute left-[19px] top-0 bottom-0 w-[2px] bg-border/40 z-0" />
                   
                   {[
                     { label: 'Call', icon: LucidePhone, desc: 'Internal call log / discussion notes...' },
                     { label: 'Appointment', icon: LucideCalendar, desc: 'Appointment / meeting notes...' },
                     { label: 'Status Change', icon: LucideRefreshCcw, desc: 'Case status updated to...' },
                     { label: 'File / Version Upload', icon: LucideCloud, desc: 'Uploaded file / new version...' },
                     { label: 'Resolution', icon: LucideCheckCircle2, desc: 'Case resolved with fix summary...' }
                   ].map((item, i) => (
                     <div key={i} className="relative z-10 flex items-center gap-6 group">
                        <div className="w-10 h-10 rounded-xl bg-background border-2 border-border/50 flex items-center justify-center shrink-0 shadow-lg group-hover:border-primary/40 transition-all">
                           <item.icon className="w-5 h-5 text-primary/40 group-hover:text-primary transition-colors" />
                        </div>
                        <div className="flex-1 flex items-center justify-between p-4 bg-secondary/5 rounded-2xl border border-transparent group-hover:border-primary/10 transition-all">
                           <div className="space-y-1">
                              <p className="text-[11px] font-black uppercase tracking-tight">{item.label}</p>
                              <p className="text-[10px] font-medium text-muted-foreground opacity-60 italic">{item.desc}</p>
                           </div>
                           <div className="h-px w-20 bg-border/40" />
                        </div>
                     </div>
                   ))}
                </div>
             </div>

          </div>

          <DialogFooter className="p-8 border-t border-border/30 bg-secondary/5 shrink-0 gap-6 flex justify-between items-center">
             <Button variant="outline" onClick={() => setIsCaseDialogOpen(false)} disabled={!!isProcessing} className="rounded-2xl h-14 px-10 font-black uppercase text-xs tracking-widest border-border/50 bg-background/50">CANCEL</Button>
             <Button 
                onClick={handleSaveCase} 
                disabled={isProcessing === 'save_case' || !caseForm.title || !caseForm.description} 
                className="px-16 shadow-3xl h-14 rounded-2xl bg-[#082A52] text-white font-black uppercase text-xs tracking-widest gap-4 group"
             >
                {isProcessing === 'save_case' ? <LucideLoader2 className="w-4 h-4 animate-spin" /> : <LucideCheckCircle2 className="w-5 h-5" />}
                CREATE CASE
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isCompletionDialogOpen} onOpenChange={setIsCompletionDialogOpen}>
        <DialogContent className="glass-card border-none max-md rounded-[2.5rem] p-12 text-center shadow-3xl">
           <DialogHeader className="space-y-6"><LucideRocket className="w-12 h-12 text-primary mx-auto animate-pulse" /><DialogTitle className="text-4xl font-black uppercase">Mission Terminus</DialogTitle></DialogHeader>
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

