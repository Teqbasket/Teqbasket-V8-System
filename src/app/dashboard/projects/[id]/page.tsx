'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { 
  Activity, 
  AlertCircle as LucideAlertCircle, 
  Archive, 
  ArrowLeft as LucideArrowLeft, 
  ArrowUpRight as LucideArrowUpRight, 
  BadgeCheck, 
  BarChart3, 
  Bell, 
  Binary as LucideBinary, 
  Box, 
  Briefcase as LucideBriefcase, 
  Building2, 
  Calculator as LucideCalculator, 
  Calendar as LucideCalendar, 
  Check as LucideCheck, 
  CheckCircle2 as LucideCheckCircle2, 
  ChevronRight, 
  Clock, 
  Cloud, 
  Code as LucideCode, 
  Database, 
  Download, 
  Edit3 as LucideEdit3, 
  ExternalLink, 
  Eye, 
  File as FileIcon, 
  FileCheck, 
  FileEdit, 
  FileSearch as LucideFileSearch, 
  FileText, 
  Globe as LucideGlobe, 
  History, 
  Layout, 
  LayoutGrid as LucideLayoutGrid, 
  Layers,
  Link as LucideLinkIcon, 
  ListTodo as LucideListTodo, 
  Lock, 
  Loader2 as LucideLoader2, 
  MessageSquare, 
  Monitor as LucideMonitor, 
  MonitorCheck as LucideMonitorCheck, 
  MoreVertical, 
  Mountain, 
  Palette, 
  Paperclip, 
  Plus as LucidePlus, 
  PlusCircle as LucidePlusCircle, 
  Printer, 
  Rocket as LucideRocket, 
  RotateCcw, 
  Save as LucideSave, 
  ShieldCheck as LucideShieldCheck, 
  ShieldAlert as LucideShieldAlert,
  Shield,
  Smartphone as LucideSmartphone, 
  Target as LucideTarget, 
  Terminal, 
  Timer, 
  Trash2, 
  TrendingUp as LucideTrendingUp, 
  TrendingDown as LucideTrendingDown, 
  TriangleAlert, 
  Upload as LucideUpload, 
  User, 
  UserCheck, 
  Users as LucideUsers, 
  Wallet, 
  X as LucideX, 
  Zap as LucideZap, 
  CheckSquare, 
  Settings, 
  FileSignature, 
  Receipt, 
  Share2, 
  Inbox, 
  Info as LucideInfo,
  Move,
  Workflow,
  ImageIcon,
  ClipboardList as LucideClipboardList,
  UserCircle as LucideUserCircle,
  Settings2 as LucideSettings2,
  Search as LucideSearch,
  DollarSign as LucideDollarSign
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
  TableHead, TableHeader, 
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
import { propagateMediaToRemote } from '@/app/actions/media-ops';
import { normalizeStorageUrl } from '@/lib/media-utils';
import { where, orderBy } from 'firebase/firestore';
import { cn } from '@/lib/utils';
import { Checkbox } from '@/components/ui/checkbox';

const PROJECT_STATUSES = [
  'PLANNING', 'APPROVED', 'TEAM_ASSIGNMENT', 'READINESS', 'ACTIVE', 
  'DEVELOPMENT', 'TESTING', 'CLIENT_REVIEW', 'COMPLETED', 'DOCUMENTS', 
  'PORTFOLIO_DRAFT', 'REVIEW_REQUEST', 'MONITORING', 'MAINTENANCE'
];

const TASK_STATUS_OPTIONS = ['TODO', 'READY', 'IN_PROGRESS', 'BLOCKED', 'SUBMITTED', 'CHANGES_REQUESTED', 'APPROVED', 'DONE'];

const ICON_MAP: Record<string, any> = {
  Code: LucideCode, 
  Binary: LucideBinary, 
  Zap: LucideZap, 
  Briefcase: LucideBriefcase, 
  Layout, 
  Layers, 
  FileText, 
  Globe: LucideGlobe, 
  Monitor: LucideMonitor, 
  Smartphone: LucideSmartphone, 
  ShieldCheck: LucideShieldCheck, 
  Target: LucideTarget, 
  Box
};

const MAX_IMAGE_SIZE = 20 * 1024 * 1024;

