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
  ChevronLeft,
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
  FileSignature,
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
  List,
  Cloud,
  ShieldAlert,
  Puzzle,
  File as FileIcon,
  CheckSquare,
  FolderOpen,
  Hourglass,
  UserCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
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
import { generateAPNId } from '@/lib/id-generator';
import { completeProjectNode, updateProjectNode, updateProjectOnboardingChecklist } from '@/app/actions/project-management';
import { createTaskNode, updateTaskNode, reviewTaskDecision } from '@/app/actions/task-management';
import { startTimer, pauseTimer, updateTimeManual } from '@/app/actions/time-tracking';
import { propagateMediaToRemote } from '@/app/actions/media-ops';
import { normalizeStorageUrl } from '@/lib/media-utils';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { stabilizeProjectCase } from '@/app/actions/project-history-ops';
import { useQueryMesh, useFetchMesh, useDocMesh } from '@/hooks/use-db-client';

const TASK_STATUS_OPTIONS = ['TODO', 'READY', 'IN_PROGRESS', 'BLOCKED', 'SUBMITTED', 'CHANGES_REQUESTED', 'APPROVED', 'DONE'];
const TASK_PRIORITY_OPTIONS = [
  { id: 'LOW', label: 'Low' },
  { id: 'NORMAL', label: 'Medium' },
  { id: 'HIGH', label: 'High' },
  { id: 'URGENT', label: 'Urgent' },
  { id: 'CRITICAL', label: 'Critical' }
];

const PROJECT_STATUSES = [
  'PLANNING', 'APPROVED', 'TEAM_ASSIGNMENT', 'READINESS', 'ACTIVE', 
  'DEVELOPMENT', 'TESTING', 'CLIENT_REVIEW', 'COMPLETED', 'PUBLISHED',
  'ARCHIVED', 'ON_HOLD', 'CANCELLED'
];

