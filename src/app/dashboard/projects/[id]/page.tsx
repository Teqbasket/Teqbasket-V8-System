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
import { usePresence } from '@/hooks/use-presence';

/**
 * APN Project Command Center - STABILIZED v27.0
 * 
 * Clinical 15-node mission hub architecture.
 * Matches exact high-fidelity designs for Overview, Timeline, and Tasks.
 * FIXED: handleFinalizeCompletion ReferenceError.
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
  
  const handleSaveTask = async () => {
    if (!user || !id) return;
    setIsProcessing('save');
    try {
      const result = await createTaskNode({ ...taskForm, projectId: id, clientId: project?.clientId });
      if (result.success) { 
        toast({ title: "Task Initialized" }); 
        setIsTaskDialogOpen(false); 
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
              
              {/* MISSION PROGRESS */}
              <Card className="border-none glass-card p-6 flex flex-col items-center text-center space-y-6 rounded-[2rem] lg:col-span-1 h-full shadow-2xl relative">
                <header className="w-full flex justify-between items-center px-2">
                   <div className="flex items-center gap-2">
                      <LayoutGrid className="w-4 h-4 text-primary" />
                      <h3 className="text-[10px] font-black uppercase tracking-widest">Mission Progress</h3>
                   </div>
                   <Link href="#" onClick={() => setActiveTab('timeline')} className="text-[9px] font-black uppercase text-primary hover:underline flex items-center gap-1">
                      Go to Timeline <ArrowRight className="w-3 h-3" />
                   </Link>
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
                        <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" /> 
                        ON TRACK
                     </span>
                     <div className="flex items-center gap-2">
                        <span className="text-[8px] font-black uppercase opacity-40">Visibility</span>
                        <Badge variant="success" className="text-[7px] h-5 px-2 bg-green-500 text-white border-none">PUBLIC</Badge>
                     </div>
                  </div>
                  
                  <div className="p-4 bg-primary/5 rounded-2xl border border-primary/10 text-left relative overflow-hidden group">
                     <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-green-500/10 flex items-center justify-center text-green-600">
                           <ShieldCheck className="w-5 h-5" />
                        </div>
                        <div>
                           <p className="text-[10px] font-black uppercase text-primary tracking-widest">Node Health: Stable</p>
                           <p className="text-[7px] font-black text-muted-foreground uppercase opacity-60">Explainable Performance Signals</p>
                        </div>
                        <div className="ml-auto bg-background/80 px-2 py-1 rounded-lg border border-border/50 text-center">
                           <p className="text-[6px] font-black uppercase opacity-40">Sync</p>
                           <p className="text-[8px] font-bold font-mono">{format(new Date(), 'HH:mm:ss')}</p>
                        </div>
                     </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 w-full pt-4">
                   <Button variant="ghost" className="flex flex-col gap-1 h-auto p-3 rounded-xl hover:bg-primary/5">
                      <Plus className="w-3.5 h-3.5 text-primary" />
                      <span className="text-[7px] font-black uppercase">Timeline Tasks</span>
                   </Button>
                   <Button variant="ghost" className="flex flex-col gap-1 h-auto p-3 rounded-xl hover:bg-primary/5">
                      <Plus className="w-3.5 h-3.5 text-primary" />
                      <span className="text-[7px] font-black uppercase">Blocker</span>
                   </Button>
                   <Button variant="ghost" className="flex flex-col gap-1 h-auto p-3 rounded-xl hover:bg-primary/5">
                      <Plus className="w-3.5 h-3.5 text-primary" />
                      <span className="text-[7px] font-black uppercase">Team</span>
                   </Button>
                </div>
              </Card>

              {/* UPCOMING MILESTONES */}
              <Card className="border-none glass-card p-6 flex flex-col rounded-[2rem] lg:col-span-1 h-full shadow-2xl">
                <header className="w-full flex justify-between items-center mb-10">
                   <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-primary" />
                      <h3 className="text-[10px] font-black uppercase tracking-widest">Upcoming Milestones</h3>
                   </div>
                   <Link href="#" onClick={() => setActiveTab('timeline')} className="text-[9px] font-black uppercase text-primary hover:underline flex items-center gap-1">
                      View Timeline <ArrowRight className="w-3 h-3" />
                   </Link>
                </header>
                
                <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6">
                   <div className="w-24 h-24 bg-primary/5 rounded-[2rem] flex items-center justify-center border-2 border-dashed border-primary/10">
                      <Mountain className="w-10 h-10 text-primary opacity-20" />
                   </div>
                   <div className="space-y-2">
                      <h4 className="text-sm font-black uppercase">No milestones added yet.</h4>
                      <p className="text-[10px] font-medium text-muted-foreground leading-relaxed max-w-[200px]">Add a milestone to define key delivery checkpoints for this project.</p>
                   </div>
                   <Button onClick={() => setActiveTab('timeline')} className="h-10 px-8 rounded-xl bg-primary text-white font-black uppercase text-[10px] shadow-xl">+ ADD MILESTONE</Button>
                </div>
              </Card>

              {/* CAPITAL / FINANCE STATUS */}
              <Card className="border-none glass-card p-6 flex flex-col rounded-[2rem] h-full shadow-2xl">
                 <header className="w-full flex justify-between items-center mb-8">
                   <div className="flex items-center gap-2">
                      <DollarSign className="w-4 h-4 text-primary" />
                      <h3 className="text-[10px] font-black uppercase tracking-widest">Capital / Finance Status</h3>
                   </div>
                   <Link href="#" onClick={() => setActiveTab('finance')} className="text-[9px] font-black uppercase text-primary hover:underline flex items-center gap-1">
                      Go to Finance <ArrowRight className="w-3 h-3" />
                   </Link>
                </header>
                <div className="space-y-8 flex-1 flex flex-col justify-center">
                   <div className="flex justify-between items-end">
                      <span className="text-[9px] font-black uppercase opacity-40">Settled Ratio</span>
                      <span className="text-xl font-black">0%</span>
                   </div>
                   <Progress value={0} className="h-1.5" />
                   <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 bg-secondary/5 rounded-2xl border border-border/50">
                         <p className="text-[8px] font-black uppercase opacity-40">Billed</p>
                         <p className="text-lg font-black">${projectInvoices.reduce((acc, i) => acc + (i.total || 0), 0).toLocaleString()}</p>
                      </div>
                      <div className="p-4 bg-primary/5 rounded-2xl border border-primary/20">
                         <p className="text-[8px] font-black text-green-600 uppercase">Paid</p>
                         <p className="text-lg font-black text-green-600">${projectInvoices.reduce((acc, i) => acc + (i.amountPaid || 0), 0).toLocaleString()}</p>
                      </div>
                   </div>
                </div>
              </Card>

              {/* DEVOPS HEALTH */}
              <Card className="border-none glass-card p-6 flex flex-col rounded-[2rem] h-full shadow-2xl">
                 <header className="w-full flex justify-between items-center mb-8">
                   <div className="flex items-center gap-2">
                      <Globe className="w-4 h-4 text-primary" />
                      <h3 className="text-[10px] font-black uppercase tracking-widest">DevOps Health</h3>
                   </div>
                   <Link href="#" onClick={() => setActiveTab('devops')} className="text-[9px] font-black uppercase text-primary hover:underline flex items-center gap-1">
                      Go to DevOps <ArrowRight className="w-3 h-3" />
                   </Link>
                </header>
                <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6">
                   <div className="w-20 h-20 bg-secondary/5 rounded-2xl flex items-center justify-center border border-border/50">
                      <HardDrive className="w-8 h-8 text-primary/20" />
                   </div>
                   <div className="space-y-2">
                      <h4 className="text-sm font-black uppercase">No infrastructure noded yet.</h4>
                      <p className="text-[10px] font-medium text-muted-foreground leading-relaxed max-w-[200px]">Add infrastructure nodes to monitor health and deployments.</p>
                   </div>
                </div>
              </Card>

              {/* ARTIFACT REGISTRY */}
              <Card className="border-none glass-card p-6 flex flex-col rounded-[2rem] h-full shadow-2xl">
                 <header className="w-full flex justify-between items-center mb-8">
                   <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-primary" />
                      <h3 className="text-[10px] font-black uppercase tracking-widest">Artifact Registry</h3>
                   </div>
                   <Link href="#" onClick={() => setActiveTab('files')} className="text-[9px] font-black uppercase text-primary hover:underline flex items-center gap-1">
                      Go to Files <ArrowRight className="w-3 h-3" />
                   </Link>
                </header>
                <div className="space-y-3 flex-1 overflow-y-auto max-h-[220px] custom-scrollbar pr-1">
                   {documents.slice(0, 4).map(doc => (
                     <div key={doc.id} className="flex items-center justify-between p-4 bg-secondary/5 rounded-2xl border border-transparent hover:border-primary/20 group transition-all">
                        <div className="flex items-center gap-4 min-w-0">
                           <FileIcon className="w-5 h-5 text-primary opacity-40 shrink-0" />
                           <p className="text-[10px] font-bold uppercase truncate">{doc.title}</p>
                        </div>
                        <Download className="w-3.5 h-3.5 opacity-0 group-hover:opacity-40" />
                     </div>
                   ))}
                   {documents.length === 0 && (
                      <div className="space-y-2 p-3 bg-secondary/10 rounded-2xl border border-border/50 h-full flex flex-col items-center justify-center">
                         <div className="p-3 bg-background border rounded-xl"><FileText className="w-4 h-4 text-primary/20" /></div>
                         <p className="text-[8px] font-black uppercase opacity-20 italic">No artifacts stabilized</p>
                      </div>
                   )}
                </div>
              </Card>

              {/* ACTIVATION READINESS */}
              <Card className="border-none glass-card p-6 flex flex-col rounded-[2rem] h-full shadow-2xl">
                 <header className="w-full flex justify-between items-center mb-8">
                   <div className="flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-primary" />
                      <h3 className="text-[10px] font-black uppercase tracking-widest">Activation Readiness</h3>
                   </div>
                   <Link href="#" onClick={() => setActiveTab('completion')} className="text-[9px] font-black uppercase text-primary hover:underline flex items-center gap-1">
                      Go to Completion <ArrowRight className="w-3 h-3" />
                   </Link>
                </header>
                <div className="space-y-2 flex-1">
                   {Object.entries(project.onboardingChecklist || {}).map(([key, val]) => (
                     <div key={key} className="flex items-center justify-between p-3.5 rounded-xl bg-secondary/5 border border-transparent hover:bg-background transition-all group">
                        <div className="flex items-center gap-3">
                           <Checkbox checked={val === 'COMPLETED'} />
                           <span className="text-[10px] font-black uppercase tracking-tighter opacity-60 group-hover:opacity-100">{key.replace(/_/g, ' ')}</span>
                        </div>
                        <Info className="w-3.5 h-3.5 opacity-20" />
                     </div>
                   ))}
                </div>
              </Card>

              {/* TASKS SUMMARY */}
              <Card className="border-none glass-card p-6 flex flex-col rounded-[2rem] h-full shadow-2xl">
                 <header className="w-full flex justify-between items-center mb-8">
                   <div className="flex items-center gap-2">
                      <ListTodo className="w-4 h-4 text-primary" />
                      <h3 className="text-[10px] font-black uppercase tracking-widest">Tasks Summary</h3>
                   </div>
                   <Link href="#" onClick={() => setActiveTab('tasks')} className="text-[9px] font-black uppercase text-primary hover:underline flex items-center gap-1">
                      Go to Tasks <ArrowRight className="w-3 h-3" />
                   </Link>
                </header>
                <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6">
                   <div className={cn("w-16 h-16 rounded-2xl flex items-center justify-center border", tasks.length > 0 ? "bg-primary/10 border-primary/20" : "bg-primary/5 border-primary/10")}>
                      <ClipboardList className={cn("w-7 h-7", tasks.length > 0 ? "text-primary" : "text-primary/40")} />
                   </div>
                   <div className="space-y-2">
                      <h4 className="text-sm font-black uppercase">{tasks.length} Combined Tasks</h4>
                      <p className="text-[10px] font-medium text-muted-foreground leading-relaxed max-w-[200px]">{tasks.filter(t => t.status === 'DONE').length} stabilized as complete.</p>
                   </div>
                   <Button onClick={() => setIsTaskDialogOpen(true)} variant="outline" className="h-10 px-8 rounded-xl font-black uppercase text-[10px] border-border/50">+ ADD TASK</Button>
                </div>
              </Card>

              {/* CASES SUMMARY */}
              <Card className="border-none glass-card p-6 flex flex-col rounded-[2rem] h-full shadow-2xl">
                 <header className="w-full flex justify-between items-center mb-8">
                   <div className="flex items-center gap-2">
                      <Briefcase className="w-4 h-4 text-primary" />
                      <h3 className="text-[10px] font-black uppercase tracking-widest">Cases Summary</h3>
                   </div>
                   <Link href="#" onClick={() => setActiveTab('cases')} className="text-[9px] font-black uppercase text-primary hover:underline flex items-center gap-1">
                      Go to Cases <ArrowRight className="w-3 h-3" />
                   </Link>
                </header>
                <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6">
                   <div className={cn("w-16 h-16 rounded-2xl flex items-center justify-center border", cases.length > 0 ? "bg-primary/10 border-primary/20" : "bg-secondary/5 border-border/50")}>
                      <FileSearch className={cn("w-7 h-7", cases.length > 0 ? "text-primary" : "text-primary/20")} />
                   </div>
                   <div className="space-y-2">
                      <h4 className="text-sm font-black uppercase">{cases.length} Discovery Incidents</h4>
                      <p className="text-[10px] font-medium text-muted-foreground leading-relaxed max-w-[200px]">Tracking bugs, updates, and requests.</p>
                   </div>
                   <Button onClick={() => setActiveTab('cases')} variant="outline" className="h-10 px-8 rounded-xl font-black uppercase text-[10px] border-border/50">+ ADD CASE</Button>
                </div>
              </Card>

              {/* TEAM SUMMARY */}
              <Card className="border-none glass-card p-6 flex flex-col rounded-[2rem] h-full shadow-2xl">
                 <header className="w-full flex justify-between items-center mb-8">
                   <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-primary" />
                      <h3 className="text-[10px] font-black uppercase tracking-widest">Team Summary</h3>
                   </div>
                   <Link href="#" onClick={() => setActiveTab('team')} className="text-[9px] font-black uppercase text-primary hover:underline flex items-center gap-1">
                      Go to Team <ArrowRight className="w-3 h-3" />
                   </Link>
                </header>
                <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6">
                   <div className="flex -space-x-4">
                      {projectMembers.slice(0, 5).map(m => (
                        <Avatar key={m.id} className="h-12 w-12 border-4 border-background shadow-xl">
                          <AvatarImage src={normalizeStorageUrl(m.photoURL)} />
                          <AvatarFallback className="font-black bg-primary/10 text-primary">{m.name?.charAt(0)}</AvatarFallback>
                        </Avatar>
                      ))}
                      {projectMembers.length === 0 && (
                        <div className="w-16 h-16 bg-primary/5 rounded-full flex items-center justify-center border border-primary/20">
                          <Users className="w-7 h-7 text-primary/20" />
                        </div>
                      )}
                   </div>
                   <div className="space-y-2">
                      <h4 className="text-sm font-black uppercase">{projectMembers.length} Personnel Assigned</h4>
                      <p className="text-[10px] font-medium text-muted-foreground leading-relaxed max-w-[200px]">Assigned team for technical execution.</p>
                   </div>
                   <Button onClick={() => setActiveTab('team')} variant="outline" className="h-10 px-8 rounded-xl font-black uppercase text-[10px] border-border/50">+ TEAM MEMBER</Button>
                </div>
              </Card>

              {/* LICENSES */}
              <Card className="border-none glass-card p-6 flex flex-col rounded-[2rem] h-full shadow-2xl">
                 <header className="w-full flex justify-between items-center mb-8">
                   <div className="flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-primary" />
                      <h3 className="text-[10px] font-black uppercase tracking-widest">Licenses</h3>
                   </div>
                   <Link href="#" onClick={() => setActiveTab('blueprint')} className="text-[9px] font-black uppercase text-primary hover:underline flex items-center gap-1">
                      Go to Blueprint <ArrowRight className="w-3 h-3" />
                   </Link>
                </header>
                <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6">
                   <div className="w-16 h-16 bg-secondary/5 rounded-2xl flex items-center justify-center border border-border/50">
                      <BadgeCheck className="w-7 h-7 text-primary/20" />
                   </div>
                   <div className="space-y-2">
                      <h4 className="text-sm font-black uppercase">{project.requiresLicense ? 'Entitlement Required' : 'Public Mesh'}</h4>
                      <p className="text-[10px] font-medium text-muted-foreground leading-relaxed max-w-[200px]">License models and entitlement telemetry.</p>
                   </div>
                </div>
              </Card>

              {/* RECENT ACTIVITY */}
              <Card className="border-none glass-card p-6 flex flex-col rounded-[2rem] h-full shadow-2xl">
                 <header className="w-full flex justify-between items-center mb-8">
                   <div className="flex items-center gap-2">
                      <HistoryIcon className="w-4 h-4 text-primary" />
                      <h3 className="text-[10px] font-black uppercase tracking-widest">Recent Activity</h3>
                   </div>
                   <Link href="#" onClick={() => setActiveTab('activity')} className="text-[9px] font-black uppercase text-primary hover:underline flex items-center gap-1">
                      View All <ArrowRight className="w-3 h-3" />
                   </Link>
                </header>
                <div className="flex-1 overflow-hidden">
                   <ActivityPanel userId={id} isStaff={isStaffMember} />
                </div>
              </Card>

           </div>
        </TabsContent>

        <TabsContent value="timeline" className="animate-fade-in-up space-y-12">
          {/* PROJECT LIFECYCLE STEPPER - 14 NODE MESH */}
          <Card className="border-none glass-card p-10 overflow-x-auto no-scrollbar rounded-[3rem] shadow-2xl">
             <div className="min-w-[1200px] space-y-10">
                <div className="flex justify-between items-center px-4">
                   <h3 className="text-xl font-black uppercase tracking-tight font-headline">Project Lifecycle</h3>
                   <div className="flex gap-8 text-[9px] font-black uppercase tracking-widest text-muted-foreground">
                      <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full border-2 border-primary" /> Current</div>
                      <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-primary/20" /> Upcoming</div>
                      <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-green-500" /> Completed</div>
                   </div>
                </div>

                <div className="relative flex justify-between items-center px-10 py-6">
                   <div className="absolute left-10 right-10 h-0.5 bg-border/40 top-1/2 -translate-y-1/2 z-0" />
                   {[
                     'PLANNING', 'APPROVED', 'TEAM_ASSIGNMENT', 'READINESS', 'ACTIVE', 
                     'DEVELOPMENT', 'TESTING', 'CLIENT_REVIEW', 'COMPLETED', 'DOCUMENTS', 
                     'PORTFOLIO_DRAFT', 'REVIEW_REQUEST', 'MONITORING', 'MAINTENANCE'
                   ].map((stepLabel, idx) => {
                     const isCurrent = project.status === stepLabel;
                     const stepIndex = [
                       'PLANNING', 'APPROVED', 'TEAM_ASSIGNMENT', 'READINESS', 'ACTIVE', 
                       'DEVELOPMENT', 'TESTING', 'CLIENT_REVIEW', 'COMPLETED', 'DOCUMENTS', 
                       'PORTFOLIO_DRAFT', 'REVIEW_REQUEST', 'MONITORING', 'MAINTENANCE'
                     ].indexOf(project.status);
                     const isPassed = idx < stepIndex;
                     
                     return (
                       <div key={stepLabel} className="relative z-10 flex flex-col items-center gap-4 group">
                          <div className={cn(
                            "w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all duration-700",
                            isCurrent ? "bg-primary border-primary scale-125 shadow-xl shadow-primary/30" : 
                            isPassed ? "bg-green-500 border-green-500" : "bg-background border-border/60"
                          )}>
                             {isPassed ? <Check className="w-4 h-4 text-white" /> : <div className={cn("w-2 h-2 rounded-full", isCurrent ? "bg-white animate-pulse" : "bg-border/40")} />}
                          </div>
                          <span className={cn(
                            "text-[8px] font-black uppercase tracking-widest text-center max-w-[80px] leading-tight transition-colors",
                            isCurrent ? "text-primary" : "text-muted-foreground opacity-60 group-hover:opacity-100"
                          )}>
                             {stepLabel.replace(/_/g, ' ')}
                          </span>
                       </div>
                     );
                   })}
                </div>
             </div>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
             {/* TEMPORAL STATUS RIBBON */}
             <div className="lg:col-span-3 grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: 'Start Date', val: project.startDate, icon: Calendar },
                  { label: 'Target Date', val: project.targetDate, icon: Flag, color: 'text-primary' },
                  { label: 'Completion', val: project.actualCompletionDate, icon: CheckCircle2, color: 'text-green-500' },
                  { label: 'Next Milestone', val: 'Discovery Sync', icon: Workflow, color: 'text-accent' }
                ].map((stat, i) => (
                  <Card key={i} className="border-none glass-card p-6 rounded-2xl flex items-center gap-4">
                     <div className="w-10 h-10 bg-primary/5 rounded-xl flex items-center justify-center border border-primary/10">
                        <stat.icon className={cn("w-5 h-5", stat.color || "text-primary")} />
                     </div>
                     <div>
                        <p className="text-[8px] font-black uppercase text-muted-foreground opacity-60 tracking-widest">{stat.label}</p>
                        <p className="text-xs font-bold">{typeof stat.val === 'string' ? stat.val : (stat.val ? format(resolveDate(stat.val)!, 'MMM dd, yyyy') : '---')}</p>
                     </div>
                  </Card>
                ))}
             </div>

             <div className="lg:col-span-1">
                <Button className="w-full h-full min-h-[80px] rounded-2xl gap-3 font-black uppercase text-xs tracking-widest bg-primary text-white shadow-2xl">
                   <Plus className="w-5 h-5" /> Add Milestone
                </Button>
             </div>

             {/* MILESTONES & EVENTS MESH */}
             <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-8">
                <Card className="border-none glass-card rounded-[3rem] overflow-hidden">
                   <CardHeader className="p-10 pb-4 border-b border-border/10 bg-secondary/5 flex flex-row items-center justify-between">
                      <div className="flex items-center gap-3">
                         <Calendar className="w-6 h-6 text-primary" />
                         <CardTitle className="text-xl font-black uppercase">Milestones Schedule</CardTitle>
                      </div>
                      <button className="p-2 rounded-xl hover:bg-primary/10 text-primary transition-all"><Edit3 className="w-4 h-4" /></button>
                   </CardHeader>
                   <CardContent className="p-0 flex flex-col items-center justify-center min-h-[400px] text-center space-y-6">
                      <div className="w-24 h-24 bg-primary/5 rounded-[2.5rem] flex items-center justify-center border-2 border-dashed border-primary/10 shadow-inner">
                         <Calendar className="w-10 h-10 text-primary opacity-20" />
                      </div>
                      <div className="space-y-2">
                         <p className="text-lg font-black uppercase">No Milestones Initiated</p>
                         <p className="text-xs font-medium text-muted-foreground max-w-xs mx-auto">Establish key delivery checkpoints to track mission velocity.</p>
                      </div>
                      <Button variant="outline" className="rounded-xl h-10 px-8 font-black uppercase text-[10px]">+ INITIALIZE MILESTONE</Button>
                   </CardContent>
                </Card>

                <Card className="border-none glass-card rounded-[3rem] overflow-hidden">
                   <CardHeader className="p-10 pb-4 border-b border-border/10 bg-secondary/5">
                      <div className="flex items-center gap-3">
                         <Activity className="w-6 h-6 text-primary" />
                         <CardTitle className="text-xl font-black uppercase">Timeline Events</CardTitle>
                      </div>
                   </CardHeader>
                   <CardContent className="p-0 flex flex-col items-center justify-center min-h-[400px] text-center space-y-6">
                      <div className="w-24 h-24 bg-secondary/10 rounded-[2.5rem] flex items-center justify-center">
                         <MessageSquare className="w-10 h-10 text-primary opacity-20" />
                      </div>
                      <p className="text-[10px] font-black uppercase text-muted-foreground opacity-40 tracking-widest">No sequential events recorded</p>
                   </CardContent>
                </Card>
             </div>

             {/* DEADLINE REMINDER SCHEDULE */}
             <div className="lg:col-span-1 space-y-8">
                <Card className="border-none glass-card p-10 space-y-8 rounded-[3rem] shadow-2xl">
                   <h3 className="text-sm font-black uppercase tracking-[0.25em] text-primary flex items-center gap-2">
                      <Bell className="w-4 h-4" /> Reminders Schedule
                   </h3>
                   <div className="space-y-6">
                      {[14, 7, 3, 1].map(days => (
                        <div key={days} className="flex items-center justify-between p-4 bg-secondary/5 rounded-2xl border border-transparent hover:border-primary/20 transition-all group">
                           <div className="flex items-center gap-4">
                              <div className="w-8 h-8 rounded-lg bg-background border border-border/50 flex items-center justify-center text-[10px] font-black">{days}d</div>
                              <span className="text-[10px] font-bold text-muted-foreground uppercase">{days} Day Notification</span>
                           </div>
                           <Badge variant="outline" className="text-[7px] font-black opacity-30 group-hover:opacity-100">CONFIGURABLE</Badge>
                        </div>
                      ))}
                      <div className="flex items-center justify-between p-4 bg-primary/5 rounded-2xl border border-primary/20">
                         <div className="flex items-center gap-4">
                            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-[10px] font-black text-white">0d</div>
                            <span className="text-[10px] font-black text-primary uppercase">DUE DATE ALERT</span>
                         </div>
                         <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                      </div>
                      <div className="flex items-center justify-between p-4 bg-destructive/5 rounded-2xl border border-destructive/10">
                         <div className="flex items-center gap-4">
                            <div className="w-8 h-8 rounded-lg bg-destructive flex items-center justify-center text-[10px] font-black text-white">!</div>
                            <span className="text-[10px] font-black text-destructive uppercase">OVERDUE NOTICE</span>
                         </div>
                         <AlertCircle className="w-4 h-4 text-destructive animate-bounce" />
                      </div>
                   </div>
                   <div className="pt-6 border-t border-border/10 flex gap-4">
                      <Info className="w-4 h-4 text-primary shrink-0" />
                      <p className="text-[9px] font-bold text-muted-foreground uppercase leading-relaxed">Reminders start after a target date is forensicially stabilized.</p>
                   </div>
                </Card>
             </div>
          </div>
        </TabsContent>

        <TabsContent value="tasks" className="animate-fade-in-up mt-0 space-y-8">
           <div className="flex flex-col xl:flex-row gap-8">
              {/* Main Task Mesh */}
              <div className="flex-1 space-y-10">
                 <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="space-y-1">
                       <h2 className="text-3xl font-black tracking-tight uppercase font-headline">Task Management</h2>
                       <p className="text-sm font-medium text-muted-foreground">Plan, assign, and track technical deliverables in real-time.</p>
                    </div>
                    <div className="flex bg-secondary/20 p-1.5 rounded-2xl border border-border/50 shadow-inner">
                       <button onClick={() => setViewMode('BOARD')} className={cn("px-6 py-2 rounded-xl text-[10px] font-black uppercase transition-all", viewMode === 'BOARD' ? "bg-primary text-white shadow-lg" : "text-muted-foreground hover:bg-secondary/50")}>Board</button>
                       <button onClick={() => setViewMode('LIST')} className={cn("px-6 py-2 rounded-xl text-[10px] font-black uppercase transition-all", viewMode === 'LIST' ? "bg-primary text-white shadow-lg" : "text-muted-foreground hover:bg-secondary/50")}>List</button>
                    </div>
                 </div>

                 {/* Status Telemetry Ribbon */}
                 <div className="flex overflow-x-auto no-scrollbar gap-4 pb-2">
                    {TASK_STATUS_OPTIONS.map(status => (
                       <Card key={status} className="border-none glass-card p-5 min-w-[140px] flex flex-col gap-2 shrink-0 group hover:border-primary/40 transition-all">
                          <p className="text-[8px] font-black uppercase text-muted-foreground tracking-[0.2em]">{status.replace(/_/g, ' ')}</p>
                          <div className="flex items-center justify-between mt-auto">
                             <span className="text-3xl font-black tracking-tighter">{tasks.filter(t => t.status === status).length}</span>
                             <div className={cn("w-1.5 h-1.5 rounded-full shadow-[0_0_10px_rgba(0,0,0,0.1)]", 
                               status === 'DONE' ? "bg-green-500" : status === 'IN_PROGRESS' ? "bg-primary animate-pulse" : "bg-border"
                             )} />
                          </div>
                       </Card>
                    ))}
                 </div>

                 {/* ADVANCED FILTRATION HUB */}
                 <Card className="border-none glass-card p-6">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                       <div className="relative">
                          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground opacity-40" />
                          <Input placeholder="Search task mesh..." className="pl-12 h-11 rounded-xl bg-background shadow-inner" value={taskSearchQuery} onChange={e => setTaskSearchQuery(e.target.value)} />
                       </div>
                       <Select value={taskStatusFilter} onValueChange={setTaskStatusFilter}>
                          <SelectTrigger className="h-11 rounded-xl"><SelectValue placeholder="All Statuses" /></SelectTrigger>
                          <SelectContent className="rounded-xl">
                             <SelectItem value="ALL">ALL STATUSES</SelectItem>
                             {TASK_STATUS_OPTIONS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                          </SelectContent>
                       </Select>
                       <Select>
                          <SelectTrigger className="h-11 rounded-xl"><SelectValue placeholder="All Priorities" /></SelectTrigger>
                          <SelectContent className="rounded-xl">
                             <SelectItem value="ALL">ALL PRIORITIES</SelectItem>
                             <SelectItem value="LOW">LOW</SelectItem><SelectItem value="NORMAL">NORMAL</SelectItem><SelectItem value="HIGH">HIGH</SelectItem><SelectItem value="URGENT">URGENT</SelectItem><SelectItem value="CRITICAL">CRITICAL</SelectItem>
                          </SelectContent>
                       </Select>
                       <Select>
                          <SelectTrigger className="h-11 rounded-xl"><SelectValue placeholder="All Assignees" /></SelectTrigger>
                          <SelectContent className="rounded-xl">
                             <SelectItem value="ALL">ALL PERSONNEL</SelectItem>
                             {projectMembers.map((m: any) => <SelectItem key={m.uid} value={m.uid}>{m.name.toUpperCase()}</SelectItem>)}
                          </SelectContent>
                       </Select>
                    </div>
                 </Card>

                 {/* REGISTRY VIEWPORT */}
                 <div className="min-h-[400px]">
                    {tasks.length === 0 ? (
                       <div className="py-24 text-center space-y-8 animate-fade-in-up border-2 border-dashed border-border/30 rounded-[3rem]">
                          <div className="w-24 h-24 bg-primary/5 rounded-[2.5rem] flex items-center justify-center border-2 border-dashed border-primary/10 mx-auto group">
                             <ClipboardList className="w-10 h-10 text-primary opacity-20 group-hover:scale-110 transition-transform" />
                          </div>
                          <div className="space-y-2">
                             <h4 className="text-xl font-black uppercase">Mission registry empty</h4>
                             <p className="text-sm font-medium text-muted-foreground max-w-xs mx-auto opacity-60">No task nodes resolved for this production mission.</p>
                          </div>
                          <Button onClick={() => setIsTaskDialogOpen(true)} className="h-12 px-12 rounded-2xl shadow-3xl bg-primary text-white font-black uppercase text-[10px] tracking-widest">+ INITIALIZE TASK NODE</Button>
                       </div>
                    ) : (
                      <div className="grid grid-cols-1 gap-4">
                        {tasks.filter(t => taskStatusFilter === 'ALL' || t.status === taskStatusFilter).map(task => (
                           <Card key={task.id} className="border-none glass-card group hover:scale-[1.005] transition-all duration-300 border-l-4 border-transparent hover:border-primary/40">
                              <CardContent className="p-6 flex flex-col md:flex-row items-center justify-between gap-8">
                                 <div className="flex items-center gap-6 flex-1 min-w-0">
                                    <div className="w-12 h-12 rounded-2xl bg-secondary/10 flex items-center justify-center border border-border/50 group-hover:scale-110 transition-transform shadow-inner shrink-0">
                                       <TargetIcon className="w-6 h-6 text-primary/40" />
                                    </div>
                                    <div className="min-w-0">
                                       <div className="flex items-center gap-3">
                                          <p className="font-black text-base uppercase truncate leading-none">{task.title}</p>
                                          <Badge variant="outline" className="font-mono text-[7px] opacity-40 uppercase">{task.displayId}</Badge>
                                       </div>
                                       <p className="text-[10px] font-medium text-muted-foreground line-clamp-1 mt-2 opacity-60">{task.description}</p>
                                    </div>
                                 </div>
                                 <div className="flex items-center gap-10 shrink-0">
                                    <div className="flex -space-x-3 overflow-hidden">
                                       {task.assignees?.map((uid: string) => {
                                          const member = staffMembers.find((s: any) => s.uid === uid);
                                          return <Avatar key={uid} className="h-9 w-9 border-2 border-background shadow-lg"><AvatarFallback className="text-[8px] font-black">{member?.name?.charAt(0)}</AvatarFallback></Avatar>
                                       })}
                                    </div>
                                    <StatusIndicator status={task.status} label={task.status} />
                                    <ChevronRight className="w-5 h-5 text-muted-foreground/30 group-hover:translate-x-1.5 transition-all" />
                                 </div>
                              </CardContent>
                           </Card>
                        ))}
                      </div>
                    )}
                 </div>
              </div>

              {/* SIDE-RAIL COMMAND MESH */}
              <aside className="w-full xl:w-[380px] space-y-8 shrink-0">
                 
                 {/* TIME TRACKING HUD */}
                 <Card className="border-none glass-card p-8 space-y-10 rounded-[3rem] shadow-3xl bg-primary/[0.02] border-primary/10">
                    <div className="flex justify-between items-center">
                       <h3 className="text-xs font-black uppercase tracking-[0.3em] text-primary flex items-center gap-2">
                          <Timer className="w-4 h-4" /> Live Tracking
                       </h3>
                       <div className="flex items-center gap-2 px-3 py-1 bg-green-500/10 rounded-full border border-green-500/20">
                          <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                          <span className="text-[8px] font-black text-green-700 uppercase tracking-widest">Mesh Active</span>
                       </div>
                    </div>

                    <div className="text-center py-4">
                       <p className="text-7xl font-black tracking-tighter text-gradient leading-none">00:00</p>
                       <p className="text-[10px] font-black uppercase text-muted-foreground tracking-[0.4em] mt-6">Temporal Node Offset</p>
                    </div>

                    <div className="grid grid-cols-1 gap-4">
                       <Button className="h-16 rounded-[1.8rem] gap-4 bg-primary text-white shadow-2xl group relative overflow-hidden transition-all duration-700">
                          <div className="absolute inset-0 bg-white/10 -translate-x-full group-hover:translate-x-0 transition-transform duration-700" />
                          <Play className="w-6 h-6 fill-current relative z-10" />
                          <span className="text-xs font-black uppercase tracking-[0.2em] relative z-10">START TRACKING MESH</span>
                       </Button>
                       <div className="grid grid-cols-2 gap-3">
                          <Button variant="outline" className="h-14 rounded-2xl border-border/50 gap-2 font-black uppercase text-[10px] tracking-widest"><Pause className="w-4 h-4" /> Pause</Button>
                          <Button variant="outline" className="h-14 rounded-2xl border-border/50 gap-2 font-black uppercase text-[10px] tracking-widest text-destructive hover:bg-destructive/5"><StopCircle className="w-4 h-4" /> Terminate</Button>
                       </div>
                    </div>

                    <div className="p-6 bg-secondary/5 rounded-[2rem] border border-border/40 space-y-4">
                       <div className="flex justify-between items-center border-b border-border/20 pb-3">
                          <span className="text-[10px] font-black uppercase tracking-widest text-primary opacity-60">Status</span>
                          <StatusIndicator status="IDLE" label="STABILIZED" />
                       </div>
                       <div className="flex justify-between items-center">
                          <span className="text-[10px] font-black uppercase tracking-widest text-primary opacity-60">Identity</span>
                          <span className="text-[10px] font-bold uppercase">{profile?.displayName?.split(' ')[0] || 'ORCHESTRATOR'}</span>
                       </div>
                    </div>
                 </Card>

                 {/* TIME CORRECTIONS HUB */}
                 <Card className="border-none glass-card p-8 space-y-6 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none"><Lock className="w-24 h-24" /></div>
                    <div className="space-y-1 relative z-10">
                       <h4 className="text-[10px] font-black uppercase tracking-widest text-primary">Time Corrections</h4>
                       <p className="text-sm font-black uppercase tracking-tighter">Manual Override mesh</p>
                    </div>
                    <div className="p-10 bg-secondary/10 rounded-[2.5rem] flex flex-col items-center justify-center text-center gap-6 border border-border/40 relative z-10">
                       <Lock className="w-8 h-8 text-primary opacity-20" />
                       <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60">Restricted Access Node</p>
                       <Button variant="outline" size="sm" className="rounded-xl px-8 h-10 font-black text-[9px] uppercase border-primary/20 text-primary">Request Correction</Button>
                    </div>
                 </Card>

                 {/* AUDIT & REVIEW HUB */}
                 <div className="space-y-4">
                    {[
                       { label: 'Audit History', icon: HistoryIcon, count: 0, desc: 'Temporal Node Logs' },
                       { label: 'Quality Review', icon: ShieldCheck, count: 0, desc: 'Approval Queue' }
                    ].map((hub, i) => (
                      <Card key={i} className="border-none glass-card p-6 flex items-center justify-between group hover:border-primary/20 transition-all cursor-pointer">
                         <div className="flex items-center gap-5">
                            <div className="w-10 h-10 rounded-xl bg-secondary/10 flex items-center justify-center"><hub.icon className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" /></div>
                            <div>
                               <p className="text-[10px] font-black uppercase tracking-widest leading-none">{hub.label}</p>
                               <p className="text-[8px] font-bold text-muted-foreground uppercase opacity-40 mt-1.5">{hub.desc}</p>
                            </div>
                         </div>
                         <div className="w-8 h-8 rounded-lg bg-background border flex items-center justify-center text-xs font-black text-muted-foreground group-hover:text-primary transition-all shadow-inner">{hub.count}</div>
                      </Card>
                    ))}
                 </div>
              </aside>
           </div>

           {/* TASK DETAILS & FLOW REFERENCE */}
           <section className="pt-24 space-y-16">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
                 <div className="space-y-8">
                    <h3 className="text-2xl font-black uppercase tracking-tight flex items-center gap-4 font-headline">
                       <Layers className="w-7 h-7 text-primary" /> Task Blueprint Registry
                    </h3>
                    <div className="grid grid-cols-2 gap-4">
                       {[
                         'Entry ID', 'Title Node', 'Description', 'Assignees Mesh', 'Temporal Start', 'Due Terminus',
                         'Priority Level', 'Active Status', 'Estimated Effort', 'Tracked Reality', 'Checklist Mesh',
                         'Artifact Registry', 'Internal Narrative', 'Submission Brief', 'Reviewed By', 'Review Decision'
                       ].map((field, i) => (
                         <div key={i} className="flex items-center gap-4 p-5 bg-secondary/10 rounded-2xl border border-transparent hover:border-primary/20 transition-all group">
                            <div className="w-8 h-8 rounded-lg bg-background border border-border/50 flex items-center justify-center text-[10px] font-black text-muted-foreground group-hover:text-primary transition-all shadow-inner">{i+1}</div>
                            <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground group-hover:text-foreground transition-colors">{field}</span>
                         </div>
                       ))}
                    </div>
                 </div>

                 <div className="space-y-8">
                    <h3 className="text-2xl font-black uppercase tracking-tight flex items-center gap-4 font-headline">
                       <Zap className="w-7 h-7 text-primary" /> Task Flow at a Glance
                    </h3>
                    <div className="p-10 bg-[#051426] rounded-[3rem] border border-primary/20 space-y-12 shadow-3xl relative overflow-hidden group">
                       <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none group-hover:rotate-12 transition-transform duration-700"><Rocket className="w-48 h-48" /></div>
                       <div className="relative z-10 flex flex-col gap-10">
                          {[
                            { label: 'Create', desc: 'Initialize node in registry', icon: PlusCircle },
                            { label: 'Assign', icon: UserPlus, desc: 'Map identity to deliverable' },
                            { label: 'Track', icon: Timer, desc: 'Forensic temporal ingestion' },
                            { label: 'Complete', icon: BadgeCheck, desc: 'Stabilize task output' },
                            { label: 'Review', icon: ShieldCheck, desc: 'Executive verification' }
                          ].map((step, i, arr) => (
                            <div key={i} className="flex items-center gap-8 group/step">
                               <div className="relative">
                                  <div className={cn("w-14 h-14 rounded-2xl border-2 flex items-center justify-center transition-all duration-500", i === 0 ? "bg-primary border-primary shadow-xl" : "bg-white/5 border-white/10 group-hover/step:border-primary/60")}>
                                     <step.icon className={cn("w-7 h-7", i === 0 ? "text-white" : "text-white/40 group-hover/step:text-primary")} />
                                  </div>
                                  {i < arr.length - 1 && <div className="absolute top-full left-1/2 -translate-x-1/2 h-10 w-0.5 bg-gradient-to-b from-white/20 to-transparent" />}
                               </div>
                               <div className="space-y-1">
                                  <p className={cn("text-lg font-black uppercase tracking-tight", i === 0 ? "text-white" : "text-white/40 group-hover/step:text-white transition-all")}>{step.label}</p>
                                  <p className="text-[10px] font-bold text-white/20 uppercase tracking-widest leading-none group-hover/step:text-primary/60">{step.desc}</p>
                               </div>
                            </div>
                          ))}
                       </div>
                    </div>
                 </div>
              </div>
           </section>
        </TabsContent>

        <TabsContent value="cases" className="animate-fade-in-up mt-0 space-y-6">
           <Card className="p-24 text-center glass-card"><Loader2 className="animate-spin mx-auto w-10 h-10 text-primary mb-4" /><p className="text-xs font-black uppercase tracking-widest opacity-40">Syncing Case Mesh...</p></Card>
        </TabsContent>
        <TabsContent value="team" className="animate-fade-in-up mt-0 space-y-6">
           <Card className="p-24 text-center glass-card"><Loader2 className="animate-spin mx-auto w-10 h-10 text-primary mb-4" /><p className="text-xs font-black uppercase tracking-widest opacity-40">Syncing Team Mesh...</p></Card>
        </TabsContent>
        <TabsContent value="files" className="animate-fade-in-up mt-0">
           <Card className="border-none glass-card overflow-hidden">
              <Table>
                <TableHeader><TableRow><TableHead>Artifact Node</TableHead><TableHead>Type</TableHead><TableHead>Weight</TableHead><TableHead>Stabilized</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
                <TableBody>
                  {documents.length === 0 ? (<TableRow><TableCell colSpan={5} className="text-center p-24 text-xs font-black uppercase opacity-20">No binary artifacts resolved</TableCell></TableRow>) : documents.map(doc => (
                    <TableRow key={doc.id} className="group hover:bg-secondary/5 transition-all">
                      <TableCell className="font-bold text-sm text-primary flex items-center gap-3"><FileText className="w-4 h-4 opacity-40" />{doc.title}</TableCell>
                      <TableCell><Badge variant="outline" className="text-[8px] font-black uppercase">{doc.category}</Badge></TableCell>
                      <TableCell className="text-[10px] font-black text-muted-foreground opacity-40">{doc.size || '-'}</TableCell>
                      <TableCell className="text-[10px] font-black uppercase text-muted-foreground">{format(resolveDate(doc.createdAt)!, 'MMM dd, yyyy')}</TableCell>
                      <TableCell className="text-right"><Button variant="ghost" size="icon" onClick={() => window.open(doc.url)} className="rounded-xl"><ExternalLink className="w-4 h-4" /></Button></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
           </Card>
        </TabsContent>
        <TabsContent value="blueprint" className="animate-fade-in-up mt-0 space-y-6">
           <Card className="p-24 text-center glass-card"><Loader2 className="animate-spin mx-auto w-10 h-10 text-primary mb-4" /><p className="text-xs font-black uppercase tracking-widest opacity-40">Syncing Blueprint...</p></Card>
        </TabsContent>
        <TabsContent value="finance" className="animate-fade-in-up mt-0 space-y-6">
           <Card className="p-24 text-center glass-card"><Loader2 className="animate-spin mx-auto w-10 h-10 text-primary mb-4" /><p className="text-xs font-black uppercase tracking-widest opacity-40">Syncing Capital Ledger...</p></Card>
        </TabsContent>
        <TabsContent value="invoices" className="animate-fade-in-up mt-0 space-y-6">
           <Card className="p-24 text-center glass-card"><Loader2 className="animate-spin mx-auto w-10 h-10 text-primary mb-4" /><p className="text-xs font-black uppercase tracking-widest opacity-40">Syncing Ledger...</p></Card>
        </TabsContent>
        <TabsContent value="agreement" className="animate-fade-in-up mt-0">
           <Card className="border-none glass-card p-12 max-w-4xl mx-auto space-y-12">
              <div className="flex flex-col items-center text-center space-y-6">
                 <div className="w-24 h-24 bg-primary/10 rounded-[2.5rem] flex items-center justify-center border border-primary/20"><FileSignature className="w-12 h-12 text-primary" /></div>
                 <div className="space-y-2">
                    <h3 className="text-3xl font-black uppercase tracking-tight">Service Agreement</h3>
                    <p className="text-sm font-medium text-muted-foreground">Strategic instrument and legal compliance mesh.</p>
                 </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                 {agreements.map(agr => (
                    <Card key={agr.id} className="p-8 bg-secondary/5 border-border/40 space-y-6 group hover:border-primary/40 transition-all rounded-[2rem]">
                       <div className="flex justify-between items-start">
                          <Badge variant="outline" className="font-mono text-[8px] opacity-40 uppercase">{agr.displayId}</Badge>
                          <StatusIndicator status={agr.status} label={agr.status} />
                       </div>
                       <h4 className="text-lg font-black uppercase truncate">{agr.title}</h4>
                       <Link href={`/dashboard/agreements/${agr.id}`} className="w-full"><Button variant="outline" className="w-full h-11 rounded-xl font-black uppercase text-[10px] gap-2">View Instrument <ArrowUpRight className="w-3.5 h-3.5" /></Button></Link>
                    </Card>
                 ))}
                 {agreements.length === 0 && <EmptyState icon={ShieldCheck} title="No agreements resolved" description="No strategic instruments found for this production node." className="col-span-2 border-none" />}
              </div>
           </Card>
        </TabsContent>
        <TabsContent value="communication" className="animate-fade-in-up mt-0 space-y-6">
           <Card className="p-24 text-center glass-card"><Loader2 className="animate-spin mx-auto w-10 h-10 text-primary mb-4" /><p className="text-xs font-black uppercase tracking-widest opacity-40">Syncing Channels...</p></Card>
        </TabsContent>
        <TabsContent value="changes" className="animate-fade-in-up mt-0 space-y-6">
           <Card className="p-24 text-center glass-card"><Loader2 className="animate-spin mx-auto w-10 h-10 text-primary mb-4" /><p className="text-xs font-black uppercase tracking-widest opacity-40">Syncing Versions...</p></Card>
        </TabsContent>
        <TabsContent value="devops" className="animate-fade-in-up mt-0 space-y-6">
           <Card className="p-24 text-center glass-card"><Loader2 className="animate-spin mx-auto w-10 h-10 text-primary mb-4" /><p className="text-xs font-black uppercase tracking-widest opacity-40">Syncing Endpoints...</p></Card>
        </TabsContent>
        <TabsContent value="activity" className="animate-fade-in-up mt-0">
           <Card className="border-none glass-card p-10">
              <header className="flex items-center gap-4 mb-10"><div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20"><HistoryIcon className="w-6 h-6 text-primary" /></div><h3 className="text-2xl font-black uppercase font-headline">Audit Ledger</h3></header>
              <ActivityPanel userId={id} isStaff={isStaffMember} />
           </Card>
        </TabsContent>
        <TabsContent value="completion" className="animate-fade-in-up mt-0">
           <Card className="border-none glass-card p-16 text-center space-y-10 max-w-4xl mx-auto rounded-[3rem]">
              <div className="w-24 h-24 bg-primary/10 rounded-[2.5rem] flex items-center justify-center border border-primary/20 mx-auto animate-pulse"><Rocket className="w-12 h-12 text-primary" /></div>
              <div className="space-y-4">
                 <h3 className="text-4xl font-black uppercase tracking-tight leading-none">Mission Stabilization</h3>
                 <p className="text-muted-foreground font-medium text-lg leading-relaxed max-w-xl mx-auto">This protocol finalizes the production mesh, archives artifacts, and transitions to the Support & Maintenance lifecycle.</p>
              </div>
              <div className="flex justify-center gap-6"><Button onClick={() => setIsCompletionDialogOpen(true)} className="h-16 px-16 rounded-[2rem] shadow-3xl bg-primary text-white font-black uppercase text-xs tracking-widest">Execute Final Stabilization</Button></div>
           </Card>
        </TabsContent>
      </Tabs>

      {/* --- INTAKE & DIALOG REGISTRY --- */}
      
      {/* TASK INTAKE */}
      <Dialog open={isTaskDialogOpen} onOpenChange={setIsTaskDialogOpen}>
        <DialogContent className="glass-card border-none max-w-4xl rounded-[3rem] p-0 overflow-hidden h-[80vh] flex flex-col shadow-3xl">
          <header className="p-8 border-b bg-secondary/5 flex justify-between items-center shrink-0">
             <div className="space-y-1"><DialogTitle className="text-3xl font-black uppercase tracking-tight leading-none">New Task Node</DialogTitle></div>
             <Button variant="ghost" size="icon" onClick={() => setIsTaskDialogOpen(false)}><X className="w-6 h-6" /></Button>
          </header>
          <div className="flex-1 overflow-y-auto p-12 space-y-10 custom-scrollbar pr-4">
             <div className="space-y-6">
                <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-primary ml-1">Title</Label><Input value={taskForm.title} onChange={e => handleTitleChange(e.target.value)} className="h-12 rounded-xl" /></div>
                <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-primary ml-1">Description</Label><Textarea value={taskForm.description} onChange={e => setTaskForm({...taskForm, description: e.target.value})} className="min-h-[120px] rounded-2xl" /></div>
             </div>
          </div>
          <DialogFooter className="p-8 border-t border-border/30 bg-secondary/5 shrink-0"><Button variant="ghost" onClick={() => setIsTaskDialogOpen(false)} className="rounded-xl h-12">Abort</Button><Button onClick={handleSaveTask} disabled={isProcessing === 'save'} className="px-12 shadow-3xl h-12 rounded-xl bg-primary text-white font-black uppercase text-xs">Stabilize Node</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* COMPLETION DIALOG */}
      <Dialog open={isCompletionDialogOpen} onOpenChange={setIsCompletionDialogOpen}>
        <DialogContent className="glass-card border-none max-md rounded-[2.5rem] p-12 text-center shadow-3xl">
           <DialogHeader className="space-y-6"><div className="w-20 h-20 bg-primary/10 rounded-[3rem] flex items-center justify-center border border-primary/20 mx-auto shadow-inner"><Rocket className="w-12 h-12 text-primary animate-pulse" /></div><div className="space-y-2"><DialogTitle className="text-4xl font-black uppercase tracking-tighter">Mission Terminus</DialogTitle><DialogDescription className="text-center font-medium">Execute the final stabilization protocol.</DialogDescription></div></DialogHeader>
           <div className="py-8 space-y-6">
              <div className="p-8 bg-primary/5 rounded-[2.5rem] border border-primary/20 flex flex-col items-center gap-6">
                 <div className="space-y-2 text-left w-full"><Label className="text-[10px] font-black uppercase text-primary ml-1">Final Production URL</Label><Input placeholder="https://..." className="h-12 text-center rounded-xl bg-background font-bold text-primary" value={completionForm.liveApplicationUrl || ''} onChange={e => setCompletionForm({...completionForm, liveApplicationUrl: e.target.value})} /></div>
              </div>
           </div>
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
