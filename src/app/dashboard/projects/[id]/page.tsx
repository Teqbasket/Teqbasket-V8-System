'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  Briefcase, 
  Layers, 
  Plus, 
  Search, 
  CheckCircle2,
  Clock,
  AlertCircle,
  Calendar,
  Users,
  ArrowRight,
  Loader2,
  DollarSign,
  FileText,
  Zap,
  ShieldCheck,
  Monitor,
  Smartphone,
  Code,
  Activity,
  MessageSquare,
  ClipboardCheck,
  CreditCard,
  Paperclip,
  GitBranch,
  Settings,
  MoreVertical,
  ChevronRight,
  ExternalLink,
  History,
  FileSignature,
  UserPlus,
  X,
  Target,
  Timer,
  TriangleAlert,
  ThumbsUp,
  RotateCcw,
  Play,
  Pause,
  StopCircle,
  TrendingUp,
  TrendingDown,
  PieChart,
  ArrowUpRight,
  CheckCircle,
  Flag
} from 'lucide-react';
import { useDocMesh, useQueryMesh } from '@/hooks/use-db-client';
import { where, orderBy } from 'firebase/firestore';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { EmptyState } from '@/components/shared/empty-state';
import { cn } from '@/lib/utils';
import { format, differenceInHours, differenceInMinutes, isBefore } from 'date-fns';
import { ProjectHealthIndicator } from '@/components/shared/project-health-indicator';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { createTaskNode, updateTaskStatus, reviewTask } from '@/app/actions/task-management';
import { toggleTimer } from '@/app/actions/time-tracking';
import { createAgreementNode } from '@/app/actions/agreement-management';
import { completeProjectNode } from '@/app/actions/project-management';
import type { TaskStatus } from '@/types/domain';
import Link from 'next/link';

const STATUS_MESH: TaskStatus[] = ['TODO', 'READY', 'IN_PROGRESS', 'BLOCKED', 'SUBMITTED', 'CHANGES_REQUESTED', 'APPROVED', 'DONE'];

