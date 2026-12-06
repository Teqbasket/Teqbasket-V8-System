'use client';

import React, { useState, useMemo, useEffect } from 'react';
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
  CheckSquare as LucideCheckSquare,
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
  Phone as LucidePhone,
  ArrowDownRight as LucideArrowDownRight,
  UserCircle as LucideUserCircle,
  CalendarCheck as LucideCalendarCheck,
  HelpCircle as LucideHelpCircle,
  Bold as LucideBold,
  Italic as LucideItalic,
  Link as LucideLink
} from 'lucide-react';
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
import { format, isBefore, startOfToday, isToday, isTomorrow, endOfDay, addDays, isSameDay, isSameMonth } from 'date-fns';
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
import { normalizeStorageUrl } from '@/lib/media-utils';
import { motion, AnimatePresence } from 'framer-motion';
import { where, orderBy } from 'firebase/firestore';

/**
 * TECHNICAL HELPER: Onboarding Activity Mesh
 */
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

  if (loading) return <div className="flex justify-center p-6"><LucideLoader2 className="w-4 h-4 animate-spin text-primary" /></div>;
  if (sortedLogs.length === 0) return <p className="text-[10px] font-bold text-muted-foreground uppercase text-center py-4 italic opacity-40">No activity found.</p>;

  return (
    <div className="space-y-3">
      {sortedLogs.map((log: any) => (
        <div className="flex gap-4 p-4 bg-secondary/5 rounded-2xl border border-border/30 group hover:border-primary/20 transition-all" key={log.id}>
          <div className="w-8 h-8 rounded-lg bg-background flex items-center justify-center border border-border/50 shrink-0">
             <LucideActivity className="w-4 h-4 text-primary/60" />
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

const TASK_STATUS_OPTIONS = ['TODO', 'READY', 'IN_PROGRESS', 'BLOCKED', 'SUBMITTED', 'CHANGES_REQUESTED', 'APPROVED', 'DONE'];
const PROJECT_STATUSES = [
  'PLANNING', 'APPROVED', 'TEAM_ASSIGNMENT', 'READINESS', 'ACTIVE', 
  'DEVELOPMENT', 'TESTING', 'CLIENT_REVIEW', 'COMPLETED', 'DOCUMENTS', 
  'PORTFOLIO_DRAFT', 'REVIEW_REQUEST', 'MONITORING', 'MAINTENANCE'
];

/**
 * APN Project Details Hub - STABILIZED v23.0
 * 
 * Clinical 15-node discovery mesh with 7-section high-fidelity Case Hub.
 * HARDENED: Refined Timeline hub with 14-node stepper and date ribbon.
 * RECALIBRATED: Expanded Case Hub to project full technical and financial telemetry.
 */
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
  
  const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false);
  const [isCaseDialogOpen, setIsCaseDialogOpen] = useState(false);
  const [isCompletionDialogOpen, setIsCompletionDialogOpen] = useState(false);
  const [isEditProjectDialogOpen, setIsEditProjectDialogOpen] = useState(false);
  
  const [selectedCase, setSelectedCase] = useState<any>(null);
  const [selectedTask, setSelectedTask] = useState<any>(null);

  // --- STATE MESH STABILIZATION ---
  const [taskForm, setTaskForm] = useState<any>({ 
    title: '', description: '', priority: 'NORMAL', status: 'TODO', assignees: [], projectId: id,
    clientId: '', systemId: 'CORE', checklist: [], attachments: [], estimatedHours: '', startDate: '', dueDate: ''
  });

  const [caseForm, setCaseForm] = useState<any>({
    title: '', type: 'BUG', category: '', subcategory: '', description: '', priority: 'NORMAL',
    reportedAt: format(new Date(), 'yyyy-MM-dd'), assignedStaff: [], status: 'OPEN',
    contactDetails: '', internalNotes: '', fixSummary: '', versionNumber: '', changeLog: '',
    billingType: 'WARRANTY', quoteAmount: '', amountPaid: '', paymentStatus: 'UNPAID',
    invoiceLink: '', accessPermissions: [] as string[]
  });

  const [form, setForm] = useState<any>({
    title: '', description: '', clientId: '', serviceId: '', status: 'PLANNING',
    cost: '', budget: '', targetDate: '', startDate: '', team: [], priority: 'NORMAL'
  });

  const [completionForm, setCompletionForm] = useState({ liveApplicationUrl: '' });

  useEffect(() => {
    setHasMounted(true);
  }, []);

  // --- REGISTRY SYNCHRONIZATION MESH ---
  const { data: project, loading: projectLoading } = useDocMesh<any>('projects', id);
  const { data: client } = useDocMesh<any>('clients', project?.clientId || '');

  const isStaffMember = permissionsLoaded && profile?.roles?.some((r: string) => r !== 'CLIENT');

  const standardConstraints = useMemo(() => [
    where('projectId', '==', id),
    where('isDeleted', '==', false),
    orderBy('createdAt', 'desc')
  ], [id]);

  const { data: tasks } = useQueryMesh<any>('tasks', standardConstraints, 200, permissionsLoaded && !!id);
  const { data: staffMembers } = useQueryMesh<any>('staff_members', [where('isDeleted', '==', false)], 100, permissionsLoaded);
  const { data: cases, error: casesError } = useQueryMesh<any>(`projects/${id}/cases`, [where('isDeleted', '==', false), orderBy('reportedAt', 'desc')], 50, !!id && hasMounted);
  const { data: documents } = useQueryMesh<any>('documents', standardConstraints, 100, !!id && hasMounted);
  const { data: agreements } = useQueryMesh<any>('agreements', standardConstraints, 50, !!id && hasMounted);
  const { data: projectInvoices } = useQueryMesh<any>('invoices', standardConstraints, 50, hasMounted);
  const { data: projectIncome } = useQueryMesh<any>('income', standardConstraints, 50, hasMounted);
  const { data: projectExpenses } = useQueryMesh<any>('expenses', standardConstraints, 50, hasMounted);
  const { data: versions } = useQueryMesh<any>(`projects/${id}/versions`, [where('isDeleted', '==', false), orderBy('capturedAt', 'desc')], 20, !!id && hasMounted);
  const { data: projectActivity } = useQueryMesh<any>('auditLogs', [where('resourceId', '==', id), orderBy('createdAt', 'desc')], 20, hasMounted);

  const resolveDate = (val: any): Date | null => {
    if (!val) return null;
    if (typeof val.toDate === 'function') return val.toDate();
    if (val instanceof Date) return val;
    const d = new Date(val);
    return isNaN(d.getTime()) ? null : d;
  };

  const handleOpenTask = (task: any = null) => {
    if (task) {
      setSelectedTask(task);
      setTaskForm({ ...task });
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
      const result = selectedTask?.id 
        ? await updateTaskNode(selectedTask.id, taskForm)
        : await createTaskNode({ ...taskForm, projectId: id, clientId: project?.clientId });

      if (result.success) { 
        toast({ title: selectedTask ? "Task Node Updated" : "Task Initialized" }); 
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
        toast({ title: "Case Node Stabilized" });
        setIsCaseDialogOpen(false);
      }
    } finally { setIsProcessing(null); }
  };

  const handleFinalizeCompletion = async () => {
    if (!user || !id) return;
    setIsProcessing('completion');
    try {
      const result = await completeProjectNode(id, completionForm.liveApplicationUrl);
      if (result.success) {
        toast({ title: "Handover Success", description: "Mission reached clinical stabilization." });
        setIsCompletionDialogOpen(false);
      }
    } finally { setIsProcessing(null); }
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
    const balance = invoiced - paid;
    return { budget, invoiced, paid, balance, paidPerc: budget > 0 ? (paid / budget) * 100 : 0 };
  }, [project, projectInvoices, projectIncome]);

  const renderDiagnosticPanel = (err: any) => {
    if (!err || !isStaffMember) return null;
    const msg = err.message || '';
    const indexUrl = msg.match(/https?:\/\/console\.firebase\.google\.com[^\s]+/)?.[0];
    const errorCode = (err as any).code || 'FIRESTORE_EXCEPTION';

    return (
      <div className="mt-8 p-8 bg-destructive/5 rounded-[2.5rem] border border-destructive/20 space-y-6 text-left max-w-2xl mx-auto">
        <div className="flex items-center gap-4 border-b border-destructive/10 pb-4">
           <LucideTerminal className="w-6 h-6 text-destructive" />
           <h4 className="text-sm font-black uppercase tracking-widest text-destructive">Admin Diagnostic Node</h4>
        </div>
        <div className="space-y-4">
           <div className="flex justify-between items-center bg-background/50 p-4 rounded-xl border border-destructive/10">
              <span className="text-[10px] font-black uppercase tracking-widest opacity-60">Status Code</span>
              <Badge variant="destructive" className="font-mono text-[10px] uppercase">{errorCode}</Badge>
           </div>
           <div className="p-4 bg-background/5 rounded-xl border border-border/10">
              <p className="text-xs font-mono text-destructive leading-relaxed whitespace-pre-wrap">{msg}</p>
           </div>
        </div>
        <div className="flex flex-wrap gap-4 pt-2">
           {indexUrl && <Button onClick={() => window.open(indexUrl, '_blank')} className="bg-destructive text-white text-[10px] h-11 px-6 rounded-xl uppercase font-black">Create Index</Button>}
           <Button variant="outline" onClick={() => { navigator.clipboard.writeText(msg); toast({ title: "Copied" }); }} className="rounded-xl border-border/50 h-11 px-6 text-[10px] font-black uppercase">Copy Details</Button>
        </div>
      </div>
    );
  };

  if (projectLoading || !permissionsLoaded || !hasMounted) {
     return (
       <div className="flex justify-center p-24">
         <LucideLoader2 className="animate-spin text-primary w-12 h-12" />
       </div>
     );
  }

  return (
    <div className="space-y-6 pb-24 animate-fade-in-up">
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
              <Button variant="outline" className="rounded-xl h-11 px-4 border-border/50 font-black uppercase text-[10px] tracking-widest gap-2">More <LucideChevronDown className="w-4 h-4" /></Button>
           </div>
        </div>
      </div>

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

        <TabsContent value="overview" className="mt-0 space-y-6">
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="border-none glass-card p-6 flex flex-col items-center text-center space-y-6 rounded-[2.5rem] lg:col-span-1 h-full shadow-2xl overflow-hidden relative">
                <header className="w-full flex justify-between items-center px-2">
                   <div className="flex items-center gap-2"><LucideLayoutGrid className="w-4 h-4 text-primary" /><h3 className="text-[10px] font-black uppercase tracking-widest">Mission Progress</h3></div>
                </header>
                <div className="relative w-32 h-32 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-secondary/20" />
                    <circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="8" fill="transparent" strokeDasharray="282.7" strokeDashoffset={282.7 - (282.7 * calculatedProgress) / 100} className="text-primary transition-all duration-1000 ease-out" />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl font-black tracking-tighter">{calculatedProgress}%</span>
                    <span className="text-[7px] font-black uppercase opacity-40">Complete</span>
                  </div>
                </div>
                <div className="w-full space-y-3">
                  <div className="flex justify-between items-center bg-green-500/10 p-2.5 rounded-xl border border-green-500/20">
                    <span className="text-[9px] font-black text-green-700 uppercase tracking-widest flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" /> ON TRACK
                    </span>
                    <Badge variant="success" className="text-[7px] h-5 px-2 bg-green-500 text-white border-none">PUBLIC</Badge>
                  </div>
                  <ProjectHealthIndicator project={project as any} showExplanation={false} className="w-full" />
                </div>
              </Card>

              <Card className="border-none glass-card p-6 rounded-[2rem] h-full shadow-2xl flex flex-col space-y-6">
                <header className="flex items-center gap-2"><LucideMountain className="w-4 h-4 text-primary" /><h3 className="text-[10px] font-black uppercase tracking-widest">Upcoming Milestones</h3></header>
                <div className="flex-1 flex flex-col items-center justify-center text-center space-y-4 opacity-40">
                   <LucideMountain className="w-10 h-10 text-muted-foreground" />
                   <div className="space-y-1">
                      <p className="text-[9px] font-black uppercase tracking-widest">Registry Quiescent</p>
                      <p className="text-[8px] font-medium max-w-[140px]">No immediate milestones resolved.</p>
                   </div>
                </div>
              </Card>

              <Card className="border-none glass-card p-6 rounded-[2rem] h-full shadow-2xl flex flex-col justify-center space-y-6">
                 <header className="flex items-center gap-2"><LucideDollarSign className="w-4 h-4 text-primary" /><h3 className="text-[10px] font-black uppercase tracking-widest">Capital Status</h3></header>
                 <div className="space-y-4">
                    <div className="flex justify-between items-end">
                      <span className="text-[9px] font-black uppercase opacity-40">Settled Capital</span>
                      <span className="text-xl font-black">{finMetrics.paidPerc.toFixed(1)}%</span>
                    </div>
                    <Progress value={finMetrics.paidPerc} className="h-1" />
                    <div className="grid grid-cols-2 gap-2 mt-4">
                       <div className="p-3 bg-secondary/10 rounded-xl">
                          <p className="text-[8px] font-black opacity-40 uppercase">Billed</p>
                          <p className="font-black text-xs">${finMetrics.invoiced.toLocaleString()}</p>
                       </div>
                       <div className="p-3 bg-primary/10 rounded-xl">
                          <p className="text-[8px] font-black opacity-40 uppercase">Paid</p>
                          <p className="font-black text-xs">${finMetrics.paid.toLocaleString()}</p>
                       </div>
                    </div>
                 </div>
              </Card>

              <Card className="border-none glass-card p-6 rounded-[2rem] h-full shadow-2xl flex flex-col justify-center items-center text-center space-y-4">
                 <LucideServer className="w-10 h-10 text-primary opacity-20 mb-2" />
                 <div className="space-y-1">
                    <h4 className="text-[10px] font-black uppercase tracking-widest">DevOps Health</h4>
                    <StatusIndicator status="success" label="Active Propagation" showDot />
                 </div>
              </Card>
           </div>
        </TabsContent>

        <TabsContent value="timeline" className="animate-fade-in-up mt-0 space-y-8">
           {/* 1. PROJECT LIFECYCLE STEPPER (14 Nodes) */}
           <Card className="border-none glass-card p-10 space-y-10 rounded-[3rem] shadow-2xl">
              <div className="flex items-center gap-3">
                 <LucideTarget className="w-6 h-6 text-primary" />
                 <div className="space-y-1">
                    <h3 className="text-xl font-black uppercase tracking-tight">Mission Lifecycle</h3>
                    <p className="text-[10px] font-black uppercase tracking-widest opacity-40">14-Node Production Stepper</p>
                 </div>
              </div>
              <div className="relative pt-12 pb-6">
                 <div className="absolute top-[68px] left-0 h-[2px] w-full bg-border/20 z-0" />
                 <div className="flex justify-between items-start relative z-10 overflow-x-auto no-scrollbar pb-8 gap-8 px-4">
                    {PROJECT_STATUSES.map((status, idx) => {
                      const isActive = project?.status === status;
                      const currentIndex = PROJECT_STATUSES.indexOf(project?.status);
                      const isPast = currentIndex > idx;
                      
                      return (
                        <div key={status} className="flex flex-col items-center min-w-[120px] gap-6 group">
                           <div className={cn(
                             "w-12 h-12 rounded-full border-4 flex items-center justify-center transition-all duration-700 relative",
                             isActive ? "bg-primary border-background ring-8 ring-primary/10 scale-125 z-20" : 
                             isPast ? "bg-green-500 border-background shadow-lg shadow-green-500/20" : "bg-secondary border-background opacity-40"
                           )}>
                              {isPast ? <LucideCheck className="w-6 h-6 text-white" /> : <span className="text-[11px] font-black text-white">{idx + 1}</span>}
                              {isActive && (
                                <motion.div 
                                  layoutId="status-glow"
                                  className="absolute inset-[-12px] bg-primary/10 rounded-full animate-pulse -z-10" 
                                />
                              )}
                           </div>
                           <p className={cn(
                             "text-[10px] font-black uppercase tracking-[0.15em] text-center transition-colors max-w-[100px] leading-tight",
                             isActive ? "text-primary" : isPast ? "text-green-600" : "text-muted-foreground opacity-40"
                           )}>{status.replace(/_/g, ' ')}</p>
                        </div>
                      );
                    })}
                 </div>
              </div>
           </Card>

           {/* 2. DATE RIBBON (4-Column Stats Bar) */}
           <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {[
                { label: 'INITIALIZATION', date: project?.startDate, icon: LucidePlay, color: 'text-primary' },
                { label: 'TARGET TERMINUS', date: project?.targetDate, icon: LucideFlag, color: 'text-accent' },
                { label: 'STABILIZATION', date: project?.actualCompletionDate, icon: LucideCheckCircle2, color: 'text-green-500' },
                { label: 'NEXT MILESTONE', date: null, icon: LucideZap, color: 'text-orange-500', value: 'Technical Review' },
              ].map((item, i) => (
                <Card key={i} className="border-none glass-card p-6 flex items-center gap-5">
                   <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center border", item.color.replace('text-', 'bg-').replace('500', '500/10'), item.color.replace('text-', 'border-').replace('500', '500/20'))}>
                      <item.icon className={cn("w-6 h-6", item.color)} />
                   </div>
                   <div>
                      <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest">{item.label}</p>
                      <p className="text-sm font-black mt-1">
                        {item.value || (item.date ? format(resolveDate(item.date)!, 'MMM dd, yyyy') : 'TBD')}
                      </p>
                   </div>
                </Card>
              ))}
           </div>

           <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* 3. MILESTONES REGISTRY */}
              <Card className="border-none glass-card flex flex-col min-h-[400px]">
                 <CardHeader className="p-8 border-b border-border/10 bg-secondary/5 flex flex-row items-center justify-between">
                    <div className="flex items-center gap-3">
                       <LucideMountain className="w-5 h-5 text-primary" />
                       <CardTitle className="text-lg font-black uppercase">Technical Milestones</CardTitle>
                    </div>
                    <Button variant="ghost" size="sm" className="h-9 px-4 rounded-xl gap-2 font-black uppercase text-[9px] tracking-widest border border-border/50">
                       <LucidePlus className="w-3.5 h-3.5" /> Add Milestone
                    </Button>
                 </CardHeader>
                 <CardContent className="flex-1 flex flex-col items-center justify-center p-12 text-center opacity-40">
                    <LucideMountain className="w-16 h-16 text-muted-foreground mb-6" />
                    <div className="space-y-1">
                       <p className="text-sm font-black uppercase tracking-widest">Registry Quiescent</p>
                       <p className="text-xs font-medium max-w-[220px]">No Gantt-mesh milestones have been stabilized for this mission.</p>
                    </div>
                 </CardContent>
              </Card>

              {/* 4. TIMELINE EVENTS */}
              <Card className="border-none glass-card flex flex-col min-h-[400px]">
                 <CardHeader className="p-8 border-b border-border/10 bg-secondary/5 flex flex-row items-center justify-between">
                    <div className="flex items-center gap-3">
                       <LucideMessageSquare className="w-5 h-5 text-primary" />
                       <CardTitle className="text-lg font-black uppercase">Timeline Events</CardTitle>
                    </div>
                 </CardHeader>
                 <CardContent className="flex-1 flex flex-col items-center justify-center p-12 text-center opacity-40">
                    <div className="w-16 h-16 rounded-full border-4 border-dashed border-muted-foreground flex items-center justify-center mb-6">
                       <LucideMessageSquare className="w-8 h-8 text-muted-foreground" />
                    </div>
                    <div className="space-y-1">
                       <p className="text-sm font-black uppercase tracking-widest">Temporal Log Empty</p>
                       <p className="text-xs font-medium max-w-[220px]">A chronological record of project activities will appear here.</p>
                    </div>
                 </CardContent>
              </div>

              {/* 5. DEADLINE REMINDER SCHEDULE */}
              <Card className="border-none glass-card p-10 space-y-8 rounded-[3rem]">
                 <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                       <LucideBell className="w-6 h-6 text-primary" />
                       <h3 className="text-xl font-black uppercase tracking-tight">Deadline Reminder Schedule</h3>
                    </div>
                    <Badge variant="outline" className="px-4 py-1.5 font-black uppercase text-[10px] bg-primary/5 text-primary">CONFIGURABLE</Badge>
                 </div>

                 <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
                    {[14, 7, 3, 1, 0].map((days) => (
                      <div key={days} className="p-6 rounded-[2rem] bg-secondary/10 border-2 border-border/50 text-center space-y-4 group hover:border-primary/40 transition-all">
                         <div className="w-10 h-10 rounded-xl bg-background flex items-center justify-center mx-auto border border-border/50 group-hover:bg-primary transition-all">
                            <LucideClock className="w-5 h-5 text-muted-foreground group-hover:text-white" />
                         </div>
                         <div className="space-y-1">
                            <p className="text-2xl font-black">{days === 0 ? 'D-Day' : `${days}d`}</p>
                            <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">Automatic Alert</p>
                         </div>
                         <StatusIndicator status="PENDING" label="STANDBY" showDot={false} className="h-5 text-[8px]" />
                      </div>
                    ))}
                 </div>

                 <div className="p-6 bg-primary/5 rounded-2xl border border-primary/10 flex gap-4">
                    <LucideInfo className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                    <p className="text-[11px] font-medium text-muted-foreground leading-relaxed uppercase tracking-wider">
                       Reminders are automatically dispatched to the mission team and client liaison at the identified temporal milestones.
                    </p>
                 </div>
              </Card>
           </TabsContent>

        <TabsContent value="tasks" className="animate-fade-in-up mt-0 space-y-8">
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
                       <TableCell><Badge variant={t.priority === 'CRITICAL' ? 'destructive' : 'secondary'} className="h-6 font-black text-[9px] px-3">{t.priority}</Badge></TableCell>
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

        <TabsContent value="cases" className="animate-fade-in-up mt-0 space-y-6">
           {casesError ? (
             <div className="py-24 text-center space-y-8 animate-fade-in-up">
                <LucideAlertCircle className="w-16 h-16 text-destructive mx-auto" />
                <div className="space-y-2">
                  <h2 className="text-2xl font-black uppercase tracking-tight">Registry Sync Interrupted</h2>
                  <p className="text-muted-foreground font-medium max-w-md mx-auto">The technical discovery mesh for cases could not be established.</p>
                </div>
                {renderDiagnosticPanel(casesError)}
                <Button variant="outline" onClick={() => window.location.reload()} className="rounded-full px-12 h-14 gap-3 font-black uppercase text-xs tracking-widest border-border hover:bg-secondary/5 transition-all shadow-2xl">
                   <LucideRotateCcw className="w-4 h-4" /> Retry Handshake
                </Button>
             </div>
           ) : (
             <div className="flex flex-col lg:flex-row gap-6 h-[700px]">
                <Card className="lg:w-[450px] border-none glass-card flex flex-col overflow-hidden">
                   <header className="p-6 border-b border-border/30 bg-secondary/5 space-y-6">
                      <div className="flex items-center justify-between">
                         <h3 className="text-xl font-black uppercase tracking-tight">Project Cases</h3>
                         <Button variant="ghost" size="icon" onClick={() => setIsCaseDialogOpen(true)} className="rounded-xl h-10 w-10"><LucidePlus className="w-5 h-5" /></Button>
                      </div>
                   </header>
                   <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-2">
                      {cases.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full opacity-20 text-center space-y-4">
                           <LucideLayers className="w-12 h-12" />
                           <p className="text-[10px] font-black uppercase tracking-widest">No cases initialized</p>
                        </div>
                      ) : (
                        cases.map(c => (
                          <div key={c.id} onClick={() => setSelectedCase(c)} className={cn("p-4 rounded-2xl border-2 transition-all cursor-pointer group", selectedCase?.id === c.id ? "bg-primary/5 border-primary" : "bg-secondary/5 border-transparent hover:border-border/40")}>
                             <div className="flex justify-between items-start mb-2"><Badge variant="outline" className="font-mono text-[8px] opacity-60 uppercase">{c.displayId}</Badge><StatusIndicator status={c.status} label={c.status} showDot={false} className="h-5 text-[7px]" /></div>
                             <p className="font-bold text-sm truncate uppercase">{c.title}</p>
                          </div>
                        ))
                      )}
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
                                <StatusIndicator status={selectedCase.status} label={selectedCase.status} />
                             </div>
                             <h2 className="text-2xl font-black uppercase leading-none">{selectedCase.title}</h2>
                          </div>
                          <Button variant="ghost" size="icon" onClick={() => setSelectedCase(null)}><LucideX className="h-5 w-5" /></Button>
                       </header>
                       <div className="flex-1 overflow-y-auto custom-scrollbar p-8 space-y-12">
                          {/* SECTION 01: Core Parameters */}
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                             <div className="p-5 bg-secondary/5 rounded-2xl border border-border/50">
                                <p className="text-[8px] font-black uppercase opacity-40 mb-1">Reported At</p>
                                <div className="flex items-center gap-2 font-bold text-xs">
                                   <LucideClock className="w-3.5 h-3.5 text-primary" />
                                   {selectedCase.reportedAt ? format(resolveDate(selectedCase.reportedAt)!, 'MMM dd, yyyy') : 'N/A'}
                                </div>
                             </div>
                             <div className="p-5 bg-secondary/5 rounded-2xl border border-border/50">
                                <p className="text-[8px] font-black uppercase opacity-40 mb-1">Priority Rank</p>
                                <Badge variant={selectedCase.priority === 'CRITICAL' ? 'destructive' : 'secondary'} className="text-[9px] font-black h-5">{selectedCase.priority}</Badge>
                             </div>
                             <div className="p-5 bg-secondary/5 rounded-2xl border border-border/50">
                                <p className="text-[8px] font-black uppercase opacity-40 mb-1">Personnel Mesh</p>
                                <div className="flex -space-x-1.5">
                                   {selectedCase.assignedStaff?.map((uid: string) => {
                                      const s = staffMembers.find(st => st.uid === uid);
                                      return (
                                        <Avatar key={uid} className="h-6 w-6 border-2 border-background shadow-lg">
                                           <AvatarFallback className="text-[7px] font-black bg-primary/10 text-primary">{s?.name?.charAt(0) || '?'}</AvatarFallback>
                                        </Avatar>
                                      );
                                   })}
                                </div>
                             </div>
                          </div>

                          <div className="space-y-4">
                             <h4 className="text-[10px] font-black uppercase tracking-widest text-primary flex items-center gap-2"><LucideTarget className="w-4 h-4" /> Discovery Narrative</h4>
                             <div className="p-6 bg-secondary/5 rounded-[2rem] border border-border/40">
                                <p className="text-sm font-medium text-muted-foreground leading-relaxed whitespace-pre-wrap">{selectedCase.description}</p>
                             </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-border/10">
                             <div className="space-y-4">
                                <h4 className="text-[10px] font-black uppercase tracking-widest text-primary flex items-center gap-2"><LucideUsers className="w-4 h-4" /> Customer Correspondence</h4>
                                <p className="text-xs font-medium italic opacity-60 leading-relaxed bg-background/40 p-4 rounded-xl">"{selectedCase.contactDetails || 'No correspondence established.'}"</p>
                             </div>
                             <div className="space-y-4">
                                <h4 className="text-[10px] font-black uppercase tracking-widest text-primary flex items-center gap-2"><LucideLock className="w-4 h-4" /> Resolution Intelligence</h4>
                                <div className="space-y-4">
                                   <p className="text-xs font-medium italic opacity-60 leading-relaxed bg-background/40 p-4 rounded-xl">"{selectedCase.internalNotes || 'Internal analysis pending.'}"</p>
                                   {selectedCase.resolution && (
                                     <div className="p-4 bg-green-500/5 border border-green-500/20 rounded-xl">
                                        <p className="text-[9px] font-black uppercase text-green-700 mb-1">Official Resolution</p>
                                        <p className="text-xs font-bold text-green-800">{selectedCase.resolution}</p>
                                        {selectedCase.resolvedAt && <p className="text-[8px] font-medium text-green-600 mt-2">Verified: {format(resolveDate(selectedCase.resolvedAt)!, 'MMM dd, yyyy')}</p>}
                                     </div>
                                   )}
                                </div>
                             </div>
                          </div>

                          {/* SECTION: Capital Mesh (Restricted) */}
                          <div className="space-y-6 pt-6 border-t border-border/10">
                             <div className="flex items-center justify-between">
                                <h4 className="text-[10px] font-black uppercase tracking-widest text-primary flex items-center gap-2"><LucideCreditCard className="w-4 h-4" /> Capital Mesh</h4>
                                <Badge variant="outline" className="text-[7px] font-black uppercase border-orange-500/20 text-orange-600 bg-orange-500/5">RESTRICTED ACCESS</Badge>
                             </div>
                             <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                                <div><p className="text-[8px] font-black uppercase opacity-40 mb-1">Billing Protocol</p><p className="text-xs font-bold">{selectedCase.billingType || 'WARRANTY'}</p></div>
                                <div><p className="text-[8px] font-black uppercase opacity-40 mb-1">Quote Total</p><p className="text-sm font-black">${selectedCase.quoteAmount?.toLocaleString() || '0'}</p></div>
                                <div><p className="text-[8px] font-black uppercase opacity-40 mb-1">Settled</p><p className="text-sm font-black text-green-600">${selectedCase.amountPaid?.toLocaleString() || '0'}</p></div>
                                <div><p className="text-[8px] font-black uppercase opacity-40 mb-1">Balance</p><p className={cn("text-sm font-black", (selectedCase.balanceDue || 0) > 0 ? "text-destructive" : "text-green-600")}>${selectedCase.balanceDue?.toLocaleString() || '0'}</p></div>
                             </div>
                             <div className="flex items-center justify-between p-4 bg-secondary/5 rounded-2xl">
                                <div className="flex items-center gap-3">
                                   <StatusIndicator status={selectedCase.paymentStatus || 'UNPAID'} label={selectedCase.paymentStatus || 'UNPAID'} className="h-5 text-[8px]" />
                                   <span className="text-[9px] font-bold text-muted-foreground uppercase">Registry Payment Node</span>
                                </div>
                                {selectedCase.paymentDate && <span className="text-[9px] font-black opacity-40">Finalized: {format(resolveDate(selectedCase.paymentDate)!, 'MMM dd')}</span>}
                             </div>
                          </div>

                          {/* SECTION: Forensic Activity Ledger */}
                          <div className="space-y-8 pt-10 border-t border-border/10">
                             <div className="flex items-center gap-3"><LucideHistory className="w-5 h-5 text-primary" /><h4 className="text-xl font-black uppercase tracking-tight font-headline">Activity Ledger</h4></div>
                             <div className="relative pl-12 space-y-12">
                                <div className="absolute left-[20px] top-4 bottom-4 w-[1px] bg-border/40" />
                                {selectedCase.activity?.length > 0 ? [...selectedCase.activity].reverse().map((act: any, idx: number) => (
                                  <div key={idx} className="relative flex items-start gap-8 group animate-fade-in-up">
                                     <div className="absolute -left-[40px] w-10 h-10 rounded-full bg-background border-2 border-primary/20 flex items-center justify-center z-10 shadow-lg group-hover:border-primary transition-all">
                                        <LucideZap className="w-4 h-4 text-primary opacity-60" />
                                     </div>
                                     <div className="flex-1 space-y-2">
                                        <div className="flex justify-between items-start">
                                           <div className="space-y-0.5">
                                              <p className="text-[9px] font-black uppercase text-primary tracking-widest">{act.actorEmail || 'System Agent'}</p>
                                              <p className="text-xs font-bold leading-tight">{act.content}</p>
                                           </div>
                                           <span className="text-[8px] font-black uppercase text-muted-foreground opacity-40">{act.timestamp ? format(resolveDate(act.timestamp)!, 'MMM dd, HH:mm') : 'Recently'}</span>
                                        </div>
                                     </div>
                                  </div>
                                )) : (
                                  <div className="py-12 text-center opacity-30 italic font-medium text-xs uppercase tracking-widest">No activity nodes resolved in current mesh.</div>
                                )}
                             </div>
                          </div>
                       </div>
                     </>
                   ) : (
                     <div className="flex-1 flex flex-col items-center justify-center space-y-6 opacity-30 text-center p-12"><LucideFileSearch className="w-16 h-16" /><p className="text-xs font-black uppercase tracking-widest">Select a case node for technical discovery</p></div>
                   )}
                </Card>
             </div>
           )}
        </TabsContent>

        <TabsContent value="team" className="animate-fade-in-up mt-0 space-y-8">
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {projectMembers.map((member: any) => (
                <Card key={member.id} className="border-none glass-card p-6 flex items-center gap-5 group hover:border-primary/40 transition-all">
                   <Avatar className="h-14 w-14 border-2 border-primary/10 rounded-2xl group-hover:scale-105 transition-transform"><AvatarImage src={normalizeStorageUrl(member.photoURL)} className="object-cover" /><AvatarFallback className="font-black bg-primary/5 text-primary">{member.name?.charAt(0)}</AvatarFallback></Avatar>
                   <div className="min-w-0">
                      <p className="font-black text-sm uppercase truncate">{member.name}</p>
                      <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">{member.designation}</p>
                      <div className="flex items-center gap-1.5 mt-1.5"><div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" /><span className="text-[7px] font-black uppercase opacity-40">Identity Active</span></div>
                   </div>
                </Card>
              ))}
           </div>
        </TabsContent>

        <TabsContent value="files" className="animate-fade-in-up mt-0 space-y-8">
           <Card className="border-none glass-card overflow-hidden shadow-2xl">
             <Table>
               <TableHeader><TableRow><TableHead>Artifact Node</TableHead><TableHead>Type</TableHead><TableHead>Stabilized</TableHead><TableHead className="text-right">Action</TableHead></TableRow></TableHeader>
               <TableBody>
                  {documents.map(doc => (
                    <TableRow key={doc.id}>
                      <TableCell><div className="flex items-center gap-4"><LucideFileIcon className="w-5 h-5 text-primary/40" /><div><p className="font-bold text-sm">{doc.title}</p><p className="text-[9px] font-mono opacity-40">{doc.displayId}</p></div></div></TableCell>
                      <TableCell><Badge variant="outline" className="text-[8px] font-black">{doc.category}</Badge></TableCell>
                      <TableCell className="text-10px font-bold uppercase opacity-60">{doc.createdAt ? format(resolveDate(doc.createdAt)!, 'MMM dd, yyyy') : 'Recently'}</TableCell>
                      <TableCell className="text-right"><Button variant="ghost" size="icon" onClick={() => window.open(doc.url, '_blank')} className="rounded-xl"><LucideDownload className="w-4 h-4" /></Button></TableCell>
                    </TableRow>
                  ))}
               </TableBody>
             </Table>
           </Card>
        </TabsContent>

        <TabsContent value="blueprint" className="animate-fade-in-up mt-0 space-y-8">
           <Card className="border-none glass-card p-12 space-y-6 rounded-[3rem] shadow-3xl">
              <h3 className="text-2xl font-black uppercase tracking-tight flex items-center gap-4"><LucideLayout className="w-7 h-7 text-primary" /> Technical Narrative</h3>
              <div className="p-8 bg-secondary/5 rounded-[2.5rem] border border-border/40 text-lg leading-relaxed font-medium text-muted-foreground italic">
                 {project?.description || "Mission brief pending stabilization."}
              </div>
           </Card>
        </TabsContent>

        <TabsContent value="finance" className="animate-fade-in-up mt-0 space-y-8">
           <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <Card className="border-none glass-card p-10 border-l-8 border-primary">
                 <LucideTrendingUp className="w-8 h-8 text-primary mb-6" />
                 <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Total Invoiced</p>
                 <p className="text-4xl font-black tracking-tighter">${finMetrics.invoiced.toLocaleString()}</p>
              </Card>
              <Card className="border-none glass-card p-10 border-l-8 border-green-500">
                 <LucideCheckCircle2 className="w-8 h-8 text-green-500 mb-6" />
                 <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Settled Capital</p>
                 <p className="text-4xl font-black tracking-tighter text-green-600">${finMetrics.paid.toLocaleString()}</p>
              </Card>
              <Card className="border-none glass-card p-10 border-l-8 border-destructive">
                 <LucideAlertCircle className="w-8 h-8 text-destructive mb-6" />
                 <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Balance Node</p>
                 <p className="text-4xl font-black tracking-tighter text-destructive">${finMetrics.balance.toLocaleString()}</p>
              </Card>
           </div>
        </TabsContent>

        <TabsContent value="invoices" className="animate-fade-in-up mt-0 space-y-8">
           <Card className="border-none glass-card overflow-hidden">
             <Table>
               <TableHeader><TableRow><TableHead>Invoice ID</TableHead><TableHead>Capital Node</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Action</TableHead></TableRow></TableHeader>
               <TableBody>
                  {projectInvoices.map(inv => (
                    <TableRow key={inv.id}>
                      <TableCell className="font-black text-sm">{inv.displayId}</TableCell>
                      <TableCell><p className="font-black text-sm">${inv.total?.toLocaleString()}</p><p className="text-[9px] font-bold text-muted-foreground uppercase">Due: {inv.dueDate}</p></TableCell>
                      <TableCell><StatusIndicator status={inv.status} label={inv.status} /></TableCell>
                      <TableCell className="text-right"><Link href={`/dashboard/finances/invoices/${inv.id}`}><Button variant="ghost" size="icon" className="rounded-xl"><LucideArrowUpRight className="w-4 h-4" /></Button></Link></TableCell></TableRow>
                  ))}
               </TableBody>
             </Table>
           </Card>
        </TabsContent>

        <TabsContent value="agreement" className="animate-fade-in-up mt-0 space-y-8">
           <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
             {agreements.map(agr => (
               <Card key={agr.id} className="border-none glass-card p-10 space-y-8">
                  <div className="flex justify-between items-start">
                     <div className="space-y-1"><Badge variant="outline" className="font-mono text-[8px] opacity-60">{agr.displayId}</Badge><h4 className="text-xl font-black uppercase tracking-tight">{agr.title}</h4></div>
                     <StatusIndicator status={agr.status} label={agr.status} />
                  </div>
                  <div className="pt-6 border-t border-border/10 flex items-center justify-between">
                     <span className="text-[9px] font-black uppercase text-muted-foreground opacity-40">Stabilized: {agr.createdAt ? format(resolveDate(agr.createdAt)!, 'MMM dd, yyyy') : '---'}</span>
                     <Link href={`/dashboard/agreements/${agr.id}`} className="text-[10px] font-black uppercase text-primary hover:gap-3 transition-all flex items-center gap-2">View Artifact <LucideArrowRight className="w-3.5 h-3.5" /></Link>
                  </div>
               </Card>
             ))}
           </div>
        </TabsContent>

        <TabsContent value="communication" className="animate-fade-in-up mt-0 space-y-8">
           <Card className="border-none glass-card p-16 text-center space-y-8 rounded-[3rem] shadow-2xl">
              <div className="w-24 h-24 bg-primary/10 rounded-[2.5rem] flex items-center justify-center mx-auto border border-primary/20"><LucideMessageSquare className="w-12 h-12 text-primary" /></div>
              <div className="space-y-2">
                 <h2 className="text-3xl font-black uppercase tracking-tighter">Chat Mesh Active</h2>
                 <p className="text-muted-foreground font-medium max-w-md mx-auto leading-relaxed">Real-time synchronization for mission-critical discovery.</p>
              </div>
              <Button onClick={() => router.push(`/dashboard/chat?roomId=${id}`)} className="h-14 px-12 rounded-[2rem] bg-primary text-white font-black uppercase text-xs shadow-2xl">Open Channel</Button>
           </Card>
        </TabsContent>

        <TabsContent value="changes" className="animate-fade-in-up mt-0 space-y-8">
           <div className="space-y-4">
              {versions.map(v => (
                <Card key={v.id} className="border-none glass-card p-6 flex items-center justify-between group hover:border-primary/40 transition-all">
                   <div className="flex items-center gap-6">
                      <div className="w-12 h-12 bg-primary/5 rounded-2xl flex items-center justify-center border border-primary/20 text-primary group-hover:scale-110 transition-transform"><LucideBinary className="w-6 h-6" /></div>
                      <div><p className="font-black text-lg uppercase tracking-tight">Version {v.versionNumber}</p><p className="text-[9px] font-bold text-muted-foreground uppercase">{format(resolveDate(v.capturedAt)!, 'MMM dd, yyyy HH:mm')}</p></div>
                   </div>
                   <Badge variant="outline" className="text-[8px] font-mono opacity-40">ID: {v.id.slice(0, 12)}</Badge>
                </Card>
              ))}
           </div>
        </TabsContent>

        <TabsContent value="devops" className="animate-fade-in-up mt-0 space-y-10">
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              <Card className="border-none glass-card p-10 space-y-6 flex flex-col items-center text-center">
                 <LucideServer className="w-12 h-12 text-primary opacity-20" />
                 <div className="space-y-1">
                    <p className="text-xs font-black uppercase">Infrastructure Mesh</p>
                    <StatusIndicator status="success" label="Healthy" />
                 </div>
              </Card>
              <Card className="border-none glass-card p-10 space-y-6 flex flex-col items-center text-center">
                 <LucideGlobe className="w-12 h-12 text-accent opacity-20" />
                 <div className="space-y-1">
                    <p className="text-xs font-black uppercase">Edge Propagation</p>
                    <StatusIndicator status="info" label="Global" />
                 </div>
              </Card>
           </div>
        </TabsContent>

        <TabsContent value="activity" className="animate-fade-in-up mt-0 space-y-6">
           <Card className="border-none glass-card overflow-hidden shadow-2xl">
              <Table>
                <TableHeader><TableRow><TableHead className="pl-10">Action Node</TableHead><TableHead>Actor</TableHead><TableHead>Status</TableHead><TableHead className="text-right pr-10">Timestamp</TableHead></TableRow></TableHeader>
                <TableBody>
                   {projectActivity.map(log => (
                     <TableRow key={log.id}>
                        <TableCell className="pl-10"><p className="font-bold text-sm uppercase">{log.action?.replace(/_/g, ' ')}</p><p className="text-[9px] font-mono opacity-40 uppercase">{log.displayId}</p></TableCell>
                        <TableCell className="text-xs font-bold">{log.actorEmail}</TableCell>
                        <TableCell><StatusIndicator status={log.status} label={log.status} showDot={false} /></TableCell>
                        <TableCell className="text-right pr-10 text-[9px] font-black uppercase text-muted-foreground">{log.createdAt ? format(resolveDate(log.createdAt)!, 'MMM dd, HH:mm:ss') : 'LIVE'}</TableCell>
                     </TableRow>
                   ))}
                </TableBody>
              </Table>
           </Card>
        </TabsContent>

        <TabsContent value="completion" className="animate-fade-in-up mt-0 space-y-10">
           <Card className="border-none glass-card p-12 space-y-12 rounded-[4rem] text-center shadow-3xl max-w-4xl mx-auto">
              <div className="w-24 h-24 bg-primary/10 rounded-[3rem] flex items-center justify-center mx-auto border border-primary/20"><LucideCheckCircle2 className="w-12 h-12 text-primary" /></div>
              <div className="space-y-4">
                 <h2 className="text-4xl font-black uppercase tracking-tighter">Terminal Protocol</h2>
                 <p className="text-muted-foreground font-medium text-lg leading-relaxed">Execute the handover sequence to stabilize the mission node in the registry.</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
                 {Object.entries(project?.onboardingChecklist || {}).map(([key, status]) => (
                   <div key={key} className="p-6 bg-secondary/5 rounded-3xl border border-border/50 flex items-center justify-between">
                      <span className="text-[11px] font-black uppercase tracking-widest">{key.replace('_', ' ')}</span>
                      {status === 'COMPLETED' ? <LucideCheckCircle2 className="w-5 h-5 text-green-500" /> : <div className="w-5 h-5 rounded-full border-2 border-border/50 opacity-20" />}
                   </div>
                 ))}
              </div>
           </Card>
        </TabsContent>
      </Tabs>

      {/* --- CREATE CASE DIALOG --- */}
      <Dialog open={isCaseDialogOpen} onOpenChange={setIsCaseDialogOpen}>
        <DialogContent className="glass-card border-none max-w-5xl rounded-[3rem] p-0 overflow-hidden h-[95vh] flex flex-col shadow-[0_50px_100px_rgba(0,0,0,0.5)]">
          <header className="p-6 md:p-8 border-b bg-background flex justify-between items-center shrink-0">
             <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-secondary/20 rounded-2xl flex items-center justify-center border border-border/50 shadow-inner">
                   <LucideFileEdit className="w-6 h-6 text-foreground" />
                </div>
                <div>
                   <DialogTitle className="text-xl font-black uppercase tracking-tight font-headline">Create Case</DialogTitle>
                   <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-1">Initialize support incident or mission update.</p>
                </div>
             </div>
             <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 px-4 py-1.5 bg-green-500/10 rounded-full border border-green-500/20">
                   <LucideLock className="w-3.5 h-3.5 text-green-600" />
                   <span className="text-[8px] font-black text-green-700 uppercase tracking-widest">INTERNAL ACCESS MESH</span>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setIsCaseDialogOpen(false)} className="rounded-xl h-9 w-9"><LucideX className="h-5 w-5" /></Button>
             </div>
          </header>

          <div className="flex-1 overflow-y-auto custom-scrollbar p-6 md:p-10 space-y-12">
             <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-border/10 pb-4">
                   <div className="flex items-center gap-3"><LucideDatabase className="w-4 h-4 text-primary" /><h3 className="text-xs font-black uppercase tracking-tight">01. Case Information</h3></div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   <div className="space-y-1.5"><Label className="text-[9px] font-black uppercase opacity-40 ml-1">Case ID (Generated)</Label><Input value={caseIDPreview} disabled className="h-10 bg-secondary/10 border-border/50 font-mono text-[10px] font-black uppercase text-primary/60" /></div>
                   <div className="space-y-1.5"><Label className="text-[9px] font-black uppercase opacity-40 ml-1">Linked Project ID</Label><Input value={project?.displayId} disabled className="h-10 bg-secondary/10 border-border/50 font-mono text-[10px] font-black uppercase opacity-60" /></div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[9px] font-black uppercase text-primary ml-1">Case Title <span className="text-destructive">*</span></Label>
                  <Input placeholder="Enter a concise case title..." value={caseForm.title} onChange={e => setCaseForm({...caseForm, title: e.target.value})} className="h-10 rounded-xl" />
                </div>
                <div className="space-y-3">
                   <Label className="text-[9px] font-black uppercase text-primary">Type <span className="text-destructive">*</span></Label>
                   <div className="flex flex-wrap gap-4">
                     {['BUG', 'SUPPORT', 'UPDATE', 'FEATURE_REQUEST'].map(type => (
                       <div key={type} onClick={() => setCaseForm({...caseForm, type})} className="flex items-center gap-2 cursor-pointer group">
                         <div className={cn("w-4 h-4 rounded-full border-2 flex items-center justify-center transition-all", caseForm.type === type ? "border-primary" : "border-border/60")}>{caseForm.type === type && <div className="w-2 h-2 rounded-full bg-primary" />}</div>
                         <span className="text-[11px] font-bold uppercase opacity-80 group-hover:opacity-100">{type}</span>
                       </div>
                     ))}
                   </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   <div className="space-y-1.5"><Label className="text-[9px] font-black uppercase text-primary ml-1">Category <span className="text-destructive">*</span></Label><Select value={caseForm.category} onValueChange={v => setCaseForm({...caseForm, category: v})}><SelectTrigger className="h-10 rounded-xl"><SelectValue placeholder="Select Category..." /></SelectTrigger><SelectContent className="rounded-xl"><SelectItem value="TECHNICAL">TECHNICAL NODE</SelectItem><SelectItem value="VISUAL">VISUAL POLISH</SelectItem><SelectItem value="SYSTEM">SYSTEM ALIGNMENT</SelectItem></SelectContent></Select></div>
                   <div className="space-y-1.5"><Label className="text-[9px] font-black uppercase text-primary ml-1">Priority <span className="text-destructive">*</span></Label><Select value={caseForm.priority} onValueChange={v => setCaseForm({...caseForm, priority: v})}><SelectTrigger className="h-10 rounded-xl"><SelectValue placeholder="Select Priority..." /></SelectTrigger><SelectContent className="rounded-xl"><SelectItem value="LOW">LOW</SelectItem><SelectItem value="NORMAL">NORMAL</SelectItem><SelectItem value="HIGH">HIGH</SelectItem><SelectItem value="CRITICAL">CRITICAL</SelectItem></SelectContent></Select></div>
                </div>
                <div className="space-y-2">
                   <Label className="text-[9px] font-black uppercase text-primary ml-1">Case Discovery Mesh (Description) <span className="text-destructive">*</span></Label>
                   <Textarea placeholder="Describe the issue, request, or requirement in detail..." className="min-h-[100px] rounded-xl text-xs font-medium" value={caseForm.description} onChange={e => setCaseForm({...caseForm, description: e.target.value.slice(0, 2000)})} />
                   <div className="flex justify-end pr-2"><span className="text-[8px] font-black uppercase text-muted-foreground opacity-40">{caseForm.description?.length || 0} / 2000</span></div>
                </div>
             </div>

             <div className="space-y-6 pt-6 border-t border-border/10">
                <div className="flex items-center gap-3"><LucideUsers className="w-4 h-4 text-primary" /><h3 className="text-xs font-black uppercase tracking-tight">02. Customer Contact / Appointment</h3></div>
                <div className="space-y-2"><Label className="text-[9px] font-black uppercase opacity-60 ml-1">Communication Notes</Label><Textarea placeholder="Add customer communication or appointment details..." className="min-h-[80px] rounded-xl text-xs font-medium bg-secondary/5" value={caseForm.contactDetails} onChange={e => setCaseForm({...caseForm, contactDetails: e.target.value.slice(0, 1000)})} /><div className="flex justify-end pr-2"><span className="text-[8px] font-black uppercase text-muted-foreground opacity-40">{caseForm.contactDetails?.length || 0} / 1000</span></div></div>
             </div>

             <div className="space-y-6 pt-6 border-t border-border/10">
                <div className="flex items-center gap-3"><LucideTarget className="w-4 h-4 text-primary" /><h3 className="text-xs font-black uppercase tracking-tight">03. Internal Resolution</h3></div>
                <div className="space-y-4"><div className="space-y-2"><Label className="text-[9px] font-black uppercase opacity-60 ml-1">Internal Resolution Notes</Label><Textarea placeholder="Add troubleshooting steps and resolution details..." className="min-h-[100px] rounded-xl text-xs font-medium bg-secondary/5" value={caseForm.internalNotes} onChange={e => setCaseForm({...caseForm, internalNotes: e.target.value.slice(0, 2000)})} /><div className="flex justify-end pr-2"><span className="text-[8px] font-black uppercase text-muted-foreground opacity-40">{caseForm.internalNotes?.length || 0} / 2000</span></div></div></div>
             </div>

             <div className="space-y-6 pt-6 border-t border-border/10">
                <div className="flex items-center gap-3"><LucideHistory className="w-4 h-4 text-primary" /><h3 className="text-xs font-black uppercase tracking-tight">04. Version / History</h3></div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8"><div className="space-y-2 md:col-span-1"><Label className="text-[9px] font-black uppercase opacity-60 ml-1">Version Number</Label><Input placeholder="v1.0.0" value={caseForm.versionNumber} onChange={e => setCaseForm({...caseForm, versionNumber: e.target.value})} className="h-10 rounded-xl" /></div><div className="space-y-2 md:col-span-2"><Label className="text-[9px] font-black uppercase opacity-60 ml-1">Change Log</Label><Textarea placeholder="Describe changes..." className="min-h-[80px] rounded-xl text-xs font-medium" value={caseForm.changeLog} onChange={e => setCaseForm({...caseForm, changeLog: e.target.value.slice(0, 1000)})} /><div className="flex justify-end pr-2"><span className="text-[8px] font-black uppercase text-muted-foreground opacity-40">{caseForm.changeLog?.length || 0} / 1000</span></div></div></div>
             </div>

             <div className="space-y-6 pt-6 border-t border-border/10">
                <div className="flex items-center gap-3"><LucideCloud className="w-4 h-4 text-primary" /><h3 className="text-xs font-black uppercase tracking-tight">05. Remote Storage & Code File</h3></div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                   <div className="space-y-4"><Label className="text-[9px] font-black uppercase text-primary ml-1">Upload Archive</Label><div className="border-2 border-dashed border-border/60 rounded-[2rem] h-32 flex flex-col items-center justify-center text-center p-6 bg-secondary/5 group hover:border-primary/40 transition-all cursor-pointer"><LucideUpload className="w-6 h-6 text-muted-foreground/40 mb-2 group-hover:scale-110 group-hover:text-primary transition-all duration-500" /><p className="text-[10px] font-black uppercase tracking-tight leading-tight">Drag & drop files to <span className="text-primary underline">browse to upload</span></p></div></div>
                   <div className="space-y-6"><div className="space-y-2"><Label className="text-[9px] font-black uppercase text-primary ml-1">Access Permissions <span className="text-destructive">*</span></Label><Select value={caseForm.assignedStaff[0]} onValueChange={v => setCaseForm({...caseForm, assignedStaff: [v]})}> <SelectTrigger className="h-10 rounded-xl bg-background"><SelectValue placeholder="Select team member..." /></SelectTrigger> <SelectContent className="rounded-xl">{staffMembers.map(s => <SelectItem key={s.uid} value={s.uid}>{s.name}</SelectItem>)}</SelectContent> </Select></div><div className="bg-secondary/5 rounded-2xl border border-border/50 p-4 space-y-3 relative overflow-hidden"><div className="absolute top-2 right-2"><Badge variant="success" className="text-[7px] gap-1 px-2 h-5 bg-green-500/10 text-green-700 border-none"><LucideLock className="w-2.5 h-2.5" /> SECURE</Badge></div><p className="text-[9px] font-black uppercase opacity-60">File Summary</p><div className="space-y-2"><div className="flex items-center gap-3"><LucideFileIcon className="w-3.5 h-3.5 opacity-30" /><p className="text-[10px] font-bold">Name : <span className="opacity-40">---</span></p></div><div className="flex items-center gap-3"><LucideBinary className="w-3.5 h-3.5 opacity-30" /><p className="text-[10px] font-bold">Node : <span className="opacity-40">---</span></p></div></div></div></div>
                </div>
             </div>

             <div className="space-y-6 pt-6 border-t border-border/10">
                <div className="flex items-center justify-between"><div className="flex items-center gap-3"><LucideCreditCard className="w-4 h-4 text-primary" /><h3 className="text-xs font-black uppercase tracking-tight">06. Payment Mesh</h3></div><div className="flex items-center gap-2 px-3 py-1 bg-orange-500/10 rounded-full border border-orange-500/20"><LucideLock className="w-3 h-3 text-orange-600" /><span className="text-[8px] font-black text-orange-700 uppercase tracking-widest">RESTRICTED ACCESS</span></div></div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6"><div className="space-y-1.5"><Label className="text-[9px] font-black uppercase opacity-60 ml-1">Amount</Label><div className="relative"><LucideDollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 opacity-40" /><Input type="number" placeholder="0.00" value={caseForm.quoteAmount} onChange={e => setCaseForm({...caseForm, quoteAmount: e.target.value})} className="h-10 pl-9 rounded-xl" /></div></div><div className="space-y-1.5"><Label className="text-[9px] font-black uppercase opacity-60 ml-1">Payment Status <span className="text-destructive">*</span></Label><Select value={caseForm.paymentStatus} onValueChange={v => setCaseForm({...caseForm, paymentStatus: v as any})}><SelectTrigger className="h-10 rounded-xl bg-background"><SelectValue /></SelectTrigger><SelectContent className="rounded-xl"><SelectItem value="UNPAID">UNPAID</SelectItem><SelectItem value="PAID">PAID</SelectItem><SelectItem value="NO_CHARGE">NO CHARGE</SelectItem></SelectContent></Select></div><div className="space-y-1.5"><Label className="text-[9px] font-black uppercase opacity-60 ml-1">Invoice Link</Label><div className="relative"><LucideLinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 opacity-40" /><Input placeholder="Paste internal link..." value={caseForm.invoiceLink} onChange={e => setCaseForm({...caseForm, invoiceLink: e.target.value})} className="h-10 pl-9 rounded-xl font-mono text-[9px]" /></div></div></div>
             </div>

             <div className="space-y-8 pt-10 border-t border-border/10 pb-10">
                <div className="flex items-center gap-3"><LucideActivity className="w-4 h-4 text-primary" /><h3 className="text-xs font-black uppercase tracking-tight">07. Case Activity Timeline</h3></div>
                <div className="relative pl-12 space-y-10">
                   <div className="absolute left-[20px] top-4 bottom-4 w-[1px] bg-border/40" />
                   {[ { label: 'Call Log', icon: LucidePhone }, { label: 'Appointment', icon: LucideCalendar }, { label: 'Status Update', icon: LucideRefreshCcw }, { label: 'Resolution', icon: LucideCheckCircle2 } ].map((step, i) => (
                     <div key={i} className="relative flex items-center justify-between gap-10 group">
                        <div className="absolute -left-[40px] w-10 h-10 rounded-full bg-background border-2 border-border/40 flex items-center justify-center z-10 shadow-sm"><step.icon className="w-4 h-4 text-muted-foreground opacity-40" /></div>
                        <div className="flex-1 flex items-center justify-between"><div className="space-y-1"><p className="text-[11px] font-black uppercase tracking-tight">{step.label}</p></div><div className="h-px flex-1 bg-border/20 mx-10 border-dashed" /><span className="text-[9px] font-black text-muted-foreground opacity-20">---</span></div>
                     </div>
                   ))}
                </div>
             </div>
          </div>

          <DialogFooter className="p-6 md:p-8 border-t border-border/30 bg-secondary/5 shrink-0 gap-6 flex justify-between items-center">
             <Button variant="outline" onClick={() => setIsCaseDialogOpen(false)} disabled={!!isProcessing} className="rounded-2xl h-14 px-12 font-black uppercase text-xs tracking-widest bg-background shadow-xl">CANCEL</Button>
             <Button onClick={handleSaveCase} disabled={isProcessing === 'save_case' || !caseForm.title || !caseForm.description} className="px-16 shadow-3xl h-14 rounded-2xl bg-[#082A52] text-white font-black uppercase text-xs tracking-[0.2em]"> 
                {isProcessing === 'save_case' ? <LucideLoader2 className="w-4 h-4 animate-spin" /> : 'CREATE CASE'} 
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* --- ADD TASK DIALOG --- */}
      <Dialog open={isTaskDialogOpen} onOpenChange={setIsTaskDialogOpen}>
        <DialogContent className="glass-card border-none max-w-4xl rounded-[3rem] p-0 overflow-hidden h-[90vh] flex flex-col shadow-3xl">
           <DialogHeader className="p-8 md:p-12 border-b bg-background flex justify-between items-center shrink-0">
              <div className="flex items-center gap-4">
                 <div className="w-12 h-12 bg-secondary/20 rounded-2xl flex items-center justify-center border border-border/50">
                    <LucideClipboardList className="w-7 h-7 text-foreground" />
                 </div>
                 <div>
                    <DialogTitle className="text-2xl font-black uppercase tracking-tight">Task Architect</DialogTitle>
                    <p className="text-[10px] font-black uppercase text-muted-foreground opacity-40">Orchestrate mission deliverable.</p>
                 </div>
              </div>
              <Button variant="ghost" size="icon" onClick={() => setIsTaskDialogOpen(false)} className="rounded-xl h-10 w-10"><LucideX className="h-6 w-6" /></Button>
           </DialogHeader>
           <div className="flex-1 overflow-y-auto custom-scrollbar p-8 md:p-12 space-y-12">
              <div className="space-y-8">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-primary ml-1">Task Title</Label><Input value={taskForm.title} onChange={e => setTaskForm({...taskForm, title: e.target.value})} className="h-12 rounded-xl" /></div>
                    <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-primary ml-1">Priority</Label><Select value={taskForm.priority} onValueChange={v => setTaskForm({...taskForm, priority: v})}><SelectTrigger className="h-12 rounded-xl"><SelectValue placeholder="Select Priority" /></SelectTrigger><SelectContent className="rounded-xl"><SelectItem value="LOW">LOW</SelectItem><SelectItem value="NORMAL">NORMAL</SelectItem><SelectItem value="HIGH">HIGH</SelectItem><SelectItem value="CRITICAL">CRITICAL</SelectItem></SelectContent></Select></div>
                 </div>
                 <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-primary ml-1">Description</Label><Textarea value={taskForm.description} onChange={e => setTaskForm({...taskForm, description: e.target.value})} className="min-h-[120px] rounded-3xl" /></div>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-4"><Label className="text-[10px] font-black uppercase opacity-60">Assignees</Label><div className="flex flex-wrap gap-2">{staffMembers.map(s => (<Badge key={s.uid} onClick={() => { const cur = taskForm.assignees || []; setTaskForm({...taskForm, assignees: cur.includes(s.uid) ? cur.filter((id: string) => id !== s.uid) : [...cur, s.uid]}); }} variant={taskForm.assignees?.includes(s.uid) ? 'default' : 'outline'} className="cursor-pointer font-black text-[9px] uppercase px-3 py-1">{s.name}</Badge>))}</div></div>
                    <div className="space-y-2"><Label className="text-[10px] font-black uppercase opacity-60">Status</Label><Select value={taskForm.status} onValueChange={v => setTaskForm({...taskForm, status: v})}><SelectTrigger className="h-11 rounded-xl"><SelectValue /></SelectTrigger><SelectContent className="rounded-xl">{TASK_STATUS_OPTIONS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select></div>
                 </div>
              </div>
           </div>
           <DialogFooter className="p-8 border-t border-border/30 bg-secondary/5 shrink-0 gap-6 flex justify-between items-center">
              <Button variant="outline" onClick={() => setIsTaskDialogOpen(false)} disabled={!!isProcessing} className="rounded-2xl h-14 px-10 font-black uppercase text-xs tracking-widest border-border/50 bg-background/50">CANCEL</Button>
              <Button onClick={handleSaveTask} disabled={isProcessing === 'save_task' || !taskForm.title} className="px-16 shadow-3xl h-14 rounded-2xl bg-[#082A52] text-white font-black uppercase text-xs">STABILIZE TASK</Button>
           </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* --- COMPLETION DIALOG --- */}
      <Dialog open={isCompletionDialogOpen} onOpenChange={setIsCompletionDialogOpen}>
        <DialogContent className="glass-card border-none max-md rounded-[2.5rem] p-12 text-center shadow-3xl">
           <DialogHeader className="space-y-6"><LucideRocket className="w-12 h-12 text-primary mx-auto animate-pulse" /><DialogTitle className="text-4xl font-black uppercase">Mission Terminus</DialogTitle></DialogHeader>
           <div className="py-8 space-y-2 text-left"><Label className="text-[10px] font-black uppercase text-primary ml-1">Final Production URL</Label><Input placeholder="https://..." value={completionForm.liveApplicationUrl} onChange={e => setCompletionForm({liveApplicationUrl: e.target.value})} className="h-12 rounded-xl" /></div>
           <DialogFooter className="gap-3"><Button variant="ghost" onClick={() => setIsCompletionDialogOpen(false)} className="flex-1">Abort</Button><Button onClick={handleFinalizeCompletion} disabled={!completionForm.liveApplicationUrl} className="flex-1 shadow-3xl bg-primary text-white rounded-xl h-14 font-black uppercase text-xs tracking-widest">Confirm Stabilization</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* --- EDIT PROJECT DIALOG --- */}
      <Dialog open={isEditProjectDialogOpen} onOpenChange={setIsEditProjectDialogOpen}>
        <DialogContent className="glass-card border-none max-w-4xl rounded-[3rem] p-12 shadow-3xl">
           <DialogHeader className="space-y-4">
              <DialogTitle className="text-3xl font-black tracking-tight">Mission Re-Calibration</DialogTitle>
              <DialogDescription className="text-lg font-medium">Update the production parameters for this mission hub.</DialogDescription>
           </DialogHeader>
           <div className="py-8 space-y-6">
              <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-primary ml-1">Project Title</Label><Input value={form.title || ''} onChange={e => setForm({...form, title: e.target.value})} /></div>
              <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-primary ml-1">Narrative Brief</Label><Textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="min-h-[120px]" /></div>
              <div className="grid grid-cols-2 gap-8"><div className="space-y-2"><Label className="text-[10px] font-black uppercase opacity-60">Status</Label><Select value={form.status || 'PLANNING'} onValueChange={v => setForm({...form, status: v})}><SelectTrigger className="h-11"><SelectValue /></SelectTrigger><SelectContent className="rounded-xl">{PROJECT_STATUSES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select></div><div className="space-y-2"><Label className="text-[10px] font-black uppercase opacity-60">Priority</Label><Select value={form.priority} onValueChange={v => setForm({...form, priority: v})}><SelectTrigger className="h-11"><SelectValue /></SelectTrigger><SelectContent className="rounded-xl"><SelectItem value="LOW">LOW</SelectItem><SelectItem value="NORMAL">NORMAL</SelectItem><SelectItem value="HIGH">HIGH</SelectItem><SelectItem value="CRITICAL">CRITICAL</SelectItem></SelectContent></Select></div></div>
           </div>
           <DialogFooter className="gap-3 pt-8 border-t border-border/10">
              <Button variant="ghost" onClick={() => setIsEditProjectDialogOpen(false)} className="rounded-xl h-12">Cancel</Button>
              <Button onClick={() => updateProjectNode(id, form).then(() => setIsEditProjectDialogOpen(false))} className="px-12 rounded-xl bg-primary text-white h-12 font-black uppercase text-[10px] tracking-widest shadow-xl">Save Parameters</Button>
           </DialogFooter>
        </DialogContent>
      </Dialog>
      
      <div className="pt-20 text-center space-y-6 opacity-30 select-none border-t border-border/20">
         <LucideShieldCheck className="w-6 h-6 text-primary mx-auto mb-4" />
         <p className="text-[9px] font-black uppercase tracking-[0.5em] px-4">APN BUSINESS OS • GLOBAL MISSION REGISTRY • PROTECTED IDENTITY MESH</p>
      </div>
    </div>
  );
}