export default function ProjectDetailNode() {
  const params = useParams();
  const id = params?.id as string;
  const router = useRouter();
  const { toast } = useToast();
  const { user } = useUser();
  const { profile, hasPermission, isLoaded: permissionsLoaded } = usePermissions();

  const [activeTab, setActiveTab] = useState('overview');
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const [hasMounted, setHasMounted] = useState(false);
  
  const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false);
  const [isCaseDialogOpen, setIsCaseDialogOpen] = useState(false);
  const [isEditProjectDialogOpen, setIsEditProjectDialogOpen] = useState(false);
  const [isCompletionDialogOpen, setIsCompletionDialogOpen] = useState(false);

  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadState, setUploadState] = useState<'desktop' | 'mobile' | 'completion' | null>(null);
  
  const imageInputRef = useRef<HTMLInputElement>(null);
  const completionImageInputRef = useRef<HTMLInputElement>(null);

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
    serviceId: '',
    priority: 'NORMAL',
    status: 'TODO',
    assignees: [] as string[],
    estimatedHours: '',
    startDate: '',
    targetDate: '',
    image: '',
    mobileImage: '',
    productionUrl: '',
    liveApplicationUrl: '',
    caseStudyUrl: '',
    team: [] as string[],
    technologies: [] as string[],
    internalBudgetItems: [] as any[],
    internalEstimatedCost: 0,
    cost: '',
    budget: '',
    checklist: [] as { id: string; label: string; completed: boolean }[],
    attachments: [] as any[],
    dependencies: [] as string[]
  });

  const [completionForm, setCompletionForm] = useState({
    productionUrl: '',
    image: ''
  });

  const [selectedTask, setSelectedTask] = useState<any>(null);

  // --- HOOK ORDER STABILIZATION: Move logic nodes above the early return ---
  const isStaffMember = useMemo(() => permissionsLoaded && profile?.roles?.some((r: string) => r !== 'CLIENT'), [permissionsLoaded, profile]);

  const tabList = useMemo(() => [
    { id: 'overview', label: 'Overview', icon: LucideLayoutGrid },
    { id: 'timeline', label: 'Timeline', icon: LucideCalendar },
    { id: 'tasks', label: 'Tasks', icon: LucideListTodo },
    { id: 'cases', label: 'Cases', icon: LucideShieldAlert },
    { id: 'team', label: 'Team', icon: LucideUsers },
    { id: 'files', label: 'Files', icon: Database },
    { id: 'blueprint', label: 'Blueprint', icon: FileText },
    { id: 'finance', label: 'Finance', icon: LucideWallet, permission: APN_PERMISSIONS.FINANCE_READ },
    { id: 'invoices', label: 'Invoices', icon: Receipt },
    { id: 'agreement', label: 'Agreement', icon: FileSignature },
    { id: 'communication', label: 'Communication', icon: MessageSquare },
    { id: 'changes', label: 'Changes', icon: History },
    { id: 'devops', label: 'DevOps', icon: LucideGlobe },
    { id: 'activity', label: 'Activity', icon: Activity },
    { id: 'completion', label: 'Completion', icon: LucideRocket },
  ], [hasPermission]);

  const previewContent = useMemo(() => {
    let finalHtml = project?.liveHtml || '';
    if (!finalHtml) return '';
    return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{margin:0;padding:0;}</style></head><body>${finalHtml}</body></html>`;
  }, [project?.liveHtml]);

  useEffect(() => {
    if (project) {
      setForm(prev => ({
        ...prev,
        title: project.title || '',
        description: project.description || '',
        clientId: project.clientId || '',
        serviceId: project.serviceId || '',
        image: project.image || '',
        mobileImage: project.mobileImage || '',
        liveApplicationUrl: project.liveApplicationUrl || '',
        caseStudyUrl: project.caseStudyUrl || '',
        cost: project.cost?.toString() || '0',
        budget: project.budget?.toString() || '0',
        startDate: project.startDate ? (project.startDate.toDate ? format(project.startDate.toDate(), 'yyyy-MM-dd') : format(new Date(project.startDate), 'yyyy-MM-dd')) : '',
        targetDate: project.targetDate ? (project.targetDate.toDate ? format(project.targetDate.toDate(), 'yyyy-MM-dd') : format(new Date(project.targetDate), 'yyyy-MM-dd')) : '',
        priority: project.priority || 'NORMAL',
        status: project.status || 'PLANNING',
        team: project.team || [],
        technologies: project.technologies || [],
        internalBudgetItems: project.internalBudgetItems || [],
        internalEstimatedCost: project.internalEstimatedCost || 0,
        categoryBudgets: project.categoryBudgets || {}
      }));
    }
  }, [project]);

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

  const internalEstimatedCostCalc = useMemo(() => {
    return (form.internalBudgetItems || []).reduce((acc, curr) => acc + (parseFloat(curr.amount) || 0), 0);
  }, [form.internalBudgetItems]);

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

  const handleToggleStaff = (uid: string) => {
    setForm((prev: any) => {
      const current = prev.assignees || [];
      const updated = current.includes(uid) 
        ? current.filter((id: string) => id !== uid) 
        : [...current, uid];
      return { ...prev, assignees: updated };
    });
  };

  const toggleStaffMember = (uid: string) => {
    setForm(prev => {
      const current = prev.team || [];
      const updated = current.includes(uid) 
        ? current.filter(id => id !== uid) 
        : [...current, uid];
      return { ...prev, team: updated };
    });
  };

  const toggleTechnology = (techId: string) => {
    setForm(prev => {
      const current = prev.technologies || [];
      const updated = current.includes(techId) 
        ? current.filter(id => id !== techId) 
        : [...current, techId];
      return { ...prev, technologies: updated };
    });
  };

  const handleEditTaskNode = (task: any) => {
    setSelectedTask(task);
    setForm({
      ...form,
      title: task.title || '',
      description: task.description || '',
      priority: task.priority || 'NORMAL',
      status: task.status || 'TODO',
      assignees: task.assignees || [],
      estimatedHours: task.estimatedHours?.toString() || '',
      startDate: task.startDate || '',
      dueDate: task.dueDate || '',
      checklist: task.checklist || []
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
        estimatedHours: parseFloat(form.estimatedHours) || 0,
        assignees: form.assignees || [],
        checklist: form.checklist || []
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

  const handleUpdateProject = async () => {
    if (!user || !id) return;
    setIsProcessing('save_project');
    try {
      const result = await updateProjectNode(id, {
        ...form,
        cost: parseFloat(form.cost) || 0,
        budget: parseFloat(form.budget) || 0,
        internalEstimatedCost: internalEstimatedCostCalc
      });
      if (result.success) {
        toast({ title: "Registry Updated" });
        setIsEditProjectDialogOpen(false);
      }
    } finally { setIsProcessing(null); }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: 'DESKTOP' | 'MOBILE' | 'COMPLETION') => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    if (file.size > MAX_IMAGE_SIZE) {
      toast({ variant: "destructive", title: "Scale Violation", description: "Project visual must be under 20MB." });
      return;
    }
    
    setUploadProgress(1);
    setUploadState(type.toLowerCase() as any);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const result = await propagateMediaToRemote(formData);
      if (result.success && result.url) {
        if (type === 'COMPLETION') {
          setCompletionForm(prev => ({ ...prev, image: result.url! }));
        } else {
          setForm(prev => ({ ...prev, [type === 'DESKTOP' ? 'image' : 'mobileImage']: result.url! }));
        }
        toast({ title: 'Visual Stabilized' });
      }
    } finally {
      setUploadProgress(0);
      setUploadState(null);
    }
  };

  const handleFinalizeProject = async () => {
    if (!user || !id) return;
    setIsProcessing('finalize');
    try {
      const result = await completeProjectNode(id, completionForm.productionUrl, completionForm.image);
      if (result.success) {
        toast({ title: "Mission Completed", description: "Registry node established as COMPLETED." });
        setIsCompletionDialogOpen(false);
      }
    } finally { setIsProcessing(null); }
  };

  if (projectLoading || !permissionsLoaded || !hasMounted) {
     return (
       <div className="flex flex-col items-center justify-center p-24 space-y-6">
         <LucideLoader2 className="animate-spin text-primary w-12 h-12" />
         <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground animate-pulse">Syncing Mission Hub...</p>
       </div>
     );
  }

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
              <Button variant="outline" onClick={() => setIsEditProjectDialogOpen(true)} className="rounded-xl h-11 border-border/50 gap-2 font-black uppercase text-[10px]">
                <LucideEdit3 className="w-4 h-4" /> Edit Mesh
              </Button>
              <Button onClick={() => { 
                setSelectedTask(null); 
                setForm(prev => ({
                  ...prev,
                  title: '', description: '', projectId: id, clientId: project?.clientId || '', systemId: 'CORE',
                  priority: 'NORMAL', status: 'TODO', assignees: [], estimatedHours: '',
                  startDate: '', dueDate: '', checklist: [], attachments: [], dependencies: []
                }));
                setIsTaskDialogOpen(true); 
              }} className="rounded-xl h-11 bg-primary text-white shadow-xl gap-2 font-black uppercase text-[10px]">
                <LucidePlus className="w-4 h-4" /> Add Task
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
            <div className="space-y-1.5"><Label className="text-[8px] font-black uppercase opacity-40">Terminus</Label><div className="flex items-center gap-2"><LucideCalendar className="w-4 h-4 text-primary" /><p className="text-xs font-bold">{project?.targetDate ? format(resolveDate(project.targetDate)!, 'MMM dd, yyyy') : 'TBD'}</p></div></div>
            <div className="space-y-1.5 col-span-2"><Label className="text-[8px] font-black uppercase opacity-40">Team Mesh</Label><div className="flex -space-x-2">{projectMembers.slice(0, 4).map((member: any) => (<Avatar key={member.id} className="h-8 w-8 border-2 border-background"><AvatarFallback className="text-[7px] font-bold bg-primary/10 text-primary">{member.name?.charAt(0)}</AvatarFallback></Avatar>))}</div></div>
          </div>
        </CardContent>
      </Card>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="bg-secondary/30 p-1.5 rounded-[2rem] border border-border/40 backdrop-blur-sm h-auto inline-flex flex-wrap overflow-x-auto no-scrollbar mb-8">
           {tabList.filter(tab => !tab.permission || hasPermission(tab.permission as any)).map(tab => (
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
                       <LucideTarget className="w-5 h-5" /> Strategic Discovery Brief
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
                         {stage.status === 'COMPLETED' ? <LucideCheckCircle2 className="w-6 h-6 text-primary" /> : <Clock className="w-5 h-5 text-muted-foreground" />}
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
                       <TableRow><TableCell colSpan={6} className="p-24 text-center"><EmptyState icon={LucideListTodo} title="No tasks found" description="Initialize the technical registry to add tasks." className="border-none" /></TableCell></TableRow>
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
                                {(t.assignees || []).map((uid: string) => {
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
                                <button 
                                  onClick={() => handleEditTaskNode(t)} 
                                  className="p-2 rounded-xl hover:bg-primary/10 text-primary transition-all"
                                  title="View Task Node"
                                >
                                   <Eye className="w-5 h-5" />
                                </button>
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
                    <LucidePlus className="w-4 h-4" /> Initialize Case
                 </Button>
              </div>

              {cases.length === 0 ? (
                <EmptyState icon={LucideShieldAlert} title="No Cases Resolved" description="Technical discovery mesh is clear." className="border-none" />
              ) : (
                <div className="space-y-4">
                   {cases.map((c: any) => (
                     <div key={c.id} className="p-6 bg-secondary/10 rounded-[2rem] border border-transparent hover:border-primary/20 transition-all group flex items-center justify-between">
                        <div className="flex items-center gap-6">
                           <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center border", c.type === 'BUG' ? "bg-destructive/10 border-destructive/20 text-destructive" : "bg-primary/5 border-primary/10 text-primary shadow-inner")}>
                              {c.type === 'BUG' ? <LucideZap className="w-6 h-6" /> : <LucideInfo className="w-6 h-6" />}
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
                           <Button variant="ghost" size="icon" className="rounded-xl opacity-0 group-hover:opacity-100 transition-all"><LucideArrowUpRight className="w-5 h-5" /></Button>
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
                         <LucideShieldCheck className="w-4 h-4 text-white" />
                      </div>
                   </div>
                   <div className="space-y-1">
                      <h4 className="text-xl font-black uppercase tracking-tight leading-none">{member.name}</h4>
                      <p className="text-[10px] font-black uppercase text-primary tracking-widest">{member.designation}</p>
                   </div>
                   <div className="pt-6 border-t border-border/10">
                      <Link href={`/dashboard/hr/${member.uid}`}>
                         <Button variant="ghost" className="w-full rounded-xl gap-2 font-black uppercase text-[9px] tracking-widest">View Profile <LucideArrowUpRight className="w-3.5 h-3.5" /></Button>
                      </Link>
                   </div>
                </Card>
              ))}
           </div>
        </TabsContent>

        <TabsContent value="files" className="animate-fade-in-up">
           <Card className="border-none glass-card overflow-hidden rounded-[3rem]">
              <Table>
                 <TableHeader><TableRow className="bg-secondary/5"><TableHead className="pl-10 text-[9px] font-black uppercase tracking-widest">Artifact Name</TableHead><TableHead className="text-[9px] font-black uppercase tracking-widest">Category</TableHead><TableHead className="text-[9px] font-black uppercase tracking-widest">Added Date</TableHead><TableHead className="text-right pr-10 text-[9px] font-black uppercase tracking-widest">Action</TableHead></TableRow></TableHeader>
                 <TableBody>
                    {documents.length === 0 ? (
                      <TableRow><TableCell colSpan={4} className="p-24 text-center"><EmptyState icon={LucideFileSearch} title="Registry Quiescent" description="No technical artifacts or reports found." className="border-none" /></TableCell></TableRow>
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
                       {(project.technologies || []).map((techId: string) => {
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
                    <h4 className="text-sm font-black uppercase tracking-widest text-accent flex items-center gap-2"><LucideMonitor className="w-4 h-4" /> Infrastructure</h4>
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
                 <LucideDollarSign className="w-8 h-8 text-primary" />
                 <div><p className="text-4xl font-black tracking-tighter">${finMetrics.budget.toLocaleString()}</p><p className="text-[10px] font-black uppercase tracking-widest opacity-60 mt-1">Total Mission Budget</p></div>
              </Card>
              <Card className="p-10 glass-card border-none rounded-[3rem] space-y-6">
                 <LucideTrendingUp className="w-8 h-8 text-green-500" />
                 <div><p className="text-4xl font-black tracking-tighter">${finMetrics.paid.toLocaleString()}</p><p className="text-[10px] font-black uppercase tracking-widest opacity-60 mt-1">Capital Settled (Paid)</p></div>
              </Card>
              <Card className="p-10 glass-card border-none rounded-[3rem] space-y-6">
                 <LucideAlertCircle className={cn("w-8 h-8", finMetrics.balance > 0 ? "text-destructive" : "text-green-500")} />
                 <div><p className={cn("text-4xl font-black tracking-tighter", finMetrics.balance > 0 ? "text-destructive" : "")}>${finMetrics.balance.toLocaleString()}</p><p className="text-[10px] font-black uppercase tracking-widest opacity-60 mt-1">Outstanding Balance</p></div>
              </Card>
           </div>
           
           <Card className="border-none glass-card p-10 rounded-[3rem] space-y-10">
              <h3 className="text-2xl font-black uppercase tracking-tight flex items-center gap-3"><LucideZap className="w-6 h-6 text-primary" /> Stabilization Mesh</h3>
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
                 <TableHeader>
                    <TableRow className="bg-secondary/5">
                       <TableHead className="pl-10 text-[9px] font-black uppercase tracking-widest">Registry ID</TableHead>
                       <TableHead className="text-[9px] font-black uppercase tracking-widest">Value</TableHead>
                       <TableHead className="text-[9px] font-black uppercase tracking-widest">Due Terminus</TableHead>
                       <TableHead className="text-[9px] font-black uppercase tracking-widest">Status</TableHead>
                       <TableHead className="text-right pr-10 text-[9px] font-black uppercase tracking-widest">Action</TableHead>
                    </TableRow>
                 </TableHeader>
                 <TableBody>
                    {projectInvoices.length === 0 ? (
                       <TableRow><TableCell colSpan={5} className="p-24 text-center"><EmptyState icon={Receipt} title="Ledger Quiescent" description="No invoices resolved for this mission." className="border-none" /></TableCell></TableRow>
                    ) : projectInvoices.map((inv: any) => (
                       <TableRow key={inv.id} className="group hover:bg-primary/[0.02]">
                          <TableCell className="pl-10 font-black text-sm uppercase">{inv.displayId}</TableCell>
                          <TableCell className="font-black text-sm">{inv.currency} {inv.total.toLocaleString()}</TableCell>
                          <TableCell className="text-[10px] font-bold opacity-60 uppercase">{inv.dueDate}</TableCell>
                          <TableCell><StatusIndicator status={inv.status} label={inv.status} /></TableCell>
                          <TableCell className="text-right pr-10"><Link href={`/dashboard/finances/invoices/${inv.id}`}><Button variant="ghost" size="icon" className="rounded-xl"><LucideArrowUpRight className="w-4 h-4" /></Button></Link></TableCell>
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
                <Card key={agr.id} className="border-none glass-card p-10 group hover:scale-[1.01] transition-all duration-700 rounded-[3rem] shadow-2xl relative overflow-hidden">
                   <div className="absolute top-0 right-0 p-8 opacity-5"><LucideShieldCheck className="w-24 h-24" /></div>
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
              <Link href={`/dashboard/chat?roomId=${id}`}><Button className="px-12 h-14 rounded-[1.5rem] shadow-3xl bg-primary text-white font-black uppercase text-xs tracking-widest gap-3"><LucideZap className="w-4 h-4 fill-current" /> Initialize Channel</Button></Link>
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
                       <Button variant="ghost" size="icon" className="rounded-xl"><LucideArrowUpRight className="w-4 h-4" /></Button>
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
                 <Badge variant="success" className="px-4 py-1.5 font-black text-[9px] uppercase tracking-widest"><LucideShieldCheck className="w-3 h-3 mr-2" /> MONITORING ACTIVE</Badge>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                 <div className="p-8 bg-secondary/5 rounded-[2rem] border border-border/40 space-y-4 shadow-inner">
                    <div className="flex items-center gap-3"><LucideGlobe className="w-5 h-5 text-primary" /><p className="text-[10px] font-black uppercase tracking-widest">Production Domain</p></div>
                    <p className="font-mono text-xs font-bold truncate text-primary">{project.productionUrl || 'NOT INITIALIZED'}</p>
                 </div>
                 <div className="p-8 bg-secondary/5 rounded-[2rem] border border-border/40 space-y-4 shadow-inner">
                    <div className="flex items-center gap-3"><LucideZap className="w-5 h-5 text-accent" /><p className="text-[10px] font-black uppercase tracking-widest">Mesh Health</p></div>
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
                      <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center border border-primary/20 shrink-0 shadow-inner group-hover:scale-110 transition-transform">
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
           <Card className={cn(
             "border-none glass-card p-12 rounded-[3rem] text-center space-y-8 shadow-3xl",
             project.status === 'COMPLETED' ? "bg-green-500/5" : "bg-primary/5"
           )}>
              <div className={cn(
                "w-20 h-20 rounded-[2rem] flex items-center justify-center border mx-auto shadow-inner",
                project.status === 'COMPLETED' ? "bg-green-500/10 border-green-500/20 text-green-600" : "bg-primary/10 border-primary/20 text-primary"
              )}>
                {project.status === 'COMPLETED' ? <LucideCheckCircle2 className="w-10 h-10" /> : <LucideRocket className="w-10 h-10 animate-pulse" />}
              </div>
              <div className="space-y-2">
                 <h3 className="text-3xl font-black tracking-tight font-headline uppercase">
                   {project.status === 'COMPLETED' ? 'Mission Terminus Reached' : 'Completion Protocol'}
                 </h3>
                 <p className="text-muted-foreground font-medium max-sm mx-auto leading-relaxed">
                   {project.status === 'COMPLETED' 
                    ? `This mission reached its terminus on ${format(resolveDate(project.actualCompletionDate)!, 'PPP')}.`
                    : 'This node reaches its terminus once all deliverables are verified and stabilized.'}
                 </p>
              </div>
              
              <div className="flex flex-col sm:flex-row justify-center gap-4">
                <Link href={`/dashboard/projects/${id}/report`}>
                  <Button variant="outline" className="px-12 h-14 rounded-[1.5rem] font-black uppercase text-xs tracking-widest gap-3">
                    <LucideFileSearch className="w-4 h-4" /> View Final Report
                  </Button>
                </Link>
                {project.status !== 'COMPLETED' && isStaffMember && (
                  <Button onClick={() => setIsCompletionDialogOpen(true)} className="px-12 h-14 rounded-[1.5rem] shadow-3xl bg-primary text-white font-black uppercase text-xs tracking-widest gap-3">
                    <LucideRocket className="w-4 h-4" /> Finalize Mission
                  </Button>
                )}
              </div>
           </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={isTaskDialogOpen} onOpenChange={(open) => {
        setIsTaskDialogOpen(open);
        if (!open) setSelectedTask(null);
      }}>
        <DialogContent className="glass-card border-none max-w-4xl rounded-[3rem] p-0 overflow-hidden h-[90vh] flex flex-col shadow-[0_50px_100px_rgba(0,0,0,0.5)]">
          <header className="p-8 md:p-12 border-b bg-background flex justify-between items-center shrink-0">
             <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-secondary/20 rounded-2xl flex items-center justify-center border border-border/50">
                   <LucideClipboardList className="w-7 h-7 text-foreground" />
                </div>
                <div>
                   <DialogTitle className="text-2xl font-black uppercase tracking-tight font-headline">
                      {selectedTask ? 'Modify Task Node' : 'Task Ingestion Hub'}
                   </DialogTitle>
                   <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-1">Stabilize technical node for {project?.title || 'Registry'}.</p>
                </div>
             </div>
             <Button variant="ghost" size="icon" onClick={() => setIsTaskDialogOpen(false)} className="rounded-xl h-10 w-10"><LucideX className="h-6 w-6" /></Button>
          </header>

          <div className="flex-1 overflow-y-auto custom-scrollbar p-8 space-y-12">
             <div className="space-y-8">
                <div className="flex items-center gap-3"><LucideLayoutGrid className="w-5 h-5 text-foreground/40" /><h3 className="text-base font-black uppercase tracking-tight">Task Information</h3></div>
                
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
                <div className="flex items-center gap-3"><LucideZap className="w-5 h-5 text-foreground/40" /><h3 className="text-base font-black uppercase tracking-tight">Linkage & Scope</h3></div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                   <div className="space-y-4">
                      <Label className="text-[10px] font-black uppercase opacity-60">Personnel Assignees <span className="text-destructive">*</span></Label>
                      <div className="p-4 rounded-2xl bg-secondary/10 border border-border/50 space-y-4">
                         <div className="flex flex-wrap gap-2">
                            {(form.assignees || []).map(uid => (
                              <Badge key={uid} variant="secondary" className="bg-background rounded-lg border border-border/50 px-2 py-1 gap-2 text-[9px] font-black">
                                 {staffMembers.find(s => s.uid === uid || s.id === uid)?.name}
                                 <LucideX className="w-3 h-3 cursor-pointer hover:text-destructive" onClick={() => handleToggleStaff(uid)} />
                              </Badge>
                            ))}
                         </div>
                         <Select onValueChange={handleToggleStaff}>
                            <SelectTrigger className="h-10 bg-background rounded-xl"><div className="flex items-center gap-2"><LucideUsers className="w-3.5 h-3.5 opacity-40" /><span>Add Personnel...</span></div></SelectTrigger>
                            <SelectContent className="rounded-xl">{staffMembers.map(s => <SelectItem key={s.id || s.uid} value={s.uid || s.id}>{s.name}</SelectItem>)}</SelectContent>
                         </Select>
                      </div>
                   </div>
                   <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2"><Label className="text-[10px] font-black uppercase opacity-60">Priority</Label><Select value={form.priority} onValueChange={v => setForm({...form, priority: v})}><SelectTrigger className="h-11 rounded-xl"><SelectValue /></SelectTrigger><SelectContent className="rounded-xl"><SelectItem value="LOW">LOW</SelectItem><SelectItem value="NORMAL">NORMAL</SelectItem><SelectItem value="HIGH">HIGH</SelectItem><SelectItem value="CRITICAL">CRITICAL</SelectItem></SelectContent></Select></div>
                      <div className="space-y-2"><Label className="text-[10px] font-black uppercase opacity-60">Status</Label><Select value={form.status} onValueChange={v => setForm({...form, status: v})}><SelectTrigger className="h-11 rounded-xl"><SelectValue /></SelectTrigger><SelectContent className="rounded-xl">{TASK_STATUS_OPTIONS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select></div>
                   </div>
              </div>
             </div>
          </div>

          <DialogFooter className="p-8 border-t border-border/30 bg-secondary/5 shrink-0">
             <Button variant="outline" onClick={() => setIsTaskDialogOpen(false)} className="rounded-2xl h-14 px-10">CANCEL</Button>
             <Button onClick={handleSaveTask} disabled={isProcessing === 'save_task'} className="px-16 shadow-3xl h-14 rounded-2xl bg-primary text-white font-black uppercase text-xs tracking-widest gap-4">
                {isProcessing === 'save_task' ? <LucideLoader2 className="w-4 h-4 animate-spin" /> : <LucideSave className="w-5 h-5" />}
                {selectedTask ? 'UPDATE TASK' : 'STABILIZE TASK'}
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isCaseDialogOpen} onOpenChange={setIsCaseDialogOpen}>
         <DialogContent className="glass-card border-none max-w-4xl rounded-[3rem] p-12 shadow-3xl">
           <DialogHeader className="space-y-4 text-center">
              <div className="w-20 h-20 bg-destructive/10 rounded-2xl flex items-center justify-center border border-destructive/20 mx-auto shadow-inner">
                 <LucideShieldAlert className="w-10 h-10 text-destructive" />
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

      <Dialog open={isEditProjectDialogOpen} onOpenChange={setIsEditProjectDialogOpen}>
        <DialogContent className="glass-card border-none max-w-4xl rounded-[3rem] p-12 h-[90vh] flex flex-col">
          <DialogHeader className="space-y-4 shrink-0"><DialogTitle className="text-3xl font-black uppercase tracking-tight">Modify Mission</DialogTitle></DialogHeader>
          <div className="flex-1 py-6 space-y-10 overflow-y-auto custom-scrollbar pr-4">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                <div className="space-y-6">
                   <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-primary ml-1">Title</Label><Input value={form.title || ''} onChange={e => setForm({...form, title: e.target.value})} className="h-12 rounded-xl font-bold" /></div>
                   <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-primary ml-1">Description</Label><Textarea value={form.description || ''} onChange={e => setForm({...form, description: e.target.value})} className="min-h-[120px] rounded-2xl" /></div>
                   <div className="grid grid-cols-2 gap-4"><div className="space-y-2"><Label className="text-[10px] font-black uppercase opacity-60 ml-1">Start Date</Label><Input type="date" value={form.startDate || ''} onChange={e => setForm({...form, startDate: e.target.value})} /></div><div className="space-y-2"><Label className="text-[10px] font-black uppercase opacity-60 ml-1">Target Date</Label><Input type="date" value={form.targetDate || ''} onChange={e => setForm({...form, targetDate: e.target.value})} /></div></div>
                   
                   <div className="space-y-4 pt-6">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1 flex items-center gap-2">
                       <LucideBinary className="w-4 h-4" /> Technical Stack Mesh
                    </Label>
                    <div className="grid grid-cols-1 gap-2 p-4 bg-secondary/5 rounded-2xl border border-border/50 max-h-48 overflow-y-auto custom-scrollbar">
                       {techStack.map(tech => {
                         const isSelected = (form.technologies || []).includes(tech.id);
                         const IconComp = ICON_MAP[tech.icon || 'Code'] || LucideCode;
                         return (
                          <div 
                            key={tech.id} 
                            onClick={() => toggleTechnology(tech.id)} 
                            className={cn(
                              "flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer group", 
                              isSelected ? "bg-accent/5 border-accent/40" : "border-transparent hover:bg-background"
                            )}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                               <div className="w-8 h-8 rounded-lg bg-background border border-border/50 flex items-center justify-center shrink-0">
                                  <IconComp className="w-4 h-4 text-primary/60" />
                                </div>
                               <span className="text-[10px] font-black uppercase truncate">{tech.title}</span>
                            </div>
                            <Checkbox checked={isSelected || false} onCheckedChange={() => toggleTechnology(tech.id)} />
                          </div>
                         );
                       })}
                    </div>
                  </div>

                  <div className="space-y-4 pt-6">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Personnel Mesh (Assigned Staff)</Label>
                    <div className="grid grid-cols-1 gap-2 p-4 bg-secondary/5 rounded-2xl border border-border/50 max-h-48 overflow-y-auto custom-scrollbar">
                       {staffMembers.map(member => {
                         const uid = member.uid || member.id;
                         const isSelected = (form.team || []).includes(uid);
                         return (
                          <div 
                            key={uid} 
                            onClick={() => toggleStaffMember(uid)} 
                            className={cn(
                              "flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer group", 
                              isSelected ? "bg-primary/5 border-primary" : "border-transparent hover:bg-background"
                            )}
                          >
                            <div className="flex items-center gap-3">
                               <Avatar className="h-8 w-8 border border-border/50">
                                  <AvatarImage src={member.photoURL} />
                                  <AvatarFallback className="text-[8px] font-black">{member.name?.charAt(0)}</AvatarFallback>
                               </Avatar>
                               <div className="min-w-0">
                                  <p className="text-[10px] font-black uppercase truncate">{member.name}</p>
                                  <p className="text-[8px] font-black uppercase text-muted-foreground tracking-widest">{member.description}</p>
                               </div>
                            </div>
                            <Checkbox checked={isSelected || false} onCheckedChange={() => toggleStaffMember(uid)} />
                          </div>
                         );
                       })}
                    </div>
                  </div>
                </div>
                <div className="space-y-8">
                   <div className="space-y-4">
                      <Label className="text-[10px] font-black uppercase text-primary ml-1">Live Metadata</Label>
                      <div className="space-y-4 p-6 bg-secondary/5 rounded-[2rem] border border-border/50">
                        <div className="space-y-2"><Label className="text-[9px] font-black uppercase opacity-60 ml-1">Application URL</Label><Input value={form.liveApplicationUrl || ''} onChange={e => setForm({...form, liveApplicationUrl: e.target.value})} /></div>
                        <div className="space-y-2"><Label className="text-[9px] font-black uppercase opacity-60 ml-1">Case Study</Label><Input value={form.caseStudyUrl || ''} onChange={e => setForm({...form, caseStudyUrl: e.target.value})} /></div>
                      </div>
                   </div>
                   <div className="space-y-4"><Label className="text-[10px] font-black uppercase text-primary ml-1">Status Protocol</Label><Select value={form.status || 'PLANNING'} onValueChange={(v: any) => setForm({...form, status: v})}><SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger><SelectContent className="rounded-xl">{PROJECT_STATUSES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select></div>
                   <div className="space-y-4"><Label className="text-[10px] font-black uppercase text-primary ml-1">Priority</Label><Select value={form.priority || 'NORMAL'} onValueChange={(v: any) => setForm({...form, priority: v})}><SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger><SelectContent className="rounded-xl"><SelectItem value="LOW">LOW</SelectItem><SelectItem value="NORMAL">NORMAL</SelectItem><SelectItem value="HIGH">HIGH</SelectItem><SelectItem value="CRITICAL">CRITICAL</SelectItem><SelectItem value="URGENT">URGENT</SelectItem></SelectContent></Select></div>
                   
                   <div className="space-y-6 pt-6 border-t border-border/20">
                     <h3 className="text-xs font-black uppercase tracking-[0.3em] text-primary flex items-center gap-3"><LucideMonitorCheck className="w-4 h-4" /> Visual Portals</h3>
                     <div className="space-y-4">
                        <div className="p-6 bg-secondary/5 rounded-[2rem] border border-border/50 space-y-4">
                             <Label className="text-[9px] font-black uppercase opacity-60">Identity Visual (Logo)</Label>
                             <div className="flex items-center gap-6">
                                <div className="relative w-16 h-16 bg-background rounded-2xl border border-border/50 overflow-hidden flex items-center justify-center">
                                   {((localPreview || form.image)) ? <img src={normalizeStorageUrl(localPreview || form.image)} alt="" className="w-full h-full object-cover" /> : <LucideMonitor className="w-6 h-6 opacity-20" />}
                                   {uploadProgress > 0 && uploadState === 'desktop' && <div className="absolute inset-0 bg-background/80 flex items-center justify-center"><LucideLoader2 className="w-4 h-4 animate-spin text-primary" /></div>}
                                </div>
                                <Button variant="outline" size="sm" onClick={() => imageInputRef.current?.click()} className="h-9 px-4 rounded-xl text-[9px] font-black uppercase tracking-widest gap-2">
                                   <LucideUpload className="w-3.5 h-3.5" /> Desktop Port
                                </Button>
                                <input type="file" ref={imageInputRef} className="hidden" accept="image/*" onChange={e => handleImageUpload(e, 'DESKTOP')} />
                             </div>
                          </div>
                       </div>
                     </div>
                  </div>
               </div>
            </div>
            <DialogFooter className="p-8 border-t border-border/30 bg-secondary/5 shrink-0"><Button variant="ghost" onClick={() => setIsEditProjectDialogOpen(false)} className="rounded-xl h-12 px-8">Cancel</Button><Button onClick={handleUpdateProject} disabled={isProcessing === 'save_project' || uploadProgress > 0} className="px-16 shadow-2xl h-14 rounded-2xl bg-primary text-white font-black uppercase text-xs">Save Changes</Button></DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={isCompletionDialogOpen} onOpenChange={setIsCompletionDialogOpen}>
          <DialogContent className="glass-card border-none max-xl rounded-[3rem] p-12 shadow-[0_50px_100px_-20px_rgba(0,0,0,0.4)]">
             <DialogHeader className="text-center space-y-4">
                <div className="w-20 h-20 bg-primary/10 rounded-[2rem] flex items-center justify-center border border-primary/20 mx-auto shadow-inner">
                   <LucideRocket className="w-10 h-10 text-primary animate-pulse" />
                </div>
                <DialogTitle className="text-3xl font-black uppercase tracking-tight">Finalize Mission</DialogTitle>
                <DialogDescription className="text-lg font-medium text-center">Establish the terminal production parameters for the registry.</DialogDescription>
             </DialogHeader>

             <div className="py-8 space-y-8">
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase text-primary ml-1">Live Production URL <span className="text-destructive">*</span></Label>
                   <div className="relative group">
                      <LucideGlobe className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground opacity-40 group-focus-within:text-primary" />
                      <Input placeholder="https://..." value={completionForm.productionUrl} onChange={e => setCompletionForm({...completionForm, productionUrl: e.target.value})} className="h-12 pl-12 rounded-xl font-mono text-xs" />
                   </div>
                </div>

                <div className="space-y-4">
                   <Label className="text-[10px] font-black uppercase text-primary ml-1">Final Project Visual (Logo)</Label>
                   <div className="flex items-center gap-6 p-6 bg-secondary/5 rounded-[2rem] border border-border/50">
                      <div className="relative w-20 h-20 bg-background rounded-2xl border border-border/50 overflow-hidden flex items-center justify-center shadow-inner">
                         {(completionForm.image || project?.image) ? <img src={normalizeStorageUrl(completionForm.image || project?.image)} alt="" className="w-full h-full object-cover" /> : <ImageIcon className="w-6 h-6 opacity-20" />}
                         {uploadProgress > 0 && uploadState === 'completion' && <div className="absolute inset-0 bg-background/80 flex items-center justify-center"><LucideLoader2 className="w-4 h-4 animate-spin text-primary" /></div>}
                      </div>
                      <Button variant="outline" size="sm" onClick={() => completionImageInputRef.current?.click()} className="h-10 px-6 rounded-xl text-[9px] font-black uppercase tracking-widest gap-2">
                         <LucideUpload className="w-3.5 h-3.5" /> Upload Final
                      </Button>
                      <input type="file" ref={completionImageInputRef} className="hidden" accept="image/*" onChange={e => handleImageUpload(e, 'COMPLETION')} />
                   </div>
                </div>

                <div className="p-6 bg-orange-500/5 rounded-[2rem] border border-orange-500/20 flex gap-4">
                   <LucideInfo className="w-5 h-5 text-orange-600 shrink-0 mt-0.5" />
                   <p className="text-[10px] font-bold text-orange-800 dark:text-orange-200 uppercase tracking-widest leading-relaxed">
                      Terminus protocol active. This action will trigger final report generation and reputation capture requests. Registry status will be updated to COMPLETED.
                   </p>
                </div>
             </div>

             <DialogFooter className="gap-3">
                <Button variant="ghost" onClick={() => setIsCompletionDialogOpen(false)} disabled={isProcessing === 'finalize'} className="rounded-xl h-12 px-8">Abort</Button>
                <Button onClick={handleFinalizeProject} disabled={isProcessing === 'finalize' || !completionForm.productionUrl || uploadProgress > 0} className="flex-1 shadow-3xl h-12 rounded-xl bg-primary text-white font-black uppercase text-xs tracking-widest gap-3">
                   {isProcessing === 'finalize' ? <LucideLoader2 className="w-4 h-4 animate-spin" /> : <LucideCheckCircle2 className="w-4 h-4" />}
                   Execute Finalization
                </Button>
             </DialogFooter>
          </DialogContent>
        </Dialog>

      <div className="pt-20 text-center space-y-6 opacity-30 select-none border-t border-border/20">
         <LucideShieldCheck className="w-6 h-6 text-primary mx-auto mb-4" />
         <p className="text-[9px] font-black uppercase tracking-[0.5em] px-4">
            APN-MISSION-HUB-STABILIZED • PRODUCTION-V8 • PROTECTED IDENTITY MESH
         </p>
      </div>
    </div>
  );
}
