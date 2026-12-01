
'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
  Activity,
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  AtSign,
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
  CheckSquare,
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  ClipboardList,
  Clock,
  Cloud,
  Code,
  Cpu,
  CreditCard,
  Download,
  DollarSign,
  Edit3, 
  ExternalLink,
  Eye,
  EyeOff,
  File as FileIconLucide,
  FileCheck2,
  FileCode,
  FileEdit,
  FileSearch,
  FileText,
  Filter,
  Globe,
  Hammer,
  Headset,
  History as HistoryIcon,
  ImageIcon,
  Inbox,
  Info,
  Layers,
  Layout,
  LayoutGrid,
  Lightbulb,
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
  PieChart,
  Play,
  Plus,
  PlusCircle,
  RefreshCcw,
  Rocket,
  RotateCcw,
  Save,
  Scale,
  Search,
  SearchCode,
  Send,
  SendHorizontal,
  Settings,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  ShoppingCart,
  Square,
  Star,
  StopCircle,
  Target,
  ThumbsDown,
  ThumbsUp,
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
  Stethoscope,
  Terminal,
  Receipt,
  SearchX,
  Workflow,
  ListTodo,
  Timer as TimerIcon,
  Flag,
  Check,
  BellRing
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
  DropdownMenuSeparator, 
  DropdownMenuTrigger,
  DropdownMenuLabel
} from '@/components/ui/dropdown-menu';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, SelectGroup, SelectLabel } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Checkbox } from '@/components/ui/checkbox';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { EmptyState } from '@/components/shared/empty-state';
import { ProjectHealthIndicator } from '@/components/shared/project-health-indicator';
import { GlassCard, GlassButton } from '@/components/shared/glass';
import { cn } from '@/lib/utils';
import { format, isBefore, startOfToday, isAfter, isToday, isTomorrow, endOfDay, differenceInDays } from 'date-fns';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { useAudio } from '@/hooks/use-audio';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { completeProjectNode, updateProjectShowcase, publishProjectNode, updateProjectTeam } from '@/app/actions/project-management';
import { 
  createTaskNode, 
  submitTaskForReview, 
  reviewTaskDecision, 
  toggleChecklistItem, 
  addTaskComment,
  markTaskCommentsRead
} from '@/app/actions/task-management';
import { startTimer, pauseTimer } from '@/app/actions/time-tracking';
import { retryEntitlementSyncAction } from '@/app/actions/license-ops';
import { propagateMediaToRemote, verifyAndResolveAssetNode } from '@/app/actions/media-ops';
import { normalizeStorageUrl } from '@/lib/media-utils';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { stabilizeProjectCase, stabilizeProjectVersion, purgeProjectCase, addCaseActivity } from '@/app/actions/project-history-ops';
import Link from 'next/link';
import { useQueryMesh, useFetchMesh, useDocMesh } from '@/hooks/use-db-client';
import { usePresence } from '@/hooks/use-presence';

const ICON_MAP: Record<string, any> = {
  Web: Layers,
  Dashboard: LayoutGrid,
  Management: Settings,
  Technical: Zap,
  Security: ShieldCheck,
  Data: Cpu,
  Development: Terminal,
  Zap: Zap,
  Briefcase: Briefcase,
  FileText: FileText,
  Target: Target,
  CheckCircle2: CheckCircle2,
  Lightbulb: Lightbulb,
  Globe: Globe,
  Monitor: Monitor,
  Smartphone: Smartphone,
  Box: Box,
  ClipboardList: ClipboardList,
  FileCheck2: FileCheck2,
  Layout: Layout,
  Headset: Headset,
  Lock: Lock,
  PlusCircle: PlusCircle,
  Rocket: Rocket,
  ShieldAlert: ShieldAlert,
  Puzzle: Box,
  FileSearch: FileSearch,
  UserCheck: UserCheck
};

const PROJECT_STATUSES = [
  'PLANNING', 'APPROVED', 'TEAM_ASSIGNMENT', 'READINESS', 'ACTIVE', 
  'DEVELOPMENT', 'TESTING', 'CLIENT_REVIEW', 'COMPLETED', 'PUBLISHED',
  'ARCHIVED', 'ON_HOLD', 'CANCELLED'
];

const LIFECYCLE_NODES = [
  'PLANNING', 'APPROVED', 'ACTIVE', 'DEVELOPMENT', 'TESTING', 'CLIENT_REVIEW', 
  'COMPLETED', 'PUBLISHED', 'ARCHIVED', 'ON_HOLD', 'CANCELLED'
];

/**
 * APN Project Command Center - STABILIZED v9.0
 * 
 * Orchestrates a unified command mesh for the entire project production lifecycle.
 * RECALIBRATED: Optimized Timeline tab with project lifecycle stepper and reminder mesh.
 */
