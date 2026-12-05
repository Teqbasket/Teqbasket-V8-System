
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
  Download as DownloadIcon,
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
  UserCircle,
  Folder,
  FileSearch2,
  ArrowDownToLine,
  FileQuestion,
  Maximize2,
  Minimize2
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
 * APN Project Command Center - STABILIZED v17.0
 * 
 * DESIGN SYNCHRONIZED: Overview, Timeline, Tasks, Cases, and Files.
 * Forensicially matching high-fidelity design specifications.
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

  // --- 06. FILES HUB DATA MESH ---
  const MOCK_FILES = [
    { id: '1', name: 'TEQBASKET_System_Blueprint_v2.0.pdf', type: 'PDF', size: '8.7 MB', version: 'v2.0', uploader: 'Maria Santos', date: 'Jan 18, 2026 10:24', visibility: 'TEAM ONLY', category: 'BLUEPRINT' },
    { id: '2', name: 'Service_Agreement_Teqbasket_APN.pdf', type: 'PDF', size: '1.9 MB', version: 'v1.1', uploader: 'John Dela Cruz', date: 'Jan 12, 2026 15:06', visibility: 'CONFIDENTIAL', category: 'AGREEMENT' },
    { id: '3', name: 'INV-2026-001_Teqbasket_Platform.pdf', type: 'PDF', size: '624 KB', version: 'v1.0', uploader: 'Rhea Lim', date: 'Jan 14, 2026 09:17', visibility: 'FINANCE ONLY', category: 'INVOICE' },
    { id: '4', name: 'D01_MVP_Build_Package_v1.0.zip', type: 'ZIP', size: '428.3 MB', version: 'v1.0', uploader: 'Alvin Cruz', date: 'Jan 20, 2026 16:40', visibility: 'PROJECT TEAM', category: 'DELIVERABLE' },
    { id: '5', name: 'teqbasket-platform-repo-v0.3.1.zip', type: 'ZIP', size: '2.36 GB', version: 'v0.3.1', uploader: 'Elia Bautista', date: 'Jan 21, 2026 11:33', visibility: 'DEVELOPERS', category: 'SOURCE CODE' },
    { id: '6', name: 'Teqbasket_Homepage_Mockup.png', type: 'PNG', size: '4.1 MB', version: 'v1.0', uploader: 'Maria Santos', date: 'Jan 19, 2026 14:02', visibility: 'TEAM ONLY', category: 'IMAGES' },
    { id: '7', name: 'Project_Kickoff_Notes.docx', type: 'DOCX', size: '312 KB', version: 'v1.0', uploader: 'John Dela Cruz', date: 'Jan 10, 2026 10:11', visibility: 'INTERNAL', category: 'OTHER' },
  ];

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
                <div className="space-y-3 flex-1 overflow-y-auto max-h-[220px] custom-scrollbar pr-1">{documents.length === 0 ? (<div className="space-y-2 p-3 bg-secondary/10 rounded-2xl border border-border/50 h-full flex flex-col items-center justify-center"><div className="p-3 bg-background border rounded-xl"><FileText className="w-4 h-4 text-primary/20" /></div><p className="text-[8px] font-black uppercase opacity-20 italic">No artifacts stabilized</p></div>) : documents.slice(0, 4).map(doc => (<div key={doc.id} className="flex items-center justify-between p-4 bg-secondary/5 rounded-2xl border border-transparent hover:border-primary/20 group transition-all"><div className="flex items-center gap-4 min-w-0"><FileIcon className="w-5 h-5 text-primary opacity-40 shrink-0" /><p className="text-[10px] font-bold uppercase truncate">{doc.title}</p></div><DownloadIcon className="w-3.5 h-3.5 opacity-0 group-hover:opacity-40" /></div>))}</div>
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
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-20 text-center">
                <div className="flex flex-col items-center justify-center space-y-6">
                  <div className="w-24 h-24 bg-secondary/5 rounded-2xl flex items-center justify-center border-2 border-dashed border-border/50">
                    <Mountain className="w-10 h-10 text-primary opacity-20" />
                  </div>
                  <p className="text-lg font-black uppercase">No milestones added yet</p>
                </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* --- 03. TASKS HUB --- */}
        <TabsContent value="tasks" className="animate-fade-in-up mt-0 space-y-10">
           <header className="flex flex-col md:flex-row items-center justify-between gap-6 px-2">
              <div className="space-y-1">
                 <h2 className="text-4xl font-black tracking-tighter text-gradient leading-[0.9] uppercase font-headline">Tasks</h2>
              </div>
           </header>

           {/* 8-Node Status Ribbon */}
           <div className="flex overflow-x-auto no-scrollbar gap-4 pb-2">
              {TASK_STATUS_OPTIONS.map(status => (
                 <Card key={status} className="border-none glass-card p-6 min-w-[150px] flex flex-col gap-2 shrink-0">
                    <div className="flex items-center gap-2 mb-2">
                       <div className={cn("w-1.5 h-1.5 rounded-full", status === 'DONE' ? "bg-green-500" : "bg-primary/40")} />
                       <p className="text-[9px] font-black uppercase text-muted-foreground tracking-[0.2em]">{status.replace(/_/g, ' ')}</p>
                    </div>
                    <p className="text-4xl font-black tracking-tighter">{tasks.filter(t => t.status === status).length}</p>
                 </Card>
              ))}
           </div>
        </TabsContent>

        {/* --- 04. CASES HUB --- */}
        <TabsContent value="cases" className="animate-fade-in-up mt-0 space-y-10">
           <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
              <div className={cn("space-y-8 lg:col-span-12")}>
                 <Card className="border-none glass-card rounded-[2.5rem] overflow-hidden shadow-2xl">
                    <Table>
                       <TableHeader>
                          <TableRow className="bg-secondary/5">
                             <TableHead className="pl-8 uppercase">Case ID</TableHead>
                             <TableHead className="uppercase">Title</TableHead>
                             <TableHead className="uppercase">Priority</TableHead>
                             <TableHead className="uppercase">Status</TableHead>
                          </TableRow>
                       </TableHeader>
                       <TableBody>
                          {filteredCases.length === 0 ? (
                            <TableRow><TableCell colSpan={4} className="p-20 text-center opacity-20 uppercase">No cases resolved</TableCell></TableRow>
                          ) : filteredCases.map(c => (
                            <TableRow key={c.id}>
                               <TableCell className="pl-8 font-mono text-[10px] font-black">{c.displayId}</TableCell>
                               <TableCell className="font-bold text-sm">{c.title}</TableCell>
                               <TableCell><Badge variant="secondary" className="text-[8px] font-black">{c.priority}</Badge></TableCell>
                               <TableCell><StatusIndicator status={c.status} label={c.status} /></TableCell>
                            </TableRow>
                          ))}
                       </TableBody>
                    </Table>
                 </Card>
              </div>
           </div>
        </TabsContent>

        {/* --- 05. FILES HUB (BINARY ARTIFACT REGISTRY) --- */}
        <TabsContent value="files" className="animate-fade-in-up mt-0 space-y-8">
           {/* Section Header Mesh */}
           <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 px-2">
              <div className="space-y-2">
                 <div className="flex items-center gap-3">
                    <FileSearch2 className="w-7 h-7 text-primary" />
                    <h2 className="text-3xl font-black tracking-tighter text-gradient leading-none uppercase font-headline">Project File Registry</h2>
                 </div>
                 <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-widest">
                    Centralized repository for <span className="font-black text-foreground">PLATINUM : TEQBASKET ({project?.displayId})</span>
                 </p>
              </div>
              <div className="flex flex-col items-end gap-3">
                 <div className="flex items-center gap-8">
                    <div className="flex items-center gap-3">
                       <FileIcon className="w-4 h-4 text-primary/40" />
                       <span className="text-[11px] font-bold"><span className="font-black">72</span> Files</span>
                    </div>
                    <div className="flex items-center gap-3">
                       <Database className="w-4 h-4 text-primary/40" />
                       <span className="text-[11px] font-bold"><span className="font-black">8.64 GB</span> Used</span>
                    </div>
                    <div className="flex items-center gap-3">
                       <span className="text-[11px] font-bold opacity-60"><span className="font-black">50 GB</span> Allocated</span>
                    </div>
                 </div>
                 <div className="w-64 space-y-1">
                    <Progress value={17} className="h-1.5 bg-secondary/30" />
                    <div className="flex justify-end"><span className="text-[9px] font-black text-primary">17%</span></div>
                 </div>
              </div>
           </header>

           {/* Secure Upload Mesh */}
           <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-5">
                 <Card className="border-none glass-card bg-primary/[0.02] border-2 border-dashed border-primary/20 rounded-[2.5rem] p-10 flex flex-col items-center justify-center text-center gap-6 group hover:border-primary/40 transition-all cursor-pointer">
                    <div className="w-16 h-16 rounded-[1.5rem] bg-primary/10 flex items-center justify-center border border-primary/20 shadow-inner group-hover:scale-110 transition-transform duration-500">
                       <Upload className="w-8 h-8 text-primary" />
                    </div>
                    <div className="space-y-2">
                       <h3 className="text-base font-black uppercase tracking-widest text-primary">SECURE UPLOAD <span className="opacity-40">(ENCRYPTED)</span></h3>
                       <p className="text-xs font-medium text-muted-foreground">Drag & drop files here or <span className="text-primary font-bold underline">click to browse</span></p>
                       <p className="text-[8px] font-bold text-muted-foreground uppercase opacity-40">Allowed: PDF, DOCX, XLSX, PPTX, ZIP, IMG, and more (max 2 GB per file)</p>
                    </div>
                 </Card>
              </div>
              <div className="lg:col-span-7">
                 <Card className="border-none glass-card bg-secondary/5 rounded-[2.5rem] p-8 h-full flex flex-col justify-center">
                    <div className="flex items-center justify-between mb-8">
                       <p className="text-xs font-black uppercase tracking-widest text-primary">Uploading 2 files...</p>
                       <span className="text-lg font-black">68%</span>
                    </div>
                    <div className="space-y-6">
                       {[
                         { name: 'TEQBASKET_System_Design_v1.2.pdf', weight: '124.8 MB', progress: 92 },
                         { name: 'UI_Assets_Pack.zip', weight: '283.1 MB', progress: 46 }
                       ].map((u, i) => (
                         <div key={i} className="space-y-2.5">
                            <div className="flex justify-between items-center px-1">
                               <div className="flex items-center gap-3">
                                  <FileIcon className="w-4 h-4 text-primary/40" />
                                  <span className="text-[11px] font-bold truncate max-w-[300px]">{u.name} <span className="opacity-40 font-medium ml-2">({u.weight})</span></span>
                               </div>
                               <div className="flex items-center gap-4">
                                  <span className="text-[10px] font-black text-primary">{u.progress}%</span>
                                  <X className="w-3.5 h-3.5 text-muted-foreground hover:text-destructive cursor-pointer" />
                               </div>
                            </div>
                            <Progress value={u.progress} className="h-1 bg-background/50 shadow-inner" />
                         </div>
                       ))}
                    </div>
                 </Card>
              </div>
           </div>

           {/* Discovery Control Mesh */}
           <Card className="border-none glass-card p-5 rounded-2xl shadow-xl">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                 <div className="lg:col-span-4 relative group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground opacity-40 group-focus-within:text-primary transition-all" />
                    <Input placeholder="Search files by name or keyword..." className="pl-12 h-11 bg-background shadow-inner rounded-xl text-xs font-medium" />
                 </div>
                 <div className="lg:col-span-8 flex flex-wrap items-center justify-end gap-3">
                    <div className="flex flex-col gap-1.5"><Label className="text-[8px] font-black uppercase text-muted-foreground ml-1">Category</Label><Select><SelectTrigger className="h-10 rounded-xl bg-background border-border/50 min-w-[140px] text-[10px] font-bold"><SelectValue placeholder="All Categories" /></SelectTrigger><SelectContent className="rounded-xl"></SelectContent></Select></div>
                    <div className="flex flex-col gap-1.5"><Label className="text-[8px] font-black uppercase text-muted-foreground ml-1">Uploader</Label><Select><SelectTrigger className="h-10 rounded-xl bg-background border-border/50 min-w-[140px] text-[10px] font-bold"><SelectValue placeholder="All Uploaders" /></SelectTrigger><SelectContent className="rounded-xl"></SelectContent></Select></div>
                    <div className="flex flex-col gap-1.5"><Label className="text-[8px] font-black uppercase text-muted-foreground ml-1">Date</Label><Select><SelectTrigger className="h-10 rounded-xl bg-background border-border/50 min-w-[140px] text-[10px] font-bold gap-2"><Calendar className="w-3 h-3 opacity-40" /><SelectValue placeholder="All Dates" /></SelectTrigger><SelectContent className="rounded-xl"></SelectContent></Select></div>
                    <div className="flex flex-col gap-1.5"><Label className="text-[8px] font-black uppercase text-muted-foreground ml-1">Version</Label><Select><SelectTrigger className="h-10 rounded-xl bg-background border-border/50 min-w-[120px] text-[10px] font-bold"><SelectValue placeholder="All Versions" /></SelectTrigger><SelectContent className="rounded-xl"></SelectContent></Select></div>
                    <Button variant="ghost" className="h-10 px-6 rounded-xl font-black uppercase text-[10px] tracking-widest mt-4">RESET</Button>
                 </div>
              </div>
           </Card>

           {/* Categorized File Ledger (Small Length / Compact) */}
           <div className="space-y-4">
              {['BLUEPRINT', 'AGREEMENT', 'INVOICE', 'DELIVERABLE', 'SOURCE CODE', 'IMAGES', 'OTHER'].map(category => (
                <Card key={category} className="border-none glass-card overflow-hidden shadow-2xl rounded-[1.5rem]">
                   <header className="p-4 px-8 border-b border-border/20 bg-secondary/5 flex items-center justify-between group cursor-pointer hover:bg-secondary/10 transition-all">
                      <div className="flex items-center gap-4">
                         <div className="w-8 h-8 rounded-lg bg-background border border-border/50 flex items-center justify-center"><Folder className="w-4 h-4 text-primary opacity-60" /></div>
                         <div className="flex items-center gap-3">
                            <h3 className="text-xs font-black uppercase tracking-widest">{category}</h3>
                            <Badge variant="outline" className="text-[8px] font-black rounded-full h-5 px-2 bg-background border-primary/20 text-primary">
                               {MOCK_FILES.filter(f => f.category === category).length || 0}
                            </Badge>
                         </div>
                      </div>
                      <ChevronDown className="w-4 h-4 opacity-40" />
                   </header>
                   <CardContent className="p-0">
                      <Table className="text-[11px]">
                         <TableHeader className="bg-transparent border-none">
                            <TableRow className="hover:bg-transparent border-b border-border/10">
                               <TableHead className="pl-10 h-10 py-1 text-[8px] font-black text-muted-foreground/60 uppercase">FILENAME</TableHead>
                               <TableHead className="h-10 py-1 text-[8px] font-black text-muted-foreground/60 uppercase">TYPE</TableHead>
                               <TableHead className="h-10 py-1 text-[8px] font-black text-muted-foreground/60 uppercase">SIZE</TableHead>
                               <TableHead className="h-10 py-1 text-[8px] font-black text-muted-foreground/60 uppercase">VERSION</TableHead>
                               <TableHead className="h-10 py-1 text-[8px] font-black text-muted-foreground/60 uppercase">UPLOADED BY</TableHead>
                               <TableHead className="h-10 py-1 text-[8px] font-black text-muted-foreground/60 uppercase">UPLOADED ON</TableHead>
                               <TableHead className="h-10 py-1 text-[8px] font-black text-muted-foreground/60 uppercase">VISIBILITY / ACCESS</TableHead>
                               <TableHead className="h-10 py-1 text-right pr-10 text-[8px] font-black text-muted-foreground/60 uppercase">ACTIONS</TableHead>
                            </TableRow>
                         </TableHeader>
                         <TableBody>
                            {MOCK_FILES.filter(f => f.category === category).length === 0 ? (
                               <TableRow><TableCell colSpan={8} className="p-12 text-center text-[9px] font-black uppercase opacity-20">Registry section quiescent</TableCell></TableRow>
                            ) : MOCK_FILES.filter(f => f.category === category).map(file => (
                               <TableRow key={file.id} className="hover:bg-primary/[0.02] border-b border-border/10 last:border-0 transition-all group h-12">
                                  <TableCell className="pl-10">
                                     <div className="flex items-center gap-3">
                                        {file.type === 'PDF' ? <FileText className="w-4 h-4 text-destructive" /> : file.type === 'ZIP' ? <Box className="w-4 h-4 text-orange-500" /> : file.type === 'PNG' ? <ImageIcon className="w-4 h-4 text-blue-500" /> : <FileIcon className="w-4 h-4 text-primary" />}
                                        <p className="font-bold text-foreground group-hover:text-primary transition-colors truncate max-w-[200px]">{file.name}</p>
                                     </div>
                                  </TableCell>
                                  <TableCell className="text-[10px] font-black opacity-60 uppercase">{file.type}</TableCell>
                                  <TableCell className="text-[10px] font-bold opacity-60">{file.size}</TableCell>
                                  <TableCell><Badge variant="outline" className="text-[8px] bg-primary/5 text-primary border-primary/20 h-5 px-1.5 font-bold uppercase">{file.version}</Badge></TableCell>
                                  <TableCell>
                                     <div className="flex items-center gap-2.5">
                                        <Avatar className="h-6 w-6 border border-border/50 shadow-sm"><AvatarFallback className="text-[8px] font-black bg-primary/10 text-primary">{file.uploader.split(' ').map(n => n[0]).join('')}</AvatarFallback></Avatar>
                                        <span className="text-[10px] font-bold text-foreground/80">{file.uploader}</span>
                                     </div>
                                  </TableCell>
                                  <TableCell className="text-[10px] font-bold opacity-40">{file.date}</TableCell>
                                  <TableCell>
                                     <Badge variant="outline" className={cn(
                                       "text-[8px] font-black uppercase gap-1.5 px-3 h-6 border-none shadow-sm",
                                       file.visibility === 'CONFIDENTIAL' ? "bg-red-500/10 text-red-600" : 
                                       file.visibility === 'DEVELOPERS' ? "bg-cyan-500/10 text-cyan-600" : 
                                       file.visibility === 'FINANCE ONLY' ? "bg-orange-500/10 text-orange-600" : 
                                       "bg-green-500/10 text-green-600"
                                     )}>
                                        {file.visibility.includes('CONFIDENTIAL') || file.visibility.includes('ONLY') ? <Lock className="w-3 h-3" /> : <Users className="w-3 h-3" />}
                                        {file.visibility}
                                     </Badge>
                                  </TableCell>
                                  <TableCell className="text-right pr-10">
                                     <div className="flex justify-end gap-1.5">
                                        <Button variant="ghost" size="sm" className="h-8 px-3 rounded-lg gap-2 text-[9px] font-black uppercase hover:bg-primary hover:text-white transition-all"><Eye className="w-3.5 h-3.5" /> Preview</Button>
                                        <Button variant="ghost" size="sm" className="h-8 px-3 rounded-lg gap-2 text-[9px] font-black uppercase border border-border/50 hover:bg-secondary/50"><ArrowDownToLine className="w-3.5 h-3.5" /> Download</Button>
                                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg"><MoreVertical className="w-3.5 h-3.5 opacity-40" /></Button>
                                     </div>
                                  </TableCell>
                               </TableRow>
                            ))}
                         </TableBody>
                      </Table>
                   </CardContent>
                </Card>
              ))}
           </div>

           <footer className="pt-10 flex flex-col md:flex-row items-center justify-between gap-6 opacity-60">
              <p className="text-[10px] font-black uppercase text-muted-foreground">Showing 7 categories • 72 files total</p>
              <div className="flex items-center gap-10">
                 <div className="flex items-center gap-3"><span className="text-[10px] font-black uppercase text-muted-foreground">Rows per page:</span><Select defaultValue="10"><SelectTrigger className="h-9 w-20 rounded-xl bg-secondary/10 border-border/50 text-[10px] font-black"><SelectValue /></SelectTrigger><SelectContent className="rounded-xl"><SelectItem value="10">10</SelectItem><SelectItem value="25">25</SelectItem><SelectItem value="50">50</SelectItem></SelectContent></Select></div>
                 <div className="flex items-center gap-6"><p className="text-[10px] font-black uppercase text-muted-foreground">1 - 10 of 72</p><div className="flex gap-1.5"><Button variant="outline" size="icon" className="h-9 w-9 rounded-xl border-border/40 opacity-40" disabled><ChevronLeft className="w-4 h-4" /></Button><Button className="h-9 w-9 rounded-xl font-black text-xs shadow-xl">1</Button><Button variant="outline" size="icon" className="h-9 w-9 rounded-xl border-border/40"><ChevronRight className="w-4 h-4" /></Button></div></div>
              </div>
           </footer>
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
