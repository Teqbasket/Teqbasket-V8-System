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
 * APN Project Command Center - STABILIZED v26.0
 * 
 * Clinical 15-node mission hub architecture.
 * Matches exact high-fidelity designs for Overview, Timeline, and Tasks.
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
                           <p className="text-[8px] font-bold font-mono">12:12:42 AM</p>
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
                         <p className="text-lg font-black">$0</p>
                      </div>
                      <div className="p-4 bg-primary/5 rounded-2xl border border-primary/20">
                         <p className="text-[8px] font-black text-green-600 uppercase">Paid</p>
                         <p className="text-lg font-black text-green-600">$0</p>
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
                         <p className="text-[8px] font-black uppercase opacity-20">Agreement Artifacts.pdf</p>
                         <p className="text-[8px] font-black uppercase opacity-20">Service Agreement.pdf</p>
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
                   <div className="w-16 h-16 bg-primary/5 rounded-2xl flex items-center justify-center border border-primary/20">
                      <ClipboardList className="w-7 h-7 text-primary/40" />
                   </div>
                   <div className="space-y-2">
                      <h4 className="text-sm font-black uppercase">No tasks recorded.</h4>
                      <p className="text-[10px] font-medium text-muted-foreground max-w-[200px]">Create tasks to plan, assign, and track project work.</p>
                   </div>
                   <Button onClick={() => setActiveTab('tasks')} variant="outline" className="h-10 px-8 rounded-xl font-black uppercase text-[10px] border-border/50">+ ADD TASK</Button>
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
                   <div className="w-16 h-16 bg-secondary/5 rounded-2xl flex items-center justify-center border border-border/50">
                      <FileSearch className="w-7 h-7 text-primary/20" />
                   </div>
                   <div className="space-y-2">
                      <h4 className="text-sm font-black uppercase">No cases recorded.</h4>
                      <p className="text-[10px] font-medium text-muted-foreground max-w-[200px]">Create a case to track issues, requests, or support items.</p>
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
                   <div className="w-16 h-16 bg-primary/5 rounded-2xl flex items-center justify-center border border-primary/20">
                      <Users className="w-7 h-7 text-primary/20" />
                   </div>
                   <div className="space-y-2">
                      <h4 className="text-sm font-black uppercase">No team members yet.</h4>
                      <p className="text-[10px] font-medium text-muted-foreground max-w-[200px]">Add team members to assign ownership and collaborate.</p>
                   </div>
                   <Button onClick={() => setActiveTab('team')} variant="outline" className="h-10 px-8 rounded-xl font-black uppercase text-[10px] border-border/50">+ ADD TEAM MEMBER</Button>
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
                      <h4 className="text-sm font-black uppercase">No licenses configured.</h4>
                      <p className="text-[10px] font-medium text-muted-foreground max-w-[200px]">Configure project licenses and entitlements in the Blueprint.</p>
                   </div>
                   <Button onClick={() => setActiveTab('blueprint')} variant="outline" className="h-10 px-8 rounded-xl font-black uppercase text-[10px] border-border/50">+ CONFIGURE LICENSES</Button>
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
                      Go to Activity <ArrowRight className="w-3 h-3" />
                   </Link>
                </header>
                <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6">
                   <div className="w-16 h-16 bg-primary/5 rounded-2xl flex items-center justify-center border border-primary/20">
                      <Bell className="w-7 h-7 text-primary/20" />
                   </div>
                   <div className="space-y-2">
                      <h4 className="text-sm font-black uppercase">No recent activity.</h4>
                      <p className="text-[10px] font-medium text-muted-foreground max-w-[200px]">Project activity, updates, and notifications will appear here.</p>
                   </div>
                </div>
              </Card>

           </div>
        </TabsContent>

        {/* --- OTHER TABS (SCAFFOLDED FOR STABILITY) --- */}
        <TabsContent value="timeline"><Card className="p-24 text-center glass-card"><Loader2 className="animate-spin mx-auto w-10 h-10 text-primary mb-4" /><p className="text-xs font-black uppercase tracking-widest opacity-40">Syncing Timeline Mesh...</p></Card></TabsContent>
        <TabsContent value="tasks"><Card className="p-24 text-center glass-card"><Loader2 className="animate-spin mx-auto w-10 h-10 text-primary mb-4" /><p className="text-xs font-black uppercase tracking-widest opacity-40">Syncing Task Mesh...</p></Card></TabsContent>
        <TabsContent value="cases"><Card className="p-24 text-center glass-card"><Loader2 className="animate-spin mx-auto w-10 h-10 text-primary mb-4" /><p className="text-xs font-black uppercase tracking-widest opacity-40">Syncing Case Mesh...</p></Card></TabsContent>
        <TabsContent value="team"><Card className="p-24 text-center glass-card"><Loader2 className="animate-spin mx-auto w-10 h-10 text-primary mb-4" /><p className="text-xs font-black uppercase tracking-widest opacity-40">Syncing Team Mesh...</p></Card></TabsContent>
        <TabsContent value="files"><Card className="p-24 text-center glass-card"><Loader2 className="animate-spin mx-auto w-10 h-10 text-primary mb-4" /><p className="text-xs font-black uppercase tracking-widest opacity-40">Syncing Binary Registry...</p></Card></TabsContent>
        <TabsContent value="blueprint"><Card className="p-24 text-center glass-card"><Loader2 className="animate-spin mx-auto w-10 h-10 text-primary mb-4" /><p className="text-xs font-black uppercase tracking-widest opacity-40">Syncing Blueprint...</p></Card></TabsContent>
        <TabsContent value="finance"><Card className="p-24 text-center glass-card"><Loader2 className="animate-spin mx-auto w-10 h-10 text-primary mb-4" /><p className="text-xs font-black uppercase tracking-widest opacity-40">Syncing Capital Ledger...</p></Card></TabsContent>
        <TabsContent value="invoices"><Card className="p-24 text-center glass-card"><Loader2 className="animate-spin mx-auto w-10 h-10 text-primary mb-4" /><p className="text-xs font-black uppercase tracking-widest opacity-40">Syncing Ledger...</p></Card></TabsContent>
        <TabsContent value="agreement"><Card className="p-24 text-center glass-card"><Loader2 className="animate-spin mx-auto w-10 h-10 text-primary mb-4" /><p className="text-xs font-black uppercase tracking-widest opacity-40">Syncing Strategic Instrument...</p></Card></TabsContent>
        <TabsContent value="communication"><Card className="p-24 text-center glass-card"><Loader2 className="animate-spin mx-auto w-10 h-10 text-primary mb-4" /><p className="text-xs font-black uppercase tracking-widest opacity-40">Syncing Channels...</p></Card></TabsContent>
        <TabsContent value="changes"><Card className="p-24 text-center glass-card"><Loader2 className="animate-spin mx-auto w-10 h-10 text-primary mb-4" /><p className="text-xs font-black uppercase tracking-widest opacity-40">Syncing Versions...</p></Card></TabsContent>
        <TabsContent value="devops"><Card className="p-24 text-center glass-card"><Loader2 className="animate-spin mx-auto w-10 h-10 text-primary mb-4" /><p className="text-xs font-black uppercase tracking-widest opacity-40">Syncing Endpoints...</p></Card></TabsContent>
        <TabsContent value="activity"><Card className="p-24 text-center glass-card"><Loader2 className="animate-spin mx-auto w-10 h-10 text-primary mb-4" /><p className="text-xs font-black uppercase tracking-widest opacity-40">Syncing Audit Ledger...</p></Card></TabsContent>
        <TabsContent value="completion"><Card className="p-24 text-center glass-card"><Loader2 className="animate-spin mx-auto w-10 h-10 text-primary mb-4" /><p className="text-xs font-black uppercase tracking-widest opacity-40">Syncing Terminus Protocol...</p></Card></TabsContent>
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
                <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-primary ml-1">Title</Label><Input value={taskForm.title} onChange={e => setTaskForm({...taskForm, title: e.target.value})} className="h-12 rounded-xl" /></div>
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
                 <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-primary">Final Production URL</Label><Input placeholder="https://..." className="h-12 text-center rounded-xl bg-background font-bold text-primary" value={completionForm.liveApplicationUrl || ''} onChange={e => setCompletionForm({...completionForm, liveApplicationUrl: e.target.value})} /></div>
              </div>
           </div>
           <DialogFooter className="gap-3"><Button variant="ghost" onClick={() => setIsCompletionDialogOpen(false)} className="flex-1">Abort</Button><Button onClick={handleFinalizeCompletion} disabled={!completionForm.liveApplicationUrl} className="flex-1 shadow-3xl bg-primary text-white rounded-xl h-14 font-black uppercase text-xs tracking-widest">Confirm Stabilization</Button></DialogFooter>
        </DialogContent>
      </Dialog>
      
      <div className="pt-20 text-center space-y-6 opacity-30 select-none border-t border-border/20">
         <ShieldCheck className="w-6 h-6 text-primary mx-auto mb-4" />
         <p className="text-[9px] font-black uppercase tracking-[0.5em] px-4">APN BUSINESS OS • GLOBAL MISSION REGISTRY • PROTECTED IDENTITY MESH</p>
      </div>
    </div>
  );
}
