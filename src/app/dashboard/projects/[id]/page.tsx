'use client';

import React, { useState, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  Briefcase, 
  Loader2, 
  CheckCircle2,
  Clock,
  Zap,
  Target,
  Rocket,
  Globe2,
  Hammer,
  Monitor,
  MessageSquare,
  FileText,
  Layout,
  Star,
  Activity,
  Settings,
  ShieldCheck,
  Plus,
  ClipboardCheck,
  ChevronRight,
  MoreVertical,
  History,
  Mail,
  Inbox,
  Send,
  Paperclip
} from 'lucide-react';
import { useDocMesh, useQueryMesh } from '@/hooks/use-db-client';
import { where } from 'firebase/firestore';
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { EmptyState } from '@/components/shared/empty-state';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { completeProjectNode, publishProjectNode } from '@/app/actions/project-management';
import { createTaskNode, submitTaskForReview, reviewTask } from '@/app/actions/task-management';
import Link from 'next/link';

const lifecycleNodes = [
  { id: 'PLANNING', label: 'Planning', icon: Target },
  { id: 'APPROVED', label: 'Approval', icon: Target },
  { id: 'TEAM_ASSIGNMENT', label: 'Team', icon: Target },
  { id: 'READINESS', label: 'Readiness', icon: ClipboardCheck },
  { id: 'ACTIVE', label: 'Activation', icon: Zap },
  { id: 'DEVELOPMENT', label: 'Development', icon: Hammer },
  { id: 'TESTING', label: 'Testing', icon: Monitor },
  { id: 'CLIENT_REVIEW', label: 'Review', icon: MessageSquare },
  { id: 'COMPLETED', label: 'Completion', icon: CheckCircle2 },
  { id: 'DOCUMENTS', label: 'Documents', icon: FileText },
  { id: 'PORTFOLIO_DRAFT', label: 'Portfolio', icon: Layout },
  { id: 'REVIEW_REQUEST', label: 'Feedback', icon: Star },
  { id: 'MONITORING', label: 'DevOps', icon: Activity },
  { id: 'MAINTENANCE', label: 'Maintenance', icon: Settings },
];

