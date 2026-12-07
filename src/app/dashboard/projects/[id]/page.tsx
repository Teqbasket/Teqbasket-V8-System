'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { 
  Activity, 
  AlertCircle, 
  Archive, 
  ArrowLeft, 
  ArrowUpRight, 
  BadgeCheck, 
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
  ChevronRight, 
  ClipboardCheck, 
  ClipboardList, 
  Clock, 
  Cloud, 
  Code, 
  CreditCard, 
  Database, 
  DollarSign, 
  Download, 
  Edit3, 
  ExternalLink, 
  Eye, 
  File as FileIcon, 
  FileCheck, 
  FileEdit, 
  FileSearch, 
  FileText, 
  Globe, 
  History, 
  Layout, 
  LayoutGrid, 
  Link as LinkIcon, 
  Layers,
  ListTodo, 
  Lock, 
  Loader2, 
  MessageSquare, 
  Monitor, 
  MonitorCheck, 
  MoreVertical, 
  Mountain, 
  Palette, 
  Paperclip, 
  Plus, 
  PlusCircle, 
  Printer, 
  Rocket, 
  RotateCcw, 
  Save, 
  ShieldCheck, 
  ShieldAlert,
  Shield,
  Smartphone, 
  Star, 
  Target, 
  Terminal, 
  Timer, 
  Trash2, 
  TrendingUp, 
  TrendingDown, 
  TriangleAlert, 
  Upload, 
  User, 
  UserCheck, 
  Users, 
  Wallet, 
  X, 
  Zap, 
  CheckSquare, 
  Settings, 
  FileSignature, 
  Receipt, 
  Share2, 
  Inbox, 
  Info,
  Move,
  Workflow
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
import { normalizeStorageUrl } from '@/lib/media-utils';
import { where, orderBy } from 'firebase/firestore';
import { cn } from '@/lib/utils';
import { Checkbox } from '@/components/ui/checkbox';

const PROJECT_STATUSES = [
  'PLANNING', 'APPROVED', 'TEAM_ASSIGNMENT', 'READINESS', 'ACTIVE', 
  'DEVELOPMENT', 'TESTING', 'CLIENT_REVIEW', 'COMPLETED', 'DOCUMENTS', 
  'PORTFOLIO_DRAFT', 'REVIEW_REQUEST', 'MONITORING', 'MAINTENANCE'
];