export default function ProjectDetailNode() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useUser();
  const { toast } = useToast();
  const { hasPermission } = usePermissions();
  const [currentTime, setCurrentTime] = useState(new Date());

  // Real-time clock for countdowns
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  // High-Fidelity Data Synchronization
  const { data: project, loading: projectLoading } = useDocMesh<any>('projects', id as string);
  const { data: client } = useDocMesh<any>('clients', project?.clientId || '');
  const { data: staff } = useQueryMesh<any>('staff_members');
  const { data: tasks, loading: tasksLoading } = useQueryMesh<any>('tasks', [where('projectId', '==', id)]);
  const { data: allTasks } = useQueryMesh<any>('tasks', [where('status', 'not-in', ['DONE', 'APPROVED'])]);
  const { data: timeEntries } = useQueryMesh<any>('timeEntries', [where('projectId', '==', id)]);
  const { data: agreements } = useQueryMesh<any>('agreements', [where('projectId', '==', id)]);

  // Financial Mesh Queries
  const { data: projectIncome } = useQueryMesh<any>('income', [where('projectId', '==', id)]);
  const { data: projectExpenses } = useQueryMesh<any>('expenses', [where('projectId', '==', id)]);
  const { data: projectInvoices } = useQueryMesh<any>('invoices', [where('projectId', '==', id)]);

  // Strategic Financial Calculations
  const finances = useMemo(() => {
    const approvedIncome = projectIncome.filter(i => i.status === 'APPROVED');
    const approvedExpenses = projectExpenses.filter(e => i.status === 'APPROVED');
    const paidInvoices = projectInvoices.filter(i => i.status === 'PAID');
    const outstandingInvoices = projectInvoices.filter(i => i.status === 'SENT' || i.status === 'OVERDUE');

    const totalRevenue = approvedIncome.reduce((acc, curr) => acc + (curr.amount || 0), 0) + 
                         paidInvoices.reduce((acc, curr) => acc + (curr.total || 0), 0);
    
    const totalExpenses = approvedExpenses.reduce((acc, curr) => acc + (curr.amount || 0), 0);
    
    const grossProfit = totalRevenue - totalExpenses;
    const margin = totalRevenue > 0 ? (grossProfit / totalRevenue) * 100 : 0;
    
    const totalTax = approvedIncome.reduce((acc, curr) => acc + (curr.taxAmount || 0), 0) +
                     paidInvoices.reduce((acc, curr) => acc + (curr.tax || 0), 0);

    const totalOutstanding = outstandingInvoices.reduce((acc, curr) => acc + (curr.total || 0), 0);

    return {
      revenue: totalRevenue,
      expenses: totalExpenses,
      profit: grossProfit,
      margin,
      tax: totalTax,
      outstanding: totalOutstanding,
      allTransactions: [
        ...projectIncome.map(i => ({ ...i, type: 'INCOME' })),
        ...projectExpenses.map(e => ({ ...e, type: 'EXPENSE' })),
        ...projectInvoices.map(inv => ({ ...inv, type: 'INVOICE', amount: inv.total, description: `Invoice: ${inv.displayId}` }))
      ].sort((a, b) => (b.createdAt?.toDate()?.getTime() || 0) - (a.createdAt?.toDate()?.getTime() || 0))
    };
  }, [projectIncome, projectExpenses, projectInvoices]);

  // UI State
  const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false);
  const [isReviewDialogOpen, setIsReviewDialogOpen] = useState(false);
  const [isAgreementDialogOpen, setIsAgreementDialogOpen] = useState(false);
  const [isCompletionDialogOpen, setIsCompletionDialogOpen] = useState(false);
  const [selectedTaskForReview, setSelectedTaskForReview] = useState<any>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showAllStaff, setShowStaff] = useState(false);
  const [reviewDecision, setReviewDecision] = useState<'approve' | 'request_changes'>('approve');
  const [reviewFeedback, setReviewFeedback] = useState('');
  
  const [taskForm, setTaskForm] = useState({
    title: '',
    description: '',
    priority: 'NORMAL',
    status: 'TODO' as TaskStatus,
    assignees: [] as string[],
    dueDate: '',
    estimatedHours: ''
  });

  const [agreementForm, setAgreementForm] = useState({
    title: '',
    sections: {
      scope: '',
      deliverables: '',
      timeline: '',
      paymentTerms: '',
      revisions: 'Standard 2 technical iteration cycles.',
      maintenance: 'Standard 30-day post-propagation stability monitoring.',
      confidentiality: 'Standard APN Confidentiality terms apply.',
      ipOwnership: 'Upon capital stabilization, all rights propagate to the Client.',
      termination: '30-day clinical notice required.',
      serviceTerms: 'Standard APN Global Service Level Agreements synchronized.'
    }
  });

  const [completionForm, setCompletionForm] = useState({
    finalTesting: false,
    handoverPrepared: false,
    assetsStored: false,
    productionUrl: ''
  });

  useEffect(() => {
    if (project) {
      setAgreementForm(prev => ({
        ...prev,
        title: `Master Agreement: ${project.title}`,
        sections: {
          ...prev.sections,
          scope: project.description || '',
          timeline: project.targetDate ? `Target Stabilization: ${format(project.targetDate.toDate(), 'MMM dd, yyyy')}` : ''
        }
      }));
    }
  }, [project]);

  // Completion Readiness Matrix
  const completionReadiness = useMemo(() => {
    if (!project || tasksLoading) return [];
    
    const incompleteTasks = tasks.filter(t => !['DONE', 'APPROVED'].includes(t.status));
    
    return [
      { id: 'tasks', label: 'Required Tasks Resolved', status: incompleteTasks.length === 0, detail: `${tasks.length - incompleteTasks.length}/${tasks.length} Nodes Done` },
      { id: 'approvals', label: 'Management Approvals Complete', status: tasks.filter(t => t.status === 'SUBMITTED').length === 0, detail: 'Zero Pending Reviews' },
      { id: 'finance', label: 'Financial Matrix Stabilized', status: finances.outstanding === 0, detail: finances.outstanding > 0 ? `$${finances.outstanding.toLocaleString()} Pending` : 'Zero Balances' },
      { id: 'testing', label: 'Final Testing & QA Complete', status: completionForm.finalTesting, detail: completionForm.finalTesting ? 'Verified' : 'Manual Confirmation Required', manual: true },
      { id: 'handover', label: 'Client Handover Prepared', status: completionForm.handoverPrepared, detail: completionForm.handoverPrepared ? 'Stabilized' : 'Manual Confirmation Required', manual: true },
      { id: 'assets', label: 'Final Technical Assets Stored', status: completionForm.assetsStored, detail: completionForm.assetsStored ? 'Registry Linked' : 'Manual Confirmation Required', manual: true },
      { id: 'production', label: 'Production URL Recorded', status: !!completionForm.productionUrl, detail: completionForm.productionUrl || 'Required for Stabilization', manual: true },
    ];
  }, [project, tasks, tasksLoading, finances.outstanding, completionForm]);

  const isReadyToComplete = completionReadiness.every(r => r.status);

  if (projectLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Synchronizing Production Node...</p>
      </div>
    );
  }

  if (!project) {
    return (
      <EmptyState 
        icon={Layers}
        title="Production Node Not Found"
        description="The requested project registry entry does not exist or has been clinically purged from the mesh."
        actionLabel="Return to Project Desk"
        onAction={() => router.push('/dashboard/projects')}
      />
    );
  }

  const handleCreateTask = async () => {
    if (!user) return;
    setIsProcessing(true);
    try {
      const result = await createTaskNode(user.uid, {
        ...taskForm,
        projectId: id,
        projectTitle: project.title,
        estimatedHours: parseFloat(taskForm.estimatedHours) || 0,
        trackedHours: 0,
        reviewState: 'PENDING'
      });

      if (result.success) {
        toast({ title: "Task Stabilized", description: `Mission node ${result.displayId} propagated to personnel mesh.` });
        setIsTaskDialogOpen(false);
        setTaskForm({
          title: '', description: '', priority: 'NORMAL', status: 'TODO', assignees: [], dueDate: '', estimatedHours: ''
        });
      } else {
        toast({ variant: "destructive", title: "Task Failed", description: result.error });
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCreateAgreement = async () => {
    if (!user) return;
    setIsProcessing(true);
    try {
      const result = await createAgreementNode(user.uid, {
        ...agreementForm,
        clientId: project.clientId,
        projectId: id,
        status: 'DRAFT'
      });

      if (result.success) {
        toast({ title: "Agreement Initialized", description: `Instrument ${result.displayId} synchronized with client node.` });
        setIsAgreementDialogOpen(false);
      } else {
        toast({ variant: "destructive", title: "Sync Failed", description: result.error });
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleStatusUpdate = async (taskId: string, status: TaskStatus) => {
    if (!user) return;
    try {
      const result = await updateTaskStatus(user.uid, taskId, status);
      if (result.success) {
        toast({ title: "Registry Updated", description: `Task status clinically updated to ${status}.` });
      }
    } catch (e: any) {
      toast({ variant: "destructive", title: "Update Failed", description: e.message });
    }
  };

  const handleReviewTask = async () => {
    if (!user || !selectedTaskForReview) return;
    setIsProcessing(true);
    try {
      const result = await reviewTask(user.uid, selectedTaskForReview.id, reviewDecision, reviewFeedback);
      if (result.success) {
        toast({ title: "Decision Stabilized", description: "Review decision propagated to identity mesh." });
        setIsReviewDialogOpen(false);
        setSelectedTaskForReview(null);
        setReviewFeedback('');
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleToggleTimer = async (taskId: string) => {
    if (!user) return;
    const result = await toggleTimer(user.uid, taskId, id as string);
    if (result.success) {
      toast({ 
        title: result.status === 'RUNNING' ? "Timer Initialized" : "Timer Stabilized", 
        description: result.status === 'RUNNING' ? "Time tracking mesh is active." : "Duration recorded in registry." 
      });
    }
  };

  const handleFinalizeCompletion = async () => {
    if (!user) return;
    setIsProcessing(true);
    try {
      const result = await completeProjectNode(user.uid, id as string, completionForm.productionUrl);
      if (result.success) {
        toast({ title: "Project Stabilized", description: "Node marked as COMPLETED and archived." });
        setIsCompletionDialogOpen(false);
      } else {
        toast({ variant: "destructive", title: "Completion Failed", description: result.error });
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const getUserWorkload = (uid: string) => {
    return allTasks.filter(t => t.assignees?.includes(uid)).length;
  };

  const teamMembers = staff.filter((s: any) => project.team?.includes(s.uid));
  const availableAssignees = showAllStaff ? staff : teamMembers;

  const getCountdown = (dueDate: string) => {
    const due = new Date(dueDate);
    if (isBefore(due, currentTime)) return "OVERDUE";
    const hours = differenceInHours(due, currentTime);
    if (hours > 48) return format(due, 'MMM dd');
    if (hours >= 1) return `${hours}h left`;
    const mins = differenceInMinutes(due, currentTime);
    return `${mins}m left`;
  };

  const priorityWeight: Record<string, number> = {
    'URGENT': 5,
    'CRITICAL': 4,
    'HIGH': 3,
    'NORMAL': 2,
    'LOW': 1
  };

  const sortedTasks = [...tasks].sort((a, b) => {
    const weightA = priorityWeight[a.priority] || 0;
    const weightB = priorityWeight[b.priority] || 0;
    if (weightA !== weightB) return weightB - weightA;
    if (a.dueDate && b.dueDate) return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
    return 0;
  });

  const tabItems = [
    { id: 'overview', label: 'Overview', icon: Briefcase },
    { id: 'timeline', label: 'Timeline', icon: Calendar },
    { id: 'tasks', label: 'Tasks', icon: ClipboardCheck },
    { id: 'team', label: 'Team', icon: Users },
    { id: 'files', label: 'Files', icon: Paperclip },
    { id: 'blueprint', label: 'Blueprint', icon: Code },
    { id: 'desktop', label: 'Desktop View', icon: Monitor },
    { id: 'mobile', label: 'Mobile View', icon: Smartphone },
    { id: 'finance', label: 'Finance', icon: DollarSign },
    { id: 'invoices', label: 'Invoices', icon: FileText },
    { id: 'agreement', label: 'Agreement', icon: FileSignature },
    { id: 'communication', label: 'Communication', icon: MessageSquare },
    { id: 'changes', label: 'Changes', icon: GitBranch },
    { id: 'devops', label: 'DevOps', icon: Zap },
    { id: 'activity', label: 'Activity', icon: History },
    { id: 'completion', label: 'Completion', icon: CheckCircle2 },
  ];

  return (
    <div className="space-y-12 pb-12">
      {/* Header Node */}
      <div className="flex flex-col gap-8">
        <button 
          onClick={() => router.back()}
          className="w-fit flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground hover:text-primary transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back to Project Desk
        </button>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <span className="px-3 py-1 bg-primary/10 text-primary text-[10px] font-black uppercase tracking-widest rounded-full border border-primary/20">
                {project.displayId}
              </span>
              <StatusIndicator 
                status={project.status === 'ACTIVE' ? 'success' : project.status === 'PLANNING' ? 'pending' : 'info'} 
                label={project.status} 
              />
              <ProjectHealthIndicator project={project} />
            </div>
            <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
              {project.title}
            </h1>
            <p className="text-muted-foreground text-lg font-medium flex items-center gap-2">
              <span className="font-black uppercase text-[10px] tracking-widest opacity-60">Entity Node:</span>
              <span className="text-primary font-bold">{client?.company || 'Resolving...'}</span>
            </p>
          </div>

          <div className="flex gap-4">
            <Button variant="outline" className="rounded-2xl gap-2 font-black uppercase text-[10px] tracking-widest h-12">
              <Settings className="w-4 h-4" /> Node Config
            </Button>
            <Button className="rounded-2xl gap-2 font-black uppercase text-[10px] tracking-widest h-12 shadow-2xl shadow-primary/20">
              <Zap className="w-4 h-4" /> Operations
            </Button>
          </div>
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-8">
        <TabsList className="bg-secondary/30 p-1.5 rounded-[2rem] border border-border/50 backdrop-blur-sm h-auto inline-flex flex-wrap overflow-x-auto custom-scrollbar">
          {tabItems.map(item => (
            <TabsTrigger 
              key={item.id} 
              value={item.id} 
              className="px-5 py-3 rounded-[1.5rem] data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-xl font-bold transition-all gap-2"
            >
              <item.icon className="w-4 h-4" /> {item.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="overview" className="animate-fade-in-up space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
              <ProjectHealthIndicator project={project} showExplanation />
              <Card className="border-none glass-card p-10 space-y-8">
                <div className="space-y-6">
                  <h3 className="text-xl font-black uppercase tracking-widest text-primary flex items-center gap-2">
                    <FileText className="w-5 h-5" /> Mission Narrative
                  </h3>
                  <p className="text-muted-foreground font-medium text-lg leading-relaxed">
                    {project.description || "No mission narrative established for this production node."}
                  </p>
                </div>
              </Card>
            </div>
            <div className="space-y-8">
              <Card className="border-none glass-card bg-primary text-primary-foreground p-10 space-y-6 shadow-2xl shadow-primary/20">
                <h4 className="text-[11px] font-black uppercase tracking-[0.3em] flex items-center gap-2">
                  <Activity className="w-4 h-4" /> Node Status
                </h4>
                <div className="space-y-6">
                  <div className="flex justify-between border-b border-white/10 pb-4">
                    <span className="text-[10px] font-black uppercase opacity-60">Status Phase</span>
                    <span className="text-sm font-black">{project.status}</span>
                  </div>
                  <div className="space-y-2">
                     <p className="text-[10px] font-black uppercase opacity-60">Revenue Stabilization</p>
                     <p className="text-3xl font-black">${finances.revenue.toLocaleString()}</p>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="tasks" className="animate-fade-in-up space-y-8">
          <div className="flex justify-between items-center">
            <div className="space-y-1">
              <h3 className="text-2xl font-black tracking-tight">Mission Tasks</h3>
              <p className="text-sm text-muted-foreground font-medium">Granular mission orchestration for this production node.</p>
            </div>
            {hasPermission(APN_PERMISSIONS.TASKS_CREATE) && (
              <Button onClick={() => setIsTaskDialogOpen(true)} className="rounded-2xl gap-2 shadow-2xl shadow-primary/20">
                <Plus className="w-4 h-4" /> Initialize Task
              </Button>
            )}
          </div>

          {tasksLoading ? (
             <div className="flex items-center justify-center p-24"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
          ) : tasks.length === 0 ? (
            <EmptyState icon={ClipboardCheck} title="Task Registry Empty" description="No granular mission items have been propagated." actionLabel="Create First Task" onAction={() => setIsTaskDialogOpen(true)} />
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {sortedTasks.map((task: any) => {
                const isUrgent = task.priority === 'URGENT';
                const canReview = hasPermission(APN_PERMISSIONS.TASKS_REVIEW);
                const isSubmitted = task.status === 'SUBMITTED';
                
                const activeTimeEntry = timeEntries.find((e: any) => e.taskId === task.id && e.userId === user?.uid && e.status === 'RUNNING');
                const isTimerRunning = !!activeTimeEntry;

                return (
                  <Card key={task.id} className={cn(
                    "border-none glass-card group transition-all overflow-hidden relative",
                    isUrgent && "border-2 border-destructive/20 animate-urgent-glow bg-destructive/5"
                  )}>
                    <CardContent className="p-6 flex items-center justify-between">
                      <div className="flex items-center gap-6 flex-1">
                        <div className={cn(
                          "w-12 h-12 rounded-2xl flex items-center justify-center border",
                          ['DONE', 'APPROVED'].includes(task.status) ? "bg-green-500/10 border-green-500/20 text-green-500" : 
                          isUrgent ? "bg-destructive/20 border-destructive/30 text-destructive" :
                          "bg-primary/5 border-primary/10 text-primary"
                        )}>
                          {['DONE', 'APPROVED'].includes(task.status) ? <CheckCircle2 className="w-6 h-6" /> : isUrgent ? <TriangleAlert className="w-6 h-6" /> : <Target className="w-6 h-6" />}
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center gap-3">
                            <p className="font-bold text-lg group-hover:text-primary transition-colors">{task.title}</p>
                            <Badge variant={isUrgent ? 'destructive' : 'default'} className="text-[8px]">{task.priority}</Badge>
                            {task.reviewFeedback && <Badge variant="warning" className="text-[7px]">Feedback Logged</Badge>}
                          </div>
                          <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-widest text-muted-foreground/70">
                            <span className="font-mono text-primary/60">{task.displayId}</span>
                            {task.dueDate && (
                              <span className={cn("flex items-center gap-1.5 px-2 py-0.5 rounded-full border border-border/50", isUrgent && "text-destructive border-destructive/30 bg-destructive/5 font-black")}>
                                <Calendar className="w-3 h-3" /> {getCountdown(task.dueDate)}
                              </span>
                            )}
                            <span className="flex items-center gap-1.5">
                              <Timer className="w-3 h-3" /> {(task.trackedHours || 0).toFixed(2)}h / {task.estimatedHours || 0}h
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-6">
                         {/* Timer Control Node */}
                         {task.assignees?.includes(user?.uid || '') && (
                           <div className="flex items-center bg-secondary/10 rounded-2xl p-1 border border-border/50">
                              <Button 
                                variant={isTimerRunning ? "destructive" : "ghost"} 
                                size="sm" 
                                className="h-8 w-8 p-0 rounded-xl"
                                onClick={() => handleToggleTimer(task.id)}
                              >
                                {isTimerRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-primary text-primary" />}
                              </Button>
                           </div>
                         )}

                         <div className="flex -space-x-2">
                            {task.assignees?.map((uid: string) => {
                              const m = staff.find((s: any) => s.uid === uid);
                              return (
                                <Avatar key={uid} className="h-8 w-8 border-2 border-background">
                                  <AvatarFallback className="text-[10px] font-bold">{m?.name?.charAt(0)}</AvatarFallback>
                                </Avatar>
                              );
                            })}
                         </div>

                         <div className="flex items-center gap-2">
                           <Select value={task.status} onValueChange={(v: TaskStatus) => handleStatusUpdate(task.id, v)}>
                             <SelectTrigger className="w-32 h-9 rounded-xl text-[9px] font-black uppercase tracking-widest">
                               <SelectValue />
                             </SelectTrigger>
                             <SelectContent className="rounded-xl">
                               {STATUS_MESH.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                             </SelectContent>
                           </Select>

                           {isSubmitted && canReview && (
                             <Button 
                               onClick={() => { setSelectedTaskForReview(task); setIsReviewDialogOpen(true); }}
                               size="sm" 
                               className="h-9 px-4 rounded-xl gap-2 text-[10px] font-black uppercase tracking-widest bg-orange-500 hover:bg-orange-600"
                             >
                               <RotateCcw className="w-3.5 h-3.5" /> Review Mission
                             </Button>
                           )}
                         </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>

        <TabsContent value="completion" className="animate-fade-in-up space-y-8">
           <div className="flex justify-between items-center">
              <div className="space-y-1">
                 <h3 className="text-2xl font-black tracking-tight">Project Stabilization Mesh</h3>
                 <p className="text-sm text-muted-foreground font-medium">Final validation of clinical parameters before completion.</p>
              </div>
              <div className="flex gap-4">
                {project.status === 'COMPLETED' && (
                  <Link href={`/dashboard/projects/${id}/report`}>
                    <Button variant="outline" className="rounded-2xl gap-2 h-12 border-primary/20 text-primary">
                      <FileText className="w-5 h-5" /> View Completion Report
                    </Button>
                  </Link>
                )}
                <Button 
                  onClick={() => setIsCompletionDialogOpen(true)}
                  disabled={project.status === 'COMPLETED'}
                  className="rounded-2xl gap-2 h-12 shadow-2xl bg-green-500 hover:bg-green-600"
                >
                  <CheckCircle2 className="w-5 h-5" /> Initialize Finalization
                </Button>
              </div>
           </div>

           <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <Card className="border-none glass-card p-10 space-y-8">
                 <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary">Readiness Checklist</h4>
                 <div className="space-y-4">
                    {completionReadiness.map((item) => (
                      <div key={item.id} className="flex items-center justify-between p-5 bg-secondary/5 rounded-2xl border border-border/50">
                         <div className="flex items-center gap-4">
                            <div className={cn(
                               "w-10 h-10 rounded-xl flex items-center justify-center border",
                               item.status ? "bg-green-500/10 border-green-500/20 text-green-500" : "bg-orange-500/10 border-orange-500/20 text-orange-500"
                            )}>
                               {item.status ? <CheckCircle className="w-5 h-5" /> : <Activity className="w-5 h-5 animate-pulse" />}
                            </div>
                            <div>
                               <p className="text-sm font-bold">{item.label}</p>
                               <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{item.detail}</p>
                            </div>
                         </div>
                         {!item.status && <Badge variant="warning" className="text-[7px]">Pending</Badge>}
                      </div>
                    ))}
                 </div>
              </Card>

              <div className="space-y-8">
                 <Card className="border-none glass-card p-10 bg-primary/5 border-primary/10">
                    <div className="space-y-4">
                       <Flag className="w-10 h-10 text-primary" />
                       <h4 className="text-xl font-black tracking-tight">Mission Accomplished?</h4>
                       <p className="text-sm text-muted-foreground leading-relaxed font-medium">
                          Marking a project as COMPLETED will clinicaly archive the production mesh, notify the client entity, and stabilize all final delivery nodes. Ensure the Production URL is forensicially recorded.
                       </p>
                    </div>
                 </Card>

                 {project.status === 'COMPLETED' && (
                    <Card className="border-none glass-card p-10 bg-green-500/5 border-green-500/20">
                       <div className="space-y-4">
                          <CheckCircle2 className="w-10 h-10 text-green-500" />
                          <h4 className="text-xl font-black tracking-tight text-green-600">Registry Stabilized</h4>
                          <div className="space-y-2">
                             <p className="text-[10px] font-black uppercase text-muted-foreground">Completion Token</p>
                             <p className="text-xs font-mono font-bold">{project.id}</p>
                             <p className="text-[10px] font-black uppercase text-muted-foreground mt-4">Production Node</p>
                             <Link href={project.productionUrl || '#'} target="_blank" className="text-primary text-sm font-bold flex items-center gap-2 hover:underline">
                                {project.productionUrl} <ExternalLink className="w-3 h-3" />
                             </Link>
                          </div>
                       </div>
                    </Card>
                 )}
              </div>
           </div>
        </TabsContent>

        {/* Fallback for other tabs */}
        {tabItems.filter(t => !['overview', 'tasks', 'activity', 'finance', 'agreement', 'completion'].includes(t.id)).map(item => (
          <TabsContent key={item.id} value={item.id} className="animate-fade-in-up">
            <EmptyState icon={item.icon} title={`${item.label} Mesh`} description="Node stabilization in progress." actionLabel={`Initialize ${item.label}`} onAction={() => {}} />
          </TabsContent>
        ))}
      </Tabs>

      {/* Completion Confirmation Dialog */}
      <Dialog open={isCompletionDialogOpen} onOpenChange={setIsCompletionDialogOpen}>
        <DialogContent className="glass-card border-none max-w-2xl rounded-[2.5rem] p-12">
           <DialogHeader className="text-center space-y-4">
              <div className="w-20 h-20 bg-green-500/10 rounded-[2rem] flex items-center justify-center mx-auto border border-green-500/20">
                 <Flag className="w-10 h-10 text-green-500" />
              </div>
              <DialogTitle className="text-3xl font-black tracking-tight">Stabilize Completion</DialogTitle>
              <DialogDescription className="text-lg font-medium">Confirm final mission parameters before clinical archiving.</DialogDescription>
           </DialogHeader>

           <div className="py-8 space-y-8">
              <div className="space-y-4">
                 <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">Manual Assurance Mesh</h4>
                 <div className="grid grid-cols-1 gap-3">
                    {[
                      { id: 'finalTesting', label: 'Final Testing & QA Mesh Synchronized' },
                      { id: 'handoverPrepared', label: 'Client Handover Protocols Initiated' },
                      { id: 'assetsStored', label: 'Final Source Assets forensicially stored' },
                    ].map(item => (
                      <div key={item.id} className="flex items-center space-x-3 p-4 bg-secondary/5 rounded-2xl border border-border/50 hover:bg-secondary/10 transition-all cursor-pointer" onClick={() => setCompletionForm({...completionForm, [item.id]: !completionForm[item.id as keyof typeof completionForm]})}>
                        <Checkbox checked={completionForm[item.id as keyof typeof completionForm] as boolean} />
                        <span className="text-xs font-bold leading-tight">{item.label}</span>
                      </div>
                    ))}
                 </div>
              </div>

              <div className="space-y-2">
                 <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Production Registry URL</label>
                 <div className="relative">
                    <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/60" />
                    <Input 
                      placeholder="https://production-node.apn.com" 
                      className="pl-12 h-14 font-bold rounded-2xl"
                      value={completionForm.productionUrl}
                      onChange={e => setCompletionForm({...completionForm, productionUrl: e.target.value})}
                    />
                 </div>
                 <p className="text-[9px] font-bold text-muted-foreground italic ml-1">Mandatory endpoint for mission stabilization.</p>
              </div>
           </div>

           <DialogFooter className="pt-8 border-t border-border/20">
              <Button variant="ghost" onClick={() => setIsCompletionDialogOpen(false)} disabled={isProcessing}>Abort</Button>
              <Button 
                onClick={handleFinalizeCompletion} 
                disabled={isProcessing || !isReadyToComplete}
                className="px-12 shadow-2xl bg-green-500 hover:bg-green-600 font-black h-14 rounded-2xl"
              >
                 {isProcessing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <CheckCircle2 className="w-4 h-4 mr-2" />}
                 Execute Finalization
              </Button>
           </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Task Initiation Dialog */}
      <Dialog open={isTaskDialogOpen} onOpenChange={setIsTaskDialogOpen}>
        <DialogContent className="glass-card border-none max-w-2xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4">
            <DialogTitle className="text-3xl font-black tracking-tight">Initialize Task</DialogTitle>
          </DialogHeader>
          <div className="py-6 space-y-8 max-h-[60vh] overflow-y-auto custom-scrollbar pr-4">
            <div className="space-y-2"><label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Task Title</label><Input placeholder="e.g. V8 Kernel Mesh" value={taskForm.title} onChange={e => setTaskForm({...taskForm, title: e.target.value})} /></div>
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-2"><label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Priority</label><Select value={taskForm.priority} onValueChange={v => setTaskForm({...taskForm, priority: v as any})}><SelectTrigger className="rounded-2xl"><SelectValue /></SelectTrigger><SelectContent className="rounded-2xl"><SelectItem value="URGENT">URGENT</SelectItem><SelectItem value="NORMAL">NORMAL</SelectItem><SelectItem value="LOW">LOW</SelectItem></SelectContent></Select></div>
              <div className="space-y-2"><label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Due Date</label><Input type="date" value={taskForm.dueDate} onChange={e => setTaskForm({...taskForm, dueDate: e.target.value})} /></div>
            </div>
            <div className="grid grid-cols-2 gap-6">
               <div className="space-y-2">
                 <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Estimated Intensity (Hours)</label>
                 <Input type="number" value={taskForm.estimatedHours} onChange={e => setTaskForm({...taskForm, estimatedHours: e.target.value})} placeholder="e.g. 12" />
               </div>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between"><label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Personnel</label></div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {availableAssignees.map((member: any) => (
                  <div key={member.id} onClick={() => {const exists = taskForm.assignees.includes(member.uid); setTaskForm({...taskForm, assignees: exists ? taskForm.assignees.filter(id => id !== member.uid) : [...taskForm.assignees, member.uid]});}} className={cn("flex items-center gap-3 p-4 rounded-2xl border-2 cursor-pointer transition-all", taskForm.assignees.includes(member.uid) ? "bg-primary/5 border-primary" : "bg-secondary/5 border-transparent hover:border-border/50")}>
                    <Checkbox checked={taskForm.assignees.includes(member.uid)} className="rounded-full" />
                    <div className="flex items-center gap-3 flex-1"><Avatar className="h-8 w-8"><AvatarFallback className="text-[10px] font-bold">{member.name?.charAt(0)}</AvatarFallback></Avatar><div><p className="text-xs font-bold">{member.name}</p></div></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter className="pt-8 border-t border-border/20">
            <Button variant="ghost" onClick={() => setIsTaskDialogOpen(false)}>Abort</Button>
            <Button onClick={handleCreateTask} disabled={isProcessing || !taskForm.title} className="px-12 shadow-2xl">Stabilize Task</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Agreement Initiation Dialog */}
      <Dialog open={isAgreementDialogOpen} onOpenChange={setIsAgreementDialogOpen}>
        <DialogContent className="glass-card border-none max-w-4xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4">
            <DialogTitle className="text-3xl font-black tracking-tight">Agreement Initiation</DialogTitle>
            <DialogDescription className="text-lg font-medium">Auto-generate a strategic instrument from project telemetry.</DialogDescription>
          </DialogHeader>

          <div className="py-6 space-y-8 max-h-[60vh] overflow-y-auto custom-scrollbar pr-4">
             <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Agreement Title</label>
                <Input value={agreementForm.title} onChange={e => setAgreementForm({...agreementForm, title: e.target.value})} />
             </div>

             <div className="grid grid-cols-1 gap-6">
                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Strategic Scope (Auto-populated)</label>
                   <Textarea value={agreementForm.sections.scope} onChange={e => setAgreementForm({...agreementForm, sections: {...agreementForm.sections, scope: e.target.value}})} className="min-h-[100px]" />
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">High-Fidelity Deliverables</label>
                   <Textarea placeholder="Define project outputs..." value={agreementForm.sections.deliverables} onChange={e => setAgreementForm({...agreementForm, sections: {...agreementForm.sections, deliverables: e.target.value}})} />
                </div>
                <div className="grid grid-cols-2 gap-6">
                   <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Timeline Mesh</label>
                      <Textarea value={agreementForm.sections.timeline} onChange={e => setAgreementForm({...agreementForm, sections: {...agreementForm.sections, timeline: e.target.value}})} />
                   </div>
                   <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Capital Stabilization Terms</label>
                      <Textarea placeholder="Define payment structure..." value={agreementForm.sections.paymentTerms} onChange={e => setAgreementForm({...agreementForm, sections: {...agreementForm.sections, paymentTerms: e.target.value}})} />
                   </div>
                </div>
             </div>
          </div>

          <DialogFooter className="pt-8 border-t border-border/20">
            <Button variant="ghost" onClick={() => setIsAgreementDialogOpen(false)} disabled={isProcessing}>Abort Propagation</Button>
            <Button onClick={handleCreateAgreement} disabled={isProcessing || !agreementForm.title} className="px-12 shadow-2xl">
               {isProcessing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <FileSignature className="w-4 h-4 mr-2" />}
               Initialize Instrument
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Review Dialog */}
      <Dialog open={isReviewDialogOpen} onOpenChange={setIsReviewDialogOpen}>
        <DialogContent className="glass-card border-none max-w-xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4 text-center">
             <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto border border-primary/20">
                <RotateCcw className="w-8 h-8 text-primary" />
             </div>
             <DialogTitle className="text-3xl font-black tracking-tight">Mission Adjudication</DialogTitle>
             <DialogDescription className="text-lg font-medium">Record clinical decision for mission node {selectedTaskForReview?.displayId}.</DialogDescription>
          </DialogHeader>

          <div className="py-8 space-y-8">
            <div className="grid grid-cols-2 gap-4">
               <button 
                onClick={() => setReviewDecision('approve')}
                className={cn(
                  "p-8 rounded-[2rem] border-2 transition-all flex flex-col items-center gap-4 text-center",
                  reviewDecision === 'approve' ? "bg-green-500/10 border-green-500 shadow-xl" : "bg-secondary/5 border-transparent grayscale opacity-60"
                )}
               >
                 <ThumbsUp className={cn("w-8 h-8", reviewDecision === 'approve' ? "text-green-500" : "text-muted-foreground")} />
                 <p className="text-xs font-black uppercase tracking-widest">Approve Work</p>
               </button>
               <button 
                onClick={() => setReviewDecision('request_changes')}
                className={cn(
                  "p-8 rounded-[2rem] border-2 transition-all flex flex-col items-center gap-4 text-center",
                  reviewDecision === 'request_changes' ? "bg-orange-500/10 border-orange-500 shadow-xl" : "bg-secondary/5 border-transparent grayscale opacity-60"
                )}
               >
                 <AlertCircle className={cn("w-8 h-8", reviewDecision === 'request_changes' ? "text-orange-500" : "text-muted-foreground")} />
                 <p className="text-xs font-black uppercase tracking-widest">Request Refinement</p>
               </button>
            </div>

            <div className="space-y-2">
               <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Review Feedback Mesh</label>
               <Textarea 
                placeholder="Document technical feedback or approval notes..." 
                className="min-h-[120px] rounded-3xl"
                value={reviewFeedback}
                onChange={e => setReviewFeedback(e.target.value)}
               />
            </div>
          </div>

          <DialogFooter className="pt-8 border-t border-border/20">
            <Button variant="ghost" onClick={() => setIsReviewDialogOpen(false)} disabled={isProcessing}>Abort</Button>
            <Button 
              onClick={handleReviewTask} 
              disabled={isProcessing || !reviewFeedback}
              className={cn("px-12 shadow-2xl", reviewDecision === 'approve' ? 'bg-green-500 hover:bg-green-600' : 'bg-orange-500 hover:bg-orange-600')}
            >
              {isProcessing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <CheckCircle2 className="w-4 h-4 mr-2" />}
              Synchronize Decision
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