export default function ProjectDetailNode() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useUser();
  const { toast } = useToast();
  const { profile, hasPermission } = usePermissions();
  
  const [activeTab, setActiveTab] = useState('overview');
  const [isCompletionDialogOpen, setIsCompletionDialogOpen] = useState(false);
  const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false);
  const [isReviewDialogOpen, setIsReviewDialogOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [productionUrl, setProductionUrl] = useState('');
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const [taskForm, setTaskForm] = useState({ title: '', description: '', priority: 'NORMAL', assignees: [] });
  const [reviewForm, setReviewForm] = useState({ decision: 'approve' as 'approve' | 'request_changes', feedback: '' });

  const { data: project, loading: projectLoading } = useDocMesh<any>('projects', id as string);
  const { data: client } = useDocMesh<any>('clients', project?.clientId || '');
  const { data: tasks, loading: tasksLoading } = useQueryMesh<any>('tasks', [where('projectId', '==', id)]);

  const currentStepIndex = useMemo(() => {
    if (!project) return 0;
    const index = lifecycleNodes.findIndex(node => node.id === project.status);
    return index === -1 ? 0 : index;
  }, [project]);

  const handleCreateTask = async () => {
    if (!user) return;
    setIsProcessing(true);
    const result = await createTaskNode({ ...taskForm, projectId: id, projectTitle: project.title, status: 'TODO' });
    if (result.success) {
      toast({ title: "Task Initialized" });
      setIsTaskDialogOpen(false);
    }
    setIsProcessing(false);
  };

  const handleCompleteMission = async () => {
    if (!user || !productionUrl) return;
    setIsProcessing(true);
    const result = await completeProjectNode(id as string, productionUrl);
    if (result.success) {
      toast({ title: "Mission Stabilized" });
      setIsCompletionDialogOpen(false);
    }
    setIsProcessing(false);
  };

  if (projectLoading) return <div className="flex justify-center p-24"><Loader2 className="animate-spin text-primary" /></div>;

  return (
    <div className="space-y-12 pb-12">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
        <div className="space-y-4">
          <button onClick={() => router.back()} className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground group">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1" /> Back
          </button>
          <h1 className="text-5xl font-black tracking-tighter text-gradient">{project?.title}</h1>
          <p className="text-muted-foreground font-medium">{client?.company}</p>
        </div>
        <div className="flex gap-4">
           {hasPermission(APN_PERMISSIONS.PROJECTS_COMPLETE) && project?.status !== 'COMPLETED' && (
             <Button onClick={() => setIsCompletionDialogOpen(true)} className="h-14 px-8 rounded-2xl gap-3 shadow-2xl">
                <Rocket className="w-5 h-5" /> Complete Mission
             </Button>
           )}
        </div>
      </div>

      <Card className="border-none glass-card bg-secondary/5 border border-border/50 overflow-hidden">
         <CardContent className="p-10">
            <div className="relative flex justify-between items-center min-w-[1200px] overflow-x-auto pb-6">
               <div className="absolute top-[27px] left-0 right-0 h-[2px] bg-border/30 z-0 mx-8" />
               <div 
                className="absolute top-[27px] left-0 h-[2px] bg-primary z-0 transition-all duration-1000 mx-8" 
                style={{ width: `${(currentStepIndex / (lifecycleNodes.length - 1)) * 95}%` }}
               />
               {lifecycleNodes.map((node, idx) => {
                 const isCompleted = idx < currentStepIndex;
                 const isActive = idx === currentStepIndex;
                 const Icon = node.icon;
                 return (
                   <div key={node.id} className="relative z-10 flex flex-col items-center gap-4 px-4">
                      <div className={cn(
                        "w-14 h-14 rounded-2xl flex items-center justify-center border-4 border-background transition-all",
                        isCompleted ? "bg-primary text-white" : isActive ? "bg-background border-primary text-primary shadow-xl scale-110" : "bg-secondary text-muted-foreground opacity-60"
                      )}>
                         <Icon className="w-6 h-6" />
                      </div>
                      <p className={cn("text-[9px] font-black uppercase tracking-tighter text-center w-20", isActive ? "text-primary" : "text-muted-foreground")}>{node.label}</p>
                   </div>
                 );
               })}
            </div>
         </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-1 space-y-8">
           <Card className="border-none glass-card p-8">
              <h3 className="text-xs font-black uppercase tracking-widest text-primary mb-6">Mission Control</h3>
              <div className="space-y-4">
                 <div className="flex justify-between items-end mb-1">
                    <span className="text-[10px] font-black uppercase opacity-60">Status Mesh</span>
                    <span className="text-lg font-black">{project.progress}%</span>
                 </div>
                 <Progress value={project.progress} className="h-1.5" />
                 <div className="pt-4 space-y-3">
                    <Badge variant="outline" className="w-full justify-center py-2">{project.status}</Badge>
                 </div>
              </div>
           </Card>
        </div>

        <div className="lg:col-span-3">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
            <TabsList className="bg-secondary/30 p-1.5 rounded-[2rem]">
              <TabsTrigger value="overview" className="px-8 py-3 rounded-[1.5rem] font-bold">Overview</TabsTrigger>
              <TabsTrigger value="tasks" className="px-8 py-3 rounded-[1.5rem] font-bold">Tasks</TabsTrigger>
            </TabsList>
            <TabsContent value="overview" className="animate-fade-in-up">
               <Card className="border-none glass-card p-10"><p className="text-lg font-medium">{project.description}</p></Card>
            </TabsContent>
            <TabsContent value="tasks" className="animate-fade-in-up space-y-6">
               <div className="flex justify-between items-center">
                  <h3 className="text-xl font-black">Mission Tasks</h3>
                  {!profile?.roles?.includes('CLIENT') && <Button onClick={() => setIsTaskDialogOpen(true)} className="rounded-xl"><Plus className="w-4 h-4" /> Add Task</Button>}
               </div>
               {tasksLoading ? <Loader2 className="animate-spin mx-auto" /> : (
                 <div className="space-y-3">
                   {tasks.map((task: any) => (
                     <Card key={task.id} className="p-6 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                           <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", task.status === 'APPROVED' ? "bg-green-500/10 text-green-600" : "bg-primary/5 text-primary")}>
                              {task.status === 'APPROVED' ? <CheckCircle2 className="w-5 h-5" /> : <Zap className="w-5 h-5" />}
                           </div>
                           <div><p className="font-bold">{task.title}</p><StatusIndicator status={task.status === 'APPROVED' ? 'success' : 'pending'} label={task.status} /></div>
                        </div>
                        {task.assignees?.includes(user?.uid) && task.status !== 'APPROVED' && task.status !== 'SUBMITTED' && (
                          <Button size="sm" onClick={() => submitTaskForReview(task.id)}>Submit for Review</Button>
                        )}
                     </Card>
                   ))}
                 </div>
               )}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