const ICON_MAP: Record<string, any> = {
  Code, Binary, Zap, Briefcase, Layout, Layers, FileText, Globe, Monitor, Smartphone, ShieldCheck, Target, Box
};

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

  useEffect(() => { setHasMounted(true); }, []);

  const { data: project, loading: projectLoading } = useDocMesh<any>('projects', id);
  const { data: client } = useDocMesh<any>('clients', project?.clientId || '');

  const standardConstraints = useMemo(() => [
    where('projectId', '==', id),
    where('isDeleted', '==', false),
    orderBy('createdAt', 'desc')
  ], [id]);

  const { data: tasks } = useQueryMesh<any>('tasks', standardConstraints, 200, permissionsLoaded && !!id);
  const { data: staffMembers } = useQueryMesh<any>('staff_members', [where('isDeleted', '==', false)], 100, permissionsLoaded);
  const { data: cases } = useQueryMesh<any>(`projects/${id}/cases`, [where('isDeleted', '==', false), orderBy('reportedAt', 'desc')], 50, !!id && hasMounted);
  const { data: documents } = useQueryMesh<any>('documents', standardConstraints, 100, !!id && hasMounted);
  const { data: agreements } = useQueryMesh<any>('agreements', standardConstraints, 50, !!id && hasMounted);
  const { data: projectInvoices } = useQueryMesh<any>('invoices', standardConstraints, 50, hasMounted);
  const { data: projectIncome } = useQueryMesh<any>('income', standardConstraints, 50, hasMounted);
  const { data: projectActivity } = useQueryMesh<any>('auditLogs', [where('resourceId', '==', id), orderBy('createdAt', 'desc')], 20, hasMounted);
  const { data: versions } = useQueryMesh<any>(`projects/${id}/versions`, [where('isDeleted', '==', false), orderBy('capturedAt', 'desc')], 50, !!id && hasMounted);
  
  const { data: techStack } = useQueryMesh<any>('managed_content', [
    where('category', '==', 'TECHNOLOGY'),
    where('status', '==', 'published'),
    where('isDeleted', '==', false),
    orderBy('displayOrder', 'asc')
  ], 100, permissionsLoaded);

  const [form, setForm] = useState<any>({
    title: '',
    description: '',
    projectId: id,
    clientId: '',
    systemId: 'CORE',
    priority: 'NORMAL',
    status: 'TODO',
    assignees: [] as string[],
    estimatedHours: '',
    startDate: '',
    dueDate: '',
    checklist: [] as { id: string; label: string; completed: boolean }[],
    attachments: [] as any[],
    dependencies: [] as string[]
  });

  const [selectedTask, setSelectedTask] = useState<any>(null);

  const resolveDate = (val: any) => {
    if (!val) return null;
    if (typeof val.toDate === 'function') return val.toDate();
    if (val instanceof Date) return val;
    return new Date(val);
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

  const handleToggleStaff = (uid: string) => {
    setForm((prev: any) => {
      const current = prev.assignees || [];
      const updated = current.includes(uid) 
        ? current.filter((id: string) => id !== uid) 
        : [...current, uid];
      return { ...prev, assignees: updated };
    });
  };

  const handleEditTaskNode = (task: any) => {
    setSelectedTask(task);
    setForm({
      title: task.title || '',
      description: task.description || '',
      projectId: task.projectId || id,
      clientId: task.clientId || project?.clientId,
      systemId: task.systemId || 'CORE',
      priority: task.priority || 'NORMAL',
      status: task.status || 'TODO',
      assignees: task.assignees || [],
      estimatedHours: task.estimatedHours?.toString() || '',
      startDate: task.startDate || '',
      dueDate: task.dueDate || '',
      checklist: task.checklist || [],
      attachments: task.attachments || [],
      dependencies: task.dependencies || []
    });
    setIsTaskDialogOpen(true);
  };

  const handleSaveTask = async () => {
    if (!user) return;
    setIsProcessing('save_task');
    try {
      const payload = {
        ...form,
        projectId: id,
        clientId: project?.clientId,
        projectTitle: project?.title,
        clientName: project?.clientName,
        estimatedHours: parseFloat(form.estimatedHours) || 0
      };

      const result = selectedTask 
        ? await updateTaskNode(selectedTask.id, payload)
        : await createTaskNode(payload);

      if (result.success) {
        toast({ title: selectedTask ? "Task Node Updated" : "Task Initialized" });
        setIsTaskDialogOpen(false);
      } else {
        toast({ variant: "destructive", title: "Sync Failed", description: result.error });
      }
    } finally { setIsProcessing(null); }
  };

  if (projectLoading || !permissionsLoaded || !hasMounted) {
     return (
       <div className="flex flex-col items-center justify-center p-24 space-y-6">
         <Loader2 className="animate-spin text-primary w-12 h-12" />
         <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground animate-pulse">Syncing Mission Hub...</p>
       </div>
     );
  }

  const isStaffMember = permissionsLoaded && profile?.roles?.some((r: string) => r !== 'CLIENT');

  const tabList = [
    { id: 'overview', label: 'Overview', icon: LayoutGrid },
    { id: 'timeline', label: 'Timeline', icon: Calendar },
    { id: 'tasks', label: 'Tasks', icon: ListTodo },
    { id: 'cases', label: 'Cases', icon: ShieldAlert },
    { id: 'team', label: 'Team', icon: Users },
    { id: 'files', label: 'Files', icon: Database },
    { id: 'blueprint', label: 'Blueprint', icon: FileText },
    { id: 'finance', label: 'Finance', icon: Wallet, permission: APN_PERMISSIONS.FINANCE_READ },
    { id: 'invoices', label: 'Invoices', icon: Receipt },
    { id: 'agreement', label: 'Agreement', icon: FileSignature },
    { id: 'communication', label: 'Communication', icon: MessageSquare },
    { id: 'changes', label: 'Changes', icon: History },
    { id: 'devops', label: 'DevOps', icon: Globe },
    { id: 'activity', label: 'Activity', icon: Activity },
    { id: 'completion', label: 'Completion', icon: Rocket },
  ];

  return (
    <div className="space-y-8 pb-32 animate-fade-in-up">
      <div className="space-y-4">
        <nav className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
          <Link href="/dashboard/projects" className="hover:text-primary transition-colors">Projects</Link>
          <ChevronRight className="w-3 h-3" />
          <span className="text-primary">{project?.displayId}</span>
        </nav>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
           <div className="space-y-1">
              <h1 className="text-4xl md:text-5xl font-black tracking-tighter text-gradient leading-[0.9] uppercase font-headline">
                {project?.title}
              </h1>
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest opacity-60">Mission Hub • {client?.company}</p>
           </div>
           <div className="flex items-center gap-3">
              <Button variant="outline" className="rounded-xl h-11 border-border/50 gap-2 font-black uppercase text-[10px]">
                <Edit3 className="w-4 h-4" /> Edit Mesh
              </Button>
              <Button onClick={() => { setSelectedTask(null); setIsTaskDialogOpen(true); }} className="rounded-xl h-11 bg-primary text-white shadow-xl gap-2 font-black uppercase text-[10px]">
                <Plus className="w-4 h-4" /> Add Task
              </Button>
           </div>
        </div>
      </div>

      <Card className="border-none glass-card shadow-2xl overflow-hidden rounded-[2.5rem]">
        <CardContent className="p-6">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-6 items-center">
            <div className="space-y-1.5"><Label className="text-[8px] font-black uppercase opacity-40">Entity</Label><div className="flex items-center gap-2"><Building2 className="w-4 h-4 text-primary" /><p className="text-xs font-bold truncate">{client?.company || project?.clientName}</p></div></div>
            <div className="space-y-1.5"><Label className="text-[8px] font-black uppercase opacity-40">Status</Label><StatusIndicator status={project?.status} label={project?.status} className="h-6" /></div>
            <div className="space-y-1.5"><Label className="text-[8px] font-black uppercase opacity-40">Priority</Label><Badge variant={project?.priority === 'CRITICAL' ? 'destructive' : 'secondary'} className="h-6 font-black text-[9px] px-3">{project?.priority}</Badge></div>
            <div className="space-y-1.5"><Label className="text-[8px] font-black uppercase opacity-40">Progress</Label><div className="flex flex-col gap-1"><p className="text-xs font-black leading-none">{calculatedProgress}%</p><Progress value={calculatedProgress} className="h-1" /></div></div>
            <div className="space-y-1.5"><Label className="text-[8px] font-black uppercase opacity-40">Terminus</Label><div className="flex items-center gap-2"><Calendar className="w-4 h-4 text-primary" /><p className="text-xs font-bold">{project?.targetDate ? format(resolveDate(project.targetDate)!, 'MMM dd, yyyy') : 'TBD'}</p></div></div>
            <div className="space-y-1.5 col-span-2"><Label className="text-[8px] font-black uppercase opacity-40">Team Mesh</Label><div className="flex -space-x-2">{projectMembers.slice(0, 4).map((member: any) => (<Avatar key={member.id} className="h-8 w-8 border-2 border-background"><AvatarFallback className="text-[7px] font-bold bg-primary/10 text-primary">{member.name?.charAt(0)}</AvatarFallback></Avatar>))}</div></div>
          </div>
        </CardContent>
      </Card>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="bg-secondary/30 p-1.5 rounded-[2rem] border border-border/40 backdrop-blur-sm h-auto inline-flex flex-wrap overflow-x-auto no-scrollbar mb-8">
           {tabList.filter(t => !t.permission || hasPermission(t.permission as any)).map(tab => (
             <TabsTrigger key={tab.id} value={tab.id} className="px-6 py-2.5 rounded-[1.5rem] font-bold transition-all text-[11px] uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:text-primary gap-2">
                <tab.icon className="w-3.5 h-3.5" /> {tab.label}
             </TabsTrigger>
           ))}
        </TabsList>

        <TabsContent value="overview" className="space-y-8 mt-0 animate-fade-in-up">
           <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
              <Card className="p-8 glass-card border-none flex flex-col items-center justify-center space-y-6 lg:col-span-1 rounded-[3rem] shadow-2xl">
                 <div className="relative w-36 h-36 flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                      <circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-secondary/20" />
                      <circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="8" fill="transparent" strokeDasharray="282.7" strokeDashoffset={282.7 - (282.7 * calculatedProgress) / 100} className="text-primary transition-all duration-1000 ease-out" />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-4xl font-black tracking-tighter">{calculatedProgress}%</span>
                      <span className="text-[8px] font-black uppercase text-muted-foreground opacity-60">Mission Flow</span>
                    </div>
                 </div>
                 <ProjectHealthIndicator project={project as any} />
              </Card>
              
              <Card className="p-10 glass-card border-none lg:col-span-2 rounded-[3rem] shadow-2xl space-y-8">
                 <div className="space-y-4">
                    <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-3 font-headline text-primary">
                       <Target className="w-5 h-5" /> Strategic Discovery Brief
                    </h3>
                    <p className="text-sm font-medium text-muted-foreground leading-relaxed italic border-l-4 border-primary/20 pl-8 py-2">
                       {project?.description || 'No technical brief stabilized.'}
                    </p>
                 </div>
                 
                 <div className="grid grid-cols-2 gap-8 pt-6 border-t border-border/10">
                    <div className="space-y-1">
                       <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Registry ID</p>
                       <p className="font-mono text-xs font-bold text-primary">{project.displayId}</p>
                    </div>
                    <div className="space-y-1">
                       <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Client Entity</p>
                       <p className="font-bold text-xs uppercase">{client?.company || project.clientName}</p>
                    </div>
                 </div>
              </Card>

              <div className="lg:col-span-1 space-y-8">
                 <Card className="p-8 glass-card border-none bg-primary/5 flex flex-col justify-center space-y-6 rounded-[2rem]">
                    <div className="space-y-1">
                       <h3 className="text-[10px] font-black uppercase text-primary tracking-[0.25em]">Financial Node</h3>
                       <div className="flex justify-between items-end"><span className="text-xs font-bold opacity-40 uppercase">Capital Settled</span><span className="text-2xl font-black text-green-500">${finMetrics.paid.toLocaleString()}</span></div>
                    </div>
                    <Progress value={finMetrics.paidPerc} className="h-1.5" />
                    <p className="text-[8px] font-bold text-muted-foreground uppercase text-center">{Math.round(finMetrics.paidPerc)}% of total investment settled.</p>
                 </Card>

                 <Card className="p-8 glass-card border-none space-y-4 rounded-[2rem]">
                    <div className="flex justify-between items-center">
                       <span className="text-[9px] font-black uppercase text-muted-foreground tracking-widest">Active Personnel</span>
                       <Badge variant="outline" className="text-[8px] font-black">{projectMembers.length} NODES</Badge>
                    </div>
                    <div className="flex -space-x-3">
                       {projectMembers.map((m: any) => (
                         <Avatar key={m.id} className="h-10 w-10 border-4 border-background shadow-xl"><AvatarImage src={normalizeStorageUrl(m.photoURL)} /><AvatarFallback className="font-black text-xs">{(m.name || '?').charAt(0)}</AvatarFallback></Avatar>
                       ))}
                    </div>
                 </Card>
              </div>
           </div>
        </TabsContent>

        <TabsContent value="timeline" className="animate-fade-in-up">
           <Card className="border-none glass-card p-10 rounded-[3rem]">
              <div className="flex flex-col md:flex-row items-center justify-between gap-12 mb-12">
                 <div className="space-y-1 text-center md:text-left">
                    <h3 className="text-3xl font-black uppercase tracking-tight font-headline">Mission Timeline</h3>
                    <p className="text-sm font-medium text-muted-foreground">Technical lifecycle and milestone telemetry.</p>
                 </div>
                 <div className="flex items-center bg-secondary/10 p-2 rounded-2xl border border-border/50 gap-10 px-8">
                    <div className="text-center"><p className="text-[8px] font-black uppercase opacity-40">Start Node</p><p className="text-xs font-bold">{project.startDate ? format(resolveDate(project.startDate)!, 'MMM dd, yyyy') : 'N/A'}</p></div>
                    <div className="text-center"><p className="text-[8px] font-black uppercase opacity-40">Target Terminus</p><p className="text-xs font-black text-primary">{project.targetDate ? format(resolveDate(project.targetDate)!, 'MMM dd, yyyy') : 'TBD'}</p></div>
                 </div>
              </div>

              <div className="py-12 flex flex-col gap-16 relative">
                 <div className="absolute left-6 md:left-1/2 top-0 bottom-0 w-1 bg-border/30 -translate-x-1/2 z-0" />
                 
                 {[
                   { label: 'Initialization', status: 'COMPLETED', date: project.createdAt },
                   { label: 'Discovery & Architecture', status: project.progress >= 20 ? 'COMPLETED' : 'IN_PROGRESS', date: project.startDate },
                   { label: 'Production Activation', status: project.status === 'ACTIVE' || project.progress >= 40 ? 'COMPLETED' : 'PENDING' },
                   { label: 'Mission Terminus', status: project.status === 'COMPLETED' ? 'COMPLETED' : 'FUTURE', date: project.targetDate }
                 ].map((stage, i) => (
                   <div key={stage.label} className={cn("flex flex-col md:flex-row items-center gap-8 relative z-10", i % 2 === 0 ? "md:flex-row" : "md:flex-row-reverse")}>
                      <div className="w-12 h-12 rounded-full bg-background border-4 border-primary flex items-center justify-center shadow-2xl">
                         {stage.status === 'COMPLETED' ? <CheckCircle2 className="w-6 h-6 text-primary" /> : <Clock className="w-5 h-5 text-muted-foreground" />}
                      </div>
                      <div className={cn("flex-1 p-8 rounded-[2.5rem] border-2 bg-background/50 backdrop-blur-xl shadow-xl transition-all hover:scale-[1.02]", stage.status === 'COMPLETED' ? "border-primary/20" : "border-transparent opacity-60 grayscale")}>
                         <div className="flex justify-between items-start mb-4">
                            <h4 className="text-xl font-black uppercase tracking-tight">{stage.label}</h4>
                            <StatusIndicator status={stage.status} label={stage.status} />
                         </div>
                         <p className="text-xs font-medium text-muted-foreground">Registry node stabilized on {stage.date ? format(resolveDate(stage.date)!, 'MMM dd, yyyy') : 'TBD'}.</p>
                      </div>
                   </div>
                 ))}
              </div>
           </Card>
        </TabsContent>

        <TabsContent value="tasks" className="mt-0 animate-fade-in-up">
           <Card className="border-none glass-card overflow-hidden rounded-[3rem]">
              <Table>
                 <TableHeader>
                    <TableRow className="bg-secondary/5">
                       <TableHead className="pl-10 text-[9px] font-black uppercase tracking-widest">Task Node / ID</TableHead>
                       <TableHead className="text-[9px] font-black uppercase tracking-widest">Assignees</TableHead>
                       <TableHead className="text-center text-[9px] font-black uppercase tracking-widest">Intensity (h)</TableHead>
                       <TableHead className="text-[9px] font-black uppercase tracking-widest">Status</TableHead>
                       <TableHead className="text-[9px] font-black uppercase tracking-widest text-center">Terminus</TableHead>
                       <TableHead className="text-right pr-10 text-[9px] font-black uppercase tracking-widest">Action</TableHead>
                    </TableRow>
                 </TableHeader>
                 <TableBody>
                    {tasks.length === 0 ? (
                       <TableRow><TableCell colSpan={6} className="p-24 text-center"><EmptyState icon={ListTodo} title="No tasks found" description="Initialize the technical registry to add tasks." className="border-none" /></TableCell></TableRow>
                    ) : tasks.map(t => (
                       <TableRow key={t.id} className="group hover:bg-primary/[0.02]">
                          <TableCell className="pl-10 font-bold text-sm transition-colors group-hover:text-primary">
                             <div>
                                <p className="font-black text-sm">{t.title}</p>
                                <p className="text-[9px] font-mono opacity-60 uppercase">{t.displayId}</p>
                             </div>
                          </TableCell>
                          <TableCell>
                             <div className="flex -space-x-2">
                                {t.assignees?.map((uid: string) => {
                                   const s = staffMembers.find((m: any) => m.uid === uid || m.id === uid);
                                   return (
                                      <Avatar key={uid} className="h-7 w-7 border-2 border-background shadow-lg">
                                         <AvatarFallback className="text-[7px] font-black bg-secondary text-primary">{(s?.name || '?').charAt(0)}</AvatarFallback>
                                      </Avatar>
                                   );
                                })}
                             </div>
                          </TableCell>
                          <TableCell className="text-center font-black text-xs opacity-60">{t.trackedHours?.toFixed(1) || '0.0'}h</TableCell>
                          <TableCell><StatusIndicator status={t.status} label={t.status} /></TableCell>
                          <TableCell className="text-center text-[10px] font-bold opacity-60 uppercase">{t.dueDate ? format(new Date(t.dueDate), 'MMM dd') : 'TBD'}</TableCell>
                          <TableCell className="text-right pr-10">
                             <div className="flex justify-end gap-2">
                                <Button 
                                  variant="ghost" 
                                  size="icon" 
                                  onClick={() => handleEditTaskNode(t)} 
                                  className="h-8 w-8 rounded-lg text-primary hover:bg-primary/10"
                                >
                                   <Eye className="w-4 h-4" />
                                </Button>
                             </div>
                          </TableCell>
                       </TableRow>
                    ))}
                 </TableBody>
              </Table>
           </Card>
        </TabsContent>

        <TabsContent value="cases" className="animate-fade-in-up">
           <Card className="border-none glass-card p-10 rounded-[3rem]">
              <div className="flex justify-between items-center mb-10">
                 <div className="space-y-1">
                    <h3 className="text-2xl font-black uppercase tracking-tight">Discovery Incidents</h3>
                    <p className="text-sm font-medium text-muted-foreground">Track bugs, updates, and specialized mission nodes.</p>
                 </div>
                 <Button onClick={() => setIsCaseDialogOpen(true)} variant="outline" className="rounded-xl h-12 px-6 gap-2 border-primary/20 text-primary font-black uppercase text-[10px]">
                    <Plus className="w-4 h-4" /> Initialize Case
                 </Button>
              </div>

              {cases.length === 0 ? (
                <EmptyState icon={ShieldAlert} title="No Cases Resolved" description="Technical discovery mesh is clear." className="border-none" />
              ) : (
                <div className="space-y-4">
                   {cases.map((c: any) => (
                     <div key={c.id} className="p-6 bg-secondary/10 rounded-[2rem] border border-transparent hover:border-primary/20 transition-all group flex items-center justify-between">
                        <div className="flex items-center gap-6">
                           <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center border", c.type === 'BUG' ? "bg-destructive/10 border-destructive/20 text-destructive" : "bg-primary/5 border-primary/10 text-primary shadow-inner")}>
                              {c.type === 'BUG' ? <Zap className="w-6 h-6" /> : <Info className="w-6 h-6" />}
                           </div>
                           <div>
                              <div className="flex items-center gap-3">
                                 <p className="font-black text-lg uppercase tracking-tight">{c.title}</p>
                                 <Badge variant="outline" className="text-[7px] font-black uppercase">{c.type}</Badge>
                              </div>
                              <p className="text-[10px] font-black uppercase text-muted-foreground mt-1 opacity-60">ID: {c.displayId} • Reported {format(resolveDate(c.reportedAt)!, 'MMM dd')}</p>
                           </div>
                        </div>
                        <div className="flex items-center gap-6">
                           <StatusIndicator status={c.status} label={c.status} />
                           <Button variant="ghost" size="icon" className="rounded-xl opacity-0 group-hover:opacity-100 transition-all"><ArrowUpRight className="w-5 h-5" /></Button>
                        </div>
                     </div>
                   ))}
                </div>
              )}
           </Card>
        </TabsContent>

        <TabsContent value="team" className="animate-fade-in-up">
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {projectMembers.map((member: any) => (
                <Card key={member.id} className="border-none glass-card p-10 text-center space-y-6 group hover:scale-[1.02] transition-all duration-500 overflow-hidden rounded-[2.5rem]">
                   <div className="relative inline-flex mx-auto">
                      <Avatar className="h-24 w-24 border-4 border-background shadow-2xl rounded-[2.5rem]">
                         <AvatarImage src={normalizeStorageUrl(member.photoURL)} className="object-cover" />
                         <AvatarFallback className="font-black text-2xl bg-primary/5 text-primary">{member.name?.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div className="absolute -bottom-2 -right-2 p-2 bg-green-500 rounded-xl border-4 border-background shadow-xl">
                         <ShieldCheck className="w-4 h-4 text-white" />
                      </div>
                   </div>
                   <div className="space-y-1">
                      <h4 className="text-xl font-black uppercase tracking-tight leading-none">{member.name}</h4>
                      <p className="text-[10px] font-black uppercase text-primary tracking-widest">{member.designation}</p>
                   </div>
                   <div className="pt-6 border-t border-border/10">
                      <Link href={`/dashboard/hr/${member.uid}`}>
                         <Button variant="ghost" className="w-full rounded-xl gap-2 font-black uppercase text-[9px] tracking-widest">View Profile <ArrowUpRight className="w-3 h-3" /></Button>
                      </Link>
                   </div>
                </Card>
              ))}
           </div>
        </TabsContent>

        <TabsContent value="files" className="animate-fade-in-up">
           <Card className="border-none glass-card overflow-hidden rounded-[3rem]">
              <Table>
                 <TableHeader><TableRow className="bg-secondary/5"><TableHead className="pl-10">Artifact Name</TableHead><TableHead>Category</TableHead><TableHead>Added Date</TableHead><TableHead className="text-right pr-10">Action</TableHead></TableRow></TableHeader>
                 <TableBody>
                    {documents.length === 0 ? (
                      <TableRow><TableCell colSpan={4} className="p-24 text-center"><EmptyState icon={FileSearch} title="Registry Quiescent" description="No technical artifacts or reports found." className="border-none" /></TableCell></TableRow>
                    ) : documents.map((doc: any) => (
                      <TableRow key={doc.id}>
                        <TableCell className="pl-10 font-bold text-sm"><div className="flex items-center gap-3"><FileIcon className="w-4 h-4 text-primary opacity-40" />{doc.title}</div></TableCell>
                        <TableCell><Badge variant="outline" className="text-[8px] uppercase font-black">{doc.category}</Badge></TableCell>
                        <TableCell className="text-[10px] font-black uppercase opacity-60">{format(resolveDate(doc.createdAt)!, 'MMM dd, yyyy')}</TableCell>
                        <TableCell className="text-right pr-10"><Button variant="ghost" size="icon" onClick={() => window.open(doc.url, '_blank')} className="rounded-xl"><Download className="w-4 h-4" /></Button></TableCell>
                      </TableRow>
                    ))}
                 </TableBody>
              </Table>
           </Card>
        </TabsContent>

        <TabsContent value="blueprint" className="animate-fade-in-up">
           <Card className="border-none glass-card p-12 rounded-[3rem] space-y-12">
              <div className="space-y-4">
                 <h3 className="text-3xl font-black uppercase tracking-tight font-headline text-primary">Technical Narrative</h3>
                 <p className="text-lg font-medium text-muted-foreground leading-relaxed max-w-4xl">{project?.description || 'No discovery narrative stabilized.'}</p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-12 pt-12 border-t border-border/10">
                 <div className="space-y-6">
                    <h4 className="text-sm font-black uppercase tracking-widest text-primary flex items-center gap-2"><Layers className="w-4 h-4" /> Applied Stack</h4>
                    <div className="flex flex-wrap gap-2">
                       {project.technologies?.map((techId: string) => {
                          const tech = techStack.find((ts: any) => ts.id === techId);
                          return (
                             <Badge key={techId} variant="secondary" className="px-4 py-2 rounded-xl text-[9px] font-black uppercase bg-primary/5 text-primary border-primary/10">
                                {tech?.title || `TECH-ID: ${techId.slice(0, 8)}`}
                             </Badge>
                          );
                       })}
                    </div>
                 </div>
                 <div className="space-y-6">
                    <h4 className="text-sm font-black uppercase tracking-widest text-accent flex items-center gap-2"><Monitor className="w-4 h-4" /> Infrastructure</h4>
                    <div className="p-6 bg-secondary/5 rounded-2xl border border-border/50">
                       <p className="text-[8px] font-black uppercase opacity-40 mb-1">Production URL</p>
                       <p className="font-mono text-xs font-bold truncate text-primary">{project.productionUrl || 'NOT INITIALIZED'}</p>
                    </div>
                 </div>
              </div>
           </Card>
        </TabsContent>

        <TabsContent value="finance" className="animate-fade-in-up space-y-8">
           <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <Card className="p-10 glass-card border-none rounded-[3rem] space-y-6">
                 <DollarSign className="w-8 h-8 text-primary" />
                 <div><p className="text-4xl font-black tracking-tighter">${finMetrics.budget.toLocaleString()}</p><p className="text-[10px] font-black uppercase tracking-widest opacity-60 mt-1">Total Mission Budget</p></div>
              </Card>
              <Card className="p-10 glass-card border-none rounded-[3rem] space-y-6">
                 <TrendingUp className="w-8 h-8 text-green-500" />
                 <div><p className="text-4xl font-black tracking-tighter">${finMetrics.paid.toLocaleString()}</p><p className="text-[10px] font-black uppercase tracking-widest opacity-60 mt-1">Capital Settled (Paid)</p></div>
              </Card>
              <Card className="p-10 glass-card border-none rounded-[3rem] space-y-6">
                 <AlertCircle className={cn("w-8 h-8", finMetrics.balance > 0 ? "text-destructive" : "text-green-500")} />
                 <div><p className={cn("text-4xl font-black tracking-tighter", finMetrics.balance > 0 ? "text-destructive" : "")}>${finMetrics.balance.toLocaleString()}</p><p className="text-[10px] font-black uppercase tracking-widest opacity-60 mt-1">Outstanding Balance</p></div>
              </Card>
           </div>
           
           <Card className="border-none glass-card p-10 rounded-[3rem] space-y-10">
              <h3 className="text-2xl font-black uppercase tracking-tight flex items-center gap-3"><Zap className="w-6 h-6 text-primary" /> Stabilization Mesh</h3>
              <div className="space-y-4">
                 <div className="flex justify-between items-end"><span className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Settlement Ratio</span><span className="text-xl font-black">{Math.round(finMetrics.paidPerc)}%</span></div>
                 <Progress value={finMetrics.paidPerc} className="h-2 shadow-inner" />
                 <p className="text-[9px] font-bold text-muted-foreground uppercase text-center opacity-40">Financial health node synchronized across 11 capital handshakes.</p>
              </div>
           </Card>
        </TabsContent>

        <TabsContent value="invoices" className="animate-fade-in-up">
           <Card className="border-none glass-card overflow-hidden rounded-[3rem]">
              <Table>
                 <TableHeader><TableRow className="bg-secondary/5"><TableHead className="pl-10">Registry ID</TableHead><TableHead>Value</TableHead><TableHead>Due Terminus</TableHead><TableHead>Status</TableHead><TableHead className="text-right pr-10">Action</TableHead></TableRow></TableHeader>
                 <TableBody>
                    {projectInvoices.length === 0 ? (
                       <TableRow><TableCell colSpan={5} className="p-24 text-center"><EmptyState icon={Receipt} title="Ledger Quiescent" description="No invoices resolved for this mission." className="border-none" /></TableCell></TableRow>
                    ) : projectInvoices.map((inv: any) => (
                       <TableRow key={inv.id} className="group hover:bg-primary/[0.02]">
                          <TableCell className="pl-10 font-black text-sm uppercase">{inv.displayId}</TableCell>
                          <TableCell className="font-black text-sm">{inv.currency} {inv.total.toLocaleString()}</TableCell>
                          <TableCell className="text-[10px] font-bold opacity-60 uppercase">{inv.dueDate}</TableCell>
                          <TableCell><StatusIndicator status={inv.status} label={inv.status} /></TableCell>
                          <TableCell className="text-right pr-10"><Link href={`/dashboard/finances/invoices/${inv.id}`}><Button variant="ghost" size="icon" className="rounded-xl"><ArrowUpRight className="w-4 h-4" /></Button></Link></TableCell>
                       </TableRow>
                    ))}
                 </TableBody>
              </Table>
           </Card>
        </TabsContent>

        <TabsContent value="agreement" className="animate-fade-in-up">
           <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {agreements.length === 0 ? (
                <div className="col-span-full"><EmptyState icon={FileSignature} title="No Strategic Instruments" description="No agreement nodes resolved for this production cycle." /></div>
              ) : agreements.map((agr: any) => (
                <Card key={agr.id} className="border-none glass-card p-10 group hover:scale-[1.01] transition-all duration-500 rounded-[3rem] shadow-2xl relative overflow-hidden">
                   <div className="absolute top-0 right-0 p-8 opacity-5"><ShieldCheck className="w-24 h-24" /></div>
                   <div className="space-y-6 relative z-10">
                      <div className="flex justify-between items-start">
                         <div className="space-y-1">
                            <Badge variant="outline" className="text-primary border-primary/20 bg-primary/5 uppercase font-black text-[8px]">{agr.displayId}</Badge>
                            <h4 className="text-2xl font-black uppercase tracking-tight group-hover:text-primary transition-colors">{agr.title}</h4>
                         </div>
                         <StatusIndicator status={agr.status} label={agr.status} />
                      </div>
                      <div className="pt-8 border-t border-border/10 flex items-center justify-between">
                         <div className="flex gap-2">
                            {agr.signatures?.client && <Badge variant="success" className="text-[7px] font-black uppercase px-2 h-5">SIGNED</Badge>}
                         </div>
                         <Link href={`/dashboard/agreements/${agr.id}`} className="text-[10px] font-black uppercase tracking-widest text-primary flex items-center gap-2 hover:gap-3 transition-all">Open Instrument <ArrowRight className="w-3.5 h-3.5" /></Link>
                      </div>
                   </div>
                </Card>
              ))}
           </div>
        </TabsContent>

        <TabsContent value="communication" className="animate-fade-in-up">
           <Card className="border-none glass-card p-12 rounded-[3rem] text-center space-y-8 shadow-3xl">
              <div className="w-20 h-20 bg-primary/10 rounded-[2rem] flex items-center justify-center border border-primary/20 mx-auto shadow-inner"><MessageSquare className="w-10 h-10 text-primary" /></div>
              <div className="space-y-2">
                 <h3 className="text-3xl font-black tracking-tight font-headline">Mission Communication Mesh</h3>
                 <p className="text-muted-foreground font-medium max-sm mx-auto leading-relaxed">Initialize a real-time technical sync channel with the project team and client identities.</p>
              </div>
              <Link href={`/dashboard/chat?roomId=${id}`}><Button className="px-12 h-14 rounded-[1.5rem] shadow-3xl bg-primary text-white font-black uppercase text-xs tracking-widest gap-3"><Zap className="w-4 h-4 fill-current" /> Initialize Channel</Button></Link>
           </Card>
        </TabsContent>

        <TabsContent value="changes" className="animate-fade-in-up">
           <Card className="border-none glass-card p-10 rounded-[3rem]">
              <div className="flex justify-between items-center mb-10">
                 <div className="space-y-1">
                    <h3 className="text-2xl font-black uppercase tracking-tight">Version snapshots</h3>
                    <p className="text-sm font-medium text-muted-foreground">Historical delivery nodes and technical change logs.</p>
                 </div>
              </div>
              {versions.length === 0 ? (
                <EmptyState icon={History} title="No Versions Archived" description="Version snapshots will be stabilized here during production." className="border-none" />
              ) : (
                <div className="space-y-4">
                  {versions.map(v => (
                    <div key={v.id} className="p-6 bg-secondary/5 rounded-2xl border border-transparent hover:border-primary/20 transition-all flex items-center justify-between">
                       <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-primary/5 rounded-xl flex items-center justify-center border border-primary/20 shadow-inner"><Box className="w-5 h-5 text-primary" /></div>
                          <div><p className="font-bold text-sm">Version {v.versionNumber}</p><p className="text-[10px] font-mono opacity-40 uppercase">{format(resolveDate(v.capturedAt)!, 'PPpp')}</p></div>
                       </div>
                       <Button variant="ghost" size="icon" className="rounded-xl"><ArrowUpRight className="w-4 h-4" /></Button>
                    </div>
                  ))}
                </div>
              )}
           </Card>
        </TabsContent>

        <TabsContent value="devops" className="animate-fade-in-up">
           <Card className="border-none glass-card p-10 rounded-[3rem] space-y-10">
              <div className="flex justify-between items-center">
                 <div className="space-y-1">
                    <h3 className="text-2xl font-black uppercase tracking-tight">Infrastructure Mesh</h3>
                    <p className="text-sm font-medium text-muted-foreground">Digital asset monitoring and endpoint health.</p>
                 </div>
                 <Badge variant="success" className="px-4 py-1.5 font-black text-[9px] uppercase tracking-widest"><ShieldCheck className="w-3 h-3 mr-2" /> MONITORING ACTIVE</Badge>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                 <div className="p-8 bg-secondary/5 rounded-[2rem] border border-border/40 space-y-4 shadow-inner">
                    <div className="flex items-center gap-3"><Globe className="w-5 h-5 text-primary" /><p className="text-[10px] font-black uppercase tracking-widest">Production Domain</p></div>
                    <p className="font-mono text-xs font-bold truncate text-primary">{project.productionUrl || 'NOT INITIALIZED'}</p>
                 </div>
                 <div className="p-8 bg-secondary/5 rounded-[2rem] border border-border/40 space-y-4 shadow-inner">
                    <div className="flex items-center gap-3"><Zap className="w-5 h-5 text-accent" /><p className="text-[10px] font-black uppercase tracking-widest">Mesh Health</p></div>
                    <div className="flex items-center gap-3"><div className="w-2 h-2 rounded-full bg-green-500 animate-pulse shadow-[0_0_10px_green]" /><p className="text-xs font-bold uppercase">Optimal</p></div>
                 </div>
              </div>
           </Card>
        </TabsContent>

        <TabsContent value="activity" className="mt-0 animate-fade-in-up">
           <Card className="border-none glass-card p-10 space-y-10 rounded-[3rem]">
              <div className="flex items-center gap-4">
                 <History className="w-7 h-7 text-primary" />
                 <h3 className="text-2xl font-black uppercase tracking-tight font-headline">Forensic Ledger</h3>
              </div>
              <div className="space-y-4">
                {projectActivity.length === 0 ? (
                  <p className="text-center py-12 text-sm font-black uppercase opacity-20 tracking-widest">No activities recorded in ledger</p>
                ) : projectActivity.map(log => (
                  <div key={log.id} className="flex justify-between items-center p-5 bg-secondary/5 rounded-2xl border border-transparent hover:border-primary/20 transition-all group">
                    <div className="flex items-center gap-6">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20 shrink-0 shadow-inner group-hover:scale-110 transition-transform">
                        <Activity className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-bold text-sm uppercase tracking-tight transition-colors group-hover:text-primary">{log.action?.replace(/_/g, ' ')}</p>
                        <p className="text-[10px] font-medium text-muted-foreground mt-1 opacity-60">By {log.actorEmail}</p>
                      </div>
                    </div>
                    <div className="text-right">
                       <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-40">
                         {log.createdAt ? format(resolveDate(log.createdAt)!, 'MMM dd, yyyy HH:mm:ss') : 'LIVE'}
                       </span>
                    </div>
                  </div>
                ))}
              </div>
           </Card>
        </TabsContent>

        <TabsContent value="completion" className="animate-fade-in-up">
           <Card className="border-none glass-card p-12 rounded-[3rem] text-center space-y-8 shadow-3xl bg-primary/5">
              <div className="w-20 h-20 bg-primary/10 rounded-[2rem] flex items-center justify-center border border-primary/20 mx-auto shadow-inner"><Rocket className="w-10 h-10 text-primary animate-pulse" /></div>
              <div className="space-y-2">
                 <h3 className="text-3xl font-black tracking-tight font-headline">Completion Protocol</h3>
                 <p className="text-muted-foreground font-medium max-sm mx-auto leading-relaxed">This node reaches its terminus once all deliverables are verified and stabilized.</p>
              </div>
              <Link href={`/dashboard/projects/${id}/report`}><Button className="px-12 h-14 rounded-[1.5rem] shadow-3xl bg-primary text-white font-black uppercase text-xs tracking-widest gap-3"><ShieldCheck className="w-4 h-4" /> Final Report</Button></Link>
           </Card>
        </TabsContent>
      </Tabs>
      
      <div className="pt-24 text-center space-y-8 opacity-30 select-none border-t border-border/20">
         <ShieldCheck className="w-10 h-10 text-primary mx-auto" />
         <div className="space-y-2">
            <p className="text-[10px] font-black uppercase tracking-[0.6em] px-4 leading-loose">
               APN BUSINESS OS • GLOBAL MISSION HUB • REGISTRY NODE 01 • SECURE IDENTITY MESH
            </p>
            <div className="flex justify-center gap-8 text-[8px] font-black uppercase tracking-[0.2em] opacity-60">
               <span>PROTO: V8.5.1</span>
               <span>AUTH: RBAC_ENFORCED</span>
               <span>MESH: PRODUCTION_KERNEL</span>
            </div>
         </div>
      </div>

      <Dialog open={isTaskDialogOpen} onOpenChange={(open) => {
        setIsTaskDialogOpen(open);
        if (!open) setSelectedTask(null);
      }}>
        <DialogContent className="glass-card border-none max-w-4xl rounded-[3rem] p-0 overflow-hidden h-[90vh] flex flex-col shadow-[0_50px_100px_rgba(0,0,0,0.5)]">
          <header className="p-8 md:p-12 border-b bg-background flex justify-between items-center shrink-0">
             <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-secondary/20 rounded-2xl flex items-center justify-center border border-border/50">
                   <ClipboardList className="w-7 h-7 text-foreground" />
                </div>
                <div>
                   <DialogTitle className="text-2xl font-black uppercase tracking-tight font-headline">
                      {selectedTask ? 'Modify Task Node' : 'Task Ingestion Hub'}
                   </DialogTitle>
                   <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-1">Stabilize technical node for {project?.title || 'Registry'}.</p>
                </div>
             </div>
             <Button variant="ghost" size="icon" onClick={() => setIsTaskDialogOpen(false)} className="rounded-xl h-10 w-10"><X className="h-6 w-6" /></Button>
          </header>

          <div className="flex-1 overflow-y-auto custom-scrollbar p-8 space-y-12">
             <div className="space-y-8">
                <div className="flex items-center gap-3"><LayoutGrid className="w-5 h-5 text-foreground/40" /><h3 className="text-base font-black uppercase tracking-tight">Task Information</h3></div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase opacity-60">Task ID Preview</Label>
                      <Input value={selectedTask?.displayId || (project?.displayId ? `${project.displayId}-TSK-${tasks.length + 1}` : 'INITIALIZING')} disabled className="h-11 bg-secondary/10 border-border/50 font-mono text-[10px] font-black uppercase text-primary/60" />
                   </div>
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-primary">Task Title <span className="text-destructive">*</span></Label>
                      <Input placeholder="Enter task title" value={form.title} onChange={e => setForm({...form, title: e.target.value})} className="h-11 rounded-xl bg-background border-border shadow-inner" />
                   </div>
                </div>

                <div className="space-y-3">
                   <Label className="text-[10px] font-black uppercase text-primary">Description <span className="text-destructive">*</span></Label>
                   <Textarea 
                      placeholder="Provide detailed technical narrative..." 
                      value={form.description}
                      onChange={e => setForm({...form, description: e.target.value})}
                      className="min-h-[120px] rounded-3xl"
                   />
                </div>
             </div>

             <div className="space-y-8 pt-8 border-t border-border/10">
                <div className="flex items-center gap-3"><Zap className="w-5 h-5 text-foreground/40" /><h3 className="text-base font-black uppercase tracking-tight">Linkage & Scope</h3></div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                   <div className="space-y-4">
                      <Label className="text-[10px] font-black uppercase opacity-60">Personnel Assignees <span className="text-destructive">*</span></Label>
                      <div className="p-4 rounded-2xl bg-secondary/10 border border-border/50 space-y-4">
                         <div className="flex flex-wrap gap-2">
                            {form.assignees.map(uid => (
                              <Badge key={uid} variant="secondary" className="bg-background rounded-lg border border-border/50 px-2 py-1 gap-2 text-[9px] font-black">
                                 {staffMembers.find(s => s.uid === uid || s.id === uid)?.name}
                                 <X className="w-3 h-3 cursor-pointer hover:text-destructive" onClick={() => handleToggleStaff(uid)} />
                              </Badge>
                            ))}
                         </div>
                         <Select onValueChange={handleToggleStaff}>
                            <SelectTrigger className="h-10 bg-background rounded-xl"><div className="flex items-center gap-2"><Users className="w-3.5 h-3.5 opacity-40" /><span>Add Personnel...</span></div></SelectTrigger>
                            <SelectContent className="rounded-xl">{staffMembers.map(s => <SelectItem key={s.id || s.uid} value={s.uid || s.id}>{s.name}</SelectItem>)}</SelectContent>
                         </Select>
                      </div>
                   </div>
                   <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2"><Label className="text-[10px] font-black uppercase opacity-60">Priority</Label><Select value={form.priority} onValueChange={v => setForm({...form, priority: v})}><SelectTrigger className="h-11 rounded-xl"><SelectValue /></SelectTrigger><SelectContent className="rounded-xl"><SelectItem value="LOW">LOW</SelectItem><SelectItem value="NORMAL">NORMAL</SelectItem><SelectItem value="HIGH">HIGH</SelectItem><SelectItem value="CRITICAL">CRITICAL</SelectItem></SelectContent></Select></div>
                      <div className="space-y-2"><Label className="text-[10px] font-black uppercase opacity-60">Status</Label><Select value={form.status} onValueChange={v => setForm({...form, status: v})}><SelectTrigger className="h-11 rounded-xl"><SelectValue /></SelectTrigger><SelectContent className="rounded-xl">{['TODO', 'IN_PROGRESS', 'DONE'].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select></div>
                   </div>
                </div>
             </div>
          </div>

          <DialogFooter className="p-8 border-t border-border/30 bg-secondary/5 shrink-0">
             <Button variant="outline" onClick={() => setIsTaskDialogOpen(false)} className="rounded-2xl h-14 px-10">CANCEL</Button>
             <Button onClick={handleSaveTask} disabled={isProcessing === 'save_task'} className="px-16 shadow-3xl h-14 rounded-2xl bg-primary text-white font-black uppercase text-xs tracking-widest gap-4">
                {isProcessing === 'save_task' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-5 h-5" />}
                {selectedTask ? 'UPDATE TASK' : 'STABILIZE TASK'}
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isCaseDialogOpen} onOpenChange={setIsCaseDialogOpen}>
         <DialogContent className="glass-card border-none max-w-4xl rounded-[3rem] p-12 shadow-3xl">
           <DialogHeader className="space-y-4 text-center">
              <div className="w-20 h-20 bg-destructive/10 rounded-2xl flex items-center justify-center border border-destructive/20 mx-auto shadow-inner">
                 <ShieldAlert className="w-10 h-10 text-destructive" />
              </div>
              <DialogTitle className="text-3xl font-black uppercase tracking-tight">Discovery Incident</DialogTitle>
              <DialogDescription className="text-lg font-medium text-center">Record a bug, update, or post-handover request.</DialogDescription>
           </DialogHeader>

           <div className="py-8 space-y-8 max-h-[60vh] overflow-y-auto custom-scrollbar pr-4">
              <div className="space-y-2">
                 <Label className="text-[10px] font-black uppercase text-primary ml-1">Case Title</Label>
                 <Input placeholder="e.g. Navigation Mesh Misalignment" className="h-12 rounded-xl font-bold" />
              </div>
              <div className="grid grid-cols-2 gap-8">
                 <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Type</Label>
                    <Select defaultValue="BUG">
                       <SelectTrigger className="h-11 rounded-xl bg-secondary/10"><SelectValue /></SelectTrigger>
                       <SelectContent className="rounded-xl">
                          <SelectItem value="BUG">BUG (Anomaly)</SelectItem>
                          <SelectItem value="SUPPORT">SUPPORT (Discovery)</SelectItem>
                          <SelectItem value="UPDATE">UPDATE (Recalibration)</SelectItem>
                          <SelectItem value="FEATURE_REQUEST">FEATURE REQUEST</SelectItem>
                       </SelectContent>
                    </Select>
                 </div>
                 <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Priority</Label>
                    <Select defaultValue="NORMAL">
                       <SelectTrigger className="h-11 rounded-xl bg-secondary/10"><SelectValue /></SelectTrigger>
                       <SelectContent className="rounded-xl">
                          <SelectItem value="LOW">LOW</SelectItem>
                          <SelectItem value="NORMAL">NORMAL</SelectItem>
                          <SelectItem value="HIGH">HIGH</SelectItem>
                          <SelectItem value="CRITICAL">CRITICAL</SelectItem>
                       </SelectContent>
                    </Select>
                 </div>
              </div>
              <div className="space-y-2">
                 <Label className="text-[10px] font-black uppercase text-primary ml-1">Narrative Description</Label>
                 <Textarea placeholder="Define the anomaly or requirement..." className="min-h-[120px] rounded-3xl bg-secondary/5" />
              </div>
           </div>

           <DialogFooter className="pt-8 border-t border-border/20 gap-3">
              <Button variant="ghost" onClick={() => setIsCaseDialogOpen(false)} className="rounded-xl h-12 px-8">Abort</Button>
              <Button className="flex-1 shadow-3xl bg-primary text-white rounded-xl h-14 font-black uppercase text-xs tracking-widest">
                 Initialize Discovery Case
              </Button>
           </DialogFooter>
         </DialogContent>
      </Dialog>
    </div>
  );
}
