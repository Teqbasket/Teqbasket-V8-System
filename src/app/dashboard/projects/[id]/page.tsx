
'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { 
  Activity, AlertCircle, Archive, ArrowLeft, ArrowUpRight, BadgeCheck, BarChart3, Bell, Binary, Box, Briefcase, Building2, Calculator, Calendar, Check, CheckCircle2, 
  ChevronRight, ClipboardCheck, ClipboardList, Clock, Cloud, Code, CreditCard, Database, DollarSign, Download, Edit3, ExternalLink, Eye, File as FileIcon, FileCheck, 
  FileEdit, FileSearch, FileSignature, FileText, Globe, History, Layout, LayoutGrid, Link as LinkIcon, ListTodo, Lock, Loader2, MessageSquare, Monitor, MonitorCheck, 
  MoreVertical, Mountain, Palette, Paperclip, Plus, PlusCircle, Printer, Rocket, RotateCcw, Save, ShieldCheck, Smartphone, Star, Target, Terminal, Timer, Trash2, 
  TrendingUp, TrendingDown, TriangleAlert, Upload, User, UserCheck, Users, Wallet, X, Zap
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
import { useParams, useRouter } from 'next/navigation';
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
import Link from 'next/link';
import { cn } from '@/lib/utils';

const PROJECT_STATUSES = [
  'PLANNING', 'APPROVED', 'TEAM_ASSIGNMENT', 'READINESS', 'ACTIVE', 
  'DEVELOPMENT', 'TESTING', 'CLIENT_REVIEW', 'COMPLETED', 'DOCUMENTS', 
  'PORTFOLIO_DRAFT', 'REVIEW_REQUEST', 'MONITORING', 'MAINTENANCE'
];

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

  const resolveDate = (val: any): Date | null => {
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

  if (projectLoading || !permissionsLoaded || !hasMounted) {
     return <div className="flex justify-center p-24"><Loader2 className="animate-spin text-primary w-12 h-12" /></div>;
  }

  return (
    <div className="space-y-6 pb-24 animate-fade-in-up">
      <div className="space-y-4">
        <nav className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
          <Link href="/dashboard/projects" className="hover:text-primary transition-colors">Projects</Link>
          <ChevronRight className="w-3 h-3" />
          <span className="text-primary">{project?.displayId}</span>
        </nav>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
           <h1 className="text-4xl font-black tracking-tighter text-gradient leading-[0.9] uppercase font-headline">{project?.title}</h1>
           <div className="flex items-center gap-3">
              <Button onClick={() => setIsTaskDialogOpen(true)} className="rounded-xl h-11 bg-primary text-white shadow-xl"><Plus className="w-4 h-4 mr-2" /> Add Task</Button>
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
            <div className="space-y-1.5 col-span-2"><Label className="text-[8px] font-black uppercase opacity-40">Team</Label><div className="flex -space-x-2">{projectMembers.slice(0, 4).map((member: any) => (<Avatar key={member.id} className="h-8 w-8 border-2 border-background"><AvatarFallback className="text-[7px] font-bold bg-primary/10 text-primary">{member.name?.charAt(0)}</AvatarFallback></Avatar>))}</div></div>
          </div>
        </CardContent>
      </Card>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="bg-secondary/30 p-1 rounded-2xl border border-border/40 backdrop-blur-sm h-auto inline-flex flex-wrap overflow-x-auto no-scrollbar mb-8">
           {[
             { id: 'overview', label: 'Overview' }, { id: 'timeline', label: 'Timeline' }, { id: 'tasks', label: 'Tasks' }, { id: 'cases', label: 'Cases' }, 
             { id: 'team', label: 'Team' }, { id: 'files', label: 'Files' }, { id: 'blueprint', label: 'Blueprint' }, { id: 'finance', label: 'Finance' }, 
             { id: 'invoices', label: 'Invoices' }, { id: 'agreement', label: 'Agreement' }, { id: 'communication', label: 'Communication' }, 
             { id: 'activity', label: 'Activity' }
           ].map(tab => (
             <TabsTrigger key={tab.id} value={tab.id} className="px-6 py-2.5 rounded-xl font-bold transition-all text-[11px] uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:text-primary">{tab.label}</TabsTrigger>
           ))}
        </TabsList>

        <TabsContent value="overview" className="space-y-6 mt-0">
           <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              <Card className="p-8 glass-card border-none flex flex-col items-center justify-center space-y-6 lg:col-span-1 rounded-[2.5rem] shadow-2xl">
                 <div className="relative w-32 h-32 flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                      <circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-secondary/20" />
                      <circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="8" fill="transparent" strokeDasharray="282.7" strokeDashoffset={282.7 - (282.7 * calculatedProgress) / 100} className="text-primary transition-all duration-1000 ease-out" />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-3xl font-black tracking-tighter">{calculatedProgress}%</span>
                    </div>
                 </div>
                 <ProjectHealthIndicator project={project as any} />
              </Card>
              <Card className="p-8 glass-card border-none lg:col-span-2 rounded-[2.5rem] shadow-2xl space-y-4">
                 <h3 className="text-lg font-black uppercase tracking-tight flex items-center gap-3"><FileText className="w-5 h-5 text-primary" /> Narrative</h3>
                 <p className="text-sm font-medium text-muted-foreground leading-relaxed italic">{project?.description || 'No discovery brief stabilized.'}</p>
              </Card>
              <Card className="p-8 glass-card border-none lg:col-span-1 rounded-[2.5rem] shadow-2xl flex flex-col justify-center space-y-4">
                 <h3 className="text-xs font-black uppercase text-primary tracking-widest">Financial Stabilization</h3>
                 <div className="space-y-2">
                    <div className="flex justify-between text-xs font-bold uppercase"><span className="opacity-40">Settled</span><span className="text-green-500">${finMetrics.paid.toLocaleString()}</span></div>
                    <Progress value={finMetrics.paidPerc} className="h-1.5" />
                 </div>
              </Card>
           </div>
        </TabsContent>

        <TabsContent value="tasks" className="mt-0">
           <Card className="border-none glass-card overflow-hidden">
             <Table>
               <TableHeader>
                 <TableRow className="bg-secondary/5">
                   <TableHead className="pl-10 text-[9px] font-black uppercase">Task Node</TableHead>
                   <TableHead className="text-[9px] font-black uppercase">Assignees</TableHead>
                   <TableHead className="text-[9px] font-black uppercase">Status</TableHead>
                   <TableHead className="text-right pr-10 text-[9px] font-black uppercase">Terminus</TableHead>
                 </TableRow>
               </TableHeader>
               <TableBody>
                 {tasks.map(t => (
                   <TableRow key={t.id}>
                     <TableCell className="pl-10 font-bold text-sm">{t.title}</TableCell>
                     <TableCell>
                       <div className="flex -space-x-1.5">
                         {t.assignees?.map((uid: string) => (
                           <Avatar key={uid} className="h-6 w-6 border border-background">
                             <AvatarFallback className="text-[7px] font-black">?</AvatarFallback>
                           </Avatar>
                         ))}
                       </div>
                     </TableCell>
                     <TableCell><StatusIndicator status={t.status} label={t.status} /></TableCell>
                     <TableCell className="text-right pr-10 text-xs font-bold opacity-60">{t.dueDate || 'TBD'}</TableCell>
                   </TableRow>
                 ))}
               </TableBody>
             </Table>
           </Card>
        </TabsContent>

        <TabsContent value="activity" className="mt-0">
           <Card className="border-none glass-card p-10 space-y-6">
              <h3 className="text-xl font-black uppercase flex items-center gap-3"><History className="w-5 h-5 text-primary" /> Forensic Ledger</h3>
              <div className="space-y-4">
                {projectActivity.map(log => (
                  <div key={log.id} className="flex justify-between items-center p-4 bg-secondary/5 rounded-2xl border border-transparent hover:border-primary/20 transition-all">
                    <div className="flex items-center gap-4">
                      <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Activity className="w-4 h-4 text-primary" />
                      </div>
                      <div>
                        <p className="font-bold text-xs uppercase">{log.action?.replace(/_/g, ' ')}</p>
                        <p className="text-[9px] font-medium opacity-40">{log.actorEmail}</p>
                      </div>
                    </div>
                    <span className="text-[9px] font-black opacity-40">
                      {log.createdAt ? format(resolveDate(log.createdAt)!, 'MMM dd, HH:mm') : 'LIVE'}
                    </span>
                  </div>
                ))}
              </div>
           </Card>
        </TabsContent>
      </Tabs>
      
      <div className="pt-20 text-center space-y-6 opacity-30 select-none border-t border-border/20">
         <ShieldCheck className="w-6 h-6 text-primary mx-auto mb-4" />
         <p className="text-[9px] font-black uppercase tracking-[0.5em] px-4 leading-loose">APN BUSINESS OS • GLOBAL MISSION REGISTRY • PROTECTED IDENTITY MESH</p>
      </div>
    </div>
  );
}