export default function ProjectDetailNode() {
  const params = useParams();
  const id = params?.id as string;
  const router = useRouter();
  const { user } = useUser();
  const { toast } = useToast();
  const { triggerSound } = useAudio();
  const { profile, hasPermission, isLoaded: permissionsLoaded } = usePermissions();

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

  const resolveDateValue = (val: any) => {
    return resolveDate(val);
  };

  const [activeTab, setActiveTab] = useState('overview');
  const [isCompletionDialogOpen, setIsCompletionDialogOpen] = useState(false);
  const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false);
  const [isTaskDetailOpen, setIsTaskDetailOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState<string | boolean>(false);
  const [selectedTask, setSelectedTask] = useState<any>(null);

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

  const { data: tasks, loading: tasksLoading } = useQueryMesh<any>('tasks', tasksConstraints, 100, permissionsLoaded && !!id);
  const { data: staffMembers } = useQueryMesh<any>('staff_members', [where('isDeleted', '==', false)], 100, permissionsLoaded);
  
  const { data: cases } = useQueryMesh<any>(`projects/${id}/cases`, [where('isDeleted', '==', false)], 50, !!id);
  const { data: versions } = useQueryMesh<any>(`projects/${id}/versions`, [where('isDeleted', '==', false), orderBy('capturedAt', 'desc')], 50, !!id);
  const { data: projectIncome } = useQueryMesh<any>('income', [where('projectId', '==', id)]);
  const { data: projectExpenses } = useQueryMesh<any>('expenses', [where('projectId', '==', id)]);
  const { data: projectInvoices } = useQueryMesh<any>('invoices', [where('projectId', '==', id)]);
  const { data: agreements } = useQueryMesh<any>('agreements', [where('projectId', '==', id)]);
  const { data: projectDocs } = useQueryMesh<any>('documents', [where('projectId', '==', id)]);
  const { data: domains } = useQueryMesh<any>('domains', [where('projectId', '==', id)]);
  const { data: chatRooms } = useQueryMesh<any>('chatRooms', [where('projectId', '==', id)]);
  const { data: services } = useQueryMesh<any>('managed_content', [where('category', '==', 'SERVICE')], 100);
  const { data: projectLogs } = useQueryMesh<any>('auditLogs', [
    where('resourceId', '==', id),
    where('isDeleted', '==', false),
    orderBy('createdAt', 'desc')
  ], 50, !!id);
  
  const { data: reminders } = useQueryMesh<any>('reminders', [
    where('projectId', '==', id),
    where('isDeleted', '==', false)
  ]);

  const { data: requirements } = useQueryMesh<any>('managed_content', [
    where('category', '==', 'REQUIREMENT'),
    where('status', '==', 'published')
  ]);

  const serviceNode = useMemo(() => 
    services.find((s: any) => s.id === project?.serviceId),
    [services, project?.serviceId]
  );

  const [taskForm, setTaskForm] = useState({ title: '', description: '', priority: 'NORMAL', status: 'TODO', assignees: [], projectId: id });

  const handleCreateTask = async () => {
    if (!user || !id) return;
    setIsProcessing('save_task');
    try {
      const res = await createTaskNode({ ...taskForm, projectId: id, clientName: client?.company || project?.clientName });
      if (res.success) { 
        toast({ title: "Task Initialized" }); 
        setIsTaskDialogOpen(false); 
      }
    } finally { setIsProcessing(false); }
  };

  const handlePurge = async (projId: string) => {
    if (!confirm('ARCHIVE PROJECT REGISTRY?')) return;
    setIsProcessing('purge');
    try {
       await updateDoc(doc(db!, 'projects', projId), { isDeleted: true });
       router.push('/dashboard/projects');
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

  const aggregatedDocs = useMemo(() => {
    let list: any[] = [];
    agreements.forEach(a => list.push({ id: a.id, displayId: a.displayId, title: a.title, category: 'AGREEMENT', date: resolveDateValue(a.createdAt), url: `/dashboard/agreements/${a.id}` }));
    projectInvoices.forEach(i => list.push({ id: i.id, displayId: i.displayId, title: `Invoice ${i.displayId}`, category: i.status === 'PAID' ? 'RECEIPT' : 'INVOICE', date: resolveDateValue(i.createdAt), url: `/dashboard/finances/invoices/${i.id}` }));
    projectDocs.forEach(d => list.push({ id: d.id, displayId: d.displayId, title: d.title, category: d.category || 'OTHER', date: resolveDateValue(d.createdAt), url: d.url }));
    return list.sort((a, b) => (b.date?.getTime() || 0) - (a.date?.getTime() || 0));
  }, [agreements, projectInvoices, projectDocs]);

  // Timeline Helper: Next Milestone
  const nextMilestone = useMemo(() => {
    const pending = tasks
      .filter((t: any) => t.status !== 'DONE' && t.status !== 'APPROVED' && t.dueDate)
      .sort((a: any, b: any) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
    return pending[0] || null;
  }, [tasks]);

  if (projectLoading || !permissionsLoaded) {
    return <div className="flex justify-center p-24"><Loader2 className="animate-spin text-primary w-12 h-12" /></div>;
  }

  if (!project || !client) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <EmptyState icon={FileSearch} title="Node Not Resolved" description="The requested project registry entry does not exist or has been clinically purged." actionLabel="Return to Project Desk" onAction={() => router.push('/dashboard/projects')} />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-24 animate-fade-in-up">
      {/* 1. TOP BREADCRUMB & TITLE */}
      <div className="space-y-4">
        <nav className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
          <Link href="/dashboard/projects" className="hover:text-primary transition-colors">Projects</Link>
          <ChevronRight className="w-3 h-3" />
          <span className="text-primary">{project.displayId}</span>
        </nav>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
           <div>
              <h1 className="text-4xl font-black tracking-tighter text-gradient uppercase font-headline">{project.title}</h1>
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60">Mission Control Hub</p>
           </div>
           <div className="flex items-center gap-3">
              <Button variant="outline" className="rounded-xl gap-2 font-black uppercase text-[10px] h-11 border-border/50">
                 <Edit3 className="w-4 h-4" /> Edit
              </Button>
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
                    <DropdownMenuItem onClick={() => setIsCompletionDialogOpen(true)} className="rounded-xl gap-3 font-bold text-xs"><Rocket className="w-4 h-4" /> Finalize Mission</DropdownMenuItem>
                    <DropdownMenuItem asChild className="rounded-xl gap-3 font-bold text-xs">
                       <Link href={`/dashboard/projects/${id}/report`}><FileText className="w-4 h-4" /> Completion Report</Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="bg-border/30" />
                    <DropdownMenuItem className="rounded-xl gap-3 font-bold text-xs text-destructive" onClick={() => handlePurge(project.id)}><Trash2 className="w-4 h-4" /> Archive Registry</DropdownMenuItem>
                 </DropdownMenuContent>
              </DropdownMenu>
           </div>
        </div>
      </div>

      {/* 2. COMMAND HEADER CARD (Metadata Ribbon) */}
      <Card className="border-none glass-card shadow-2xl overflow-hidden rounded-[2.5rem]">
        <CardContent className="p-6">
           <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-6 items-center">
              <div className="space-y-1.5">
                 <Label className="text-[8px] font-black opacity-40 uppercase">Entity</Label>
                 <div className="flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-primary" />
                    <p className="text-xs font-bold truncate">{client?.company || project.clientName}</p>
                 </div>
              </div>
              <div className="space-y-1.5">
                 <Label className="text-[8px] font-black opacity-40 uppercase">Status</Label>
                 <StatusIndicator status={project.status} label={project.status} className="h-6" />
              </div>
              <div className="space-y-1.5">
                 <Label className="text-[8px] font-black opacity-40 uppercase">Priority</Label>
                 <Badge variant={project.priority === 'CRITICAL' ? 'destructive' : 'secondary'} className="h-6 font-black text-[9px] px-3">{project.priority}</Badge>
              </div>
              <div className="space-y-1.5">
                 <Label className="text-[8px] font-black opacity-40 uppercase">Progress</Label>
                 <div className="flex flex-col gap-1">
                    <p className="text-xs font-black leading-none">{calculatedProgress}%</p>
                    <Progress value={calculatedProgress} className="h-1" />
                 </div>
              </div>
              <div className="space-y-1.5">
                 <Label className="text-[8px] font-black opacity-40 uppercase">Terminus</Label>
                 <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-primary" />
                    <p className="text-xs font-bold">{project.targetDate ? format(resolveDate(project.targetDate)!, 'MMM dd, yyyy') : 'TBD'}</p>
                 </div>
              </div>
              <div className="space-y-1.5 col-span-2">
                 <Label className="text-[8px] font-black opacity-40 uppercase">Assigned Team</Label>
                 <div className="flex items-center gap-3">
                    <div className="flex -space-x-2">
                       {projectMembers.slice(0, 4).map((member: any) => (
                         <Avatar key={member.id} className="h-8 w-8 border-2 border-background shadow-lg">
                            <AvatarImage src={normalizeStorageUrl(member.photoURL)} />
                            <AvatarFallback className="text-[7px] font-bold bg-primary/10 text-primary">{member.name?.charAt(0)}</AvatarFallback>
                         </Avatar>
                       ))}
                    </div>
                    {projectMembers.length > 4 && <span className="text-[9px] font-black opacity-40">+{projectMembers.length - 4} more</span>}
                 </div>
              </div>
           </div>
        </CardContent>
      </Card>

      {/* 3. STRATEGIC NAVIGATION TABS */}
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
             { id: 'completion', label: 'Completion' },
           ].filter(tab => !tab.permission || hasPermission(tab.permission)).map(tab => (
             <TabsTrigger 
               key={tab.id} 
               value={tab.id} 
               className="px-6 py-2.5 rounded-xl font-bold transition-all text-[11px] uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:text-primary"
             >
               {tab.label}
             </TabsTrigger>
           ))}
        </TabsList>

        <TabsContent value="overview" className="animate-fade-in-up mt-0 space-y-8">
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              <GlassCard className="p-10 flex flex-col items-center text-center space-y-8">
                 <h3 className="text-sm font-black uppercase tracking-[0.3em] text-primary">Mission Progress</h3>
                 <div className="relative w-40 h-40 flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                       <circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-secondary/20" />
                       <circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="8" fill="transparent" strokeDasharray="282.7" strokeDashoffset={282.7 - (282.7 * calculatedProgress) / 100} className="text-primary transition-all duration-1000 ease-out" />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                       <span className="text-4xl font-black tracking-tighter">{calculatedProgress}%</span>
                       <span className="text-[8px] font-black uppercase text-muted-foreground">Complete</span>
                    </div>
                 </div>
                 <div className="space-y-4 w-full">
                    <StatusIndicator status="success" label="On Track" className="w-full justify-center h-10 rounded-xl" />
                    <ProjectHealthIndicator project={project} />
                 </div>
              </GlassCard>

              <Card className="border-none glass-card p-10 flex flex-col">
                 <div className="flex justify-between items-center mb-10">
                    <h3 className="text-sm font-black uppercase tracking-[0.3em] text-primary flex items-center gap-3">
                       <Calendar className="w-5 h-5" /> Upcoming Milestones
                    </h3>
                    <Button variant="ghost" onClick={() => setActiveTab('timeline')} className="text-[9px] font-black text-primary uppercase gap-2">View Timeline <ArrowRight className="w-4 h-4" /></Button>
                 </div>
                 <div className="flex-1 space-y-6">
                    {tasks.filter(t => t.status !== 'DONE' && t.dueDate).slice(0, 3).map(t => (
                      <div key={t.id} className="p-5 bg-secondary/5 rounded-3xl border border-border/40 group hover:border-primary/20 transition-all flex justify-between items-center">
                         <div className="min-w-0">
                            <p className="text-xs font-bold uppercase truncate">{t.title}</p>
                            <p className="text-[8px] font-black text-muted-foreground uppercase mt-1">Due: {t.dueDate}</p>
                         </div>
                         <StatusIndicator status={t.priority} label={t.priority} showDot={false} className="h-5 text-[7px]" />
                      </div>
                    ))}
                 </div>
              </Card>

              <Card className="border-none glass-card p-10 space-y-10">
                 <h3 className="text-sm font-black uppercase tracking-[0.3em] text-primary flex items-center gap-3"><DollarSign className="w-5 h-5" /> Capital Status</h3>
                 {hasPermission(APN_PERMISSIONS.FINANCE_READ) ? (
                   <div className="space-y-8">
                      <div className="space-y-3">
                         <div className="flex justify-between items-end">
                            <p className="text-[9px] font-black uppercase opacity-40">Settled Ratio</p>
                            <p className="text-xl font-black">
                               {projectInvoices.length > 0 ? Math.round((projectInvoices.filter((i: any) => i.status === 'PAID').length / projectInvoices.length) * 100) : 0}%
                            </p>
                         </div>
                         <Progress value={projectInvoices.length > 0 ? (projectInvoices.filter((i: any) => i.status === 'PAID').length / projectInvoices.length) * 100 : 0} className="h-2" />
                      </div>
                      <div className="grid grid-cols-2 gap-6">
                         <div className="p-6 bg-secondary/5 rounded-3xl border border-border/50"><p className="text-[9px] font-black uppercase opacity-40">Billed</p><p className="text-lg font-black">${projectInvoices.reduce((acc: number, curr: any) => acc + (curr.total || 0), 0).toLocaleString()}</p></div>
                         <div className="p-6 bg-green-500/5 rounded-3xl border border-green-500/20"><p className="text-[9px] font-black uppercase text-green-600">Paid</p><p className="text-lg font-black text-green-600">${projectInvoices.reduce((acc: number, curr: any) => acc + (curr.amountPaid || 0), 0).toLocaleString()}</p></div>
                      </div>
                   </div>
                 ) : (
                   <div className="flex-1 flex flex-col items-center justify-center space-y-4 opacity-40 grayscale"><Lock className="w-12 h-12 text-muted-foreground" /><p className="text-[10px] font-black uppercase tracking-widest text-center">Identity Node Restricted</p></div>
                 )}
              </Card>
           </div>
        </TabsContent>

        <TabsContent value="timeline" className="animate-fade-in-up mt-0 space-y-8">
           {/* PHASE 1: PROJECT LIFECYCLE STEPPER */}
           <Card className="border-none glass-card p-10 space-y-10">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div className="space-y-1">
                   <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-3">
                      <Workflow className="w-6 h-6 text-primary" /> Project Lifecycle
                   </h3>
                   <p className="text-sm font-medium text-muted-foreground">Track the project's end-to-end lifecycle from planning to archival.</p>
                </div>
                <div className="flex items-center gap-3 p-3 bg-secondary/10 rounded-2xl border border-border/50">
                   <Info className="w-4 h-4 text-muted-foreground" />
                   <p className="text-[9px] font-bold text-muted-foreground uppercase leading-relaxed">Lifecycle is standard and applies to all projects.</p>
                </div>
              </div>

              <div className="relative pt-12 pb-16 px-4">
                 {/* Stepper Line Mesh */}
                 <div className="absolute top-[68px] left-10 right-10 h-0.5 bg-border/40" />
                 
                 <div className="flex justify-between items-start relative z-10">
                    {LIFECYCLE_NODES.map((status) => {
                      const isActive = project.status === status;
                      const isPast = LIFECYCLE_NODES.indexOf(project.status) > LIFECYCLE_NODES.indexOf(status);
                      
                      return (
                        <div key={status} className="flex flex-col items-center gap-6 group relative">
                           <div className={cn(
                             "w-10 h-10 rounded-full border-4 flex items-center justify-center transition-all duration-700",
                             isActive ? "bg-primary border-primary scale-125 shadow-[0_0_25px_rgba(var(--primary),0.4)]" : 
                             isPast ? "bg-green-500 border-green-500" : "bg-background border-border/40 group-hover:border-primary/40"
                           )}>
                              {isPast ? <Check className="w-5 h-5 text-white" /> : <div className={cn("w-2 h-2 rounded-full", isActive ? "bg-white animate-pulse" : "bg-border/40")} />}
                           </div>
                           <Badge variant="outline" className={cn(
                             "absolute -bottom-10 whitespace-nowrap text-[8px] font-black uppercase px-3 h-6 rounded-full border-none shadow-sm",
                             isActive ? "bg-primary text-white" : isPast ? "bg-green-500/10 text-green-600" : "bg-secondary/40 text-muted-foreground"
                           )}>
                             {status.replace(/_/g, ' ')}
                           </Badge>
                        </div>
                      );
                    })}
                 </div>
              </div>

              <div className="flex flex-wrap gap-8 pt-10 border-t border-border/20 justify-center">
                 <div className="flex items-center gap-3"><div className="w-2.5 h-2.5 rounded-full bg-primary" /><span className="text-[10px] font-black uppercase opacity-60">Current Stage ({project.status})</span></div>
                 <div className="flex items-center gap-3"><div className="w-2.5 h-2.5 rounded-full bg-border" /><span className="text-[10px] font-black uppercase opacity-60">Upcoming Stage</span></div>
                 <div className="flex items-center gap-3"><div className="w-2.5 h-2.5 rounded-full bg-green-500" /><span className="text-[10px] font-black uppercase opacity-60">Completed Stage</span></div>
              </div>
           </Card>

           {/* PHASE 2: TEMPORAL REGISTRY STATS */}
           <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {[
                { label: 'Start Date', date: resolveDate(project.startDate), icon: Calendar },
                { label: 'Target Date', date: resolveDate(project.targetDate), icon: Target, isTbd: !project.targetDate },
                { label: 'Actual Completion', date: resolveDate(project.actualCompletionDate), icon: CheckCircle2 },
                { label: 'Next Milestone', date: resolveDate(nextMilestone?.dueDate), icon: Flag, title: nextMilestone?.title },
              ].map((item, i) => (
                <Card key={i} className="border-none glass-card p-6 group hover:border-primary/20 transition-all">
                   <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-primary/5 flex items-center justify-center border border-primary/20"><item.icon className="w-5 h-5 text-primary" /></div>
                      <div>
                         <p className="text-[9px] font-black uppercase text-muted-foreground opacity-40">{item.label}</p>
                         <p className={cn("font-black text-sm uppercase", item.isTbd ? "text-primary" : "")}>
                           {item.isTbd ? 'TBD' : item.date ? format(item.date, 'MMM dd, yyyy') : 'Not set'}
                         </p>
                         {item.title && <p className="text-[8px] font-bold text-primary truncate max-w-[120px]">{item.title}</p>}
                      </div>
                   </div>
                </Card>
              ))}
           </div>

           {/* PHASE 3: MILESTONES & EVENTS MESH */}
           <div className="grid grid-cols-1 gap-8">
              <Card className="border-none glass-card overflow-hidden">
                 <CardHeader className="p-8 border-b border-border/30 bg-secondary/5 flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="space-y-1">
                       <CardTitle className="text-xl font-black uppercase tracking-tight flex items-center gap-3"><Calendar className="w-5 h-5 text-primary" /> Milestones (Gantt / Schedule)</CardTitle>
                       <CardDescription className="text-[10px] font-bold uppercase">Plan, track, and manage key milestones, owners, and dependencies.</CardDescription>
                    </div>
                    <div className="flex gap-3">
                       <Button size="sm" onClick={() => setIsTaskDialogOpen(true)} className="rounded-xl h-10 px-6 gap-2 bg-primary text-white font-black uppercase text-[10px]"><Plus className="w-4 h-4" /> Add Milestone</Button>
                       <Button variant="outline" size="sm" className="rounded-xl h-10 px-6 gap-2 font-black uppercase text-[10px] border-border/50"><Edit3 className="w-4 h-4" /> Edit</Button>
                       <Button variant="outline" size="icon" className="rounded-xl h-10 w-10 border-border/50"><MoreVertical className="w-4 h-4" /></Button>
                    </div>
                 </CardHeader>
                 <CardContent className="p-0">
                    <Table>
                       <TableHeader><TableRow><TableHead className="pl-8">Milestone</TableHead><TableHead>Owner</TableHead><TableHead>Planned Date</TableHead><TableHead>Status</TableHead><TableHead>Dependencies</TableHead></TableRow></TableHeader>
                       <TableBody>
                          {tasks.filter((t: any) => t.dueDate).length === 0 ? (
                            <TableRow><TableCell colSpan={5} className="p-0"><div className="py-24 text-center space-y-6"><div className="w-20 h-20 bg-secondary/10 rounded-[2rem] flex items-center justify-center mx-auto border border-border/50"><Calendar className="w-10 h-10 text-primary opacity-20" /></div><div className="space-y-2"><p className="text-xl font-black uppercase tracking-tight">No milestones added yet</p><p className="text-xs font-medium text-muted-foreground max-w-xs mx-auto">Create milestones to define the project schedule, track progress, and manage dependencies.</p></div><Button onClick={() => setIsTaskDialogOpen(true)} className="rounded-full h-12 px-10 gap-2 font-black uppercase text-[10px] bg-primary text-white"><PlusCircle className="w-4 h-4" /> Add Milestone</Button></div></TableCell></TableRow>
                          ) : (
                            tasks.filter((t: any) => t.dueDate).map((t: any) => (
                              <TableRow key={t.id} className="group hover:bg-secondary/10 transition-all">
                                 <TableCell className="pl-8 font-bold text-sm uppercase">{t.title}</TableCell>
                                 <TableCell>
                                    <div className="flex -space-x-2">
                                       {t.assignees?.map((uid: string) => (<Avatar key={uid} className="h-6 w-6 border-2 border-background"><AvatarFallback className="text-[7px] font-black">{uid.charAt(0).toUpperCase()}</AvatarFallback></Avatar>))}
                                    </div>
                                 </TableCell>
                                 <TableCell className="text-xs font-bold text-primary">{format(new Date(t.dueDate), 'MMM dd, yyyy')}</TableCell>
                                 <TableCell><StatusIndicator status={t.status} label={t.status} /></TableCell>
                                 <TableCell><Badge variant="outline" className="text-[7px] opacity-40">None Resolved</Badge></TableCell>
                              </TableRow>
                            ))
                          )}
                       </TableBody>
                    </Table>
                 </CardContent>
              </Card>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                 <Card className="border-none glass-card flex flex-col h-[500px]">
                    <CardHeader className="p-8 border-b border-border/30 bg-secondary/5 flex flex-row items-center justify-between">
                       <div className="space-y-1">
                          <CardTitle className="text-xl font-black uppercase flex items-center gap-3"><Layers className="w-5 h-5 text-primary" /> Timeline Events</CardTitle>
                          <CardDescription className="text-[9px] font-bold uppercase leading-relaxed max-w-[280px]">Chronological record of key project activities and linked communications.</CardDescription>
                       </div>
                       <Button variant="outline" size="sm" className="rounded-xl h-9 px-4 gap-2 font-black uppercase text-[9px] border-border/50">More <ChevronDown className="w-3 h-3" /></Button>
                    </CardHeader>
                    <CardContent className="flex-1 overflow-y-auto p-8 custom-scrollbar">
                       {projectLogs.length === 0 ? (
                         <div className="h-full flex flex-col items-center justify-center p-8 text-center space-y-6 opacity-40">
                            <MessageSquare className="w-16 h-16 text-muted-foreground/30" />
                            <div className="space-y-2"><p className="text-lg font-black uppercase tracking-tight">No timeline events yet</p><p className="text-xs font-medium max-w-[240px]">Project events will appear here, such as project creation, activation, status changes, and updates.</p></div>
                         </div>
                       ) : (
                         <div className="space-y-6 relative pl-6 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-0.5 before:bg-border/30">
                            {projectLogs.map((log) => (
                               <div key={log.id} className="relative flex gap-4 animate-fade-in-up">
                                  <div className="absolute -left-[24px] top-1 w-2.5 h-2.5 rounded-full bg-background border-2 border-primary z-10" />
                                  <div className="flex-1">
                                     <div className="flex justify-between items-start">
                                        <p className="text-[10px] font-black uppercase text-foreground">{log.action?.replace(/_/g, ' ')}</p>
                                        <span className="text-[8px] font-bold text-muted-foreground uppercase opacity-40">{format(resolveDate(log.createdAt)!, 'MMM dd, HH:mm')}</span>
                                     </div>
                                     <p className="text-[10px] font-medium text-muted-foreground mt-1 leading-snug">{log.actorEmail}</p>
                                  </div>
                               </div>
                            ))}
                         </div>
                       )}
                    </CardContent>
                 </Card>

                 <Card className="border-none glass-card flex flex-col h-[500px]">
                    <CardHeader className="p-8 border-b border-border/30 bg-secondary/5 flex flex-row items-center justify-between">
                       <div className="space-y-1">
                          <CardTitle className="text-xl font-black uppercase flex items-center gap-3"><BellRing className="w-5 h-5 text-primary" /> Deadline Reminder Schedule</CardTitle>
                          <CardDescription className="text-[10px] font-bold uppercase">Automated reminders for the guide's deadlines.</CardDescription>
                       </div>
                       <Button variant="ghost" size="icon" className="rounded-xl h-10 w-10 border border-border/50"><Edit3 className="w-4 h-4" /></Button>
                    </CardHeader>
                    <CardContent className="flex-1 overflow-y-auto p-8 custom-scrollbar space-y-8">
                       {!project.targetDate ? (
                         <div className="p-6 bg-primary/5 border border-primary/10 rounded-2xl flex items-center gap-4 animate-pulse">
                            <Info className="w-5 h-5 text-primary" />
                            <p className="text-[10px] font-black uppercase text-primary">Reminders start after a target date is set.</p>
                         </div>
                       ) : (
                         <div className="space-y-1 relative pl-6 before:absolute before:left-[11px] before:top-4 before:bottom-4 before:w-0.5 before:bg-border/30">
                            {[
                              { label: '14 Days Before', threshold: 14 },
                              { label: '7 Days Before', threshold: 7 },
                              { label: '3 Days Before', threshold: 3 },
                              { label: '1 Day Before', threshold: 1 },
                              { label: 'Due Date', threshold: 0, color: 'text-green-500 bg-green-500/10' },
                              { label: 'Overdue', threshold: -1, color: 'text-destructive bg-destructive/10' }
                            ].map((milestone, idx) => {
                              const now = new Date();
                              const target = resolveDate(project.targetDate)!;
                              const triggerDate = addDays(target, -milestone.threshold);
                              const isComplete = isBefore(triggerDate, now);
                              const isActive = milestone.threshold === 0 && isToday(target);
                              const isOverdue = milestone.threshold === -1 && isBefore(target, startOfToday());
                              
                              return (
                                <div key={idx} className="relative flex items-center justify-between p-4 group transition-all">
                                   <div className={cn(
                                     "absolute -left-[24px] w-2.5 h-2.5 rounded-full border-2 z-10",
                                     isComplete ? "bg-primary border-primary" : "bg-background border-border/40"
                                   )} />
                                   <div className="flex items-center gap-4">
                                      <Calendar className={cn("w-4 h-4", isComplete ? "text-primary" : "opacity-30")} />
                                      <span className={cn("text-[10px] font-black uppercase tracking-widest", isComplete ? "text-foreground" : "text-muted-foreground opacity-40")}>{milestone.label}</span>
                                   </div>
                                   <Badge variant="secondary" className={cn("text-[7px] font-black uppercase h-5", milestone.color)}>
                                      {isComplete ? 'STABILIZED' : 'CONFIGURABLE'}
                                   </Badge>
                                </div>
                              );
                            })}
                         </div>
                       )}
                       
                       <div className="p-6 bg-green-500/5 rounded-2xl border border-green-500/20 flex gap-4">
                          <ShieldCheck className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
                          <p className="text-[9px] font-bold text-muted-foreground uppercase leading-relaxed tracking-wider">
                             Reminders are configurable and delivered according to your user and channel preferences (e.g., In-app, Email, etc.).
                          </p>
                       </div>
                    </CardContent>
                 </Card>
              </div>
           </div>
        </TabsContent>

        <TabsContent value="tasks" className="animate-fade-in-up mt-0 space-y-6">
           <div className="flex justify-between items-center">
              <h3 className="text-2xl font-black uppercase">Mission Tasks</h3>
              <Button onClick={() => setIsTaskDialogOpen(true)} className="rounded-xl h-10 px-6 gap-2 font-black uppercase text-[10px]">
                 <Plus className="w-4 h-4" /> Add Task
              </Button>
           </div>
           <div className="grid grid-cols-1 gap-4">
              {tasks.length === 0 ? <EmptyState icon={ListTodo} title="No tasks resolved" description="No technical mission nodes initialized yet." /> : 
               tasks.map((t: any) => (
                 <Card key={t.id} onClick={() => { setSelectedTask(t); setIsTaskDetailOpen(true); }} className="border-none glass-card hover:bg-primary/[0.02] cursor-pointer transition-all p-6">
                    <div className="flex items-center justify-between">
                       <div className="flex items-center gap-6">
                          <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center border", t.status === 'DONE' ? "bg-green-500/10 text-green-500" : "bg-primary/5 text-primary")}>
                             <Zap className="w-5 h-5" />
                          </div>
                          <div>
                             <p className="font-bold text-sm uppercase">{t.title}</p>
                             <div className="flex items-center gap-3 mt-1">
                                <StatusIndicator status={t.status} label={t.status} className="h-5 text-[7px]" />
                                <span className="text-[9px] font-black opacity-40">ID: {t.displayId}</span>
                             </div>
                          </div>
                       </div>
                       <ChevronRight className="w-4 h-4 opacity-20" />
                    </div>
                 </Card>
               ))}
           </div>
        </TabsContent>

        <TabsContent value="cases" className="animate-fade-in-up mt-0 space-y-6">
           <div className="flex justify-between items-center">
              <h3 className="text-2xl font-black uppercase">Project Cases</h3>
              {isStaffMember && <Button onClick={() => setIsTaskDialogOpen(true)} className="rounded-xl h-10 px-6 gap-2 font-black uppercase text-[10px]"><Plus className="w-4 h-4" /> Initialize Case</Button>}
           </div>
           <div className="grid grid-cols-1 gap-4">
              {cases.length === 0 ? <EmptyState icon={Target} title="No cases resolved" description="No discovery incidents recorded." /> : 
               cases.map((c: any) => (
                 <Card key={c.id} className="border-none glass-card p-6 cursor-pointer hover:bg-primary/[0.02] transition-all">
                    <div className="flex items-center justify-between">
                       <div className="flex items-center gap-6">
                          <div className={cn("w-10 h-10 rounded-xl bg-primary/5 flex items-center justify-center border border-primary/10")}><Target className="w-5 h-5 text-primary" /></div>
                          <div><p className="font-bold text-sm uppercase">{c.title}</p><div className="flex items-center gap-3 mt-1"><StatusIndicator status={c.status} label={c.status} className="h-5 text-[7px]" /><Badge variant="outline" className="text-[7px]">{c.type}</Badge></div></div>
                       </div>
                       <ChevronRight className="w-4 h-4 opacity-20" />
                    </div>
                 </Card>
               ))}
           </div>
        </TabsContent>

        <TabsContent value="team" className="animate-fade-in-up mt-0">
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {projectMembers.length === 0 ? <EmptyState icon={Users} title="No team nodes" description="No personnel assigned to this mission." /> : 
               projectMembers.map((member: any) => (
                <Card key={member.id} className="border-none glass-card p-6 flex items-center justify-between group hover:border-primary/30 transition-all">
                   <div className="flex items-center gap-4">
                      <Avatar className="h-14 w-14 rounded-2xl border-2 border-primary/10">
                         <AvatarImage src={normalizeStorageUrl(member.photoURL)} className="object-cover" />
                         <AvatarFallback className="font-black bg-primary/5 text-primary">{member.name?.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div>
                         <p className="font-black text-sm uppercase">{member.name}</p>
                         <p className="text-[10px] font-bold text-muted-foreground uppercase">{member.designation}</p>
                         <div className="flex items-center gap-2 mt-2">
                            <StatusIndicator status={member.status} label={member.status} className="h-4 text-[7px]" />
                         </div>
                      </div>
                   </div>
                   <Button variant="ghost" size="icon" className="rounded-xl opacity-0 group-hover:opacity-100 transition-opacity">
                      <ArrowUpRight className="w-4 h-4" />
                   </Button>
                </Card>
              ))}
           </div>
        </TabsContent>

        <TabsContent value="files" className="animate-fade-in-up mt-0">
           <Card className="border-none glass-card overflow-hidden">
              <Table>
                 <TableHeader><TableRow><TableHead>Identity Node / ID</TableHead><TableHead>Type</TableHead><TableHead>Stabilized</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
                 <TableBody>
                    {aggregatedDocs.length === 0 ? <TableRow><TableCell colSpan={4} className="text-center p-20 opacity-40 uppercase font-black text-xs">No artifacts resolved</TableCell></TableRow> : 
                     aggregatedDocs.map((doc: any) => (
                       <TableRow key={doc.id} className="group hover:bg-secondary/5 transition-all">
                          <TableCell><div className="flex items-center gap-4"><div className="w-10 h-10 rounded-xl bg-primary/5 flex items-center justify-center border border-primary/20"><FileText className="w-5 h-5 text-primary" /></div><div><p className="font-bold text-sm truncate max-w-xs">{doc.title}</p><p className="text-[9px] font-mono opacity-60 uppercase">{doc.displayId}</p></div></div></TableCell>
                          <TableCell><Badge variant="outline" className="text-[8px] font-black uppercase">{doc.category}</Badge></TableCell>
                          <TableCell className="text-[10px] font-bold text-muted-foreground uppercase">{doc.date ? format(doc.date, 'MMM dd, yyyy') : 'Recently'}</TableCell>
                          <TableCell className="text-right"><Button variant="ghost" size="icon" onClick={() => window.open(doc.url, '_blank')} className="rounded-xl"><Download className="w-4 h-4" /></Button></TableCell>
                       </TableRow>
                     ))}
                 </TableBody>
              </Table>
           </Card>
        </TabsContent>

        <TabsContent value="blueprint" className="animate-fade-in-up mt-0 space-y-8">
           <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2">
                 <Card className="border-none glass-card p-10 space-y-8">
                    <h3 className="text-2xl font-black uppercase flex items-center gap-3"><Code className="w-6 h-6 text-primary" /> Technical Narrative</h3>
                    <div className="p-8 bg-secondary/5 rounded-[2.5rem] border border-border/40 italic">
                       <p className="text-lg font-medium text-muted-foreground leading-relaxed">{project.description}</p>
                    </div>
                 </Card>
              </div>
              <div className="space-y-8">
                 <GlassCard className="p-8 space-y-6">
                    <h4 className="text-xs font-black uppercase tracking-widest text-primary">Service Module</h4>
                    <div className="space-y-4">
                       <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center"><Zap className="w-6 h-6 text-primary" /></div>
                       <p className="text-xl font-black uppercase tracking-tight">{(serviceNode as any)?.title || 'Registry Node'}</p>
                       <p className="text-xs font-medium text-muted-foreground leading-relaxed">{(serviceNode as any)?.description || 'Technical specifications pending stabilization.'}</p>
                    </div>
                 </GlassCard>
              </div>
           </div>
        </TabsContent>

        <TabsContent value="finance" className="animate-fade-in-up mt-0 space-y-8">
           <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="border-none glass-card p-8 bg-primary text-primary-foreground shadow-2xl">
                 <p className="text-[10px] font-black uppercase opacity-60 mb-2">Revenue Node</p>
                 <p className="text-4xl font-black tracking-tighter">${projectIncome.reduce((acc: number, curr: any) => acc + (curr.amount || 0), 0).toLocaleString()}</p>
              </Card>
              <Card className="border-none glass-card p-8">
                 <p className="text-[10px] font-black uppercase opacity-40 mb-2">Operational Spend</p>
                 <p className="text-4xl font-black tracking-tighter text-destructive">${projectExpenses.reduce((acc: number, curr: any) => acc + (curr.amount || 0), 0).toLocaleString()}</p>
              </Card>
              <Card className="border-none glass-card p-8">
                 <p className="text-[10px] font-black uppercase opacity-40 mb-2">Outstanding Ledger</p>
                 <p className="text-4xl font-black tracking-tighter text-orange-600">${projectInvoices.filter((i: any) => i.status !== 'PAID').reduce((acc: number, curr: any) => acc + (curr.balance || 0), 0).toLocaleString()}</p>
              </Card>
           </div>
        </TabsContent>

        <TabsContent value="invoices" className="animate-fade-in-up mt-0">
           <Card className="border-none glass-card overflow-hidden">
              <Table>
                 <TableHeader><TableRow><TableHead>Invoice ID</TableHead><TableHead>Value</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Action</TableHead></TableRow></TableHeader>
                 <TableBody>
                    {projectInvoices.length === 0 ? <TableRow><TableCell colSpan={4} className="text-center p-20 opacity-40 uppercase font-black text-xs">No invoices resolved</TableCell></TableRow> : 
                     projectInvoices.map((inv: any) => (
                       <TableRow key={inv.id}>
                          <TableCell className="font-black text-sm">{inv.displayId}</TableCell>
                          <TableCell className="font-black text-sm">${inv.total.toLocaleString()}</TableCell>
                          <TableCell><StatusIndicator status={inv.status} label={inv.status} /></TableCell>
                          <TableCell className="text-right"><Link href={`/dashboard/finances/invoices/${inv.id}`}><Button variant="ghost" size="icon" className="rounded-xl"><ArrowUpRight className="w-4 h-4" /></Button></Link></TableCell>
                       </TableRow>
                     ))}
                 </TableBody>
              </Table>
           </Card>
        </TabsContent>

        <TabsContent value="agreement" className="animate-fade-in-up mt-0">
           {agreements.length === 0 ? <EmptyState icon={ShieldCheck} title="No instruments resolved" description="No strategic agreement node linked to this project." /> : 
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
               {agreements.map((a: any) => (
                 <Card key={a.id} className="border-none glass-card p-10 space-y-8 group hover:scale-[1.01] transition-all">
                    <div className="flex justify-between items-start">
                       <div className="space-y-1">
                          <Badge variant="outline" className="text-[8px] font-mono opacity-60 uppercase">{a.displayId}</Badge>
                          <h4 className="text-2xl font-black uppercase tracking-tight group-hover:text-primary transition-colors">{a.title}</h4>
                       </div>
                       <StatusIndicator status={a.status} label={a.status} />
                    </div>
                    <Link href={`/dashboard/agreements/${a.id}`} className="inline-flex items-center gap-2 text-[10px] font-black uppercase text-primary hover:underline">Open Instrument <ArrowRight className="w-4 h-4" /></Link>
                 </Card>
               ))}
            </div>
           }
        </TabsContent>

        <TabsContent value="communication" className="animate-fade-in-up mt-0">
           <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <Card className="border-none glass-card p-10 space-y-8">
                 <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-3"><MessageSquare className="w-6 h-6 text-primary" /> Active Channels</h3>
                 {chatRooms.length === 0 ? <p className="text-xs font-bold text-muted-foreground opacity-40 text-center py-8 border-2 border-dashed rounded-3xl">No rooms initialized.</p> : 
                  chatRooms.map((room: any) => (
                   <Link key={room.id} href={`/dashboard/chat?roomId=${room.id}`}>
                      <div className="p-4 bg-secondary/5 rounded-2xl border border-transparent hover:border-primary/20 transition-all flex items-center justify-between group">
                         <div className="flex items-center gap-4"><div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center"><MessageSquare className="w-5 h-5 text-primary" /></div><span className="font-bold text-sm uppercase">{room.title}</span></div>
                         <ChevronRight className="w-4 h-4 opacity-20 group-hover:opacity-100" />
                      </div>
                   </Link>
                  ))}
              </Card>
              <Card className="border-none glass-card p-10 space-y-8">
                 <h3 className="text-xl font-black uppercase flex items-center gap-3"><Mail className="w-6 h-6 text-primary" /> Email Thread</h3>
                 <EmptyState icon={Inbox} title="IMAP Registry Idle" description="Correspondence threading not enabled for this node." className="border-none p-0" />
              </Card>
           </div>
        </TabsContent>

        <TabsContent value="changes" className="animate-fade-in-up mt-0 space-y-8">
           <div className="flex justify-between items-center">
              <h3 className="text-2xl font-black uppercase">Production Snapshots</h3>
              {isStaffMember && <Button variant="outline" className="rounded-xl h-10 px-6 gap-2 font-black uppercase text-[10px] border-border/50"><RefreshCcw className="w-4 h-4" /> Capture Snapshot</Button>}
           </div>
           {versions.length === 0 ? <EmptyState icon={HistoryIcon} title="No snapshots resolved" description="No technical snapshots have been archived for this mission." /> : 
            <div className="space-y-4">
               {versions.map((v: any) => (
                 <Card key={v.id} className="border-none glass-card p-6 flex items-center justify-between group hover:border-primary/20 transition-all">
                    <div className="flex items-center gap-6">
                       <div className="w-12 h-12 bg-primary/5 rounded-2xl flex items-center justify-center border border-primary/10"><HistoryIcon className="w-6 h-6 text-primary" /></div>
                       <div><p className="font-black text-xl leading-none">v{v.versionNumber}</p><p className="text-[9px] font-black uppercase opacity-40 mt-1">{v.capturedAt ? format(resolveDate(v.capturedAt)!, 'PPPpp') : '---'}</p></div>
                    </div>
                    <Badge variant="outline" className="text-[8px] font-black uppercase border-primary/20 text-primary">STABILIZED</Badge>
                 </Card>
               ))}
            </div>
           }
        </TabsContent>

        <TabsContent value="devops" className="animate-fade-in-up mt-0 space-y-8">
           <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <Card className="border-none glass-card p-10 space-y-8">
                 <h3 className="text-xl font-black uppercase flex items-center gap-3"><Globe className="w-6 h-6 text-primary" /> Infrastructure Nodes</h3>
                 {domains.length === 0 ? <p className="text-xs font-bold text-muted-foreground opacity-40 text-center py-8">No domains resolved.</p> : 
                  domains.map((d: any) => (
                    <div key={d.id} className="p-4 bg-secondary/5 rounded-2xl border border-transparent hover:border-primary/20 transition-all flex items-center justify-between">
                       <div className="flex items-center gap-4"><Globe className="w-4 h-4 text-primary" /><span className="text-xs font-bold">{d.domain}</span></div>
                       <StatusIndicator status={d.monitoringStatus} label={d.monitoringStatus} />
                    </div>
                  ))}
              </Card>
              <Card className="border-none glass-card p-10 space-y-8">
                 <h3 className="text-xl font-black uppercase flex items-center gap-3"><Activity className="w-6 h-6 text-primary" /> Telemetry Scan</h3>
                 <EmptyState icon={Activity} title="Scanning Quiescent" description="Live technical telemetry monitoring not yet initialized." className="border-none p-0" />
              </Card>
           </div>
        </TabsContent>

        <TabsContent value="activity" className="animate-fade-in-up mt-0">
           <Card className="border-none glass-card p-10">
              <h3 className="text-2xl font-black uppercase mb-10">Registry Audit Log</h3>
              <div className="space-y-8">
                 {(projectLogs || []).map((log: any) => (
                   <div key={log.id} className="flex gap-6 group">
                      <div className="w-10 h-10 bg-primary/5 rounded-xl border border-primary/10 flex items-center justify-center shrink-0 shadow-inner"><Activity className="w-5 h-5 text-primary" /></div>
                      <div className="flex-1 min-w-0">
                         <div className="flex justify-between items-start">
                            <p className="font-black text-sm uppercase leading-none">{log.action?.replace(/_/g, ' ')}</p>
                            <span className="text-[8px] font-bold text-muted-foreground uppercase opacity-60">{log.createdAt ? format(resolveDate(log.createdAt)!, 'HH:mm:ss') : 'LIVE'}</span>
                         </div>
                         <p className="text-xs font-medium text-muted-foreground mt-2 opacity-80">{log.actorEmail}</p>
                      </div>
                   </div>
                 ))}
                 {(projectLogs || []).length === 0 && <p className="text-center p-20 opacity-40 font-black text-xs uppercase">No activity nodes recorded</p>}
              </div>
           </Card>
        </TabsContent>

        <TabsContent value="completion" className="animate-fade-in-up mt-0">
           <Card className="border-none glass-card p-16 text-center space-y-10 rounded-[4rem]">
              <div className="w-24 h-24 bg-primary/10 rounded-[3rem] flex items-center justify-center mx-auto border border-primary/20"><Rocket className="w-12 h-12 text-primary" /></div>
              <div className="space-y-4">
                 <h2 className="text-4xl font-black uppercase tracking-tighter">Mission Terminus</h2>
                 <p className="text-lg font-medium text-muted-foreground max-xl mx-auto leading-relaxed">Finalize the production registry node, stabilize binary artifacts, and initialize the support handshake cycle.</p>
              </div>
              <Button onClick={() => setIsCompletionDialogOpen(true)} className="h-16 px-16 rounded-[2rem] bg-primary text-white font-black uppercase text-xs tracking-widest shadow-3xl">Initialize Completion Protocol</Button>
           </Card>
        </TabsContent>
      </Tabs>

      {/* --- REUSED DIALOG NODES --- */}
      <Dialog open={isTaskDialogOpen} onOpenChange={setIsTaskDialogOpen}>
        <DialogContent className="glass-card border-none max-w-4xl rounded-[3rem] p-0 overflow-hidden h-[80vh] flex flex-col shadow-3xl">
          <header className="p-8 border-b bg-secondary/5 flex justify-between items-center shrink-0">
             <div className="flex items-center gap-4"><div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20"><Target className="w-7 h-7 text-primary" /></div><DialogTitle className="text-2xl font-black uppercase tracking-tight">Initialize Task Node</DialogTitle></div>
             <Button variant="ghost" size="icon" onClick={() => setIsTaskDialogOpen(false)}><X className="w-6 h-6" /></Button>
          </header>
          <div className="flex-1 py-8 px-10 space-y-8 overflow-y-auto custom-scrollbar pr-4">
             <div className="space-y-2"><Label className="text-[10px] font-black uppercase">Title</Label><Input value={taskForm.title} onChange={e => setTaskForm({...taskForm, title: e.target.value})} className="h-12 rounded-xl font-bold" /></div>
             <div className="space-y-2"><Label className="text-[10px] font-black uppercase">Technical Brief</Label><Textarea value={taskForm.description} onChange={e => setTaskForm({...taskForm, description: e.target.value})} className="min-h-[120px] rounded-2xl" /></div>
          </div>
          <DialogFooter className="p-8 bg-secondary/5 border-t"><Button onClick={handleCreateTask} disabled={isProcessing === 'save_task'} className="px-12 h-14 rounded-3xl bg-primary text-white font-black uppercase text-xs">Stabilize Node</Button></DialogFooter>
        </DialogContent>
      </Dialog>
      
      <div className="pt-20 text-center space-y-6 opacity-30 select-none">
         <ShieldCheck className="w-6 h-6 text-primary mx-auto mb-4" />
         <p className="text-[9px] font-black uppercase tracking-[0.5em] px-4">
            APN BUSINESS OS • GLOBAL MISSION REGISTRY • PROTECTED IDENTITY MESH
         </p>
      </div>
    </div>
  );
}

function Table({ children }: { children: React.ReactNode }) {
  return <table className="w-full text-left">{children}</table>;
}
function TableHeader({ children }: { children: React.ReactNode }) {
  return <thead className="bg-secondary/5 border-b border-border/30">{children}</thead>;
}
function TableBody({ children }: { children: React.ReactNode }) {
  return <tbody className="divide-y divide-border/20">{children}</tbody>;
}
function TableRow({ children, className }: { children: React.ReactNode, className?: string }) {
  return <tr className={cn("group", className)}>{children}</tr>;
}
function TableHead({ children, className }: { children: React.ReactNode, className?: string }) {
  return <th className={cn("p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground", className)}>{children}</th>;
}
function TableCell({ children, className }: { children: React.ReactNode, className?: string }) {
  return <td className={cn("p-6 text-sm font-medium", className)}>{children}</td>;
}
    