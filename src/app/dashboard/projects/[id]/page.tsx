'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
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
  Flag,
  Send,
  Lock,
  User,
  Mail,
  Inbox,
  Rocket,
  Globe2,
  Star
} from 'lucide-react';
import { useDocMesh, useQueryMesh } from '@/hooks/use-db-client';
import { where, orderBy, query, collection, onSnapshot, limit } from 'firebase/firestore';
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
import { format, isBefore } from 'date-fns';
import { ProjectHealthIndicator } from '@/components/shared/project-health-indicator';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { db } from '@/core/firebase/client';
import type { TaskStatus, EmailMessage } from '@/types/domain';
import { completeProjectNode, publishProjectNode } from '@/app/actions/project-management';
import Link from 'next/link';

export default function ProjectDetailNode() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useUser();
  const { toast } = useToast();
  const { profile, hasPermission } = usePermissions();
  
  const isClient = profile?.roles?.includes('CLIENT');
  const canComplete = hasPermission(APN_PERMISSIONS.PROJECTS_COMPLETE);
  const canPublish = hasPermission(APN_PERMISSIONS.PROJECTS_PUBLISH);

  const { data: project, loading: projectLoading } = useDocMesh<any>('projects', id as string);
  const { data: client } = useDocMesh<any>('clients', project?.clientId || '');
  const { data: emails, loading: emailsLoading } = useQueryMesh<EmailMessage>('emails', [where('projectId', '==', id)]);
  const { data: timelineEvents } = useQueryMesh<any>('auditLogs', [where('resourceId', '==', id)]);
  const { data: agreements } = useQueryMesh<any>('agreements', [where('projectId', '==', id)]);
  const { data: invoices } = useQueryMesh<any>('invoices', [where('projectId', '==', id)]);
  const { data: reviews } = useQueryMesh<any>('reviews', [where('projectId', '==', id)]);

  // UI State
  const [isCompletionDialogOpen, setIsCompletionDialogOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [productionUrl, setProductionUrl] = useState('');

  // Roadmap Configuration
  const lifecycleNodes = [
    { id: 'PLANNING', label: 'Initialization', icon: Target },
    { id: 'ACTIVE', label: 'Execution', icon: Zap },
    { id: 'COMPLETED', label: 'Stabilization', icon: CheckCircle2 },
    { id: 'PUBLISHED', label: 'Propagation', icon: Globe2 },
  ];

  const currentStepIndex = useMemo(() => {
    if (!project) return 0;
    if (project.status === 'PUBLISHED' || project.status === 'ARCHIVED') return 3;
    if (project.status === 'COMPLETED') return 2;
    if (['ACTIVE', 'DEVELOPMENT', 'TESTING', 'CLIENT_REVIEW'].includes(project.status)) return 1;
    return 0;
  }, [project]);

  const handleCompleteMission = async () => {
    if (!user || !productionUrl) return;
    setIsProcessing(true);
    try {
      const result = await completeProjectNode(user.uid, id as string, productionUrl);
      if (result.success) {
        toast({ title: "Mission Successfully Stabilized", description: "Project completion reports and DevOps assets generated." });
        setIsCompletionDialogOpen(false);
      } else {
        toast({ variant: "destructive", title: "Stabilization Failed", description: result.error });
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePublishMission = async () => {
    if (!user) return;
    setIsProcessing(true);
    try {
      const result = await publishProjectNode(id as string);
      if (result.success) {
        toast({ title: "Mission Propagated", description: "Project has been clinically published to the global registry." });
      } else {
        toast({ variant: "destructive", title: "Publication Failed", description: result.error });
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const tabItems = [
    { id: 'overview', label: 'Overview', icon: Briefcase },
    { id: 'tasks', label: 'Tasks', icon: ClipboardCheck },
    { id: 'emails', label: 'Emails', icon: Mail },
    { id: 'documents', label: 'Documents', icon: Paperclip },
    { id: 'activity', label: 'Activity', icon: History },
  ];

  if (projectLoading) return <div className="flex items-center justify-center p-24"><Loader2 className="animate-spin text-primary" /></div>;

  const pendingAgreement = agreements.find(a => a.status === 'SENT' || a.status === 'VIEWED');
  const pendingInvoice = invoices.find(i => i.status === 'SENT' || i.status === 'OVERDUE');
  const pendingReview = reviews.find(r => r.rating === 0);

  return (
    <div className="space-y-12 pb-12">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
        <div className="space-y-4">
          <button onClick={() => router.back()} className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors group">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back to Registry
          </button>
          <div className="flex items-center gap-4">
            <h1 className="text-5xl font-black tracking-tighter text-gradient leading-none">{project?.title}</h1>
            <Badge variant={project?.status === 'COMPLETED' || project?.status === 'PUBLISHED' ? 'success' : 'default'}>{project?.status}</Badge>
          </div>
          <p className="text-muted-foreground text-lg font-medium">{client?.company}</p>
        </div>

        <div className="flex gap-4">
           {canComplete && project?.status !== 'COMPLETED' && project?.status !== 'PUBLISHED' && (
             <Button onClick={() => setIsCompletionDialogOpen(true)} className="h-14 px-8 rounded-2xl gap-3 shadow-2xl bg-primary text-primary-foreground font-black uppercase tracking-widest text-xs">
                <Rocket className="w-5 h-5" /> Complete Mission
             </Button>
           )}
           {canPublish && project?.status === 'COMPLETED' && (
             <Button onClick={handlePublishMission} disabled={isProcessing} className="h-14 px-8 rounded-2xl gap-3 shadow-2xl bg-green-600 text-white font-black uppercase tracking-widest text-xs">
                {isProcessing ? <Loader2 className="w-5 h-5 animate-spin" /> : <Globe2 className="w-5 h-5" />}
                Publish Node
             </Button>
           )}
        </div>
      </div>

      {/* Lifecycle Roadmap */}
      <Card className="border-none glass-card bg-secondary/5 border border-border/50">
         <CardContent className="p-10">
            <div className="relative flex justify-between">
               <div className="absolute top-1/2 left-0 right-0 h-[2px] bg-border/30 -translate-y-1/2 z-0" />
               <div 
                className="absolute top-1/2 left-0 h-[2px] bg-primary -translate-y-1/2 z-0 transition-all duration-1000" 
                style={{ width: `${(currentStepIndex / (lifecycleNodes.length - 1)) * 100}%` }}
               />
               
               {lifecycleNodes.map((node, idx) => {
                 const isCompleted = idx < currentStepIndex;
                 const isActive = idx === currentStepIndex;
                 const Icon = node.icon;

                 return (
                   <div key={node.id} className="relative z-10 flex flex-col items-center gap-4">
                      <div className={cn(
                        "w-14 h-14 rounded-2xl flex items-center justify-center border-4 border-background transition-all duration-500",
                        isCompleted ? "bg-primary text-white" : isActive ? "bg-background border-primary text-primary shadow-xl" : "bg-secondary text-muted-foreground border-border/50"
                      )}>
                         {isCompleted ? <CheckCircle2 className="w-6 h-6" /> : <Icon className="w-6 h-6" />}
                      </div>
                      <div className="text-center">
                         <p className={cn("text-[10px] font-black uppercase tracking-widest", isActive ? "text-primary" : "text-muted-foreground opacity-60")}>{node.label}</p>
                      </div>
                   </div>
                 );
               })}
            </div>
         </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Left Column: Mission Control & Action Nodes */}
        <div className="lg:col-span-1 space-y-8">
           <Card className="border-none glass-card p-8">
              <h3 className="text-xs font-black uppercase tracking-widest text-primary mb-6">Mission Control</h3>
              <div className="space-y-4">
                 <div className="flex justify-between items-end mb-1">
                    <span className="text-[10px] font-black uppercase tracking-widest opacity-60">Status Mesh</span>
                    <span className="text-lg font-black">{project.progress}%</span>
                 </div>
                 <Progress value={project.progress} className="h-1.5" />
                 <div className="pt-4 space-y-3">
                    <ProjectHealthIndicator project={project} className="w-full justify-between" />
                    <div className="flex items-center gap-2 p-3 bg-secondary/10 rounded-xl">
                       <Clock className="w-4 h-4 text-muted-foreground" />
                       <span className="text-[10px] font-bold uppercase tracking-tighter">
                          Due: {project.targetDate ? format(project.targetDate.toDate(), 'MMM dd, yyyy') : 'UNSET'}
                       </span>
                    </div>
                 </div>
              </div>
           </Card>

           {/* Action Nodes surfacing Lifecycle steps */}
           <div className="space-y-4">
              <h3 className="text-xs font-black uppercase tracking-widest text-primary ml-1">Action Registry</h3>
              
              {pendingAgreement && (
                <Link href={`/dashboard/agreements/${pendingAgreement.id}`} className="block">
                  <Card className="border-none glass-card p-6 bg-orange-500/5 border-orange-500/20 hover:bg-orange-500/10 transition-all group">
                     <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-orange-500/10 flex items-center justify-center">
                           <FileSignature className="w-5 h-5 text-orange-500" />
                        </div>
                        <div className="flex-1 min-w-0">
                           <p className="text-[10px] font-black uppercase text-orange-600">Pending Execution</p>
                           <p className="text-sm font-bold truncate group-hover:text-orange-700 transition-colors">Sign Strategic Instrument</p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-orange-500" />
                     </div>
                  </Card>
                </Link>
              )}

              {pendingInvoice && (
                <Link href={`/dashboard/finances/invoices/${pendingInvoice.id}`} className="block">
                  <Card className="border-none glass-card p-6 bg-primary/5 border-primary/20 hover:bg-primary/10 transition-all group">
                     <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                           <CreditCard className="w-5 h-5 text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                           <p className="text-[10px] font-black uppercase text-primary">Handshake Required</p>
                           <p className="text-sm font-bold truncate group-hover:text-primary transition-colors">Pay Deposit / Balance</p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-primary" />
                     </div>
                  </Card>
                </Link>
              )}

              {pendingReview && (
                <Link href={`/reviews/${pendingReview.token}`} className="block">
                  <Card className="border-none glass-card p-6 bg-accent/5 border-accent/20 hover:bg-accent/10 transition-all group">
                     <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center">
                           <Star className="w-5 h-5 text-accent" />
                        </div>
                        <div className="flex-1 min-w-0">
                           <p className="text-[10px] font-black uppercase text-accent">Reputation Capture</p>
                           <p className="text-sm font-bold truncate group-hover:text-accent transition-colors">Submit Mission Feedback</p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-accent" />
                     </div>
                  </Card>
                </Link>
              )}

              {project.status === 'COMPLETED' && canPublish && (
                <Card 
                  onClick={handlePublishMission}
                  className="border-none glass-card p-6 bg-green-500/5 border-green-500/20 hover:bg-green-500/10 transition-all group cursor-pointer"
                >
                   <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-green-500/10 flex items-center justify-center">
                         <Globe2 className="w-5 h-5 text-green-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                         <p className="text-[10px] font-black uppercase text-green-600">Final Handoff</p>
                         <p className="text-sm font-bold truncate group-hover:text-green-700 transition-colors">Publish to Portfolio</p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-green-500" />
                   </div>
                </Card>
              )}
           </div>
        </div>

        {/* Right Column: Unified Mesh Content */}
        <div className="lg:col-span-3 space-y-8">
          <Tabs defaultValue="overview" className="space-y-8">
            <TabsList className="bg-secondary/30 p-1.5 rounded-[2rem] border border-border/50 backdrop-blur-sm h-auto inline-flex flex-wrap overflow-x-auto">
              {tabItems.map(item => (
                <TabsTrigger key={item.id} value={item.id} className="px-5 py-3 rounded-[1.5rem] data-[state=active]:bg-background data-[state=active]:text-primary font-bold gap-2">
                  <item.icon className="w-4 h-4" /> {item.label}
                </TabsTrigger>
              ))}
            </TabsList>

            <TabsContent value="overview" className="animate-fade-in-up space-y-8">
               <Card className="border-none glass-card p-10">
                  <div className="space-y-6">
                    <h3 className="text-2xl font-black tracking-tight">Mission Narrative</h3>
                    <p className="text-muted-foreground leading-relaxed text-lg">{project.description}</p>
                  </div>
               </Card>

               <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  <Card className="border-none glass-card p-8">
                     <p className="text-[10px] font-black uppercase tracking-widest text-primary mb-4">Capital Node</p>
                     <p className="text-4xl font-black tracking-tighter">${project.cost?.toLocaleString()}</p>
                     <p className="text-xs font-bold text-muted-foreground mt-2">Project Cost Basis</p>
                  </Card>
                  <Card className="border-none glass-card p-8">
                     <p className="text-[10px] font-black uppercase tracking-widest text-primary mb-4">Production Endpoint</p>
                     {project.productionUrl ? (
                       <div className="space-y-2">
                          <p className="text-sm font-bold truncate">{project.productionUrl}</p>
                          <Button variant="outline" size="sm" onClick={() => window.open(project.productionUrl, '_blank')} className="w-full gap-2 rounded-xl text-[10px] uppercase font-black">
                             <ExternalLink className="w-3 h-3" /> Initialize Handshake
                          </Button>
                       </div>
                     ) : (
                       <p className="text-xs font-bold text-muted-foreground italic">Awaiting completion node stabilization.</p>
                     )}
                  </Card>
                  <Card className="border-none glass-card p-8">
                     <p className="text-[10px] font-black uppercase tracking-widest text-primary mb-4">Identity Mesh</p>
                     <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10 border-2 border-primary/20">
                          <AvatarFallback className="font-black">{client?.company?.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-bold text-sm truncate max-w-[120px]">{client?.company}</p>
                          <p className="text-[9px] font-black uppercase opacity-60">Client Liaison</p>
                        </div>
                     </div>
                  </Card>
               </div>
            </TabsContent>

            <TabsContent value="emails" className="animate-fade-in-up">
               {emailsLoading ? (
                 <div className="flex justify-center p-12"><Loader2 className="animate-spin text-primary" /></div>
               ) : emails.length === 0 ? (
                 <EmptyState icon={Mail} title="No Linked Dispatches" description="No corporate email nodes have been clinically anchored to this mission." />
               ) : (
                 <div className="space-y-4">
                    {emails.map(msg => (
                      <Card key={msg.id} className="border-none glass-card p-6 group hover:bg-primary/5 transition-all">
                        <div className="flex justify-between items-start mb-4">
                           <div className="flex items-center gap-4">
                              <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", msg.folder === 'INBOX' ? "bg-accent/10 text-accent" : "bg-primary/10 text-primary")}>
                                 {msg.folder === 'INBOX' ? <Inbox className="w-5 h-5" /> : <Send className="w-5 h-5" />}
                              </div>
                              <div>
                                 <p className="font-bold text-sm">{msg.subject}</p>
                                 <p className="text-[10px] font-black uppercase text-muted-foreground">{msg.folder} • {format(msg.timestamp?.toDate() || new Date(), 'MMM dd, HH:mm')}</p>
                              </div>
                           </div>
                        </div>
                        <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed ml-14">{msg.body}</p>
                      </Card>
                    ))}
                 </div>
               )}
            </TabsContent>

            <TabsContent value="activity" className="animate-fade-in-up">
               <Card className="border-none glass-card p-10">
                  <div className="space-y-12">
                     {timelineEvents.map((ev: any, i: number) => (
                       <div key={i} className="flex gap-8 relative group">
                          {i !== timelineEvents.length - 1 && <div className="absolute left-[27px] top-14 bottom-[-48px] w-[2px] bg-border/30" />}
                          <div className="w-14 h-14 rounded-2xl bg-secondary/10 flex items-center justify-center shrink-0 border border-border/50 group-hover:bg-primary/5 group-hover:border-primary/20 transition-all">
                             <Activity className="w-6 h-6 text-muted-foreground group-hover:text-primary transition-colors" />
                          </div>
                          <div className="space-y-1">
                             <p className="text-[10px] font-black uppercase tracking-widest text-primary/80">{ev.action?.replace(/_/g, ' ')}</p>
                             <p className="text-lg font-bold text-foreground leading-tight">{ev.actorEmail} stabilized a mission artifact.</p>
                             <p className="text-xs font-medium text-muted-foreground">{ev.createdAt ? format(ev.createdAt.toDate(), 'MMMM dd, yyyy HH:mm:ss') : 'Just now'}</p>
                          </div>
                       </div>
                     ))}
                     {timelineEvents.length === 0 && <EmptyState icon={History} title="No Timeline History" description="The forensic activity mesh for this project is currently initializing." />}
                  </div>
               </Card>
            </TabsContent>

            {/* Tasks and Documents Placeholder */}
            {['tasks', 'documents'].map(tid => (
              <TabsContent key={tid} value={tid} className="animate-fade-in-up">
                 <div className="p-24 text-center opacity-40"><Loader2 className="animate-spin mx-auto" /></div>
              </TabsContent>
            ))}
          </Tabs>
        </div>
      </div>

      {/* Completion Stabilization Dialog */}
      <Dialog open={isCompletionDialogOpen} onOpenChange={setIsCompletionDialogOpen}>
         <DialogContent className="glass-card border-none max-xl rounded-[2.5rem] p-12">
            <DialogHeader className="space-y-4 text-center">
               <div className="w-20 h-20 bg-primary/10 rounded-[2rem] flex items-center justify-center mx-auto border border-primary/20">
                  <Rocket className="w-10 h-10 text-primary" />
               </div>
               <DialogTitle className="text-3xl font-black tracking-tight">Mission Stabilization</DialogTitle>
               <DialogDescription className="text-lg font-medium">Capture the final production endpoint to complete the delivery handshake.</DialogDescription>
            </DialogHeader>

            <div className="py-8 space-y-6">
               <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Approved Production URL</label>
                  <div className="relative">
                    <Globe2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/60" />
                    <Input 
                      placeholder="https://www.example.com" 
                      className="pl-12 h-14 text-lg font-bold rounded-2xl"
                      value={productionUrl}
                      onChange={e => setProductionUrl(e.target.value)}
                    />
                  </div>
                  <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest mt-2 ml-1 italic">
                    This endpoint will be clinically registered in the DevOps Domain Mesh.
                  </p>
               </div>

               <div className="p-6 bg-primary/5 rounded-[2rem] border border-primary/20 space-y-3">
                  <div className="flex items-center gap-3">
                     <ShieldCheck className="w-4 h-4 text-primary" />
                     <p className="text-xs font-black uppercase tracking-widest">Automation Handshake</p>
                  </div>
                  <p className="text-[10px] font-bold text-muted-foreground leading-relaxed">
                     Proceeding with stabilization will:
                     <br/>• Promote project progress to 100%
                     <br/>• Initialize a DevOps domain node for monitoring
                     <br/>• Dispatch client thank-you dispatches & review requests
                     <br/>• Synthesize a forensic completion report
                  </p>
               </div>
            </div>

            <DialogFooter className="pt-8 border-t border-border/20">
               <Button variant="ghost" onClick={() => setIsCompletionDialogOpen(false)} disabled={isProcessing}>Abort Handshake</Button>
               <Button onClick={handleCompleteMission} disabled={isProcessing || !productionUrl} className="px-12 shadow-2xl h-14 rounded-2xl font-black uppercase tracking-widest text-xs">
                  {isProcessing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Rocket className="w-4 h-4 mr-2" />}
                  Finalize Stabilization
               </Button>
            </DialogFooter>
         </DialogContent>
      </Dialog>
    </div>
  );
}
