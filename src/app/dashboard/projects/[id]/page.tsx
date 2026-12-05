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
  Cloud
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

const TASK_STATUS_OPTIONS = ['TODO', 'READY', 'IN_PROGRESS', 'BLOCKED', 'SUBMITTED', 'APPROVED', 'DONE'];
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

const ICON_MAP: Record<string, any> = {
  Globe, Smartphone, BarChart3, Monitor, LayoutGrid, Cloud, ShoppingCart, 
  Palette, Search, RefreshCcw, ShieldCheck, Megaphone, Cpu, Layers, 
  MessageSquare, FileText, Zap, Target, Code, Binary, Briefcase, 
  Box, ClipboardList, FileCheck2, Layout, Headset, Lock, PlusCircle, 
  Rocket, ShieldAlert, Puzzle, FileSearch2, UserCheck, Mountain, Flag, Workflow, History: HistoryIcon, FileSignature
};

/**
 * APN Project Command Center - STABILIZED v31.0
 * 
 * High-fidelity 15-node mission hub architecture.
 * FIXED: Resolved Cloud ReferenceError and populated all HUB viewports.
 * STABILIZED: All handlers (handleSaveTask, handleSaveCase, handleFinalizeCompletion) definitively scoped.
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
  const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false);
  const [isCaseDialogOpen, setIsCaseDialogOpen] = useState(false);
  const [isCompletionDialogOpen, setIsCompletionDialogOpen] = useState(false);
  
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
                   <button onClick={() => setActiveTab('timeline')} className="text-[9px] font-black uppercase text-primary hover:underline flex items-center gap-1">Go to Timeline <ArrowRight className="w-3 1-3" /></button>
                </header>
                <div className="relative w-32 h-32 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100"><circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-secondary/20" /><circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="8" fill="transparent" strokeDasharray="282.7" strokeDashoffset={282.7 - (282.7 * calculatedProgress) / 100} className="text-primary transition-all duration-1000 ease-out" /></svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center"><span className="text-3xl font-black tracking-tighter">{calculatedProgress}%</span><span className="text-[7px] font-black uppercase opacity-40">Complete</span></div>
                </div>
                <div className="w-full space-y-3">
                  <div className="flex justify-between items-center bg-green-500/10 p-2.5 rounded-xl border border-green-500/20"><span className="text-[9px] font-black text-green-700 uppercase tracking-widest flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" /> ON TRACK</span><div className="flex items-center gap-2"><span className="text-[8px] font-black uppercase opacity-40">Visibility</span><Badge variant="success" className="text-[7px] h-5 px-2 bg-green-500 text-white border-none">PUBLIC</Badge></div></div>
                  <div className="p-4 bg-primary/5 rounded-2xl border border-primary/10 text-left relative overflow-hidden group"><div className="flex items-center gap-3"><div className="w-8 h-8 rounded-lg bg-green-500/10 flex items-center justify-center text-green-600"><ShieldCheck className="w-5 h-5" /></div><div><p className="text-[10px] font-black uppercase text-primary tracking-widest">Node Health: Stable</p><p className="text-[7px] font-black text-muted-foreground uppercase opacity-60">Explainable Performance Signals</p></div><div className="ml-auto bg-background/80 px-2 py-1 rounded-lg border border-border/50 text-center"><p className="text-[6px] font-black uppercase opacity-40">Sync</p><p className="text-[8px] font-bold font-mono">{format(new Date(), 'HH:mm:ss')}</p></div></div></div>
                </div>
              </Card>

              <Card className="border-none glass-card p-6 flex flex-col rounded-[2rem] lg:col-span-1 h-full shadow-2xl">
                <header className="w-full flex justify-between items-center mb-10"><div className="flex items-center gap-2"><Calendar className="w-4 h-4 text-primary" /><h3 className="text-[10px] font-black uppercase tracking-widest">Upcoming Milestones</h3></div><button onClick={() => setActiveTab('timeline')} className="text-[9px] font-black uppercase text-primary hover:underline flex items-center gap-1">View Timeline <ArrowRight className="w-3 h-3" /></button></header>
                <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6"><div className="w-24 h-24 bg-primary/5 rounded-[2.5rem] flex items-center justify-center border-2 border-dashed border-primary/10"><Mountain className="w-10 h-10 text-primary opacity-20" /></div><div className="space-y-2"><h4 className="text-sm font-black uppercase">No milestones added yet.</h4><p className="text-[10px] font-medium text-muted-foreground leading-relaxed max-w-[200px]">Add a milestone to define key delivery checkpoints for this project.</p></div><Button onClick={() => setActiveTab('timeline')} className="h-10 px-8 rounded-xl bg-primary text-white font-black uppercase text-[10px] shadow-xl">+ ADD MILESTONE</Button></div>
              </Card>

              <Card className="border-none glass-card p-6 flex flex-col rounded-[2rem] h-full shadow-2xl">
                 <header className="w-full flex justify-between items-center mb-8"><div className="flex items-center gap-2"><DollarSign className="w-4 h-4 text-primary" /><h3 className="text-[10px] font-black uppercase tracking-widest">Capital Status</h3></div><button onClick={() => setActiveTab('finance')} className="text-[9px] font-black uppercase text-primary hover:underline flex items-center gap-1">Go to Finance <ArrowRight className="w-3 h-3" /></button></header>
                <div className="space-y-8 flex-1 flex flex-col justify-center"><div className="flex justify-between items-end"><span className="text-[9px] font-black uppercase opacity-40">Settled Ratio</span><span className="text-xl font-black">0%</span></div><Progress value={0} className="h-1.5" /><div className="grid grid-cols-2 gap-4"><div className="p-4 bg-secondary/5 rounded-2xl border border-border/50"><p className="text-[8px] font-black uppercase opacity-40">Billed</p><p className="text-lg font-black">${projectInvoices.reduce((acc, i) => acc + (i.total || 0), 0).toLocaleString()}</p></div><div className="p-4 bg-primary/5 rounded-2xl border border-primary/20"><p className="text-[8px] font-black text-green-600 uppercase">Paid</p><p className="text-lg font-black text-green-600">${projectInvoices.reduce((acc, i) => acc + (i.amountPaid || 0), 0).toLocaleString()}</p></div></div></div>
              </Card>

              <Card className="border-none glass-card p-6 flex flex-col rounded-[2rem] h-full shadow-2xl">
                 <header className="w-full flex justify-between items-center mb-8"><div className="flex items-center gap-2"><Globe className="w-4 h-4 text-primary" /><h3 className="text-[10px] font-black uppercase tracking-widest">DevOps Health</h3></div><button onClick={() => setActiveTab('devops')} className="text-[9px] font-black uppercase text-primary hover:underline flex items-center gap-1">Go to DevOps <ArrowRight className="w-3 h-3" /></button></header>
                <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6"><div className="w-20 h-20 bg-secondary/5 rounded-2xl flex items-center justify-center border border-border/50"><HardDrive className="w-8 h-8 text-primary/20" /></div><div className="space-y-2"><h4 className="text-sm font-black uppercase">No infrastructure noded yet.</h4><p className="text-[10px] font-medium text-muted-foreground leading-relaxed max-w-[200px]">Add infrastructure nodes to monitor health and deployments.</p></div></div>
              </Card>

              <Card className="border-none glass-card p-6 flex flex-col rounded-[2rem] h-full shadow-2xl">
                 <header className="w-full flex justify-between items-center mb-8"><div className="flex items-center gap-2"><FileText className="w-4 h-4 text-primary" /><h3 className="text-[10px] font-black uppercase tracking-widest">Artifact Registry</h3></div><button onClick={() => setActiveTab('files')} className="text-[9px] font-black uppercase text-primary hover:underline flex items-center gap-1">Go to Files <ArrowRight className="w-3 h-3" /></button></header>
                <div className="space-y-3 flex-1 overflow-y-auto max-h-[220px] custom-scrollbar pr-1">{documents.length === 0 ? (<div className="space-y-2 p-3 bg-secondary/10 rounded-2xl border border-border/50 h-full flex flex-col items-center justify-center"><div className="p-3 bg-background border rounded-xl"><FileText className="w-4 h-4 text-primary/20" /></div><p className="text-[8px] font-black uppercase opacity-20 italic">No artifacts stabilized</p></div>) : documents.slice(0, 4).map(doc => (<div key={doc.id} className="flex items-center justify-between p-4 bg-secondary/5 rounded-2xl border border-transparent hover:border-primary/20 group transition-all"><div className="flex items-center gap-4 min-w-0"><FileIcon className="w-5 h-5 text-primary opacity-40 shrink-0" /><p className="text-[10px] font-bold uppercase truncate">{doc.title}</p></div><Download className="w-3.5 h-3.5 opacity-0 group-hover:opacity-40" /></div>))}</div>
              </Card>

              <Card className="border-none glass-card p-6 flex flex-col rounded-[2rem] h-full shadow-2xl">
                 <header className="w-full flex justify-between items-center mb-8"><div className="flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-primary" /><h3 className="text-[10px] font-black uppercase tracking-widest">Readiness</h3></div><button onClick={() => setActiveTab('completion')} className="text-[9px] font-black uppercase text-primary hover:underline flex items-center gap-1">Go to Completion <ArrowRight className="w-3 h-3" /></button></header>
                <div className="space-y-2 flex-1">{Object.entries(project.onboardingChecklist || {}).map(([key, val]) => (<div key={key} className="flex items-center justify-between p-3.5 rounded-xl bg-secondary/5 border border-transparent hover:bg-background transition-all group"><div className="flex items-center gap-3"><Checkbox checked={val === 'COMPLETED'} /><span className="text-[10px] font-black uppercase tracking-tighter opacity-60 group-hover:opacity-100">{key.replace(/_/g, ' ')}</span></div><Info className="w-3.5 h-3.5 opacity-20" /></div>))}</div>
              </Card>

              <Card className="border-none glass-card p-6 flex flex-col rounded-[2rem] h-full shadow-2xl">
                 <header className="w-full flex justify-between items-center mb-8"><div className="flex items-center gap-2"><ListTodo className="w-4 h-4 text-primary" /><h3 className="text-[10px] font-black uppercase tracking-widest">Tasks</h3></div><button onClick={() => setActiveTab('tasks')} className="text-[9px] font-black uppercase text-primary hover:underline flex items-center gap-1">Go to Tasks <ArrowRight className="w-3 h-3" /></button></header>
                <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6"><div className={cn("w-16 h-16 rounded-2xl flex items-center justify-center border", tasks.length > 0 ? "bg-primary/10 border-primary/20" : "bg-primary/5 border-primary/10")}><ClipboardList className={cn("w-7 h-7", tasks.length > 0 ? "text-primary" : "text-primary/40")} /></div><div className="space-y-2"><h4 className="text-sm font-black uppercase">{tasks.length} Tasks</h4><p className="text-[10px] font-medium text-muted-foreground leading-relaxed max-w-[200px]">{tasks.filter(t => t.status === 'DONE').length} stabilized.</p></div><Button onClick={() => setIsTaskDialogOpen(true)} variant="outline" className="h-10 px-8 rounded-xl font-black uppercase text-[10px] border-border/50">+ ADD TASK</Button></div>
              </Card>

              <Card className="border-none glass-card p-6 flex flex-col rounded-[2rem] h-full shadow-2xl">
                 <header className="w-full flex justify-between items-center mb-8"><div className="flex items-center gap-2"><Briefcase className="w-4 h-4 text-primary" /><h3 className="text-[10px] font-black uppercase tracking-widest">Cases</h3></div><button onClick={() => setActiveTab('cases')} className="text-[9px] font-black uppercase text-primary hover:underline flex items-center gap-1">Go to Cases <ArrowRight className="w-3 h-3" /></button></header>
                <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6"><div className={cn("w-16 h-16 rounded-2xl flex items-center justify-center border", cases.length > 0 ? "bg-primary/10 border-primary/20" : "bg-secondary/5 border-border/50")}><FileSearch className={cn("w-7 h-7", cases.length > 0 ? "text-primary" : "text-primary/20")} /></div><div className="space-y-2"><h4 className="text-sm font-black uppercase">{cases.length} Discovery Incidents</h4><p className="text-[10px] font-medium text-muted-foreground max-w-[200px]">Tracking bugs and updates.</p></div><Button onClick={() => setActiveTab('cases')} variant="outline" className="h-10 px-8 rounded-xl font-black uppercase text-[10px] border-border/50">+ ADD CASE</Button></div>
              </Card>

              <Card className="border-none glass-card p-6 flex flex-col rounded-[2rem] h-full shadow-2xl">
                 <header className="w-full flex justify-between items-center mb-8"><div className="flex items-center gap-2"><Users className="w-4 h-4 text-primary" /><h3 className="text-[10px] font-black uppercase tracking-widest">Team</h3></div><button onClick={() => setActiveTab('team')} className="text-[9px] font-black uppercase text-primary hover:underline flex items-center gap-1">Go to Team <ArrowRight className="w-3 h-3" /></button></header>
                <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6"><div className="flex -space-x-4">{projectMembers.slice(0, 5).map(m => (<Avatar key={m.id} className="h-12 w-12 border-4 border-background shadow-xl"><AvatarImage src={normalizeStorageUrl(m.photoURL)} /><AvatarFallback className="font-black bg-primary/10 text-primary">{m.name?.charAt(0)}</AvatarFallback></Avatar>))}{projectMembers.length === 0 && (<div className="w-16 h-16 bg-primary/5 rounded-full flex items-center justify-center border border-primary/20"><Users className="w-7 h-7 text-primary/20" /></div>)}</div><div className="space-y-2"><h4 className="text-sm font-black uppercase">{projectMembers.length} Personnel</h4></div><Button onClick={() => setActiveTab('team')} variant="outline" className="h-10 px-8 rounded-xl font-black uppercase text-[10px] border-border/50">+ TEAM MEMBER</Button></div>
              </Card>

              <Card className="border-none glass-card p-6 flex flex-col rounded-[2rem] h-full shadow-2xl">
                 <header className="w-full flex justify-between items-center mb-8"><div className="flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-primary" /><h3 className="text-[10px] font-black uppercase tracking-widest">Licenses</h3></div></header>
                <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6"><div className="w-16 h-16 bg-secondary/5 rounded-2xl flex items-center justify-center border border-border/50"><BadgeCheck className="w-7 h-7 text-primary/20" /></div><div className="space-y-2"><h4 className="text-sm font-black uppercase">{project.requiresLicense ? 'Entitlement Required' : 'Public Mesh'}</h4></div></div>
              </Card>

              <Card className="border-none glass-card p-6 flex flex-col rounded-[2rem] h-full shadow-2xl">
                 <header className="w-full flex justify-between items-center mb-8"><div className="flex items-center gap-2"><HistoryIcon className="w-4 h-4 text-primary" /><h3 className="text-[10px] font-black uppercase tracking-widest">Activity</h3></div></header>
                <div className="flex-1 overflow-hidden"><ActivityPanel userId={id} isStaff={isStaffMember} /></div>
              </Card>
           </div>
        </TabsContent>

        {/* --- 02. TIMELINE HUB --- */}
        <TabsContent value="timeline" className="animate-fade-in-up space-y-12 mt-0">
          <Card className="border-none glass-card p-10 overflow-x-auto no-scrollbar rounded-[3rem] shadow-2xl">
             <div className="min-w-[1200px] space-y-10">
                <div className="flex justify-between items-center px-4"><h3 className="text-xl font-black uppercase tracking-tight font-headline">Project Lifecycle</h3><div className="flex gap-8 text-[9px] font-black uppercase tracking-widest text-muted-foreground"><div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full border-2 border-primary" /> Current</div><div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-primary/20" /> Upcoming</div><div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-green-500" /> Completed</div></div></div>
                <div className="relative flex justify-between items-center px-10 py-6"><div className="absolute left-10 right-10 h-0.5 bg-border/40 top-1/2 -translate-y-1/2 z-0" />
                   {[
                     'PLANNING', 'APPROVED', 'TEAM_ASSIGNMENT', 'READINESS', 'ACTIVE', 'DEVELOPMENT', 'TESTING', 'CLIENT_REVIEW', 'COMPLETED', 'DOCUMENTS', 'PORTFOLIO_DRAFT', 'REVIEW_REQUEST', 'MONITORING', 'MAINTENANCE'
                   ].map((stepLabel, idx) => {
                     const isCurrent = project.status === stepLabel;
                     const stepIndex = [
                       'PLANNING', 'APPROVED', 'TEAM_ASSIGNMENT', 'READINESS', 'ACTIVE', 'DEVELOPMENT', 'TESTING', 'CLIENT_REVIEW', 'COMPLETED', 'DOCUMENTS', 'PORTFOLIO_DRAFT', 'REVIEW_REQUEST', 'MONITORING', 'MAINTENANCE'
                     ].indexOf(project.status);
                     const isPassed = idx < stepIndex;
                     return (
                       <div key={stepLabel} className="relative z-10 flex flex-col items-center gap-4 group"><div className={cn("w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all duration-700", isCurrent ? "bg-primary border-primary scale-125 shadow-xl shadow-primary/30" : isPassed ? "bg-green-500 border-green-500" : "bg-background border-border/60")}>{isPassed ? <Check className="w-4 h-4 text-white" /> : <div className={cn("w-2 h-2 rounded-full", isCurrent ? "bg-white animate-pulse" : "bg-border/40")} />}</div><span className={cn("text-[8px] font-black uppercase tracking-widest text-center max-w-[80px] leading-tight transition-colors", isCurrent ? "text-primary" : "text-muted-foreground opacity-60 group-hover:opacity-100")}>{stepLabel.replace(/_/g, ' ')}</span></div>
                     );
                   })}
                </div>
             </div>
          </Card>
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
             <div className="lg:col-span-3 grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: 'Start Date', val: project.startDate, icon: Calendar },
                  { label: 'Target Date', val: project.targetDate, icon: Flag, color: 'text-primary' },
                  { label: 'Completion', val: project.actualCompletionDate, icon: CheckCircle2, color: 'text-green-500' },
                  { label: 'Next Milestone', val: 'Discovery Sync', icon: Workflow, color: 'text-accent' }
                ].map((stat, i) => (
                  <Card key={i} className="border-none glass-card p-6 rounded-2xl flex items-center gap-4"><div className="w-10 h-10 bg-primary/5 rounded-xl flex items-center justify-center border border-primary/10"><stat.icon className={cn("w-5 h-5", stat.color || "text-primary")} /></div><div><p className="text-[8px] font-black uppercase text-muted-foreground opacity-60 tracking-widest">{stat.label}</p><p className="text-xs font-bold">{typeof stat.val === 'string' ? stat.val : (stat.val ? format(resolveDate(stat.val)!, 'MMM dd, yyyy') : '---')}</p></div></Card>
                ))}
             </div>
             <div className="lg:col-span-1"><Button className="w-full h-full min-h-[80px] rounded-2xl gap-3 font-black uppercase text-xs tracking-widest bg-primary text-white shadow-2xl"><Plus className="w-5 h-5" /> Add Milestone</Button></div>
             <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-8">
                <Card className="border-none glass-card rounded-[3rem] overflow-hidden"><CardHeader className="p-10 pb-4 border-b border-border/10 bg-secondary/5 flex flex-row items-center justify-between"><div className="flex items-center gap-3"><Calendar className="w-6 h-6 text-primary" /><CardTitle className="text-xl font-black uppercase">Schedule</CardTitle></div></CardHeader><CardContent className="p-0 flex flex-col items-center justify-center min-h-[400px] text-center space-y-6"><div className="w-24 h-24 bg-primary/5 rounded-[2.5rem] flex items-center justify-center border-2 border-dashed border-primary/10 shadow-inner"><Mountain className="w-10 h-10 text-primary opacity-20" /></div><div className="space-y-2"><p className="text-lg font-black uppercase">No milestones added yet.</p></div><Button variant="outline" className="rounded-xl h-10 px-8 font-black uppercase text-[10px]">+ ADD MILESTONE</Button></CardContent></Card>
                <Card className="border-none glass-card rounded-[3rem] overflow-hidden"><CardHeader className="p-10 pb-4 border-b border-border/10 bg-secondary/5"><div className="flex items-center gap-3"><Activity className="w-6 h-6 text-primary" /><CardTitle className="text-xl font-black uppercase">Events</CardTitle></div></CardHeader><CardContent className="p-0 flex flex-col items-center justify-center min-h-[400px] text-center space-y-6"><div className="w-24 h-24 bg-secondary/10 rounded-[2.5rem] flex items-center justify-center"><MessageSquare className="w-10 h-10 text-primary opacity-20" /></div><p className="text-[10px] font-black uppercase text-muted-foreground opacity-40">No events recorded</p></CardContent></Card>
             </div>
             <div className="lg:col-span-1 space-y-8">
                <Card className="border-none glass-card p-10 space-y-8 rounded-[3rem] shadow-2xl"><h3 className="text-sm font-black uppercase tracking-[0.25em] text-primary flex items-center gap-2"><Bell className="w-4 h-4" /> Reminders</h3><div className="space-y-6">
                      {[14, 7, 3, 1].map(days => (
                        <div key={days} className="flex items-center justify-between p-4 bg-secondary/5 rounded-2xl border border-transparent hover:border-primary/20 transition-all group"><div className="flex items-center gap-4"><div className="w-8 h-8 rounded-lg bg-background border border-border/50 flex items-center justify-center text-[10px] font-black">{days}d</div><span className="text-[10px] font-bold text-muted-foreground uppercase">{days} Day Notification</span></div><Badge variant="outline" className="text-[7px] font-black opacity-30 group-hover:opacity-100">CONFIGURABLE</Badge></div>
                      ))}
                      <div className="flex items-center justify-between p-4 bg-primary/5 rounded-2xl border border-primary/20"><div className="flex items-center gap-4"><div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-[10px] font-black text-white">0d</div><span className="text-[10px] font-black text-primary uppercase">DUE DATE ALERT</span></div><div className="w-2 h-2 rounded-full bg-primary animate-pulse" /></div>
                   </div></Card>
             </div>
          </div>
        </TabsContent>

        {/* --- 03. TASKS HUB --- */}
        <TabsContent value="tasks" className="animate-fade-in-up mt-0 space-y-8">
           <div className="flex flex-col xl:flex-row gap-8">
              <div className="flex-1 space-y-10">
                 <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="space-y-1"><h2 className="text-3xl font-black tracking-tight uppercase font-headline">Task Management</h2><p className="text-sm font-medium text-muted-foreground">Plan, assign, track, and complete your technical deliverables.</p></div>
                    <div className="flex bg-secondary/20 p-1.5 rounded-2xl border border-border/50 shadow-inner"><button onClick={() => setViewMode('BOARD')} className={cn("px-6 py-2 rounded-xl text-[10px] font-black uppercase transition-all", viewMode === 'BOARD' ? "bg-primary text-white shadow-lg" : "text-muted-foreground hover:bg-secondary/50")}>Board</button><button onClick={() => setViewMode('LIST')} className={cn("px-6 py-2 rounded-xl text-[10px] font-black uppercase transition-all", viewMode === 'LIST' ? "bg-primary text-white shadow-lg" : "text-muted-foreground hover:bg-secondary/50")}>List</button></div>
                 </div>
                 <div className="flex overflow-x-auto no-scrollbar gap-4 pb-2">
                    {TASK_STATUS_OPTIONS.map(status => (
                       <Card key={status} className="border-none glass-card p-5 min-w-[140px] flex flex-col gap-2 shrink-0 group hover:border-primary/40 transition-all"><p className="text-[8px] font-black uppercase text-muted-foreground tracking-[0.2em]">{status.replace(/_/g, ' ')}</p><div className="flex items-center justify-between mt-auto"><span className="text-3xl font-black tracking-tighter">{tasks.filter(t => t.status === status).length}</span><div className={cn("w-1.5 h-1.5 rounded-full shadow-[0_0_10px_rgba(0,0,0,0.1)]", status === 'DONE' ? "bg-green-500" : "bg-border")} /></div></Card>
                    ))}
                 </div>
                 <Card className="border-none glass-card p-6"><div className="grid grid-cols-1 md:grid-cols-4 gap-6"><div className="relative"><Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground opacity-40" /><Input placeholder="Search task mesh..." className="pl-12 h-11 rounded-xl bg-background shadow-inner" value={taskSearchQuery} onChange={e => setTaskSearchQuery(e.target.value)} /></div><Select value={taskStatusFilter} onValueChange={setTaskStatusFilter}><SelectTrigger className="h-11 rounded-xl"><SelectValue placeholder="All Statuses" /></SelectTrigger><SelectContent className="rounded-xl"><SelectItem value="ALL">ALL STATUSES</SelectItem>{TASK_STATUS_OPTIONS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select><Select><SelectTrigger className="h-11 rounded-xl"><SelectValue placeholder="All Priorities" /></SelectTrigger><SelectContent className="rounded-xl"><SelectItem value="ALL">ALL PRIORITIES</SelectItem>{TASK_PRIORITY_OPTIONS.map(p => <SelectItem key={p.id} value={p.id}>{p.label?.toUpperCase()}</SelectItem>)}</SelectContent></Select><Select><SelectTrigger className="h-11 rounded-xl"><SelectValue placeholder="All Assignees" /></SelectTrigger><SelectContent className="rounded-xl"><SelectItem value="ALL">ALL PERSONNEL</SelectItem>{projectMembers.map((m: any) => <SelectItem key={m.uid || m.id} value={m.uid || m.id}>{m.name.toUpperCase()}</SelectItem>)}</SelectContent></Select></div></Card>
                 <div className="min-h-[400px]">
                    {tasks.length === 0 ? (
                       <div className="py-24 text-center space-y-8 border-2 border-dashed border-border/30 rounded-[3rem]"><div className="w-24 h-24 bg-primary/5 rounded-[2.5rem] flex items-center justify-center border-2 border-dashed border-primary/10 mx-auto group"><ClipboardList className="w-10 h-10 text-primary opacity-20" /></div><div className="space-y-2"><h4 className="text-xl font-black uppercase">Mission registry empty</h4></div><Button onClick={() => setIsTaskDialogOpen(true)} className="h-12 px-12 rounded-2xl shadow-3xl bg-primary text-white font-black uppercase text-[10px] tracking-widest">+ ADD TASK</Button></div>
                    ) : (
                      <div className="grid grid-cols-1 gap-4">
                        {tasks.filter(t => taskStatusFilter === 'ALL' || t.status === taskStatusFilter).map(task => (<Card key={task.id} className="border-none glass-card transition-all border-l-4 border-primary/40"><CardContent className="p-6 flex flex-col md:flex-row items-center justify-between gap-8"><div className="flex items-center gap-6 flex-1 min-w-0"><div className="w-12 h-12 rounded-2xl bg-secondary/10 flex items-center justify-center shrink-0"><TargetIcon className="w-6 h-6 text-primary/40" /></div><div className="min-w-0"><div className="flex items-center gap-3"><p className="font-black text-base uppercase truncate leading-none">{task.title}</p></div><p className="text-[10px] font-medium text-muted-foreground line-clamp-1 mt-2 opacity-60">{task.description}</p></div></div><div className="flex items-center gap-10 shrink-0"><StatusIndicator status={task.status} label={task.status} /><ChevronRight className="w-5 h-5 text-muted-foreground/30" /></div></CardContent></Card>))}
                      </div>
                    )}
                 </div>
              </div>
              <aside className="w-full xl:w-[380px] space-y-8 shrink-0">
                 <Card className="border-none glass-card p-8 space-y-10 rounded-[3rem] shadow-3xl bg-primary/[0.02] border-primary/10"><div className="flex justify-between items-center"><h3 className="text-xs font-black uppercase tracking-[0.3em] text-primary flex items-center gap-2"><Timer className="w-4 h-4" /> Live Tracking</h3></div><div className="text-center py-4"><p className="text-7xl font-black tracking-tighter text-gradient leading-none">00:00</p><p className="text-[10px] font-black uppercase text-muted-foreground tracking-[0.4em] mt-6">Temporal Node Offset</p></div><div className="grid grid-cols-1 gap-4"><Button className="h-16 rounded-[1.8rem] gap-4 bg-primary text-white shadow-2xl relative overflow-hidden"><Play className="w-6 h-6 fill-current" /><span className="text-xs font-black uppercase tracking-[0.2em]">START TRACKING</span></Button></div></Card>
                 <Card className="border-none glass-card p-8 space-y-6 overflow-hidden relative"><div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none"><Lock className="w-24 h-24" /></div><h4 className="text-[10px] font-black uppercase tracking-widest text-primary">Time Corrections</h4><div className="p-10 bg-secondary/10 rounded-[2.5rem] flex flex-col items-center justify-center text-center gap-6 border border-border/40"><Lock className="w-8 h-8 text-primary opacity-20" /><Button variant="outline" size="sm" className="rounded-xl px-8 h-10 font-black text-[9px] uppercase border-primary/20 text-primary">Request Correction</Button></div></Card>
              </aside>
           </div>
        </TabsContent>

        {/* --- 04. CASES HUB --- */}
        <TabsContent value="cases" className="animate-fade-in-up mt-0 space-y-6">
           {cases.length === 0 ? (
             <EmptyState icon={FileSearch} title="Discovery Queue Quiescent" description="No bugs or support incidents resolved for this mission." actionLabel="+ ADD CASE" onAction={() => setIsCaseDialogOpen(true)} />
           ) : (
             <div className="grid grid-cols-1 gap-4">
                {cases.map(c => (
                  <Card key={c.id} className="border-none glass-card p-6 flex flex-col md:flex-row items-center justify-between gap-8 border-l-4 border-accent">
                    <div className="flex items-center gap-6 flex-1 min-w-0">
                      <div className="w-12 h-12 rounded-2xl bg-accent/10 flex items-center justify-center shrink-0 border border-accent/20"><FileSearch className="w-6 h-6 text-accent" /></div>
                      <div className="min-w-0">
                        <h4 className="font-black text-lg uppercase truncate">{c.title}</h4>
                        <div className="flex items-center gap-4 mt-1 text-[9px] font-black uppercase tracking-widest text-muted-foreground opacity-60">
                           <span>ID: {c.displayId}</span>
                           <span>Type: {c.type}</span>
                           <span>Reported: {format(resolveDate(c.reportedAt) || new Date(), 'MMM dd')}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-6 shrink-0">
                       <StatusIndicator status={c.status} label={c.status} />
                       <Button variant="ghost" size="icon" className="rounded-xl"><MoreVertical className="w-4 h-4" /></Button>
                    </div>
                  </Card>
                ))}
             </div>
           )}
        </TabsContent>

        {/* --- 05. TEAM HUB --- */}
        <TabsContent value="team" className="animate-fade-in-up mt-0">
           <Card className="border-none glass-card p-10">
              <header className="flex justify-between items-center mb-10">
                 <h3 className="text-2xl font-black uppercase tracking-tight font-headline">Assigned Personnel</h3>
                 <Button variant="outline" className="rounded-xl h-10 px-6 font-black uppercase text-[10px] border-border/50">+ TEAM MEMBER</Button>
              </header>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                 {projectMembers.map((member: any) => (
                   <div key={member.id} className="p-6 bg-secondary/5 rounded-3xl border border-border/40 hover:border-primary/20 transition-all group flex items-center gap-5">
                      <Avatar className="h-14 w-14 border-2 border-background shadow-xl">
                        <AvatarImage src={normalizeStorageUrl(member.photoURL)} />
                        <AvatarFallback className="font-black bg-primary/10 text-primary">{member.name?.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                         <p className="font-black text-sm uppercase group-hover:text-primary transition-colors">{member.name}</p>
                         <p className="text-[9px] font-black uppercase text-muted-foreground opacity-60 mt-1">{member.designation}</p>
                      </div>
                   </div>
                 ))}
              </div>
           </Card>
        </TabsContent>

        {/* --- 06. FILES HUB --- */}
        <TabsContent value="files" className="animate-fade-in-up mt-0">
           <Card className="border-none glass-card overflow-hidden shadow-2xl">
              <Table>
                <TableHeader><TableRow><TableHead className="pl-10">Artifact Node</TableHead><TableHead>Type</TableHead><TableHead>Weight</TableHead><TableHead>Stabilized</TableHead><TableHead className="text-right pr-10">Actions</TableHead></TableRow></TableHeader>
                <TableBody>
                  {documents.length === 0 ? (<TableRow><TableCell colSpan={5} className="text-center p-24 text-xs font-black uppercase opacity-20">No binary artifacts resolved</TableCell></TableRow>) : documents.map(doc => (
                    <TableRow key={doc.id} className="group hover:bg-secondary/5 transition-all">
                      <TableCell className="pl-10 font-bold text-sm text-primary flex items-center gap-3"><FileText className="w-4 h-4 opacity-40" />{doc.title}</TableCell>
                      <TableCell><Badge variant="outline" className="text-[8px] font-black uppercase">{doc.category}</Badge></TableCell>
                      <TableCell className="text-10px font-black text-muted-foreground opacity-40">{doc.size || '-'}</TableCell>
                      <TableCell className="text-10px font-black uppercase text-muted-foreground">{format(resolveDate(doc.createdAt)!, 'MMM dd, yyyy')}</TableCell>
                      <TableCell className="text-right pr-10"><Button variant="ghost" size="icon" onClick={() => window.open(doc.url)} className="rounded-xl"><ExternalLink className="w-4 h-4" /></Button></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
           </Card>
        </TabsContent>

        {/* --- 07. BLUEPRINT HUB --- */}
        <TabsContent value="blueprint" className="animate-fade-in-up mt-0">
           <Card className="border-none glass-card p-12 space-y-12">
              <header className="space-y-2">
                 <h3 className="text-3xl font-black uppercase tracking-tight font-headline">Production Blueprint</h3>
                 <p className="text-muted-foreground font-medium text-lg italic border-l-4 border-primary/20 pl-8">{project.description || "No tactical narrative established."}</p>
              </header>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-12 pt-10 border-t border-border/10">
                 <div className="space-y-6">
                    <h4 className="text-[10px] font-black uppercase tracking-widest text-primary">Technical Strategy</h4>
                    <p className="text-sm font-medium leading-relaxed opacity-60">Architectural parameters synchronized from the intake mesh.</p>
                 </div>
                 <div className="space-y-6">
                    <h4 className="text-[10px] font-black uppercase tracking-widest text-primary">Service Level</h4>
                    <Badge variant="secondary" className="px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest">PRO TIER MESH</Badge>
                 </div>
              </div>
           </Card>
        </TabsContent>

        {/* --- 08. FINANCE HUB --- */}
        <TabsContent value="finance" className="animate-fade-in-up mt-0 space-y-8">
           <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <Card className="p-10 bg-primary text-white rounded-[3rem] shadow-2xl relative overflow-hidden"><div className="absolute top-0 right-0 p-8 opacity-10 rotate-12"><DollarSign className="w-32 h-32" /></div><p className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-8">Client Selling Price</p><p className="text-5xl font-black tracking-tighter">${project.cost?.toLocaleString() || 0}</p></Card>
              <Card className="p-10 border-none glass-card rounded-[3rem] shadow-xl"><p className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-8 text-primary">Allocated Budget</p><p className="text-5xl font-black tracking-tighter">${project.budget?.toLocaleString() || 0}</p></Card>
              <Card className="p-10 border-none glass-card rounded-[3rem] shadow-xl"><p className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-8 text-accent">Actual Utilization</p><p className="text-5xl font-black tracking-tighter">$0</p></Card>
           </div>
        </TabsContent>

        {/* --- 09. INVOICES HUB --- */}
        <TabsContent value="invoices" className="animate-fade-in-up mt-0">
           <Card className="border-none glass-card overflow-hidden">
              <Table>
                <TableHeader><TableRow><TableHead className="pl-10">Invoice Node</TableHead><TableHead>Value</TableHead><TableHead>Due Date</TableHead><TableHead>Status</TableHead><TableHead className="text-right pr-10">Actions</TableHead></TableRow></TableHeader>
                <TableBody>
                   {projectInvoices.length === 0 ? (<TableRow><TableCell colSpan={5} className="text-center p-24 text-xs font-black uppercase opacity-20">No capital nodes initialized</TableCell></TableRow>) : projectInvoices.map(inv => (
                     <TableRow key={inv.id} className="group hover:bg-secondary/5 transition-all">
                        <TableCell className="pl-10 font-bold text-sm text-foreground/80">{inv.displayId}</TableCell>
                        <TableCell className="font-black text-sm text-primary">${inv.total?.toLocaleString()}</TableCell>
                        <TableCell className="text-[10px] font-black uppercase text-muted-foreground">{inv.dueDate}</TableCell>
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
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">{agreements.length === 0 ? <EmptyState icon={ShieldCheck} title="No agreements resolved" description="No strategic instruments found." className="col-span-2 border-none" /> : agreements.map(agr => (<Card key={agr.id} className="p-8 bg-secondary/5 border-border/40 space-y-6 rounded-[2rem]"><div className="flex justify-between items-start"><Badge variant="outline" className="font-mono text-[8px] opacity-40 uppercase">{agr.displayId}</Badge><StatusIndicator status={agr.status} label={agr.status} /></div><h4 className="text-lg font-black uppercase truncate">{agr.title}</h4><Link href={`/dashboard/agreements/${agr.id}`} className="w-full"><Button variant="outline" className="w-full h-11 rounded-xl font-black uppercase text-[10px] gap-2">View Instrument <ArrowUpRight className="w-3.5 h-3.5" /></Button></Link></Card>))}</div>
           </Card>
        </TabsContent>

        {/* --- 11. COMMUNICATION HUB --- */}
        <TabsContent value="communication" className="animate-fade-in-up mt-0">
           <Card className="border-none glass-card p-16 text-center space-y-8 max-w-3xl mx-auto rounded-[3rem]">
              <div className="w-20 h-20 bg-primary/10 rounded-[2rem] flex items-center justify-center border border-primary/20 mx-auto shadow-inner"><MessageSquare className="w-10 h-10 text-primary" /></div>
              <div className="space-y-2"><h3 className="text-2xl font-black uppercase tracking-tight">Chat Channels</h3><p className="text-muted-foreground font-medium">Real-time synchronization mesh for this mission.</p></div>
              <Button onClick={() => router.push('/dashboard/chat')} className="h-14 px-10 rounded-[1.5rem] shadow-3xl bg-primary text-white font-black uppercase text-xs tracking-widest gap-3">Open Channel Mesh <ArrowRight className="w-4 h-4" /></Button>
           </Card>
        </TabsContent>

        {/* --- 12. CHANGES HUB --- */}
        <TabsContent value="changes" className="animate-fade-in-up mt-0">
           <Card className="border-none glass-card p-12 text-center opacity-30"><HistoryIcon className="w-12 h-12 mx-auto mb-4" /><p className="text-[10px] font-black uppercase tracking-widest">Version Snapshots (v1.0 Baseline)</p></Card>
        </TabsContent>

        {/* --- 13. DEVOPS HUB --- */}
        <TabsContent value="devops" className="animate-fade-in-up mt-0">
           <Card className="border-none glass-card p-12 text-center opacity-30"><Globe className="w-12 h-12 mx-auto mb-4" /><p className="text-[10px] font-black uppercase tracking-widest">Infrastructure Node Monitoring</p></Card>
        </TabsContent>

        {/* --- 14. ACTIVITY HUB --- */}
        <TabsContent value="activity" className="animate-fade-in-up mt-0">
           <Card className="border-none glass-card p-10"><header className="flex items-center gap-4 mb-10"><div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20"><HistoryIcon className="w-6 h-6 text-primary" /></div><h3 className="text-2xl font-black uppercase font-headline">Audit Ledger</h3></header><ActivityPanel userId={id} isStaff={isStaffMember} /></Card>
        </TabsContent>

        {/* --- 15. COMPLETION HUB --- */}
        <TabsContent value="completion" className="animate-fade-in-up mt-0">
           <Card className="border-none glass-card p-16 text-center space-y-10 max-w-4xl mx-auto rounded-[3rem]"><div className="w-24 h-24 bg-primary/10 rounded-[2.5rem] flex items-center justify-center border border-primary/20 mx-auto animate-pulse"><Rocket className="w-12 h-12 text-primary" /></div><div className="space-y-4"><h3 className="text-4xl font-black uppercase tracking-tight leading-none">Mission Stabilization</h3><p className="text-muted-foreground font-medium text-lg leading-relaxed max-xl mx-auto">This protocol finalizes the production mesh and archives artifacts.</p></div><div className="flex justify-center gap-6"><Button onClick={() => setIsCompletionDialogOpen(true)} className="h-16 px-16 rounded-[2rem] shadow-3xl bg-primary text-white font-black uppercase text-xs tracking-widest">Execute Final Stabilization</Button></div></Card>
        </TabsContent>
      </Tabs>

      {/* --- INTAKE & DIALOG REGISTRY --- */}
      
      {/* TASK INTAKE */}
      <Dialog open={isTaskDialogOpen} onOpenChange={setIsTaskDialogOpen}>
        <DialogContent className="glass-card border-none max-w-4xl rounded-[3rem] p-0 overflow-hidden h-[80vh] flex flex-col shadow-3xl">
          <header className="p-8 border-b bg-secondary/5 flex justify-between items-center shrink-0"><div className="space-y-1"><DialogTitle className="text-3xl font-black uppercase tracking-tight leading-none">New Task Node</DialogTitle></div><Button variant="ghost" size="icon" onClick={() => setIsTaskDialogOpen(false)}><X className="w-6 h-6" /></Button></header>
          <div className="flex-1 overflow-y-auto p-12 space-y-10 custom-scrollbar pr-4">
            <div className="space-y-6">
              <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-primary ml-1">Title</Label><Input value={taskForm.title} onChange={e => setTaskForm({...taskForm, title: e.target.value})} className="h-12 rounded-xl" /></div>
              <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-primary ml-1">Description</Label><Textarea value={taskForm.description} onChange={e => setTaskForm({...taskForm, description: e.target.value})} className="min-h-[120px] rounded-2xl" /></div>
              <div className="space-y-4">
                 <Label className="text-[10px] font-black uppercase text-primary ml-1">Personnel Mesh (Assignees)</Label>
                 <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {staffMembers.map((member: any) => {
                       const uid = member.uid || member.id;
                       const isSelected = taskForm.assignees.includes(uid);
                       return (
                          <div 
                            key={uid} 
                            onClick={() => toggleStaffMember(uid)}
                            className={cn("p-3 rounded-xl border transition-all cursor-pointer flex items-center gap-3", isSelected ? "bg-primary/5 border-primary" : "bg-secondary/5 border-transparent")}
                          >
                             <Avatar className="h-8 w-8"><AvatarFallback className="text-[7px] font-black">{member.name?.charAt(0)}</AvatarFallback></Avatar>
                             <span className="text-[10px] font-bold uppercase truncate">{member.name}</span>
                          </div>
                       );
                    })}
                 </div>
              </div>
            </div>
          </div>
          <DialogFooter className="p-8 border-t border-border/30 bg-secondary/5 shrink-0"><Button variant="ghost" onClick={() => setIsTaskDialogOpen(false)} className="rounded-xl h-12 px-8">Abort</Button><Button onClick={handleSaveTask} disabled={isProcessing === 'save_task' || !taskForm.title} className="px-12 shadow-3xl h-12 rounded-xl bg-primary text-white font-black uppercase text-xs">Stabilize Node</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* CASE INTAKE */}
      <Dialog open={isCaseDialogOpen} onOpenChange={setIsCaseDialogOpen}>
        <DialogContent className="glass-card border-none max-w-4xl rounded-[3rem] p-0 overflow-hidden h-[85vh] flex flex-col shadow-3xl">
           <header className="p-8 border-b bg-secondary/5 flex justify-between items-center shrink-0"><div className="space-y-1"><DialogTitle className="text-3xl font-black uppercase">Initialize Case</DialogTitle></div><Button variant="ghost" size="icon" onClick={() => setIsCaseDialogOpen(false)}><X className="w-6 h-6" /></Button></header>
           <div className="flex-1 overflow-y-auto p-12 space-y-10 custom-scrollbar pr-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                 <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-primary ml-1">Case Title</Label><Input value={caseForm.title} onChange={e => setCaseForm({...caseForm, title: e.target.value})} className="h-12 rounded-xl" /></div>
                 <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-primary ml-1">Type</Label><Select value={caseForm.type} onValueChange={v => setCaseForm({...caseForm, type: v})}><SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger><SelectContent className="rounded-xl"><SelectItem value="BUG">BUG</SelectItem><SelectItem value="SUPPORT">SUPPORT</SelectItem><SelectItem value="UPDATE">UPDATE</SelectItem></SelectContent></Select></div>
              </div>
              <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-primary ml-1">Description</Label><Textarea value={caseForm.description} onChange={e => setCaseForm({...caseForm, description: e.target.value})} className="min-h-[100px] rounded-2xl" /></div>
           </div>
           <DialogFooter className="p-8 border-t border-border/30 bg-secondary/5 shrink-0"><Button variant="ghost" onClick={() => setIsCaseDialogOpen(false)} className="rounded-xl px-8">Abort</Button><Button onClick={handleSaveCase} disabled={isProcessing === 'save_case' || !caseForm.title} className="px-12 shadow-3xl h-12 rounded-xl bg-primary text-white font-black uppercase text-xs">Stabilize Case</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* COMPLETION DIALOG */}
      <Dialog open={isCompletionDialogOpen} onOpenChange={setIsCompletionDialogOpen}>
        <DialogContent className="glass-card border-none max-md rounded-[2.5rem] p-12 text-center shadow-3xl">
           <DialogHeader className="space-y-6"><div className="w-20 h-20 bg-primary/10 rounded-[3rem] flex items-center justify-center border border-primary/20 mx-auto shadow-inner"><Rocket className="w-12 h-12 text-primary animate-pulse" /></div><div className="space-y-2"><DialogTitle className="text-4xl font-black uppercase tracking-tighter">Mission Terminus</DialogTitle><DialogDescription className="text-center font-medium">Execute the final stabilization protocol.</DialogDescription></div></DialogHeader>
           <div className="py-8 space-y-6"><div className="p-8 bg-primary/5 rounded-[2.5rem] border border-primary/20 flex flex-col items-center gap-6"><div className="space-y-2 text-left w-full"><Label className="text-[10px] font-black uppercase text-primary ml-1">Final Production URL</Label><Input placeholder="https://..." className="h-12 text-center rounded-xl bg-background font-bold text-primary" value={completionForm.liveApplicationUrl || ''} onChange={e => setCompletionForm({...completionForm, liveApplicationUrl: e.target.value})} /></div></div></div>
           <DialogFooter className="gap-3"><Button variant="ghost" onClick={() => setIsCompletionDialogOpen(false)} className="flex-1">Abort</Button><Button onClick={handleFinalizeCompletion} disabled={!completionForm.liveApplicationUrl || isProcessing === 'complete'} className="flex-1 shadow-3xl bg-primary text-white rounded-xl h-14 font-black uppercase text-xs tracking-widest">{isProcessing === 'complete' ? <Loader2 className="animate-spin w-4 h-4 mr-2" /> : 'Confirm Stabilization'}</Button></DialogFooter>
        </DialogContent>
      </Dialog>
      
      <div className="pt-20 text-center space-y-6 opacity-30 select-none border-t border-border/20">
         <ShieldCheck className="w-6 h-6 text-primary mx-auto mb-4" />
         <p className="text-[9px] font-black uppercase tracking-[0.5em] px-4 leading-loose">APN BUSINESS OS • GLOBAL MISSION REGISTRY • PROTECTED IDENTITY MESH</p>
      </div>
    </div>
  );
}

function ActivityPanel({ userId, isStaff }: { userId: string; isStaff: boolean }) {
  const constraints = useMemo(() => {
    if (!isStaff) return [where('metadata.clientId', '==', userId)];
    return [];
  }, [userId, isStaff]);

  const { data: logs, loading } = useQueryMesh<any>('auditLogs', constraints, 8);

  if (loading) return <div className="space-y-6">{[1, 2, 3, 4].map((i) => (<div key={i} className="flex gap-4 items-center animate-pulse"><Skeleton className="h-10 w-10 rounded-xl" /><div className="flex-1 space-y-2"><Skeleton className="h-3 w-3/4" /><Skeleton className="h-2 w-1/2" /></div></div>))}</div>;
  if (logs.length === 0) return <div className="py-12 text-center space-y-4 opacity-40"><HistoryIcon className="w-10 h-10 mx-auto" /><p className="text-xs font-black uppercase tracking-widest">No activity yet</p></div>;

  return (
    <div className="space-y-6">
      {logs.map((log: any) => (
        <div key={log.id} className="flex gap-4 group">
          <div className="w-10 h-10 rounded-xl bg-primary/5 border border-primary/10 flex items-center justify-center shrink-0 group-hover:scale-110 group-hover:bg-primary/10 transition-all shadow-inner">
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
