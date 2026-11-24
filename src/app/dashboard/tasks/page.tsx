'use client';

import React, { useState, useMemo } from 'react';
import { 
  ClipboardList, 
  Search, 
  Filter, 
  Plus, 
  ArrowUpRight, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Briefcase, 
  Users, 
  Calendar, 
  Zap, 
  Loader2,
  X,
  History,
  MoreVertical,
  ChevronRight,
  User,
  Timer,
  ShieldCheck,
  Target,
  FileText,
  RotateCcw,
  Terminal,
  ExternalLink,
  Copy,
  RefreshCcw,
  Layers
} from 'lucide-react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useQueryMesh, useFetchMesh } from '@/hooks/use-db-client';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { format, isBefore, startOfToday } from 'date-fns';
import { cn } from '@/lib/utils';
import { EmptyState } from '@/components/shared/empty-state';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useToast } from '@/hooks/use-toast';
import { where, orderBy } from 'firebase/firestore';

/**
 * APN Global Task Registry - STABILIZED v1.0
 * 
 * Clinical 360-degree viewport for all production mission tasks.
 * Synchronized with authoritative real-time data mesh.
 */
export default function GlobalTaskRegistry() {
  const [searchQuery, setSearchQuery] = useState('');
  const [projectFilter, setProjectFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [assigneeFilter, setAssigneeFilter] = useState('ALL');
  
  const { profile, hasPermission, isLoaded: permissionsLoaded } = usePermissions();
  const { toast } = useToast();

  const isStaffMember = permissionsLoaded && profile?.roles?.some((r: string) => r !== 'CLIENT');

  // --- REGISTRY HANDSHAKE MESH ---
  // We fetch ALL tasks for staff, or only client-linked tasks for partners.
  const taskConstraints = useMemo(() => {
    if (!profile || !permissionsLoaded) return [where('isDeleted', '==', true)];
    const base = [where('isDeleted', '==', false), orderBy('createdAt', 'desc')];
    if (!isStaffMember) {
      base.unshift(where('clientId', '==', profile.uid));
    }
    return base;
  }, [isStaffMember, profile, permissionsLoaded]);

  const { data: tasks, loading: loadingTasks, error: errorTasks } = useQueryMesh<any>('tasks', taskConstraints, 200, permissionsLoaded);
  const { data: projects, loading: loadingProjects } = useFetchMesh<any>('projects', [], 100, permissionsLoaded);
  const { data: staff, loading: loadingStaff } = useFetchMesh<any>('staff_members', [], 100, isStaffMember);

  // --- DISCOVERY FILTRATION KERNEL ---
  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          task.displayId?.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesProject = projectFilter === 'ALL' || task.projectId === projectFilter;
      const matchesStatus = statusFilter === 'ALL' || task.status === statusFilter;
      const matchesPriority = priorityFilter === 'ALL' || task.priority === priorityFilter;
      const matchesAssignee = assigneeFilter === 'ALL' || task.assignees?.includes(assigneeFilter);

      return matchesSearch && matchesProject && matchesStatus && matchesPriority && matchesAssignee;
    });
  }, [tasks, searchQuery, projectFilter, statusFilter, priorityFilter, assigneeFilter]);

  const renderDiagnosticPanel = (err: any) => {
    if (!err || !isStaffMember) return null;
    const msg = err.message || '';
    const indexUrl = msg.match(/https?:\/\/console\.firebase\.google\.com[^\s]+/)?.[0];

    return (
      <div className="mt-8 p-8 bg-destructive/5 rounded-[2.5rem] border border-destructive/20 space-y-6 text-left max-w-2xl mx-auto">
        <div className="flex items-center gap-4 border-b border-destructive/10 pb-4">
           <Terminal className="w-6 h-6 text-destructive" />
           <h4 className="text-sm font-black uppercase tracking-widest text-destructive">Admin Diagnostic Node</h4>
        </div>
        <div className="p-4 bg-background/5 rounded-xl border border-border/10">
           <p className="text-xs font-mono text-destructive leading-relaxed whitespace-pre-wrap">{msg}</p>
        </div>
        <div className="flex gap-4">
           {indexUrl && (
             <Button onClick={() => window.open(indexUrl, '_blank')} className="bg-destructive hover:bg-destructive/90 text-white font-black uppercase text-[10px] tracking-widest rounded-xl h-11 px-6 gap-2">
                <ExternalLink className="w-4 h-4" /> Create Required Index
             </Button>
           )}
           <Button variant="outline" onClick={() => { navigator.clipboard.writeText(msg); toast({ title: "Diagnostics Copied" }); }} className="rounded-xl border-destructive/20 text-destructive h-11 px-6 gap-2 text-[10px] font-black uppercase tracking-widest">
              <Copy className="w-4 h-4" /> Copy Error Details
           </Button>
        </div>
      </div>
    );
  };

  if (!permissionsLoaded || loadingTasks || loadingProjects || (isStaffMember && loadingStaff)) {
    return (
      <div className="flex flex-col items-center justify-center p-24 space-y-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Synchronizing Global Task Mesh...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 md:space-y-12 pb-32 animate-fade-in-up">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9] uppercase">
            Global Tasks
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-w-xl">
            Technical delivery monitoring across the entire production mesh.
          </p>
        </div>
        <Button variant="outline" onClick={() => window.location.reload()} className="gap-2 h-12 rounded-2xl border-primary/20 text-primary">
          <RefreshCcw className="w-4 h-4" /> Refresh Registry
        </Button>
      </div>

      {/* FILTER RIBBON */}
      <Card className="border-none glass-card p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="relative col-span-1 lg:col-span-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Query task..." 
              className="pl-12 h-11 rounded-xl bg-background/50 border-border/50"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>

          <Select value={projectFilter} onValueChange={setProjectFilter}>
            <SelectTrigger className="rounded-xl h-11 bg-background/50 border-border/50">
              <SelectValue placeholder="All Projects" />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
               <SelectItem value="ALL">ALL PROJECTS</SelectItem>
               {projects.map(p => <SelectItem key={p.id} value={p.id}>{p.title.toUpperCase()}</SelectItem>)}
            </SelectContent>
          </Select>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="rounded-xl h-11 bg-background/50 border-border/50">
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
               <SelectItem value="ALL">ALL STATUSES</SelectItem>
               {['TODO', 'READY', 'IN_PROGRESS', 'BLOCKED', 'SUBMITTED', 'APPROVED', 'DONE'].map(s => (
                 <SelectItem key={s} value={s}>{s}</SelectItem>
               ))}
            </SelectContent>
          </Select>

          <Select value={priorityFilter} onValueChange={setPriorityFilter}>
            <SelectTrigger className="rounded-xl h-11 bg-background/50 border-border/50">
              <SelectValue placeholder="All Priorities" />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
               <SelectItem value="ALL">ALL PRIORITIES</SelectItem>
               {['LOW', 'NORMAL', 'HIGH', 'URGENT', 'CRITICAL'].map(p => (
                 <SelectItem key={p} value={p}>{p}</SelectItem>
               ))}
            </SelectContent>
          </Select>

          <Select value={assigneeFilter} onValueChange={setAssigneeFilter}>
            <SelectTrigger className="rounded-xl h-11 bg-background/50 border-border/50">
              <SelectValue placeholder="All Assignees" />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
               <SelectItem value="ALL">ALL ASSIGNEES</SelectItem>
               {staff.map(s => <SelectItem key={s.uid} value={s.uid}>{s.name.toUpperCase()}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </Card>

      {errorTasks ? (
        <div className="py-24 text-center">
           <AlertCircle className="w-16 h-16 text-destructive mx-auto mb-6" />
           <h3 className="text-xl font-black uppercase tracking-tight text-destructive">Registry Sync Interrupted</h3>
           {renderDiagnosticPanel(errorTasks)}
        </div>
      ) : filteredTasks.length === 0 ? (
        <EmptyState 
          icon={ClipboardList} 
          title="No Tasks Resolved" 
          description="The current parameters do not match any technical nodes in the registry."
        />
      ) : (
        <Card className="border-none glass-card overflow-hidden shadow-2xl">
          <div className="overflow-x-auto custom-scrollbar">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-8">Task Node / ID</TableHead>
                  <TableHead>Production Mission</TableHead>
                  <TableHead>Personnel Mesh</TableHead>
                  <TableHead className="text-center">Temporal Terminus</TableHead>
                  <TableHead className="text-center">Intensity (Hours)</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right pr-8">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTasks.map((task) => {
                  const project = projects.find(p => p.id === task.projectId);
                  const isOverdue = task.dueDate && isBefore(new Date(task.dueDate), startOfToday()) && !['DONE', 'APPROVED'].includes(task.status);
                  
                  return (
                    <TableRow key={task.id} className="group hover:bg-primary/[0.02] transition-all">
                      <TableCell className="pl-8">
                        <div className="flex items-center gap-4">
                           <div className={cn(
                             "w-10 h-10 rounded-xl flex items-center justify-center border transition-all duration-500",
                             task.priority === 'CRITICAL' || task.priority === 'URGENT' ? "bg-destructive/10 border-destructive/20 text-destructive" : "bg-primary/5 border-primary/10 text-primary group-hover:scale-110"
                           )}>
                              {task.priority === 'CRITICAL' ? <Zap className="w-5 h-5 fill-current" /> : <Layers className="w-5 h-5" />}
                           </div>
                           <div className="min-w-0">
                              <p className="font-bold text-sm truncate max-w-[240px] group-hover:text-primary transition-colors">{task.title}</p>
                              <p className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest mt-1">{task.displayId}</p>
                           </div>
                        </div>
                      </TableCell>
                      <TableCell>
                         {project ? (
                           <Link href={`/dashboard/projects/${project.id}`}>
                             <Badge variant="outline" className="bg-background/50 border-border/50 text-[8px] font-black uppercase hover:border-primary transition-all">
                                {project.title}
                             </Badge>
                           </Link>
                         ) : (
                           <span className="text-[10px] font-black text-muted-foreground opacity-30 uppercase">Standalone</span>
                         )}
                      </TableCell>
                      <TableCell>
                         <div className="flex -space-x-2 overflow-hidden">
                            {task.assignees?.map((uid: string) => {
                               const member = staff.find(s => s.uid === uid || s.id === uid);
                               return (
                                 <Avatar key={uid} className="h-7 w-7 border-2 border-background shadow-lg" title={member?.name}>
                                    <AvatarFallback className="text-[7px] font-black bg-primary/10 text-primary">{member?.name?.charAt(0)}</AvatarFallback>
                                 </Avatar>
                               );
                            })}
                         </div>
                      </TableCell>
                      <TableCell className="text-center">
                         <div className={cn("space-y-0.5", isOverdue ? "text-destructive" : "text-muted-foreground")}>
                            <p className="text-[10px] font-black uppercase">
                               {task.dueDate ? format(new Date(task.dueDate), 'MMM dd') : '---'}
                            </p>
                            {isOverdue && <p className="text-[7px] font-black uppercase tracking-tighter animate-pulse">Terminus Reached</p>}
                         </div>
                      </TableCell>
                      <TableCell className="text-center">
                         <div className="space-y-0.5">
                            <p className="text-[11px] font-black text-foreground/80">{task.trackedHours?.toFixed(1) || '0.0'}h / {task.estimatedHours || '0'}h</p>
                            <div className="w-16 h-1 bg-secondary/20 rounded-full overflow-hidden mx-auto mt-1">
                               <div className="h-full bg-primary" style={{ width: `${Math.min(100, (task.trackedHours / (task.estimatedHours || 1)) * 100)}%` }} />
                            </div>
                         </div>
                      </TableCell>
                      <TableCell>
                         <div className="flex flex-col gap-1">
                            <StatusIndicator status={task.status} label={task.status} />
                            <p className="text-[7px] font-black uppercase tracking-widest opacity-40 ml-1">{task.reviewState || 'PENDING'}</p>
                         </div>
                      </TableCell>
                      <TableCell className="text-right pr-8">
                         <Link href={`/dashboard/projects/${task.projectId}`}>
                            <Button variant="ghost" size="icon" className="rounded-xl h-10 w-10 hover:bg-primary/10 hover:text-primary transition-all">
                               <ArrowUpRight className="w-4 h-4" />
                            </Button>
                         </Link>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </Card>
      )}

      {/* Registry Information Node */}
      <div className="p-8 bg-primary/5 rounded-[2.5rem] border border-primary/20 flex flex-col md:flex-row items-center justify-between gap-8 shadow-inner">
         <div className="flex items-center gap-6">
            <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20">
               <ShieldCheck className="w-6 h-6 text-primary" />
            </div>
            <div className="space-y-1">
               <p className="font-black text-sm uppercase tracking-tight">Mission Integrity Active</p>
               <p className="text-xs text-muted-foreground font-medium">This registry is synchronized with real-time production telemetry. All transitions are forensicially logged.</p>
            </div>
         </div>
         <div className="flex gap-4">
            <div className="flex items-center gap-2">
               <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
               <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Registry Online</span>
            </div>
         </div>
      </div>

      <div className="pt-12 text-center opacity-30 select-none">
         <ShieldCheck className="w-5 h-5 text-primary mx-auto mb-3" />
         <p className="text-[9px] font-black uppercase tracking-[0.5em]">APN-GLOBAL-TASK-REGISTRY • PROTECTED IDENTITY MESH</p>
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
function TableRow({ children }: { children: React.ReactNode }) {
  return <tr className="group">{children}</tr>;
}
function TableHead({ children, className }: { children: React.ReactNode, className?: string }) {
  return <th className={cn("p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground", className)}>{children}</th>;
}
function TableCell({ children, className }: { children: React.ReactNode, className?: string }) {
  return <td className={cn("p-6 text-sm font-medium", className)}>{children}</td>;
}
