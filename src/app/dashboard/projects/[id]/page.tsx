
'use client';

import React, { useState, useEffect } from 'react';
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
  TriangleAlert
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
import { createTaskNode } from '@/app/actions/task-management';

const WORKLOAD_THRESHOLD = 5;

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
  const { data: allTasks } = useQueryMesh<any>('tasks', [where('status', 'not-in', ['DONE', 'CANCELLED'])]);
  const { data: activity } = useQueryMesh<any>('auditLogs', [where('resourceId', '==', id)]);

  // UI State
  const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showAllStaff, setShowStaff] = useState(false);
  
  const [taskForm, setTaskForm] = useState({
    title: '',
    description: '',
    priority: 'NORMAL',
    status: 'TODO',
    assignees: [] as string[],
    dueDate: '',
    estimatedHours: ''
  });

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
    // Pin Urgent/Critical near top
    const weightA = priorityWeight[a.priority] || 0;
    const weightB = priorityWeight[b.priority] || 0;
    if (weightA !== weightB) return weightB - weightA;
    // Then sort by due date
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

      {/* Main Orchestration Mesh */}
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

                <div className="grid grid-cols-1 md:grid-cols-2 gap-12 pt-8 border-t border-border/20">
                  <div className="space-y-6">
                    <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground">Team Execution Mesh</h4>
                    <div className="space-y-4">
                      {project.team?.length > 0 ? project.team.map((uid: string) => {
                        const m = staff.find((s: any) => s.uid === uid);
                        return (
                          <div key={uid} className="flex items-center gap-4 p-4 bg-secondary/10 rounded-2xl border border-border/50">
                            <Avatar className="h-10 w-10 border border-primary/20">
                              <AvatarFallback className="font-bold text-xs">{m?.name?.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-bold text-sm">{m?.name || 'Assigned Node'}</p>
                              <p className="text-[9px] font-black uppercase tracking-widest text-primary/70">{m?.designation || 'Specialist'}</p>
                            </div>
                          </div>
                        );
                      }) : <p className="text-xs font-bold text-muted-foreground italic">No personnel assigned to this node.</p>}
                    </div>
                  </div>

                  <div className="space-y-6">
                    <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground">Production Telemetry</h4>
                    <div className="space-y-6">
                      <div className="space-y-3">
                        <div className="flex justify-between items-end">
                          <span className="text-[10px] font-black uppercase tracking-widest opacity-60">Current Progress</span>
                          <span className="text-xl font-black">{project.progress}%</span>
                        </div>
                        <Progress value={project.progress} className="h-3" />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 bg-primary/5 rounded-2xl border border-primary/10">
                          <p className="text-[9px] font-black uppercase tracking-widest text-primary mb-1">Target Date</p>
                          <p className="text-xs font-bold">{project.targetDate ? format(project.targetDate.toDate(), 'MMM dd, yyyy') : 'TBD'}</p>
                        </div>
                        <div className="p-4 bg-accent/5 rounded-2xl border border-accent/10">
                          <p className="text-[9px] font-black uppercase tracking-widest text-accent mb-1">Priority Node</p>
                          <p className="text-xs font-bold">{project.priority}</p>
                        </div>
                      </div>
                    </div>
                  </div>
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
                  <div className="flex justify-between border-b border-white/10 pb-4">
                    <span className="text-[10px] font-black uppercase opacity-60">Capital Node</span>
                    <span className="text-sm font-black">${project.cost?.toLocaleString()}</span>
                  </div>
                </div>
                <Button variant="glass" className="w-full mt-4 h-12 font-black uppercase tracking-widest text-[10px]">Generate Telemetry Report</Button>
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
            <EmptyState 
              icon={ClipboardCheck}
              title="Task Registry Empty"
              description="No granular mission items have been propagated for this project."
              actionLabel="Create First Task"
              onAction={() => setIsTaskDialogOpen(true)}
            />
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {sortedTasks.map((task: any) => {
                const isUrgent = task.priority === 'URGENT';
                return (
                  <Card key={task.id} className={cn(
                    "border-none glass-card group hover:bg-secondary/10 transition-all overflow-hidden relative",
                    isUrgent && "border-2 border-destructive/20 animate-urgent-glow bg-destructive/5"
                  )}>
                    <CardContent className="p-6 flex items-center justify-between">
                      <div className="flex items-center gap-6 flex-1">
                        <div className={cn(
                          "w-12 h-12 rounded-2xl flex items-center justify-center border",
                          task.status === 'DONE' ? "bg-green-500/10 border-green-500/20 text-green-500" : 
                          isUrgent ? "bg-destructive/20 border-destructive/30 text-destructive" :
                          "bg-primary/5 border-primary/10 text-primary"
                        )}>
                          {task.status === 'DONE' ? <CheckCircle2 className="w-6 h-6" /> : isUrgent ? <TriangleAlert className="w-6 h-6" /> : <Target className="w-6 h-6" />}
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center gap-3">
                            <p className="font-bold text-lg group-hover:text-primary transition-colors">{task.title}</p>
                            <Badge variant={isUrgent || task.priority === 'CRITICAL' ? 'destructive' : 'default'} className="text-[8px]">
                              {task.priority}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-widest text-muted-foreground/70">
                            <span className="font-mono text-primary/60">{task.displayId}</span>
                            <span className="flex items-center gap-1"><Timer className="w-3 h-3" /> {task.estimatedHours}h Est.</span>
                            {task.dueDate && (
                              <span className={cn(
                                "flex items-center gap-1.5 px-2 py-0.5 rounded-full border border-border/50",
                                isUrgent && "text-destructive border-destructive/30 bg-destructive/5 font-black"
                              )}>
                                <Calendar className="w-3 h-3" /> 
                                {isUrgent ? `ACTION REQUIRED: ${getCountdown(task.dueDate)}` : `Due ${format(new Date(task.dueDate), 'MMM dd')}`}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-8">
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
                         <StatusIndicator status={task.status === 'DONE' ? 'success' : isUrgent ? 'error' : 'pending'} label={task.status} />
                         <Button variant="ghost" size="icon" className="rounded-xl"><ChevronRight className="w-5 h-5" /></Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>

        {/* Fallback for other tabs */}
        {tabItems.filter(t => !['overview', 'tasks', 'activity'].includes(t.id)).map(item => (
          <TabsContent key={item.id} value={item.id} className="animate-fade-in-up">
            <EmptyState 
              icon={item.icon}
              title={`${item.label} Mesh`}
              description={`The ${item.label.toLowerCase()} orchestration node is currently being stabilized within the ecosystem.`}
              actionLabel={`Initialize ${item.label}`}
              onAction={() => {}}
            />
          </TabsContent>
        ))}
      </Tabs>

      {/* Task Initiation Dialog */}
      <Dialog open={isTaskDialogOpen} onOpenChange={setIsTaskDialogOpen}>
        <DialogContent className="glass-card border-none max-w-2xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4">
            <DialogTitle className="text-3xl font-black tracking-tight">Initialize Mission Task</DialogTitle>
            <DialogDescription className="text-lg font-medium">Orchestrate a granular mission node for project personnel.</DialogDescription>
          </DialogHeader>

          <div className="py-6 space-y-8 max-h-[60vh] overflow-y-auto custom-scrollbar pr-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Task Title</label>
              <Input 
                placeholder="e.g. Establish V8 Kernel Mesh" 
                value={taskForm.title} 
                onChange={e => setTaskForm({...taskForm, title: e.target.value})}
              />
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Priority Phase</label>
                <Select value={taskForm.priority} onValueChange={v => setTaskForm({...taskForm, priority: v})}>
                  <SelectTrigger className={cn("rounded-2xl", taskForm.priority === 'URGENT' && "border-destructive text-destructive font-black")}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl">
                    <SelectItem value="URGENT">URGENT (P0)</SelectItem>
                    <SelectItem value="CRITICAL">CRITICAL</SelectItem>
                    <SelectItem value="HIGH">HIGH</SelectItem>
                    <SelectItem value="NORMAL">NORMAL</SelectItem>
                    <SelectItem value="LOW">LOW</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Target Date</label>
                <Input type="date" value={taskForm.dueDate} onChange={e => setTaskForm({...taskForm, dueDate: e.target.value})} />
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Personnel Assignment</label>
                <button 
                   onClick={() => setShowStaff(!showAllStaff)}
                   className="text-[9px] font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors"
                >
                  {showAllStaff ? 'Show Project Team' : 'Authorized Global Override'}
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {availableAssignees.map((member: any) => {
                  const workload = getUserWorkload(member.uid);
                  const isOverloaded = workload >= WORKLOAD_THRESHOLD;
                  
                  return (
                    <div 
                      key={member.id} 
                      onClick={() => {
                        const exists = taskForm.assignees.includes(member.uid);
                        setTaskForm({...taskForm, assignees: exists ? taskForm.assignees.filter(id => id !== member.uid) : [...taskForm.assignees, member.uid]});
                      }}
                      className={cn(
                        "flex flex-col p-4 rounded-2xl border-2 cursor-pointer transition-all",
                        taskForm.assignees.includes(member.uid) ? "bg-primary/5 border-primary" : "bg-secondary/5 border-transparent hover:border-border/50"
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <Checkbox checked={taskForm.assignees.includes(member.uid)} className="rounded-full" />
                        <div className="flex items-center gap-3 flex-1">
                          <Avatar className="h-8 w-8 border border-primary/10">
                            <AvatarFallback className="text-[10px] font-bold">{member.name?.charAt(0)}</AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="text-xs font-bold leading-none">{member.name}</p>
                            <p className="text-[8px] font-black uppercase opacity-50 mt-1">{member.designation}</p>
                          </div>
                        </div>
                      </div>
                      
                      {taskForm.assignees.includes(member.uid) && (
                        <div className="mt-3 pt-3 border-t border-primary/10 flex items-center justify-between">
                           <div className="flex items-center gap-1.5">
                              <Target className={cn("w-3 h-3", isOverloaded ? "text-orange-500" : "text-primary")} />
                              <span className="text-[9px] font-black uppercase tracking-widest opacity-60">Active Load: {workload} Nodes</span>
                           </div>
                           {isOverloaded && (
                             <Badge variant="warning" className="text-[7px] gap-1 py-0 px-1.5">
                               <AlertCircle className="w-2 h-2" /> Peak Capacity
                             </Badge>
                           )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              {availableAssignees.length === 0 && !showAllStaff && (
                <p className="p-8 text-center text-xs font-bold text-muted-foreground border-2 border-dashed border-border/30 rounded-2xl italic">
                  No project personnel assigned. Use override to select from global mesh.
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-6">
               <div className="space-y-2">
                 <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Estimated Hours</label>
                 <div className="relative">
                    <Timer className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input className="pl-12" placeholder="0.0" type="number" value={taskForm.estimatedHours} onChange={e => setTaskForm({...taskForm, estimatedHours: e.target.value})} />
                 </div>
               </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Mission Requirements</label>
              <Textarea 
                placeholder="Deep dive into technical requirements..." 
                className="min-h-[120px]"
                value={taskForm.description}
                onChange={e => setTaskForm({...taskForm, description: e.target.value})}
              />
            </div>
          </div>

          <DialogFooter className="pt-8 border-t border-border/20">
            <Button variant="ghost" onClick={() => setIsTaskDialogOpen(false)} disabled={isProcessing}>Abort Mission</Button>
            <Button 
              onClick={handleCreateTask} 
              disabled={isProcessing || !taskForm.title || taskForm.assignees.length === 0} 
              className={cn("px-12 shadow-2xl", taskForm.priority === 'URGENT' && "bg-destructive hover:bg-destructive/90")}
            >
              {isProcessing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <ClipboardCheck className="w-4 h-4 mr-2" />}
              {taskForm.priority === 'URGENT' ? 'Deploy Urgent Node' : 'Propagate Task Node'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