/**
 * APN Project Command Center - STABILIZED v16.0
 * 
 * Perfect design match for Overview, Timeline, Tasks, Cases hubs.
 * Bypassing Team hub and initializing high-fidelity Files registry.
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
  
  // --- STATE MESH ---
  const [taskSearchQuery, setTaskSearchQuery] = useState('');
  const [taskStatusFilter, setTaskStatusFilter] = useState('ALL');
  const [caseSearchQuery, setCaseSearchQuery] = useState('');
  const [caseStatusFilter, setCaseStatusFilter] = useState('ALL');
  const [casePriorityFilter, setCasePriorityFilter] = useState('ALL');
  
  const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false);
  const [isCaseDialogOpen, setIsCaseDialogOpen] = useState(false);
  const [isCompletionDialogOpen, setIsCompletionDialogOpen] = useState(false);
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);
  
  const [taskForm, setTaskForm] = useState<any>({ 
    title: '', description: '', priority: 'NORMAL', status: 'TODO', assignees: [], projectId: id,
    clientId: '', systemId: 'CORE', checklist: [], attachments: [], estimatedHours: '', startDate: '', dueDate: ''
  });

  const [caseForm, setCaseForm] = useState<any>({
    title: '', type: 'BUG', description: '', priority: 'NORMAL',
    reportedAt: format(new Date(), 'yyyy-MM-dd'), assignedStaff: [], status: 'OPEN',
    internalNotes: '', resolution: '', billingType: 'WARRANTY'
  });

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
  const { data: projectInvoices } = useQueryMesh<any>('invoices', [where('projectId', '==', id)]);
  const { data: documents } = useQueryMesh<any>('documents', [where('projectId', '==', id), where('isDeleted', '==', false)]);
  const { data: agreements } = useQueryMesh<any>('agreements', [where('projectId', '==', id), where('isDeleted', '==', false)]);
  
  const selectedCase = useMemo(() => 
    cases.find(c => c.id === selectedCaseId) || null,
    [cases, selectedCaseId]
  );

  // Handlers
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
    setIsProcessing('complete');
    try {
      const result = await completeProjectNode(id, completionForm.liveApplicationUrl);
      if (result.success) {
        toast({ title: "Mission Stabilized", description: "Project node reached terminus." });
        setIsCompletionDialogOpen(false);
      } else {
        toast({ variant: "destructive", title: "Action Refused", description: result.error });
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

  const filteredCases = useMemo(() => {
    return cases.filter(c => {
      const matchesSearch = c.title?.toLowerCase().includes(caseSearchQuery.toLowerCase()) || 
                          c.displayId?.toLowerCase().includes(caseSearchQuery.toLowerCase());
      const matchesStatus = caseStatusFilter === 'ALL' || c.status === caseStatusFilter;
      const matchesPriority = casePriorityFilter === 'ALL' || c.priority === casePriorityFilter;
      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [cases, caseSearchQuery, caseStatusFilter, casePriorityFilter]);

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
           <div>
              <h1 className="text-4xl font-black tracking-tighter text-gradient leading-[0.9] uppercase font-headline">
                {project?.title}
              </h1>
           </div>
           <div className="flex items-center gap-3">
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
                    <DropdownMenuItem onClick={() => setIsCompletionDialogOpen(true)} className="rounded-xl gap-3 font-bold text-xs">
                       <Rocket className="w-4 h-4" /> Finalize Mission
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
                  <div className="flex justify-between items-center bg-green-500/10 p-2.5 rounded-xl border border-green-500/20"><span className="text-[9px] font-black text-green-700 uppercase tracking-widest flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" /> ON TRACK</span><div className="flex items-center gap-2"><span className="text-[8px] font-black uppercase opacity-40">Visibility</span><Badge variant="success" className="text-[7px] h-5 px-2 bg-green-500 text-white border-none">PUBLIC</Badge></div></div>
                  <div className="p-4 bg-primary/5 rounded-2xl border border-primary/10 text-left relative overflow-hidden group"><div className="flex items-center gap-3"><div className="w-8 h-8 rounded-lg bg-green-500/10 flex items-center justify-center text-green-600"><ShieldCheck className="w-5 h-5" /></div><div><p className="text-[10px] font-black uppercase text-primary tracking-widest">Node Health: Stable</p><p className="text-[7px] font-black text-muted-foreground uppercase opacity-60">Explainable Performance Signals</p></div></div></div>
                </div>
              </Card>

              <Card className="border-none glass-card p-6 flex flex-col rounded-[2rem] lg:col-span-1 h-full shadow-2xl">
                <header className="w-full flex justify-between items-center mb-10"><div className="flex items-center gap-2"><Calendar className="w-4 h-4 text-primary" /><h3 className="text-[10px] font-black uppercase tracking-widest">Upcoming Milestones</h3></div></header>
                <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6"><div className="w-24 h-24 bg-primary/5 rounded-[2.5rem] flex items-center justify-center border-2 border-dashed border-primary/10 shadow-inner"><Mountain className="w-10 h-10 text-primary opacity-20" /></div><div className="space-y-2"><h4 className="text-sm font-black uppercase">No milestones added yet.</h4><p className="text-[10px] font-medium text-muted-foreground leading-relaxed max-w-[200px]">Add a milestone to define key delivery checkpoints.</p></div></div>
              </Card>

              <Card className="border-none glass-card p-6 flex flex-col rounded-[2rem] h-full shadow-2xl">
                 <header className="w-full flex justify-between items-center mb-8"><div className="flex items-center gap-2"><DollarSign className="w-4 h-4 text-primary" /><h3 className="text-[10px] font-black uppercase tracking-widest">Capital Status</h3></div></header>
                <div className="space-y-8 flex-1 flex flex-col justify-center"><div className="flex justify-between items-end"><span className="text-[9px] font-black uppercase opacity-40">Settled Ratio</span><span className="text-xl font-black">0%</span></div><Progress value={0} className="h-1.5" /><div className="grid grid-cols-2 gap-4"><div className="p-4 bg-secondary/5 rounded-2xl border border-border/50"><p className="text-[8px] font-black uppercase opacity-40">Billed</p><p className="text-lg font-black">${projectInvoices.reduce((acc, i) => acc + (i.total || 0), 0).toLocaleString()}</p></div><div className="p-4 bg-primary/5 rounded-2xl border border-primary/20"><p className="text-[8px] font-black text-green-600 uppercase">Paid</p><p className="text-lg font-black text-green-600">${projectInvoices.reduce((acc, i) => acc + (i.amountPaid || 0), 0).toLocaleString()}</p></div></div></div>
              </Card>

              <Card className="border-none glass-card p-6 flex flex-col rounded-[2rem] h-full shadow-2xl">
                 <header className="w-full flex justify-between items-center mb-8"><div className="flex items-center gap-2"><Globe className="w-4 h-4 text-primary" /><h3 className="text-[10px] font-black uppercase tracking-widest">DevOps Health</h3></div></header>
                <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6"><div className="w-20 h-20 bg-secondary/5 rounded-2xl flex items-center justify-center border border-border/50"><HardDrive className="w-8 h-8 text-primary/20" /></div><div className="space-y-2"><h4 className="text-sm font-black uppercase">No infrastructure noded yet.</h4></div></div>
              </Card>

              <Card className="border-none glass-card p-6 flex flex-col rounded-[2rem] h-full shadow-2xl">
                 <header className="w-full flex justify-between items-center mb-8"><div className="flex items-center gap-2"><FileText className="w-4 h-4 text-primary" /><h3 className="text-[10px] font-black uppercase tracking-widest">Artifact Registry</h3></div></header>
                <div className="space-y-3 flex-1 overflow-y-auto max-h-[220px] custom-scrollbar pr-1">{documents.length === 0 ? (<div className="space-y-2 p-3 bg-secondary/10 rounded-2xl border border-border/50 h-full flex flex-col items-center justify-center"><div className="p-3 bg-background border rounded-xl"><FileText className="w-4 h-4 text-primary/20" /></div><p className="text-[8px] font-black uppercase opacity-20 italic">No artifacts stabilized</p></div>) : documents.slice(0, 4).map(doc => (<div key={doc.id} className="flex items-center justify-between p-4 bg-secondary/5 rounded-2xl border border-transparent hover:border-primary/20 group transition-all"><div className="flex items-center gap-4 min-w-0"><FileIcon className="w-5 h-5 text-primary opacity-40 shrink-0" /><p className="text-[10px] font-bold uppercase truncate">{doc.title}</p></div><Download className="w-3.5 h-3.5 opacity-0 group-hover:opacity-40" /></div>))}</div>
              </Card>

              <Card className="border-none glass-card p-6 flex flex-col rounded-[2rem] h-full shadow-2xl">
                 <header className="w-full flex justify-between items-center mb-8"><div className="flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-primary" /><h3 className="text-[10px] font-black uppercase tracking-widest">Readiness</h3></div></header>
                <div className="space-y-2 flex-1">{Object.entries(project.onboardingChecklist || {}).map(([key, val]) => (<div key={key} className="flex items-center justify-between p-3.5 rounded-xl bg-secondary/5 border border-transparent hover:bg-background transition-all group"><div className="flex items-center gap-3"><Checkbox checked={val === 'COMPLETED'} /><span className="text-[10px] font-black uppercase tracking-tighter opacity-60 group-hover:opacity-100">{key.replace(/_/g, ' ')}</span></div><Info className="w-3.5 h-3.5 opacity-20" /></div>))}</div>
              </Card>

              <Card className="border-none glass-card p-6 flex flex-col rounded-[2rem] h-full shadow-2xl">
                 <header className="w-full flex justify-between items-center mb-8"><div className="flex items-center gap-2"><ListTodo className="w-4 h-4 text-primary" /><h3 className="text-[10px] font-black uppercase tracking-widest">Tasks</h3></div></header>
                <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6"><div className={cn("w-16 h-16 rounded-2xl flex items-center justify-center border", tasks.length > 0 ? "bg-primary/10 border-primary/20" : "bg-primary/5 border-primary/10")}><ClipboardList className={cn("w-7 h-7", tasks.length > 0 ? "text-primary" : "text-primary/40")} /></div><div className="space-y-2"><h4 className="text-sm font-black uppercase">{tasks.length} Tasks</h4><p className="text-[10px] font-medium text-muted-foreground leading-relaxed max-w-[200px]">{tasks.filter(t => t.status === 'DONE').length} stabilized.</p></div></div>
              </Card>

              <Card className="border-none glass-card p-6 flex flex-col rounded-[2rem] h-full shadow-2xl">
                 <header className="w-full flex justify-between items-center mb-8"><div className="flex items-center gap-2"><HistoryIcon className="w-4 h-4 text-primary" /><h3 className="text-[10px] font-black uppercase tracking-widest">Activity</h3></div></header>
                <div className="flex-1 overflow-hidden"><OnboardingActivityMesh projectId={id} clientId={project.clientId} /></div>
              </Card>
           </div>
        </TabsContent>

        {/* --- 02. TIMELINE HUB --- */}
        <TabsContent value="timeline" className="animate-fade-in-up space-y-6 mt-0">
          <Card className="border-none glass-card p-8 rounded-[2rem] shadow-xl overflow-hidden">
            <div className="flex justify-between items-start mb-10">
              <div className="flex gap-4">
                <div className="p-3 bg-secondary/50 rounded-xl border border-border/50">
                  <Workflow className="w-6 h-6 text-primary" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-xl font-black uppercase tracking-tight">Project Lifecycle</h3>
                  <p className="text-xs font-medium text-muted-foreground">Track the project's end-to-end lifecycle from planning to archival.</p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-[10px] font-bold text-muted-foreground opacity-60">
                <Info className="w-3.5 h-3.5" />
                Lifecycle is standard and applies to all projects.
              </div>
            </div>

            <div className="relative px-12 py-12">
              <div className="absolute left-16 right-16 h-1 bg-secondary/30 top-1/2 -translate-y-1/2 z-0" />
              <div className="flex justify-between relative z-10">
                {[
                  'PLANNING', 'APPROVED', 'ACTIVE', 'DEVELOPMENT', 'TESTING', 'CLIENT_REVIEW', 
                  'COMPLETED', 'PUBLISHED', 'ARCHIVED', 'ON_HOLD', 'CANCELLED'
                ].map((status, idx) => {
                  const isCurrent = project?.status === status;
                  const statusIdx = ['PLANNING', 'APPROVED', 'ACTIVE', 'DEVELOPMENT', 'TESTING', 'CLIENT_REVIEW', 'COMPLETED', 'PUBLISHED', 'ARCHIVED', 'ON_HOLD', 'CANCELLED'].indexOf(project?.status || 'PLANNING');
                  const isPassed = idx < statusIdx;
                  
                  return (
                    <div key={status} className="flex flex-col items-center gap-3">
                      <div className={cn(
                        "w-10 h-10 rounded-full border-4 flex items-center justify-center transition-all duration-700",
                        isCurrent ? "bg-green-500 border-green-200 scale-125 shadow-xl shadow-green-500/20" : 
                        isPassed ? "bg-green-500 border-green-500" : "bg-background border-border/60"
                      )}>
                        {isPassed ? <Check className="w-5 h-5 text-white" /> : <div className={cn("w-2 h-2 rounded-full", isCurrent ? "bg-white" : "bg-border")} />}
                      </div>
                      <span className={cn("text-[9px] font-black uppercase tracking-widest text-center max-w-[80px] leading-tight", isCurrent ? "text-green-600" : "text-muted-foreground opacity-60")}>
                        {status.replace(/_/g, ' ')}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-8 pt-8 border-t border-border/10 justify-center">
               <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-green-500" />
                  <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Current Stage ({project?.status})</span>
               </div>
               <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full border-2 border-border" />
                  <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Upcoming Stage</span>
               </div>
               <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-green-500 flex items-center justify-center">
                     <Check className="w-2 h-2 text-white" />
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Completion Stage</span>
               </div>
            </div>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              { label: 'START DATE', val: project?.startDate, icon: Calendar },
              { label: 'TARGET DATE', val: project?.targetDate, icon: TargetIcon, isBold: true },
              { label: 'ACTUAL COMPLETION DATE', val: project?.actualCompletionDate, icon: CheckCircle2 },
              { label: 'NEXT MILESTONE', val: 'Not set', icon: Flag }
            ].map((item, i) => (
              <Card key={i} className="border-none glass-card p-6 rounded-2xl flex items-center gap-4">
                <item.icon className="w-5 h-5 text-primary opacity-60" />
                <div className="space-y-0.5">
                   <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">{item.label}</p>
                   <p className={cn("text-xs font-bold", item.isBold && "text-sm font-black")}>
                     {typeof item.val === 'string' ? item.val : (item.val ? format(resolveDate(item.val)!, 'MMM dd, yyyy') : 'Not set')}
                   </p>
                </div>
              </Card>
            ))}
          </div>

          <Card className="border-none glass-card rounded-[2rem] overflow-hidden shadow-2xl">
            <CardHeader className="p-8 border-b border-border/10 bg-secondary/5 flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex gap-4">
                <div className="p-3 bg-primary/10 rounded-xl">
                   <Calendar className="w-6 h-6 text-primary" />
                </div>
                <div className="space-y-1">
                   <CardTitle className="text-xl font-black uppercase">Milestones (Gantt / Schedule)</CardTitle>
                   <p className="text-xs font-medium text-muted-foreground">Plan, track, and manage key milestones, owners, and dependencies.</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Button className="h-10 px-6 rounded-xl gap-2 font-black uppercase text-[10px] bg-primary text-white shadow-xl">+ Add Milestone</Button>
                <Button variant="outline" className="h-10 px-6 rounded-xl gap-2 font-black uppercase text-[10px] border-border/50"><Edit3 className="w-3.5 h-3.5" /> Edit</Button>
                <Button variant="outline" className="h-10 px-4 rounded-xl border-border/50 font-black uppercase text-[10px]">More <ChevronDown className="ml-2 w-4 h-4" /></Button>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="bg-secondary/10 hover:bg-secondary/10">
                    <TableHead className="pl-8 uppercase">Milestone</TableHead>
                    <TableHead className="uppercase">Owner</TableHead>
                    <TableHead className="uppercase">Planned Date</TableHead>
                    <TableHead className="uppercase">Status</TableHead>
                    <TableHead className="uppercase">Dependencies</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                   <TableRow>
                      <TableCell colSpan={5} className="p-20 text-center">
                         <div className="flex flex-col items-center justify-center space-y-6">
                            <div className="w-24 h-24 bg-secondary/5 rounded-2xl flex items-center justify-center border-2 border-dashed border-border/50">
                               <div className="relative">
                                  <Calendar className="w-10 h-10 text-primary opacity-20" />
                                  <PlusCircle className="absolute -bottom-1 -right-1 w-5 h-5 text-green-500" />
                               </div>
                            </div>
                            <div className="space-y-2">
                               <p className="text-lg font-black uppercase">No milestones added yet</p>
                               <p className="text-xs font-medium text-muted-foreground max-sm mx-auto">
                                  Create milestones to define the project schedule, track progress, and manage dependencies.
                               </p>
                            </div>
                            <Button className="h-11 px-10 rounded-2xl gap-3 bg-primary text-white font-black uppercase text-[10px]">+ Add Milestone</Button>
                         </div>
                      </TableCell>
                   </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* --- 03. TASKS HUB --- */}
        <TabsContent value="tasks" className="animate-fade-in-up mt-0 space-y-10">
           <header className="flex flex-col md:flex-row items-center justify-between gap-6 px-2">
              <div className="space-y-1">
                 <h2 className="text-4xl font-black tracking-tighter text-gradient leading-[0.9] uppercase font-headline">Tasks</h2>
                 <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-widest">Plan, assign, track, review and complete project work.</p>
              </div>
              <div className="flex items-center gap-4">
                 <div className="flex bg-secondary/30 p-1.5 rounded-2xl border border-border/50 shadow-inner">
                    <button onClick={() => setViewMode('BOARD')} className={cn("px-6 py-2 rounded-xl text-[10px] font-black uppercase transition-all", viewMode === 'BOARD' ? "bg-primary text-white shadow-lg" : "text-muted-foreground hover:bg-secondary/50")}>Board</button>
                    <button onClick={() => setViewMode('LIST')} className={cn("px-6 py-2 rounded-xl text-[10px] font-black uppercase transition-all", viewMode === 'LIST' ? "bg-primary text-white shadow-lg" : "text-muted-foreground hover:bg-secondary/50")}>List</button>
                 </div>
                 <div className="flex gap-2">
                    <Button variant="outline" size="icon" className="h-12 w-12 rounded-2xl border-border/50"><Download className="w-5 h-5 text-muted-foreground" /></Button>
                    <Button variant="outline" size="icon" className="h-12 w-12 rounded-2xl border-border/50"><MoreVertical className="w-5 h-5 text-muted-foreground" /></Button>
                    <Button onClick={() => setIsTaskDialogOpen(true)} className="h-12 px-8 rounded-2xl gap-3 bg-[#082A52] text-white font-black uppercase text-xs shadow-2xl">
                       <Plus className="w-5 h-5" /> ADD TASK
                    </Button>
                 </div>
              </div>
           </header>

           {/* 8-Node Status Ribbon */}
           <div className="flex overflow-x-auto no-scrollbar gap-4 pb-2">
              {TASK_STATUS_OPTIONS.map(status => (
                 <Card key={status} className="border-none glass-card p-6 min-w-[150px] flex flex-col gap-2 shrink-0 group hover:border-primary/40 transition-all cursor-default">
                    <div className="flex items-center gap-2 mb-2">
                       <div className={cn("w-1.5 h-1.5 rounded-full", 
                          status === 'DONE' ? "bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]" : 
                          status === 'BLOCKED' ? "bg-red-500" : "bg-primary/40"
                       )} />
                       <p className="text-[9px] font-black uppercase text-muted-foreground tracking-[0.2em]">{status.replace(/_/g, ' ')}</p>
                    </div>
                    <p className="text-4xl font-black tracking-tighter leading-none">{tasks.filter(t => t.status === status).length}</p>
                 </Card>
              ))}
           </div>

           {/* Filter Bar Mesh */}
           <Card className="border-none glass-card p-6 rounded-[2rem] shadow-xl">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
                 <div className="lg:col-span-5 relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground opacity-40" />
                    <Input placeholder="Search Tasks (ID, Title, description...)" className="pl-12 h-12 bg-background/50 border-border/50 rounded-2xl" value={taskSearchQuery} onChange={e => setTaskSearchQuery(e.target.value)} />
                 </div>
                 <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <Select value={taskStatusFilter} onValueChange={setTaskStatusFilter}><SelectTrigger className="h-12 rounded-xl bg-background/50 border-border/50"><SelectValue placeholder="All Statuses" /></SelectTrigger><SelectContent className="rounded-xl"><SelectItem value="ALL">All Statuses</SelectItem>{TASK_STATUS_OPTIONS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select>
                    <Select><SelectTrigger className="h-12 rounded-xl bg-background/50 border-border/50"><SelectValue placeholder="All Priorities" /></SelectTrigger><SelectContent className="rounded-xl">{TASK_PRIORITY_OPTIONS.map(p => <SelectItem key={p.id} value={p.id}>{p.label}</SelectItem>)}</SelectContent></Select>
                    <Select><SelectTrigger className="h-12 rounded-xl bg-background/50 border-border/50"><SelectValue placeholder="All Assignees" /></SelectTrigger><SelectContent className="rounded-xl">{staffMembers.map(s => <SelectItem key={s.uid} value={s.uid}>{s.name}</SelectItem>)}</SelectContent></Select>
                 </div>
                 <div className="lg:col-span-1 flex justify-end">
                    <Button variant="ghost" size="icon" className="h-12 w-12 rounded-2xl border border-border/50"><Filter className="w-5 h-5 text-muted-foreground" /></Button>
                 </div>
              </div>
           </Card>

           {/* Tab-like Pill Filters */}
           <div className="flex overflow-x-auto no-scrollbar gap-2.5 pb-2">
              <Badge className="px-6 py-2.5 rounded-xl bg-primary text-white font-black uppercase text-[9px] tracking-widest gap-2 cursor-pointer shadow-lg">ALL ({tasks.length})</Badge>
              {TASK_STATUS_OPTIONS.map(status => (
                <Badge key={status} variant="outline" className="px-6 py-2.5 rounded-xl border-border/50 bg-secondary/5 text-muted-foreground font-black uppercase text-[9px] tracking-widest hover:border-primary/40 hover:text-primary cursor-pointer transition-all">
                   {status.replace(/_/g, ' ')} ({tasks.filter(t => t.status === status).length})
                </Badge>
              ))}
           </div>

           {/* Main Discovery Dual-Pane */}
           <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
              <div className="lg:col-span-8">
                 <Card className="border-none glass-card rounded-[3.5rem] overflow-hidden min-h-[500px] flex flex-col">
                    <CardContent className="flex-1 flex flex-col items-center justify-center p-20 text-center space-y-8">
                       <div className="w-32 h-32 bg-primary/5 rounded-[2.5rem] flex items-center justify-center border-4 border-dashed border-primary/10 relative group">
                          <ClipboardList className="w-16 h-16 text-primary opacity-20 group-hover:scale-110 transition-transform duration-700" />
                          <div className="absolute -bottom-2 -right-2 p-2 bg-background border rounded-xl shadow-xl"><Plus className="w-4 h-4 text-green-500" /></div>
                       </div>
                       <div className="space-y-4">
                          <h3 className="text-4xl font-black tracking-tight uppercase font-headline">No tasks created yet</h3>
                          <p className="text-base font-medium text-muted-foreground max-sm mx-auto leading-relaxed">
                             This project doesn't have any tasks. Add a task to define work, assign it to the project team, track time and manage review & completion.
                          </p>
                       </div>
                       <Button onClick={() => setIsTaskDialogOpen(true)} className="h-14 px-12 rounded-[1.8rem] bg-primary text-white font-black uppercase text-xs tracking-widest shadow-3xl gap-3">
                          <Plus className="w-5 h-5" /> ADD TASK
                       </Button>
                    </CardContent>
                 </Card>
              </div>

              <aside className="lg:col-span-4 space-y-10">
                 {/* TIME TRACKING HUD */}
                 <Card className="border-none glass-card p-10 rounded-[3rem] shadow-3xl bg-primary/[0.02] border border-primary/10 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none rotate-12"><Timer className="w-32 h-32" /></div>
                    <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-primary flex items-center gap-3 mb-10"><Timer className="w-4 h-4" /> TIME TRACKING</h3>
                    <div className="flex flex-col items-center gap-8 py-4 relative z-10">
                       <div className="w-16 h-16 rounded-full bg-background border border-border/50 flex items-center justify-center shadow-inner"><Clock className="w-8 h-8 text-primary/30" /></div>
                       <div className="text-center space-y-2">
                          <p className="font-black text-xl leading-none">No timer is running</p>
                          <p className="text-[10px] font-medium text-muted-foreground leading-relaxed max-w-[200px]">Start a task timer from a task or create a task to begin tracking time.</p>
                       </div>
                       <div className="flex gap-2 w-full pt-4">
                          <Button className="flex-1 h-11 rounded-xl bg-green-600 text-white font-black text-[9px] uppercase tracking-widest shadow-xl gap-2"><Play className="w-3 h-3 fill-current" /> Start</Button>
                          <Button variant="outline" className="flex-1 h-11 rounded-xl font-black text-[9px] uppercase opacity-40 cursor-not-allowed">Pause</Button>
                          <Button variant="outline" className="flex-1 h-11 rounded-xl font-black text-[9px] uppercase opacity-40 cursor-not-allowed">Resume</Button>
                          <Button variant="outline" className="flex-1 h-11 rounded-xl font-black text-[9px] uppercase opacity-40 cursor-not-allowed">Stop</Button>
                       </div>
                    </div>
                 </Card>

                 {/* TIME CORRECTIONS */}
                 <Card className="border-none glass-card p-8 rounded-[2.5rem] space-y-6 shadow-xl">
                    <div className="flex justify-between items-center"><h3 className="text-[10px] font-black uppercase tracking-widest flex items-center gap-3"><FileEdit className="w-4 h-4 text-primary" /> TIME CORRECTIONS</h3><Badge variant="outline" className="bg-primary/5 text-primary border-primary/20 text-[7px] gap-1.5 px-3"><Lock className="w-2.5 h-2.5" /> Permission Restricted</Badge></div>
                    <p className="text-[10px] font-medium text-muted-foreground leading-relaxed">Manual time corrections are restricted and available to authorized users only.</p>
                    <Button variant="outline" className="w-full h-12 rounded-2xl font-black uppercase text-[10px] tracking-widest gap-3 shadow-xl border-border/60"><Lock className="w-4 h-4" /> REQUEST TIME CORRECTION</Button>
                 </Card>

                 {/* AUDIT HISTORY */}
                 <Card className="border-none glass-card p-8 rounded-[2.5rem] space-y-8 shadow-xl">
                    <h3 className="text-[10px] font-black uppercase tracking-widest flex items-center gap-3"><HistoryIcon className="w-4 h-4 text-primary" /> AUDIT HISTORY</h3>
                    <div className="py-12 text-center opacity-40 space-y-4">
                       <RotateCcw className="w-10 h-10 mx-auto text-muted-foreground" />
                       <div className="space-y-1"><p className="text-xs font-black uppercase">No audit history yet</p><p className="text-[8px] font-medium leading-relaxed">Time tracking and manual corrections will be recorded here.</p></div>
                    </div>
                 </Card>

                 {/* PENDING REVIEW */}
                 <Card className="border-none glass-card p-8 rounded-[2.5rem] shadow-xl">
                    <header className="flex justify-between items-center mb-10"><h3 className="text-[10px] font-black uppercase tracking-widest flex items-center gap-3"><ClipboardCheck className="w-4 h-4 text-primary" /> PENDING REVIEW (0)</h3><Link href="#" className="text-[9px] font-black text-primary uppercase flex items-center gap-1.5 group">VIEW ALL <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-all" /></Link></header>
                    <div className="py-12 text-center opacity-40 space-y-4">
                       <div className="p-4 rounded-2xl bg-secondary/10 w-fit mx-auto border-2 border-dashed"><FileIcon className="w-8 h-8" /></div>
                       <div className="space-y-1"><p className="text-xs font-black uppercase">No items for review</p><p className="text-[8px] font-medium leading-relaxed max-w-[180px] mx-auto">Completed or submitted tasks will appear here for approval.</p></div>
                    </div>
                 </Card>

                 {/* ACTIVITY */}
                 <Card className="border-none glass-card p-8 rounded-[2.5rem] space-y-8 shadow-xl">
                    <header className="flex justify-between items-center mb-10"><h3 className="text-[10px] font-black uppercase tracking-widest flex items-center gap-3"><Zap className="w-4 h-4 text-primary" /> ACTIVITY</h3><Link href="#" className="text-[9px] font-black text-primary uppercase flex items-center gap-1.5 group">VIEW ALL <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-all" /></Link></header>
                    <div className="py-12 text-center opacity-40 space-y-4">
                       <div className="w-12 h-12 rounded-full border-2 border-dashed border-border flex items-center justify-center mx-auto"><Activity className="w-6 h-6" /></div>
                       <div className="space-y-1"><p className="text-xs font-black uppercase">No activity yet</p><p className="text-[8px] font-medium leading-relaxed max-w-[180px] mx-auto">Task activities, updates and review actions will appear here.</p></div>
                    </div>
                 </Card>
              </aside>
           </div>
        </TabsContent>

        {/* --- 04. CASES HUB --- */}
        <TabsContent value="cases" className="animate-fade-in-up mt-0 space-y-10">
           <header className="flex flex-col md:flex-row items-center justify-between gap-6 px-2">
              <div className="space-y-1">
                 <h2 className="text-4xl font-black tracking-tighter text-gradient leading-[0.9] uppercase font-headline">Project Cases</h2>
                 <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-widest">Track, manage, and collaborate on project-related cases for {project?.title}.</p>
              </div>
              <Button onClick={() => setIsCaseDialogOpen(true)} className="h-12 px-8 rounded-2xl gap-3 bg-[#082A52] text-white font-black uppercase text-xs shadow-2xl">
                 <Plus className="w-5 h-5" /> CREATE CASE
              </Button>
           </header>

           <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
              <div className={cn("space-y-8 transition-all duration-700", selectedCaseId ? "lg:col-span-7" : "lg:col-span-12")}>
                 {/* Filter Mesh */}
                 <Card className="border-none glass-card p-6 rounded-[2rem] shadow-xl">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
                       <div className="lg:col-span-5 relative">
                          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground opacity-40" />
                          <Input placeholder="Search cases (ID, title, keyword...)" className="pl-12 h-12 bg-background/50 border-border/50 rounded-2xl" value={caseSearchQuery} onChange={e => setCaseSearchQuery(e.target.value)} />
                       </div>
                       <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <Select value={caseStatusFilter} onValueChange={setCaseStatusFilter}><SelectTrigger className="h-12 rounded-xl bg-background/50 border-border/50"><SelectValue placeholder="All Statuses" /></SelectTrigger><SelectContent className="rounded-xl"><SelectItem value="ALL">All Statuses</SelectItem><SelectItem value="OPEN">Open</SelectItem><SelectItem value="IN_PROGRESS">In Progress</SelectItem><SelectItem value="WAITING">Waiting</SelectItem><SelectItem value="RESOLVED">Resolved</SelectItem><SelectItem value="CLOSED">Closed</SelectItem></SelectContent></Select>
                          <Select value={casePriorityFilter} onValueChange={setCasePriorityFilter}><SelectTrigger className="h-12 rounded-xl bg-background/50 border-border/50"><SelectValue placeholder="All Priorities" /></SelectTrigger><SelectContent className="rounded-xl"><SelectItem value="ALL">All Priorities</SelectItem><SelectItem value="LOW">Low</SelectItem><SelectItem value="NORMAL">Normal</SelectItem><SelectItem value="HIGH">High</SelectItem><SelectItem value="CRITICAL">Critical</SelectItem></SelectContent></Select>
                       </div>
                    </div>
                 </Card>

                 {/* Status Matrix */}
                 <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                      { label: 'Open', icon: FolderOpen, status: 'OPEN', color: 'bg-primary/10 border-primary/20 text-primary' },
                      { label: 'In Progress', icon: Loader2, status: 'IN_PROGRESS', color: 'bg-cyan-500/10 border-cyan-500/20 text-cyan-600', spin: true },
                      { label: 'Waiting', icon: Hourglass, status: 'WAITING', color: 'bg-orange-500/10 border-orange-500/20 text-orange-600' },
                      { label: 'Resolved', icon: CheckCircle2, status: 'RESOLVED', color: 'bg-green-500/10 border-green-500/20 text-green-600' }
                    ].map(node => (
                      <Card key={node.label} className="border-none glass-card p-6 flex flex-col gap-2 rounded-[2rem] group hover:border-primary/40 transition-all">
                         <div className="flex items-center gap-3 mb-2">
                            <div className={cn("p-2.5 rounded-xl border flex items-center justify-center", node.color)}>
                               <node.icon className={cn("w-5 h-5", node.spin && "animate-spin")} />
                            </div>
                            <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">{node.label}</p>
                         </div>
                         <p className="text-4xl font-black tracking-tighter leading-none">{cases.filter(c => c.status === node.status).length}</p>
                      </Card>
                    ))}
                 </div>

                 {/* Registry Table */}
                 <Card className="border-none glass-card rounded-[2.5rem] overflow-hidden shadow-2xl">
                    <Table>
                       <TableHeader>
                          <TableRow className="bg-secondary/5 hover:bg-secondary/5">
                             <TableHead className="pl-8 uppercase">Case ID</TableHead>
                             <TableHead className="uppercase">Title</TableHead>
                             <TableHead className="uppercase">Category</TableHead>
                             <TableHead className="uppercase">Priority</TableHead>
                             <TableHead className="uppercase">Status</TableHead>
                             <TableHead className="uppercase">Assignee</TableHead>
                             <TableHead className="uppercase">Updated</TableHead>
                             <TableHead className="text-right pr-8 uppercase">Action</TableHead>
                          </TableRow>
                       </TableHeader>
                       <TableBody>
                          {filteredCases.length === 0 ? (
                            <TableRow><TableCell colSpan={8} className="p-20 text-center text-xs font-black uppercase opacity-20">No matching cases resolved</TableCell></TableRow>
                          ) : filteredCases.map(c => (
                            <TableRow key={c.id} className={cn("group transition-all", selectedCaseId === c.id ? "bg-primary/[0.03]" : "")}>
                               <TableCell className="pl-8 font-mono text-[10px] font-black text-muted-foreground">{c.displayId}</TableCell>
                               <TableCell className="font-bold text-sm text-primary group-hover:underline cursor-pointer" onClick={() => setSelectedCaseId(c.id)}>{c.title}</TableCell>
                               <TableCell>
                                  <Badge variant="outline" className="text-[8px] font-black uppercase gap-1.5 px-2 bg-secondary/20">
                                     <Settings2 className="w-3 h-3 opacity-40" /> {c.type}
                                  </Badge>
                               </TableCell>
                               <TableCell><Badge variant={c.priority === 'HIGH' || c.priority === 'CRITICAL' ? 'destructive' : 'secondary'} className="text-[8px] font-black h-5">{c.priority}</Badge></TableCell>
                               <TableCell><StatusIndicator status={c.status} label={c.status} className="h-5" /></TableCell>
                               <TableCell>
                                  <div className="flex items-center gap-2">
                                     <Avatar className="h-6 w-6 border-2 border-background shadow-md">
                                        <AvatarFallback className="text-[8px] font-black">N</AvatarFallback>
                                     </Avatar>
                                     <span className="text-[10px] font-bold text-muted-foreground whitespace-nowrap">Unassigned</span>
                                  </div>
                               </TableCell>
                               <TableCell className="text-[9px] font-black uppercase opacity-60">{format(resolveDate(c.updatedAt) || new Date(), 'MMM dd, HH:mm')}</TableCell>
                               <TableCell className="text-right pr-8">
                                  <Button variant="ghost" size="sm" onClick={() => setSelectedCaseId(c.id)} className="h-8 rounded-xl gap-2 font-black uppercase text-[8px] tracking-widest text-primary border border-primary/20 hover:bg-primary hover:text-white">
                                     <Eye className="w-3.5 h-3.5" /> View
                                  </Button>
                               </TableCell>
                            </TableRow>
                          ))}
                       </TableBody>
                    </Table>
                    <CardFooter className="p-6 border-t border-border/10 justify-between items-center bg-secondary/5">
                       <p className="text-[10px] font-bold text-muted-foreground">Showing 1-{filteredCases.length} of {cases.length} cases</p>
                       <div className="flex gap-2">
                          <Button variant="outline" size="icon" className="h-8 w-8 rounded-lg" disabled><ChevronLeft className="w-4 h-4" /></Button>
                          <Button size="sm" className="h-8 w-8 rounded-lg font-black text-xs">1</Button>
                          <Button variant="outline" size="icon" className="h-8 w-8 rounded-lg" disabled><ChevronRight className="w-4 h-4" /></Button>
                       </div>
                    </CardFooter>
                 </Card>
              </div>

              {/* Detail Interaction Pane */}
              <AnimatePresence>
                 {selectedCase && (
                   <motion.div 
                    initial={{ opacity: 0, x: 20 }} 
                    animate={{ opacity: 1, x: 0 }} 
                    exit={{ opacity: 0, x: 20 }}
                    className="lg:col-span-5"
                   >
                      <Card className="border-none glass-card flex flex-col h-full rounded-[3rem] overflow-hidden shadow-3xl border-l-4 border-primary">
                         <header className="p-8 border-b border-border/10 bg-secondary/5 flex justify-between items-start">
                            <div className="space-y-4 flex-1 pr-4">
                               <div className="flex items-center gap-3">
                                  <Badge variant="outline" className="font-mono text-[10px] font-black bg-primary/10 text-primary border-primary/30">{selectedCase.displayId}</Badge>
                                  <Button variant="ghost" size="icon" className="h-8 w-8 rounded-xl opacity-40 hover:opacity-100"><ExternalLink className="w-4 h-4" /></Button>
                               </div>
                               <h3 className="text-2xl font-black tracking-tight leading-[1.1]">{selectedCase.title}</h3>
                               <div className="flex flex-wrap gap-2">
                                  <StatusIndicator status={selectedCase.status} label={selectedCase.status} />
                                  <Badge variant={selectedCase.priority === 'HIGH' || selectedCase.priority === 'CRITICAL' ? 'destructive' : 'warning'} className="text-[8px] font-black">{selectedCase.priority}</Badge>
                                  <Badge variant="outline" className="text-[8px] font-black gap-2 uppercase tracking-widest border-border/60"><Settings2 className="w-3 h-3 opacity-40" /> {selectedCase.type}</Badge>
                               </div>
                            </div>
                            <Button variant="ghost" size="icon" onClick={() => setSelectedCaseId(null)} className="h-10 w-10 rounded-xl hover:bg-destructive/10 hover:text-destructive"><X className="w-6 h-6" /></Button>
                         </header>

                         <CardContent className="flex-1 overflow-y-auto p-8 custom-scrollbar space-y-12">
                            <div className="space-y-8">
                               <div className="space-y-4">
                                  <div className="flex items-center gap-3"><FileText className="w-4.5 h-4.5 text-primary opacity-60" /><h4 className="text-[11px] font-black uppercase tracking-widest">Description</h4></div>
                                  <p className="text-xs font-medium text-muted-foreground leading-relaxed pl-8">
                                     {selectedCase.description || "Technical narrative pending stabilization."}
                                  </p>
                               </div>

                               <div className="grid grid-cols-2 gap-8 pt-4">
                                  <div className="space-y-4">
                                     <div className="flex items-center gap-3"><UserCircle className="w-4.5 h-4.5 text-primary opacity-60" /><h4 className="text-[11px] font-black uppercase tracking-widest">Requester</h4></div>
                                     <div className="pl-8"><p className="text-xs font-bold">{client?.company || 'Teqbasket (Client)'}</p></div>
                                  </div>
                                  <div className="space-y-4">
                                     <div className="flex items-center gap-3"><Calendar className="w-4.5 h-4.5 text-primary opacity-60" /><h4 className="text-[11px] font-black uppercase tracking-widest">Registry Timeline</h4></div>
                                     <div className="pl-8 space-y-2">
                                        <div className="flex justify-between items-center text-[10px]"><span className="opacity-40 font-black">Created</span><span className="font-bold">{format(resolveDate(selectedCase.createdAt) || new Date(), 'MMM dd, yyyy HH:mm')}</span></div>
                                        <div className="flex justify-between items-center text-[10px]"><span className="opacity-40 font-black">Updated</span><span className="font-bold text-primary">{format(resolveDate(selectedCase.updatedAt) || new Date(), 'MMM dd, yyyy HH:mm')}</span></div>
                                     </div>
                                  </div>
                               </div>

                               <div className="space-y-4 pt-4 border-t border-border/10">
                                  <div className="flex items-center gap-3"><CheckSquare className="w-4.5 h-4.5 text-primary opacity-60" /><h4 className="text-[11px] font-black uppercase tracking-widest">Project Task</h4></div>
                                  <div className="pl-8"><Link href="#" className="text-xs font-black text-primary flex items-center gap-2 hover:underline">TASK-2026-0456 — Set up payment gateway <ExternalLink className="w-3 h-3" /></Link></div>
                               </div>

                               <div className="space-y-4 pt-4 border-t border-border/10">
                                  <div className="flex items-center gap-3"><Paperclip className="w-4.5 h-4.5 text-primary opacity-60" /><h4 className="text-[11px] font-black uppercase tracking-widest">Project Files</h4></div>
                                  <div className="pl-8"><Link href="#" className="text-xs font-black text-primary flex items-center gap-2 hover:underline">Teqbasket_PaymentGateway_Spec_v1.2.pdf (1.4 MB) <ExternalLink className="w-3 h-3" /></Link></div>
                               </div>
                            </div>

                            <Tabs defaultValue="activity" className="pt-8 border-t border-border/10">
                               <TabsList className="bg-transparent gap-8 p-0 h-10 border-b border-border/10 rounded-none w-full justify-start mb-8">
                                  <TabsTrigger value="activity" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent font-black text-[10px] uppercase gap-2 px-0"><MessageSquare className="w-4 h-4" /> Comments & Activity</TabsTrigger>
                                  <TabsTrigger value="timeline" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent font-black text-[10px] uppercase gap-2 px-0"><List className="w-4 h-4" /> Activity Timeline</TabsTrigger>
                               </TabsList>
                               <TabsContent value="activity" className="space-y-8 mt-0 animate-fade-in-up">
                                  <div className="space-y-10 relative pl-4">
                                     <div className="absolute left-[23px] top-4 bottom-4 w-px bg-border/40" />
                                     
                                     {/* Interaction Feed Nodes */}
                                     <div className="relative flex gap-6">
                                        <Avatar className="h-10 w-10 border-2 border-background shadow-xl shrink-0 z-10"><AvatarFallback className="font-black bg-primary/10 text-primary">NS</AvatarFallback></Avatar>
                                        <div className="space-y-1.5 flex-1 bg-secondary/5 p-4 rounded-2xl border border-border/40">
                                           <div className="flex justify-between items-center">
                                              <p className="text-[10px] font-black uppercase">Nattapon S. (APN) <span className="opacity-40 font-bold ml-2">Jan 26, 2026 10:24</span></p>
                                           </div>
                                           <p className="text-xs leading-relaxed text-muted-foreground font-medium">Configuring Omise on staging now. Will run a test payment and share the result by EOD.</p>
                                        </div>
                                     </div>

                                     <div className="relative flex gap-6">
                                        <Avatar className="h-10 w-10 border-2 border-background shadow-xl shrink-0 z-10"><AvatarFallback className="font-black bg-accent/10 text-accent">TB</AvatarFallback></Avatar>
                                        <div className="space-y-1.5 flex-1 bg-secondary/5 p-4 rounded-2xl border border-border/40">
                                           <div className="flex justify-between items-center">
                                              <p className="text-[10px] font-black uppercase">Teqbasket (Client) <span className="opacity-40 font-bold ml-2">Jan 25, 2026 11:07</span></p>
                                           </div>
                                           <p className="text-xs leading-relaxed text-muted-foreground font-medium">Thanks. Please also confirm the supported payment methods (credit/debit card, promptpay) for the go-live setup.</p>
                                        </div>
                                     </div>

                                     <div className="relative flex items-center gap-6">
                                        <div className="w-10 h-10 rounded-full bg-green-500 flex items-center justify-center shrink-0 z-10"><Check className="w-5 h-5 text-white" /></div>
                                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Case updated to <span className="text-foreground">In Progress</span> by <span className="text-foreground">Nattapon S.</span> <span className="ml-4 opacity-40 font-bold">Jan 25, 2026 09:50</span></p>
                                     </div>

                                     <div className="relative flex items-center gap-6">
                                        <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center shrink-0 z-10"><Plus className="w-5 h-5 text-muted-foreground" /></div>
                                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Case created by <span className="text-foreground">Teqbasket (Client)</span> <span className="ml-4 opacity-40 font-bold">Jan 24, 2026 14:20</span></p>
                                     </div>
                                  </div>
                               </TabsContent>
                            </Tabs>
                         </CardContent>

                         <footer className="p-8 border-t border-border/20 bg-secondary/10 flex flex-col sm:flex-row items-center gap-4 shrink-0">
                            <div className="flex-1 w-full sm:w-auto">
                               <Select defaultValue={selectedCase.status}><SelectTrigger className="h-12 rounded-xl bg-background shadow-inner"><SelectValue /></SelectTrigger><SelectContent className="rounded-xl"><SelectItem value="OPEN">Open</SelectItem><SelectItem value="IN_PROGRESS">In Progress</SelectItem><SelectItem value="WAITING">Waiting</SelectItem><SelectItem value="RESOLVED">Resolved</SelectItem></SelectContent></Select>
                            </div>
                            <Button className="h-12 px-8 rounded-xl gap-3 bg-primary text-white font-black uppercase text-[10px] tracking-[0.15em] shadow-xl w-full sm:w-auto">
                               <CheckCircle2 className="w-4 h-4" /> Update Status
                            </Button>
                         </footer>
                      </Card>
                   </motion.div>
                 )}
              </AnimatePresence>
           </div>
        </TabsContent>

        {/* --- 05. TEAM HUB --- */}
        <TabsContent value="team" className="animate-fade-in-up mt-0">
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {projectMembers.map((member: any) => (
                <div key={member.id} className="p-6 bg-secondary/5 rounded-3xl border border-border/40 flex items-center gap-5">
                   <Avatar className="h-14 w-14 border-2 border-background shadow-xl"><AvatarImage src={normalizeStorageUrl(member.photoURL)} /><AvatarFallback className="font-black bg-primary/10 text-primary">{member.name?.charAt(0)}</AvatarFallback></Avatar>
                   <div><p className="font-black text-sm uppercase">{member.name}</p><p className="text-[9px] font-black uppercase text-muted-foreground opacity-60">{member.designation}</p></div>
                </div>
              ))}
           </div>
        </TabsContent>

        {/* --- 06. FILES HUB --- */}
        <TabsContent value="files" className="animate-fade-in-up mt-0 space-y-10">
           <header className="flex flex-col md:flex-row items-center justify-between gap-6 px-2">
              <div className="space-y-1">
                 <h2 className="text-4xl font-black tracking-tighter text-gradient leading-[0.9] uppercase font-headline">Binary Artifacts</h2>
                 <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-widest">Secure registry for all project-related documents and technical assets.</p>
              </div>
              <div className="flex gap-4">
                 <Button variant="outline" size="icon" className="h-12 w-12 rounded-2xl border-border/50"><Filter className="w-5 h-5 text-muted-foreground" /></Button>
                 <Button className="h-12 px-8 rounded-2xl gap-3 bg-[#082A52] text-white font-black uppercase text-xs shadow-2xl">
                    <Plus className="w-5 h-5" /> ADD FILE
                 </Button>
              </div>
           </header>

           <Card className="border-none glass-card p-6 rounded-[2rem] shadow-xl">
              <div className="relative max-w-md">
                 <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground opacity-40" />
                 <Input placeholder="Search artifacts..." className="pl-12 h-12 bg-background/50 border-border/50 rounded-2xl" />
              </div>
           </Card>

           <Card className="border-none glass-card overflow-hidden rounded-[2.5rem] shadow-2xl">
              <Table>
                <TableHeader>
                   <TableRow className="bg-secondary/5 hover:bg-secondary/5">
                      <TableHead className="pl-10 uppercase">Artifact Node</TableHead>
                      <TableHead className="uppercase">Technical Type</TableHead>
                      <TableHead className="uppercase">Weight</TableHead>
                      <TableHead className="uppercase">Status</TableHead>
                      <TableHead className="uppercase">Stabilized</TableHead>
                      <TableHead className="text-right pr-10 uppercase">Action</TableHead>
                   </TableRow>
                </TableHeader>
                <TableBody>
                  {documents.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center p-24">
                         <div className="flex flex-col items-center justify-center space-y-4 opacity-20">
                            <FileSearch className="w-16 h-16" />
                            <p className="text-xs font-black uppercase tracking-widest">No binary artifacts resolved in this mesh</p>
                         </div>
                      </TableCell>
                    </TableRow>
                  ) : documents.map(doc => (
                    <TableRow key={doc.id} className="group hover:bg-primary/[0.02] transition-all">
                      <TableCell className="pl-10">
                         <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-primary/5 rounded-xl flex items-center justify-center border border-primary/20 shrink-0">
                               <FileIcon className="w-5 h-5 text-primary opacity-60" />
                            </div>
                            <p className="font-bold text-sm truncate max-w-[250px]">{doc.title}</p>
                         </div>
                      </TableCell>
                      <TableCell>
                         <Badge variant="outline" className="text-[8px] font-black uppercase bg-secondary/10 border-border/40">
                           {doc.category || 'GENERAL'}
                         </Badge>
                      </TableCell>
                      <TableCell className="text-xs font-bold opacity-40">---</TableCell>
                      <TableCell>
                         <StatusIndicator status="STABILIZED" label="STABILIZED" className="h-5" />
                      </TableCell>
                      <TableCell className="text-[10px] font-black uppercase text-muted-foreground">
                         {doc.createdAt ? format(resolveDate(doc.createdAt)!, 'MMM dd, yyyy') : 'Recently'}
                      </TableCell>
                      <TableCell className="text-right pr-10">
                         <div className="flex justify-end gap-2">
                            <Button variant="ghost" size="icon" onClick={() => window.open(doc.url, '_blank')} className="rounded-xl h-9 w-9"><Download className="w-4 h-4" /></Button>
                            <Button variant="ghost" size="icon" className="rounded-xl h-9 w-9 opacity-40 hover:opacity-100"><MoreVertical className="w-4 h-4" /></Button>
                         </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
           </Card>
        </TabsContent>

        {/* --- 07. BLUEPRINT HUB --- */}
        <TabsContent value="blueprint" className="animate-fade-in-up mt-0">
           <Card className="border-none glass-card p-12">
              <h3 className="text-3xl font-black uppercase tracking-tight font-headline mb-6">Technical Narrative</h3>
              <p className="text-lg font-medium text-muted-foreground leading-relaxed border-l-4 border-primary/20 pl-8">{project.description || "No tactical narrative established."}</p>
           </Card>
        </TabsContent>

        {/* --- 08. FINANCE HUB --- */}
        <TabsContent value="finance" className="animate-fade-in-up mt-0 space-y-8">
           <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <Card className="p-10 bg-primary text-white rounded-[3rem] shadow-2xl relative overflow-hidden"><p className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-8">Client Selling Price</p><p className="text-5xl font-black tracking-tighter">${project.cost?.toLocaleString() || 0}</p></Card>
              <Card className="p-10 border-none glass-card rounded-[3rem] shadow-xl"><p className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-8 text-primary">Allocated Budget</p><p className="text-5xl font-black tracking-tighter">${project.budget?.toLocaleString() || 0}</p></Card>
           </div>
        </TabsContent>

        {/* --- 09. INVOICES HUB --- */}
        <TabsContent value="invoices" className="animate-fade-in-up mt-0">
           <Card className="border-none glass-card overflow-hidden">
              <Table>
                <TableHeader><TableRow><TableHead className="pl-10">Invoice Node</TableHead><TableHead>Value</TableHead><TableHead>Status</TableHead><TableHead className="text-right pr-10">Actions</TableHead></TableRow></TableHeader>
                <TableBody>
                   {projectInvoices.length === 0 ? (<TableRow><TableCell colSpan={4} className="text-center p-24 text-xs font-black uppercase opacity-20">No invoices resolved</TableCell></TableRow>) : projectInvoices.map(inv => (
                     <TableRow key={inv.id}>
                        <TableCell className="pl-10 font-bold text-sm">{inv.displayId}</TableCell>
                        <TableCell className="font-black text-sm text-primary">${inv.total?.toLocaleString()}</TableCell>
                        <TableCell><StatusIndicator status={inv.status} label={inv.status} /></TableCell>
                        <TableCell className="text-right pr-10"><Link href={`/dashboard/finances/invoices/${inv.id}`}><Button variant="ghost" size="icon" className="rounded-xl"><ArrowUpRight className="w-4 h-4" /></Button></Link></TableCell>
                     </TableRow>
                   ))}
                </TableBody>
              </Table>
           </Card>
        </TabsContent>

        {/* --- 10. AGREEMENT HUB --- */}
        <TabsContent value="agreement" className="animate-fade-in-up mt-0">
           <Card className="border-none glass-card p-12 max-w-4xl mx-auto space-y-12">
              <div className="flex flex-col items-center text-center space-y-6">
                 <div className="w-24 h-24 bg-primary/10 rounded-[2.5rem] flex items-center justify-center border border-primary/20"><FileSignature className="w-12 h-12 text-primary" /></div>
                 <div className="space-y-2">
                    <h3 className="text-3xl font-black uppercase tracking-tight">Service Agreement</h3>
                    <p className="text-sm font-medium text-muted-foreground">Strategic instrument and legal compliance mesh.</p>
                 </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">{agreements.length === 0 ? <div className="col-span-full py-12 text-center border-2 border-dashed rounded-3xl opacity-30"><p className="text-xs font-black uppercase">No agreements resolved</p></div> : agreements.map(agr => (<Card key={agr.id} className="p-8 bg-secondary/5 border-border/40 space-y-6 rounded-[2rem]"><h4 className="text-lg font-black uppercase truncate">{agr.title}</h4><Link href={`/dashboard/agreements/${agr.id}`} className="w-full"><Button variant="outline" className="w-full h-11 rounded-xl font-black uppercase text-[10px] gap-2">View Instrument <ArrowUpRight className="w-3.5 h-3.5" /></Button></Link></Card>))}</div>
           </Card>
        </TabsContent>

        {/* --- 11. COMMUNICATION HUB --- */}
        <TabsContent value="communication" className="animate-fade-in-up mt-0">
           <Card className="border-none glass-card p-16 text-center space-y-8 rounded-[3rem]"><MessageSquare className="w-10 h-10 text-primary mx-auto" /><p className="text-lg font-black uppercase">Chat Channels Synchronized</p><Button onClick={() => router.push('/dashboard/chat')} className="h-14 px-10 rounded-[1.5rem] bg-primary text-white font-black uppercase text-xs tracking-widest gap-3">Open Channel Mesh <ArrowRight className="w-4 h-4" /></Button></Card>
        </TabsContent>

        {/* --- 12. CHANGES HUB --- */}
        <TabsContent value="changes" className="animate-fade-in-up mt-0">
           <Card className="border-none glass-card p-12 text-center opacity-30"><HistoryIcon className="w-12 h-12 mx-auto mb-4" /><p className="text-[10px] font-black uppercase tracking-widest">Version Snapshots Registry</p></Card>
        </TabsContent>

        {/* --- 13. DEVOPS HUB --- */}
        <TabsContent value="devops" className="animate-fade-in-up mt-0">
           <Card className="border-none glass-card p-12 text-center opacity-30"><Globe className="w-12 h-12 mx-auto mb-4" /><p className="text-[10px] font-black uppercase tracking-widest">Infrastructure Monitoring Active</p></Card>
        </TabsContent>

        {/* --- 14. ACTIVITY HUB --- */}
        <TabsContent value="activity" className="animate-fade-in-up mt-0">
           <OnboardingActivityMesh projectId={id} clientId={project.clientId} />
        </TabsContent>

        {/* --- 15. COMPLETION HUB --- */}
        <TabsContent value="completion" className="animate-fade-in-up mt-0">
           <Card className="border-none glass-card p-16 text-center space-y-10 rounded-[3rem]"><Rocket className="w-12 h-12 text-primary mx-auto animate-pulse" /><h3 className="text-4xl font-black uppercase tracking-tight">Mission Stabilization</h3><Button onClick={() => setIsCompletionDialogOpen(true)} className="h-16 px-16 rounded-[2rem] bg-primary text-white font-black uppercase text-xs tracking-widest">Execute Final Stabilization</Button></Card>
        </TabsContent>
      </Tabs>

      {/* --- INTAKE & DIALOG REGISTRY --- */}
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
        <DialogContent className="glass-card border-none max-w-4xl rounded-[3rem] p-8 h-[85vh] flex flex-col">
           <header className="flex justify-between items-center mb-8 shrink-0"><DialogTitle className="text-3xl font-black uppercase">Initialize Case</DialogTitle></header>
           <div className="flex-1 overflow-y-auto custom-scrollbar pr-4 space-y-10">
              <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-primary ml-1">Case Title</Label><Input value={caseForm.title} onChange={e => setCaseForm({...caseForm, title: e.target.value})} className="h-12 rounded-xl" /></div>
           </div>
           <DialogFooter className="pt-8 shrink-0"><Button onClick={handleSaveCase} disabled={isProcessing === 'save_case'} className="px-12 bg-primary text-white font-black uppercase text-xs">Stabilize Case</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isCompletionDialogOpen} onOpenChange={setIsCompletionDialogOpen}>
        <DialogContent className="glass-card border-none max-md rounded-[2.5rem] p-12 text-center shadow-3xl">
           <DialogHeader className="space-y-6"><Rocket className="w-12 h-12 text-primary animate-pulse" /><DialogTitle className="text-4xl font-black uppercase">Mission Terminus</DialogTitle></DialogHeader>
           <div className="py-8 space-y-2 text-left"><Label className="text-[10px] font-black uppercase text-primary ml-1">Final Production URL</Label><Input placeholder="https://..." className="h-12 rounded-xl" value={completionForm.liveApplicationUrl} onChange={e => setCompletionForm({liveApplicationUrl: e.target.value})} /></div>
           <DialogFooter className="gap-3">
             <Button variant="ghost" onClick={() => setIsCompletionDialogOpen(false)} className="flex-1">Abort</Button>
             <Button onClick={handleFinalizeCompletion} disabled={!completionForm.liveApplicationUrl} className="flex-1 shadow-3xl bg-primary text-white rounded-xl h-14 font-black uppercase text-xs tracking-widest">
               Confirm Stabilization
             </Button>
           </DialogFooter>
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

  const { data: logs, loading } = useQueryMesh<any>('auditLogs', constraints, 8);

  if (loading) return <div className="space-y-6">{[1, 2, 3, 4].map((i) => (<div key={i} className="flex gap-4 items-center animate-pulse"><Skeleton className="h-10 w-10 rounded-xl" /><div className="flex-1 space-y-2"><Skeleton className="h-3 w-3/4" /><Skeleton className="h-2 w-1/2" /></div></div>))}</div>;
  if (logs.length === 0) return <div className="py-12 text-center space-y-4 opacity-40"><HistoryIcon className="w-10 h-10 mx-auto" /><p className="text-xs font-black uppercase tracking-widest">No activity yet</p></div>;

  return (
    <div className="space-y-6">
      {logs.map((log: any) => (
        <div key={log.id} className="flex gap-4 group">
          <div className="w-10 h-10 rounded-xl bg-primary/5 border border-primary/10 flex items-center justify-center shrink-0 group-hover:scale-110 transition-all shadow-inner">
            <Activity className="w-5 h-5 text-primary" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex justify-between items-start gap-2">
              <p className="text-[11px] font-black uppercase text-foreground leading-none truncate group-hover:text-primary transition-colors">
                {log.action?.replace(/_/g, ' ')}
              </p>
              <span className="text-[8px] font-bold text-muted-foreground uppercase opacity-40 whitespace-nowrap">
                {log.createdAt ? format(log.createdAt.toDate ? log.createdAt.toDate() : new Date(log.createdAt), 'HH:mm') : 'LIVE'}
              </span>
            </div>
            <p className="text-[10px] font-medium text-muted-foreground leading-tight mt-1 line-clamp-1 opacity-70">
              {log.actorEmail} • {log.resource?.replace(/_/g, ' ')}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}

function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-md bg-muted", className)} />;
}
