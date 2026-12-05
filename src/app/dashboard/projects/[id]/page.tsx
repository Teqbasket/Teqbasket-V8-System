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
  Cloud,
  ShieldAlert,
  Puzzle,
  File as FileIcon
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
  MessageSquare, FileText, Zap, Target: TargetIcon, Code, Binary, Briefcase, 
  Box, ClipboardList, FileCheck, Layout, Headset, Lock, PlusCircle, 
  Rocket, ShieldAlert, Puzzle, FileSearch, UserCheck, Mountain, Flag, Workflow, History: HistoryIcon, FileSignature
};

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
          {/* PROJECT LIFECYCLE */}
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

          {/* DATE RIBBON */}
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

          {/* MILESTONES (GANTT / SCHEDULE) */}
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
                               <p className="text-xs font-medium text-muted-foreground max-w-sm mx-auto">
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

          {/* TWO COLUMN ROW */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
             {/* TIMELINE EVENTS */}
             <Card className="border-none glass-card rounded-[2rem] overflow-hidden shadow-xl flex flex-col">
                <CardHeader className="p-8 border-b border-border/10 bg-secondary/5 flex flex-row items-center justify-between">
                   <div className="flex gap-4">
                      <div className="p-3 bg-primary/10 rounded-xl">
                         <Layers className="w-6 h-6 text-primary" />
                      </div>
                      <div className="space-y-1">
                         <CardTitle className="text-xl font-black uppercase">Timeline Events</CardTitle>
                         <p className="text-[10px] font-medium text-muted-foreground max-w-[280px] leading-relaxed">
                            Chronological record of key project activities...
                         </p>
                      </div>
                   </div>
                   <Button variant="outline" className="h-9 px-4 rounded-xl border-border/50 font-black uppercase text-[9px]">More <ChevronDown className="ml-1.5 w-3.5 h-3.5" /></Button>
                </CardHeader>
                <CardContent className="flex-1 p-16 flex flex-col items-center justify-center text-center space-y-6">
                   <div className="w-20 h-20 bg-secondary/5 rounded-full flex items-center justify-center border-2 border-dashed border-border/50 opacity-40">
                      <MessageSquare className="w-10 h-10 text-muted-foreground" />
                   </div>
                   <div className="space-y-2">
                      <p className="text-base font-black uppercase">No timeline events yet</p>
                      <p className="text-[10px] font-medium text-muted-foreground leading-relaxed max-w-[240px]">
                         Project events will appear here, such as project creation, activation, team assignments, status changes, updates, and communications.
                      </p>
                   </div>
                </CardContent>
             </Card>

             {/* DEADLINE REMINDER SCHEDULE */}
             <Card className="border-none glass-card rounded-[2rem] overflow-hidden shadow-xl">
                <CardHeader className="p-8 border-b border-border/10 bg-secondary/5 flex flex-row items-center justify-between">
                   <div className="flex gap-4">
                      <div className="p-3 bg-primary/10 rounded-xl">
                         <Bell className="w-6 h-6 text-primary" />
                      </div>
                      <div className="space-y-1">
                         <CardTitle className="text-xl font-black uppercase">Deadline Reminder Schedule</CardTitle>
                         <p className="text-[10px] font-medium text-muted-foreground">Automated reminders for the guide's deadlines.</p>
                      </div>
                   </div>
                   <Button variant="outline" className="h-9 px-4 rounded-xl border-border/50 font-black uppercase text-[9px] gap-2"><Edit3 className="w-3.5 h-3.5" /> Edit</Button>
                </CardHeader>
                <CardContent className="p-8 space-y-6">
                   <div className="p-4 bg-primary/5 rounded-xl border border-primary/20 flex items-center gap-3">
                      <Info className="w-4 h-4 text-primary" />
                      <p className="text-[10px] font-bold text-primary uppercase tracking-widest">Reminders start after a target date is set.</p>
                   </div>
                   
                   <div className="space-y-3 relative">
                      <div className="absolute left-[19px] top-4 bottom-4 w-0.5 bg-border/40" />
                      {[
                        { days: 14, label: '14 DAYS BEFORE' },
                        { days: 7, label: '7 DAYS BEFORE' },
                        { days: 3, label: '3 DAYS BEFORE' },
                        { days: 1, label: '1 DAY BEFORE' },
                        { days: 0, label: 'DUE DATE', color: 'text-green-500', bg: 'bg-green-500/10', border: 'border-green-500/20' },
                        { days: -1, label: 'OVERDUE', color: 'text-destructive', bg: 'bg-destructive/5', border: 'border-destructive/20' }
                      ].map((rem, i) => (
                        <div key={i} className="relative z-10 flex items-center justify-between p-4 bg-background/50 rounded-2xl border border-border/50">
                           <div className="flex items-center gap-4">
                              <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center border", rem.bg || "bg-secondary/10", rem.border || "border-border/50")}>
                                 <Calendar className={cn("w-5 h-5", rem.color || "text-muted-foreground")} />
                              </div>
                              <span className={cn("text-[10px] font-black uppercase tracking-widest", rem.color || "text-foreground")}>{rem.label}</span>
                           </div>
                           <Badge variant="outline" className="text-[7px] font-black px-3 h-5 bg-secondary/20">CONFIGURABLE</Badge>
                        </div>
                      ))}
                   </div>

                   <div className="p-4 bg-green-500/5 rounded-xl border border-green-500/20 flex gap-4">
                      <ShieldCheck className="w-5 h-5 text-green-600 shrink-0" />
                      <p className="text-[9px] font-bold text-green-700 leading-relaxed uppercase tracking-widest">
                         Reminders are configured and delivered according to your user and channel preferences (e.g., in-app, email, etc.).
                      </p>
                   </div>
                </CardContent>
             </Card>
          </div>

          {/* ACTIVATION READINESS (Bottom Left) */}
          <div className="grid grid-cols-1 md:grid-cols-3">
             <Card className="border-none glass-card p-6 rounded-[2rem] shadow-lg">
                <h4 className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2 mb-6"><TargetIcon className="w-4 h-4 text-primary" /> Activation Readiness</h4>
                <div className="space-y-2">
                   {['TEST — SECURITY CREDENTIALS', 'TEST — DOMAIN HANDSHAKE', 'TEST — SECURITY CREDENTIALS', 'TEST — SECURITY CREDENTIALS'].map((test, i) => (
                     <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-secondary/5 border border-transparent hover:border-border/50 transition-all group">
                        <span className="text-[9px] font-black uppercase opacity-60 group-hover:opacity-100">{test}</span>
                        <div className="w-4 h-4 rounded-full border-2 border-border" />
                     </div>
                   ))}
                </div>
             </Card>
             <div className="col-span-2 flex items-center justify-center p-12 opacity-30 select-none">
                <p className="text-[8px] font-black uppercase tracking-[0.6em]">APN BUSINESS OS • GLOBAL MISSION REGISTRY • PROTECTED IDENTITY MESH</p>
             </div>
          </div>
        </TabsContent>

        {/* --- 03. TASKS HUB --- */}
        <TabsContent value="tasks" className="animate-fade-in-up mt-0 space-y-8">
           <div className="flex flex-col xl:flex-row gap-8">
              <div className="flex-1 space-y-10">
                 <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="space-y-1"><h2 className="text-3xl font-black tracking-tight uppercase font-headline">Task Management</h2><p className="text-sm font-medium text-muted-foreground">Plan, assign, track, and complete deliverables.</p></div>
                    <div className="flex bg-secondary/20 p-1.5 rounded-2xl border border-border/50 shadow-inner"><button onClick={() => setViewMode('BOARD')} className={cn("px-6 py-2 rounded-xl text-[10px] font-black uppercase transition-all", viewMode === 'BOARD' ? "bg-primary text-white shadow-lg" : "text-muted-foreground hover:bg-secondary/50")}>Board</button><button onClick={() => setViewMode('LIST')} className={cn("px-6 py-2 rounded-xl text-[10px] font-black uppercase transition-all", viewMode === 'LIST' ? "bg-primary text-white shadow-lg" : "text-muted-foreground hover:bg-secondary/50")}>List</button></div>
                 </div>
                 
                 {/* Status Telemetry Ribbon */}
                 <div className="flex overflow-x-auto no-scrollbar gap-4 pb-2">
                    {TASK_STATUS_OPTIONS.map(status => (
                       <Card key={status} className="border-none glass-card p-5 min-w-[140px] flex flex-col gap-2 shrink-0 group hover:border-primary/40 transition-all">
                          <p className="text-[8px] font-black uppercase text-muted-foreground tracking-[0.2em]">{status.replace(/_/g, ' ')}</p>
                          <div className="flex items-center justify-between mt-auto">
                             <span className="text-3xl font-black tracking-tighter">{tasks.filter(t => t.status === status).length}</span>
                             <div className={cn("w-1.5 h-1.5 rounded-full shadow-[0_0_10px_rgba(0,0,0,0.1)]", status === 'DONE' ? "bg-green-500" : "bg-border")} />
                          </div>
                       </Card>
                    ))}
                 </div>

                 {/* Advanced Search & Filter Mesh */}
                 <Card className="border-none glass-card p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                       <div className="relative"><Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" /><Input placeholder="Query Task..." className="pl-12 h-11 bg-background/50 border-border/50 rounded-xl" value={taskSearchQuery} onChange={e => setTaskSearchQuery(e.target.value)} /></div>
                       <Select value={taskStatusFilter} onValueChange={setTaskStatusFilter}><SelectTrigger className="h-11 rounded-xl bg-background/50"><SelectValue placeholder="Status" /></SelectTrigger><SelectContent><SelectItem value="ALL">ALL STATUSES</SelectItem>{TASK_STATUS_OPTIONS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select>
                       <div className="flex gap-2"><Button variant="outline" className="flex-1 rounded-xl h-11 gap-2 font-black uppercase text-[10px] tracking-widest"><Filter className="w-4 h-4" /> Filters</Button><Button onClick={() => setIsTaskDialogOpen(true)} className="flex-1 rounded-xl h-11 gap-2 font-black uppercase text-[10px] tracking-widest bg-primary text-white">+ Add Task</Button></div>
                    </div>
                 </Card>

                 <div className="min-h-[400px]">
                    {tasks.length === 0 ? (
                       <div className="py-24 text-center space-y-8 border-2 border-dashed border-border/30 rounded-[3rem]"><div className="w-24 h-24 bg-primary/5 rounded-[2.5rem] flex items-center justify-center border-2 border-dashed border-primary/10 mx-auto group"><ClipboardList className="w-10 h-10 text-primary opacity-20" /></div><div className="space-y-2"><h4 className="text-xl font-black uppercase">Mission registry empty</h4></div><Button onClick={() => setIsTaskDialogOpen(true)} className="h-12 px-12 rounded-2xl shadow-3xl bg-primary text-white font-black uppercase text-[10px] tracking-widest">+ ADD TASK</Button></div>
                    ) : (
                      <div className="grid grid-cols-1 gap-4">
                        {tasks.map(task => (<Card key={task.id} className="border-none glass-card transition-all border-l-4 border-primary/40"><CardContent className="p-6 flex flex-col md:flex-row items-center justify-between gap-8"><div className="flex items-center gap-6 flex-1 min-w-0"><div className="w-12 h-12 rounded-2xl bg-secondary/10 flex items-center justify-center shrink-0"><TargetIcon className="w-6 h-6 text-primary/40" /></div><div className="min-w-0"><div className="flex items-center gap-3"><p className="font-black text-base uppercase truncate leading-none">{task.title}</p></div><p className="text-[10px] font-medium text-muted-foreground line-clamp-1 mt-2 opacity-60">{task.description}</p></div></div><div className="flex items-center gap-10 shrink-0"><StatusIndicator status={task.status} label={task.status} /><ChevronRight className="w-5 h-5 text-muted-foreground/30" /></div></CardContent></Card>))}
                      </div>
                    )}
                 </div>
              </div>

              {/* Side-Rail Command Mesh */}
              <aside className="w-full xl:w-[380px] space-y-8 shrink-0">
                 <Card className="border-none glass-card p-8 space-y-10 rounded-[3rem] shadow-3xl bg-primary/[0.02] border-primary/10">
                    <div className="flex justify-between items-center"><h3 className="text-xs font-black uppercase tracking-[0.3em] text-primary flex items-center gap-2"><Timer className="w-4 h-4" /> Time Tracking</h3></div>
                    <div className="text-center py-4"><p className="text-7xl font-black tracking-tighter text-gradient leading-none">00:00</p></div>
                    <div className="grid grid-cols-1 gap-4">
                       <Button className="h-16 rounded-[1.8rem] gap-4 bg-primary text-white shadow-2xl relative overflow-hidden">
                          <Play className="w-6 h-6 fill-current" />
                          <span className="text-xs font-black uppercase tracking-[0.2em]">START TIMER</span>
                       </Button>
                    </div>
                 </Card>

                 <Card className="border-none glass-card p-8 space-y-6">
                    <div className="flex items-center gap-4"><Lock className="w-5 h-5 text-muted-foreground opacity-40" /><h4 className="text-[10px] font-black uppercase tracking-widest">Time Corrections</h4></div>
                    <p className="text-[10px] font-medium text-muted-foreground leading-relaxed">Gated manual override for temporal registry nodes. Audit trail mandatory.</p>
                    <Button variant="outline" className="w-full h-11 rounded-xl font-black uppercase text-[9px] border-border/50 opacity-50 cursor-not-allowed">Restricted Access</Button>
                 </Card>

                 <Card className="border-none glass-card p-8 space-y-8">
                    <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary flex items-center gap-2"><FileCheck className="w-4 h-4" /> Audit & Review</h3>
                    <div className="space-y-4">
                       <div className="p-4 bg-secondary/5 rounded-2xl border border-border/40 text-center opacity-40"><p className="text-[8px] font-black uppercase">No items pending review</p></div>
                    </div>
                 </Card>
              </aside>
           </div>

           {/* Task Workflow Documentation */}
           <div className="pt-20 border-t border-border/10 space-y-12">
              <div className="space-y-2">
                 <h3 className="text-2xl font-black uppercase tracking-tight font-headline">Task Details & Flow</h3>
                 <p className="text-sm font-medium text-muted-foreground">Standard operational protocol for technical deliverables.</p>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                 <div className="grid grid-cols-2 gap-6">
                    {[
                      'Registry ID', 'Mission Link', 'Liaison Name', 'Technical Type', 'Start Node', 'Target Terminus', 'Intensity', 'Actual Load', 'Priority Protocol', 'Registry Status', 'Personnel Assignee', 'Internal Narrative', 'Submission Report', 'Review Decision', 'Clinical Feedback', 'Archival Metadata'
                    ].map(label => (
                      <div key={label} className="p-4 bg-secondary/5 rounded-2xl border border-border/30 flex flex-col gap-1"><span className="text-[8px] font-black uppercase opacity-40">{label}</span><span className="text-[10px] font-bold">STABILIZING...</span></div>
                    ))}
                 </div>
                 <Card className="p-10 bg-primary/5 rounded-[3rem] border border-primary/20 space-y-10">
                    <h4 className="text-sm font-black uppercase tracking-widest text-primary">Task Flow at a Glance</h4>
                    <div className="space-y-8 relative ml-4">
                       <div className="absolute left-[-16px] top-4 bottom-4 w-1 bg-primary/20 rounded-full" />
                       {[
                         { id: '01', title: 'Initialize Node', desc: 'Create entry in task registry.' },
                         { id: '02', title: 'Assign Personnel', desc: 'Map technical lead to mission item.' },
                         { id: '03', title: 'Live Tracking', desc: 'Propagate temporal data to mesh.' },
                         { id: '04', title: 'Submission', desc: 'Stabilize technical payload for review.' },
                         { id: '05', title: 'Adjudication', desc: 'Final clinical decision node.' }
                       ].map(step => (
                         <div key={step.id} className="relative group"><div className="absolute left-[-22px] top-1.5 w-3 h-3 rounded-full bg-background border-2 border-primary z-10 group-hover:bg-primary transition-all" /><div className="space-y-1"><p className="text-[10px] font-black uppercase text-primary">Stage {step.id}: {step.title}</p><p className="text-[9px] font-medium text-muted-foreground">{step.desc}</p></div></div>
                       ))}
                    </div>
                 </Card>
              </div>
           </div>
        </TabsContent>

        {/* --- 04. CASES HUB --- */}
        <TabsContent value="cases" className="animate-fade-in-up mt-0 space-y-6">
           {cases.length === 0 ? (
             <EmptyState icon={FileSearch} title="Queue Quiescent" description="No support incidents resolved." actionLabel="+ ADD CASE" onAction={() => setIsCaseDialogOpen(true)} />
           ) : (
             <div className="grid grid-cols-1 gap-4">
                {cases.map(c => (
                  <Card key={c.id} className="border-none glass-card p-6 flex items-center justify-between border-l-4 border-accent">
                    <div className="flex items-center gap-6"><div className="w-12 h-12 rounded-2xl bg-accent/10 flex items-center justify-center border border-accent/20"><FileSearch className="w-6 h-6 text-accent" /></div><div><h4 className="font-black text-lg uppercase truncate">{c.title}</h4><p className="text-[9px] font-black uppercase text-muted-foreground/60">{c.type} • {c.priority}</p></div></div>
                    <StatusIndicator status={c.status} label={c.status} />
                  </Card>
                ))}
             </div>
           )}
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
        <TabsContent value="files" className="animate-fade-in-up mt-0">
           <Card className="border-none glass-card overflow-hidden">
              <Table>
                <TableHeader><TableRow><TableHead className="pl-10">Artifact Node</TableHead><TableHead>Type</TableHead><TableHead>Weight</TableHead><TableHead>Stabilized</TableHead><TableHead className="text-right pr-10">Actions</TableHead></TableRow></TableHeader>
                <TableBody>
                  {documents.length === 0 ? (<TableRow><TableCell colSpan={5} className="text-center p-24 text-xs font-black uppercase opacity-20">No binary artifacts resolved</TableCell></TableRow>) : documents.map(doc => (
                    <TableRow key={doc.id} className="group">
                      <TableCell className="pl-10 font-bold text-sm flex items-center gap-3"><FileIcon className="w-5 h-5 text-primary opacity-40 shrink-0" />{doc.title}</TableCell>
                      <TableCell><Badge variant="outline" className="text-[8px] font-black uppercase">{doc.category}</Badge></TableCell>
                      <TableCell className="text-xs font-bold opacity-40">---</TableCell>
                      <TableCell className="text-10px font-black uppercase text-muted-foreground">{format(resolveDate(doc.createdAt)!, 'MMM dd, yyyy')}</TableCell>
                      <TableCell className="text-right pr-10"><Button variant="ghost" size="icon" className="rounded-xl"><Download className="w-4 h-4" /></Button></TableCell>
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
           <DialogHeader className="space-y-6"><Rocket className="w-12 h-12 text-primary mx-auto animate-pulse" /><DialogTitle className="text-4xl font-black uppercase">Mission Terminus</DialogTitle></DialogHeader>
           <div className="py-8 space-y-2 text-left"><Label className="text-[10px] font-black uppercase text-primary ml-1">Final Production URL</Label><Input placeholder="https://..." className="h-12 rounded-xl" value={completionForm.liveApplicationUrl} onChange={e => setCompletionForm({liveApplicationUrl: e.target.value})} /></div>
           <DialogFooter className="gap-3"><Button variant="ghost" onClick={() => setIsCompletionDialogOpen(false)} className="flex-1">Abort</Button><Button onClick={handleFinalizeCompletion} disabled={!completionForm.liveApplicationUrl} className="flex-1 shadow-3xl bg-primary text-white rounded-xl h-14 font-black uppercase text-xs tracking-widest">Confirm Stabilization</Button></DialogFooter>
        </DialogContent>
      </Dialog>
      
      <div className="pt-20 text-center opacity-30 select-none border-t border-border/10">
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
