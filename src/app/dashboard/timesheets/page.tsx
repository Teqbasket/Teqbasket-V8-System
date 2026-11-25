
'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { 
  Clock, 
  Calendar, 
  Briefcase, 
  User, 
  AlertTriangle, 
  History, 
  Edit3, 
  Search, 
  ChevronLeft, 
  ChevronRight,
  Download,
  Filter,
  Loader2,
  CheckCircle2,
  Timer,
  BadgeAlert,
  ArrowUpRight,
  TrendingUp,
  HeartPulse,
  FileEdit,
  Play,
  StopCircle,
  Pause,
  Coffee,
  CheckCircle,
  XCircle,
  RotateCcw,
  SendHorizontal,
  Info,
  ShieldCheck,
  Zap,
  MoreVertical,
  Banknote,
  Send,
  Save,
  AlertCircle,
  Terminal,
  ExternalLink,
  Copy,
  RefreshCcw
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription, 
  DialogFooter
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useQueryMesh, useFetchMesh } from '@/hooks/use-db-client';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { clockInNode, clockOutNode, submitTimesheet, updateTimeManual, adjudicateTimesheet } from '@/app/actions/time-tracking';
import { useToast } from '@/hooks/use-toast';
import { useUser } from '@/hooks/use-user';
import { format, startOfWeek, endOfWeek, eachDayOfInterval, isSameDay, isWeekend, addDays, isBefore, startOfDay, addMonths } from 'date-fns';
import { cn } from '@/lib/utils';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { where, orderBy } from 'firebase/firestore';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { EmptyState } from '@/components/shared/empty-state';

/**
 * APN Workforce Telemetry Hub - STABILIZED v5.0
 * 
 * Recalibrated to resolve index-aligned query anomalies and visual overlap in Missing Punches.
 * Injected Admin Diagnostic Panel for high-fidelity registry recovery.
 */
export default function TimesheetHub() {
  const { user } = useUser();
  const { profile, hasPermission, isLoaded: permissionsLoaded } = usePermissions();
  const { toast } = useToast();
  
  const [hasMounted, setHasMounted] = useState(false);
  const [selectedWeek, setSelectedWeek] = useState<Date>(new Date());
  
  const [isEditDialogOpen, setIsEditOpen] = useState(false);
  const [isSettleDialogOpen, setIsSettleOpen] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<any>(null);
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  
  const [correction, setCorrection] = useState({ hours: '', reason: '' });
  const [reviewNote, setReviewNote] = useState('');

  // SECURE HANDSHAKE: Ensure selected week is calibrated to Monday
  useEffect(() => {
    setSelectedWeek(startOfWeek(new Date(), { weekStartsOn: 1 }));
    setHasMounted(true);
  }, []);

  const weekStart = useMemo(() => startOfWeek(selectedWeek, { weekStartsOn: 1 }), [selectedWeek]);
  const weekEnd = useMemo(() => endOfWeek(selectedWeek, { weekStartsOn: 1 }), [selectedWeek]);
  const days = useMemo(() => eachDayOfInterval({ start: weekStart, end: weekEnd }), [weekStart, weekEnd]);

  const isStaffMember = permissionsLoaded && profile?.roles?.some((r: string) => r !== 'CLIENT');

  // --- REGISTRY HANDSHAKE MESH ---
  const dateStr = useMemo(() => hasMounted ? format(new Date(), 'yyyy-MM-dd') : '', [hasMounted]);
  const weekStr = useMemo(() => format(weekStart, 'yyyy-MM-dd'), [weekStart]);

  // CLINICAL QUERY: Index-aligned with isDeleted and date (DESC)
  const { data: entries, loading: loadingEntries, error: errorEntries } = useQueryMesh<any>('timeEntries', [
    where('date', '>=', weekStr),
    where('date', '<=', format(weekEnd, 'yyyy-MM-dd')),
    where('isDeleted', '==', false),
    orderBy('date', 'desc')
  ], 500, permissionsLoaded && hasMounted);

  const { data: timesheets } = useQueryMesh<any>('timesheets', [
    where('weekStartDate', '==', weekStr)
  ], 50, permissionsLoaded && hasMounted);

  const { data: tasks } = useQueryMesh<any>('tasks', [where('isDeleted', '==', false)], 100);
  const { data: projects } = useQueryMesh<any>('projects', [where('isDeleted', '==', false)], 100);
  const { data: staff } = useQueryMesh<any>('staff_members', [], 100, isStaffMember);

  const activeAttendance = useMemo(() => 
    hasMounted ? entries.find(e => e.userId === user?.uid && e.type === 'ATTENDANCE' && e.date === dateStr) : null,
    [entries, user?.uid, dateStr, hasMounted]
  );

  const currentTimesheet = useMemo(() => 
    hasMounted ? timesheets.find(ts => ts.userId === user?.uid) : null,
    [timesheets, user?.uid, hasMounted]
  );

  const resolveDate = (val: any) => {
    if (!val) return null;
    if (typeof val.toDate === 'function') return val.toDate();
    if (val instanceof Date) return val;
    if (val && typeof val === 'object' && val._seconds !== undefined) {
      return new Date(val._seconds * 1000 + (val._nanoseconds || 0) / 1000000);
    }
    const d = new Date(val);
    return isNaN(d.getTime()) ? null : d;
  };

  const handleClockIn = async () => {
    if (!user) return;
    setIsProcessing('clock_in');
    try {
      const res = await clockInNode(user.uid);
      if (res.success) {
        toast({ title: "Clocked In", description: "Identity node active in attendance mesh." });
      } else {
        toast({ variant: "destructive", title: "Action Failed", description: res.error || "Could not stabilize presence node." });
      }
    } catch (err: any) {
      toast({ variant: "destructive", title: "Technical Anomaly", description: err.message });
    } finally { setIsProcessing(null); }
  };

  const handleClockOut = async () => {
    if (!user) return;
    setIsProcessing('clock_out');
    try {
      const res = await clockOutNode(user.uid);
      if (res.success) {
        toast({ title: "Clocked Out", description: "Session finalized in ledger." });
      } else {
        toast({ variant: "destructive", title: "Action Failed", description: res.error || "Registry update refused." });
      }
    } catch (err: any) {
      toast({ variant: "destructive", title: "Technical Anomaly", description: err.message });
    } finally { setIsProcessing(null); }
  };

  const handleSubmitCycle = async () => {
    if (!user) return;
    setIsProcessing('submit_ts');
    try {
      const res = await submitTimesheet(user.uid, weekStr);
      if (res.success) toast({ title: "Timesheet Submitted", description: "Awaiting executive verification." });
    } finally { setIsProcessing(null); }
  };

  const handleEditTime = (entry: any) => {
    if (!hasPermission(APN_PERMISSIONS.TASKS_TIME_MANUAL_CORRECTION)) {
       toast({ variant: "destructive", title: "Access Denied" });
       return;
    }
    setSelectedEntry(entry);
    setCorrection({ hours: (entry.totalSeconds / 3600).toFixed(2), reason: '' });
    setIsEditOpen(true);
  };

  const handleSaveCorrection = async () => {
    if (!user || !selectedEntry) return;
    setIsProcessing('save_correction');
    try {
      const res = await updateTimeManual(user.uid, selectedEntry.id, parseFloat(correction.hours) * 3600, correction.reason);
      if (res.success) {
        toast({ title: "Registry Corrected" });
        setIsEditOpen(false);
      }
    } finally { setIsProcessing(null); }
  };

  const handleAdjudicate = async (status: any) => {
    if (!user || !selectedEntry) return;
    setIsProcessing(status);
    try {
      const res = await adjudicateTimesheet(user.uid, selectedEntry.id, status, reviewNote);
      if (res.success) {
        toast({ title: `Timesheet ${status}` });
        setIsSettleOpen(false);
        setReviewNote('');
      }
    } finally { setIsProcessing(null); }
  };

  const formatSeconds = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    return `${h}h ${m}m`;
  };

  const weekStats = useMemo(() => {
    if (!hasMounted) return { attendance: 0, taskWork: 0 };
    const userEntries = entries.filter(e => e.userId === user?.uid);
    const attendance = userEntries.filter(e => e.type === 'ATTENDANCE').reduce((acc, c) => acc + c.totalSeconds, 0);
    const taskWork = userEntries.filter(e => e.type === 'TASK').reduce((acc, c) => acc + c.totalSeconds, 0);
    return { attendance, taskWork };
  }, [entries, user?.uid, hasMounted]);

  const isClockedIn = activeAttendance?.status === 'RUNNING';

  const renderDiagnosticPanel = (err: any) => {
    if (!err || !isStaffMember) return null;
    
    const msg = err.message || '';
    const indexUrl = msg.match(/https?:\/\/console\.firebase\.google\.com[^\s]+/)?.[0];
    const errorCode = (err as any).code || 'FIRESTORE_EXCEPTION';

    return (
      <div className="mt-8 p-8 bg-destructive/5 rounded-[2.5rem] border border-destructive/20 space-y-6 animate-fade-in-up text-left max-w-2xl mx-auto">
        <div className="flex items-center gap-4 border-b border-destructive/10 pb-4">
           <Terminal className="w-6 h-6 text-destructive" />
           <h4 className="text-sm font-black uppercase tracking-widest text-destructive">Admin Diagnostic Node</h4>
        </div>
        <div className="space-y-4">
           <div className="flex justify-between items-center bg-background/50 p-4 rounded-xl border border-destructive/10">
              <span className="text-[10px] font-black uppercase tracking-widest opacity-60">Status Code</span>
              <Badge variant="destructive" className="font-mono text-[10px] uppercase">{errorCode}</Badge>
           </div>
           <div className="p-4 bg-background/5 rounded-xl border border-border/50">
              <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-2">Technical Narrative</p>
              <p className="text-xs font-mono text-destructive leading-relaxed whitespace-pre-wrap">{msg}</p>
           </div>
        </div>
        <div className="flex flex-wrap gap-4 pt-2">
           {indexUrl && (
             <Button onClick={() => window.open(indexUrl, '_blank')} className="bg-destructive hover:bg-destructive/90 text-white font-black uppercase text-[10px] tracking-widest rounded-xl h-11 px-6 gap-2">
                <ExternalLink className="w-4 h-4" /> Create Required Index
             </Button>
           )}
           <Button variant="outline" onClick={() => { navigator.clipboard.writeText(msg); toast({ title: "Diagnostics Copied" }); }} className="rounded-xl border-border/50 h-11 px-6 text-[10px] font-black uppercase tracking-widest">
              <Copy className="w-4 h-4" /> Copy Error Details
           </Button>
        </div>
      </div>
    );
  };

  if (!hasMounted || !permissionsLoaded) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <Loader2 className="animate-spin text-primary w-12 h-12" />
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground animate-pulse">Initializing Telemetry Mesh...</p>
      </div>
    );
  }

  return (
    <div className="space-y-12 pb-32 animate-fade-in-up">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
             <span className="px-4 py-1 bg-primary/10 text-primary text-[9px] font-black uppercase tracking-[0.3em] rounded-full border border-primary/20 shadow-inner">
               Cycle: {format(weekStart, 'MMM dd')} - {format(weekEnd, 'MMM dd')}
             </span>
          </div>
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9] uppercase">Timesheet Mesh</h1>
          <p className="text-muted-foreground text-lg font-medium max-xl leading-relaxed">
             Orchestrate attendance nodes and task-specific telemetry across the organizational mesh.
          </p>
        </div>

        <div className="flex gap-4">
           <div className="flex items-center bg-secondary/30 rounded-2xl border border-border/50 p-1 backdrop-blur-sm shadow-xl">
             <Button variant="ghost" size="icon" onClick={() => setSelectedWeek(d => addDays(d, -7))} className="rounded-xl"><ChevronLeft className="w-5 h-5" /></Button>
             <span className="px-6 text-[10px] font-black uppercase tracking-widest min-w-[180px] text-center">
               {format(weekStart, 'MMMM yyyy')}
             </span>
             <Button variant="ghost" size="icon" onClick={() => setSelectedWeek(d => addDays(d, 7))} className="rounded-xl"><ChevronRight className="w-5 h-5" /></Button>
           </div>
           
           {isClockedIn ? (
             <Button onClick={handleClockOut} disabled={isProcessing === 'clock_out'} variant="destructive" className="h-14 px-12 rounded-[2rem] gap-3 shadow-3xl animate-pulse">
                <StopCircle className="w-6 h-6" /> Clock Out
             </Button>
           ) : (
             <Button onClick={handleClockIn} disabled={isProcessing === 'clock_in'} className="h-14 px-12 rounded-[2rem] gap-3 shadow-3xl bg-green-600 text-white">
                <Play className="w-6 h-6" /> Clock In
             </Button>
           )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
         <Card className="border-none glass-card p-10 border-l-4 border-primary bg-primary/5">
            <Timer className="w-8 h-8 text-primary mb-6" />
            <p className="text-4xl font-black tracking-tighter">{formatSeconds(weekStats.attendance)}</p>
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Total Presence Node</p>
         </Card>
         <Card className="border-none glass-card p-10 border-l-4 border-accent">
            <Briefcase className="w-8 h-8 text-accent mb-6" />
            <p className="text-4xl font-black tracking-tighter">{formatSeconds(weekStats.taskWork)}</p>
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Active Task Ingestion</p>
         </Card>
         <Card className="border-none glass-card p-10 border-l-4 border-green-500">
            <CheckCircle2 className="w-8 h-8 text-green-500 mb-6" />
            <p className="text-4xl font-black tracking-tighter">
              {Math.round(weekStats.attendance > 0 ? (weekStats.taskWork / weekStats.attendance) * 100 : 0)}%
            </p>
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Fidelity Ratio</p>
         </Card>
         <Card className="border-none glass-card p-10 border-l-4 border-orange-500">
            <BadgeAlert className="w-8 h-8 text-orange-500 mb-6" />
            <p className="text-4xl font-black tracking-tighter">
              {entries.filter(e => e.userId === user?.uid && e.isOvertime).length}
            </p>
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Overtime Events</p>
         </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
         <div className="lg:col-span-2 space-y-10">
            {errorEntries ? (
              <div className="p-12 text-center glass-card border-destructive/20 bg-destructive/5 rounded-[3rem] shadow-2xl space-y-6">
                <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
                <div className="space-y-2">
                  <p className="text-sm font-black uppercase tracking-widest text-destructive">Registry Synchronization Failure</p>
                  <p className="text-xs font-medium text-muted-foreground">The technical telemetry mesh encountered a registry anomaly.</p>
                </div>
                {renderDiagnosticPanel(errorEntries)}
                <Button variant="outline" className="rounded-2xl h-12 px-10 gap-2 font-black uppercase text-xs border-destructive/20 text-destructive hover:bg-destructive/5 shadow-xl transition-all" onClick={() => window.location.reload()}>
                  <RefreshCcw className="w-4 h-4" /> Retry Handshake
                </Button>
              </div>
            ) : (
              <Card className="border-none glass-card overflow-hidden shadow-2xl">
                 <CardHeader className="p-10 border-b border-border/10 bg-secondary/5 flex flex-row items-center justify-between">
                    <div className="space-y-1">
                       <CardTitle className="text-2xl font-black uppercase tracking-tight">Cycle Registry</CardTitle>
                       <p className="text-[10px] font-black uppercase tracking-widest opacity-40">Weekly Temporal Log</p>
                    </div>
                    <div className="flex gap-4">
                       <StatusIndicator status={currentTimesheet?.status || 'DRAFT'} label={currentTimesheet?.status || 'DRAFT'} />
                       {!currentTimesheet || currentTimesheet.status === 'DRAFT' || currentTimesheet.status === 'CHANGES_REQUESTED' ? (
                         <Button onClick={handleSubmitCycle} disabled={isProcessing === 'submit_ts' || weekStats.attendance === 0} className="h-10 px-8 rounded-xl font-black uppercase text-[10px] gap-2 bg-primary text-white">
                           {isProcessing === 'submit_ts' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />} Submit Cycle
                         </Button>
                       ) : (
                         <Badge variant="outline" className="px-4 py-2 border-primary/20 text-primary font-black uppercase text-[9px] tracking-widest">SUBMITTED: {format(resolveDate(currentTimesheet.submittedAt) || new Date(), 'MMM dd')}</Badge>
                       )}
                    </div>
                 </CardHeader>
                 <CardContent className="p-0">
                    <div className="overflow-x-auto custom-scrollbar">
                       <Table>
                          <TableHeader>
                             <TableRow>
                                <TableHead className="pl-10">Temporal Node</TableHead>
                                <TableHead>Activity Mesh</TableHead>
                                <TableHead className="text-center">Hours</TableHead>
                                <TableHead className="text-center">Efficiency</TableHead>
                                <TableHead className="text-right pr-10">Status</TableHead>
                             </TableRow>
                          </TableHeader>
                          <TableBody>
                             {days.map(day => {
                               const dStr = format(day, 'yyyy-MM-dd');
                               const dayAttendance = entries.find(e => e.userId === user?.uid && e.type === 'ATTENDANCE' && e.date === dStr);
                               const dayTasks = entries.filter(e => e.userId === user?.uid && e.type === 'TASK' && e.date === dStr);
                               const taskTotal = dayTasks.reduce((acc, curr) => acc + curr.totalSeconds, 0);
                               
                               return (
                                 <TableRow key={dStr} className={cn("group hover:bg-primary/[0.02]", isWeekend(day) && "bg-secondary/5 opacity-40")}>
                                    <TableCell className="pl-10">
                                       <div className="space-y-1">
                                          <p className="text-sm font-black uppercase">{format(day, 'EEEE')}</p>
                                          <p className="text-[10px] font-bold text-muted-foreground">{format(day, 'MMM dd, yyyy')}</p>
                                       </div>
                                    </TableCell>
                                    <TableCell>
                                       <div className="flex items-center gap-3">
                                          <div className={cn("w-2 h-2 rounded-full", dayAttendance ? "bg-green-500 animate-pulse" : "bg-border")} />
                                          <span className="text-[10px] font-black uppercase opacity-60">
                                            {dayAttendance ? (dayAttendance.status === 'RUNNING' ? 'LIVE NOW' : 'STABILIZED') : (isWeekend(day) ? 'RECOVERY NODE' : 'NO DATA')}
                                          </span>
                                       </div>
                                    </TableCell>
                                    <TableCell className="text-center">
                                       <div className="space-y-0.5 cursor-pointer" onClick={() => dayAttendance && handleEditTime(dayAttendance)}>
                                          <p className="text-sm font-black text-primary">{(taskTotal / 3600).toFixed(2)}h / {( (dayAttendance?.totalSeconds || 0) / 3600).toFixed(2)}h</p>
                                          <p className="text-[8px] font-black opacity-40 uppercase">Task / Total</p>
                                       </div>
                                    </TableCell>
                                    <TableCell className="text-center">
                                       <span className="text-[10px] font-black text-muted-foreground">
                                          {dayAttendance && dayAttendance.totalSeconds > 0 ? ((taskTotal / dayAttendance.totalSeconds) * 100).toFixed(0) : 0}%
                                       </span>
                                    </TableCell>
                                    <TableCell className="text-right pr-10">
                                       {dayAttendance?.isManual && <Badge variant="outline" className="text-[7px] border-orange-500/20 text-orange-600">CORRECTED</Badge>}
                                    </TableCell>
                                 </TableRow>
                               );
                             })}
                          </TableBody>
                       </Table>
                    </div>
                 </CardContent>
              </Card>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
               <Card className="border-none glass-card p-10 space-y-8">
                  <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-3 font-headline"><Zap className="w-5 h-5 text-primary" /> Active Task Mesh</h3>
                  <div className="space-y-4">
                     {tasks.filter(t => t.assignees?.includes(user?.uid) && t.status === 'IN_PROGRESS').map(t => {
                        const entry = entries.find(e => e.taskId === t.id && e.date === dateStr);
                        const isRunning = entry?.status === 'RUNNING';
                        return (
                          <div key={t.id} className="p-5 bg-secondary/10 rounded-2xl border border-border/50 flex items-center justify-between group hover:border-primary/40 transition-all">
                             <div className="flex items-center gap-4">
                                <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center border", isRunning ? "bg-primary/20 border-primary" : "bg-background border-border/30")}>
                                   {isRunning ? <Timer className="w-5 h-5 text-primary animate-spin" /> : <Clock className="w-5 h-5 opacity-40" />}
                                </div>
                                <div><p className="font-bold text-sm truncate max-w-[140px]">{t.title}</p><p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest">{formatSeconds(entry?.totalSeconds || 0)} logged today</p></div>
                             </div>
                             <Link href={`/dashboard/projects/${t.projectId}`}>
                                <Button variant="ghost" size="icon" className="rounded-xl opacity-0 group-hover:opacity-100"><ArrowUpRight className="w-4 h-4" /></Button>
                             </Link>
                          </div>
                        );
                     })}
                  </div>
               </Card>

               <Card className="border-none glass-card p-10 space-y-8 bg-destructive/[0.01]">
                  <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-3 font-headline"><AlertTriangle className="w-5 h-5 text-destructive" /> Missing Punches</h3>
                  <div className="space-y-4">
                    {/* Heuristic for missed punches: weekday, no attendance entry, not on leave */}
                    {days.filter(d => !isWeekend(d) && isBefore(d, startOfDay(new Date())) && !entries.some(e => e.userId === user?.uid && e.type === 'ATTENDANCE' && e.date === format(d, 'yyyy-MM-dd'))).map(d => (
                      <div key={d.toISOString()} className="p-5 bg-destructive/5 rounded-[2.5rem] border border-destructive/20 flex flex-col sm:flex-row items-center justify-between gap-4 relative overflow-hidden group">
                         <div className="flex items-center gap-4 flex-1 min-w-0 relative z-10">
                            <div className="w-10 h-10 bg-destructive/10 rounded-xl flex items-center justify-center text-destructive shrink-0 shadow-inner"><Clock className="w-5 h-5" /></div>
                            <div className="min-w-0 flex-1">
                               <p className="font-black text-sm uppercase leading-tight truncate">{format(d, 'EEEE, MMM dd')}</p>
                               <p className="text-[8px] font-black uppercase text-destructive tracking-widest mt-1 opacity-60">No presence node stabilized</p>
                            </div>
                         </div>
                         <Button variant="ghost" className="w-full sm:w-auto h-9 px-6 rounded-full text-[9px] font-black uppercase border border-destructive/20 text-destructive hover:bg-destructive hover:text-white transition-all shadow-xl relative z-20">Request Correction</Button>
                      </div>
                    ))}
                  </div>
               </Card>
            </div>
         </div>

         <div className="space-y-10">
            <Card className="border-none glass-card p-10 space-y-8">
               <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-3"><History className="w-5 h-5 text-primary" /> Forensic History</h3>
               <div className="space-y-6">
                  {entries.filter(e => e.userId === user?.uid && e.isManual).slice(0, 5).map(e => (
                    <div key={e.id} className="flex gap-4 group">
                       <div className="w-10 h-10 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center shrink-0 group-hover:scale-110 transition-all shadow-inner"><FileEdit className="w-5 h-5 text-orange-600" /></div>
                       <div className="min-w-0 flex-1">
                          <div className="flex justify-between items-start">
                             <p className="text-[10px] font-black uppercase text-orange-700 tracking-widest">Manual Correction</p>
                             <span className="text-[8px] font-bold text-muted-foreground opacity-60">{e.date}</span>
                          </div>
                          <p className="text-xs font-bold leading-tight mt-1">{tasks.find(t => t.id === e.taskId)?.title || 'General Work'}</p>
                          <p className="text-[9px] font-medium text-muted-foreground mt-2 italic leading-relaxed">"{e.editHistory?.[e.editHistory.length-1]?.reason}"</p>
                       </div>
                    </div>
                  ))}
                  {entries.filter(e => e.userId === user?.uid && e.isManual).length === 0 && (
                    <div className="p-8 text-center border-2 border-dashed border-border/30 rounded-[2rem] opacity-40">
                       <p className="text-[10px] font-black uppercase tracking-widest">No corrections logged</p>
                    </div>
                  )}
               </div>
            </Card>

            <div className="p-10 bg-primary/5 rounded-[3rem] border border-primary/20 space-y-6 shadow-2xl relative overflow-hidden group">
               <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:rotate-12 transition-all duration-700 pointer-events-none"><ShieldCheck className="w-32 h-32" /></div>
               <div className="flex items-center gap-4 relative z-10">
                  <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 shadow-inner"><ShieldCheck className="w-8 h-8 text-primary" /></div>
                  <h4 className="text-xl font-black uppercase tracking-tight">Security Mesh</h4>
               </div>
               <p className="text-sm font-medium text-muted-foreground leading-relaxed relative z-10">
                  All temporal nodes are forensicially logged with Edge metadata. Manual overrides are strictly gated and archived for clinical audit.
               </p>
               <div className="pt-4 relative z-10">
                  <Button variant="outline" className="w-full h-12 rounded-xl text-[10px] font-black uppercase tracking-widest gap-2 border-primary/20 text-primary">
                    <Info className="w-4 h-4" /> Compliance Viewport
                  </Button>
               </div>
            </div>
         </div>
      </div>

      {/* Manual Correction Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="glass-card border-none max-w-xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4 text-center">
             <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 mx-auto"><Edit3 className="w-8 h-8 text-primary" /></div>
             <DialogTitle className="text-3xl font-black tracking-tight uppercase">Registry Correction</DialogTitle>
             <DialogDescription className="text-center font-medium">Record a clinical manual override for this temporal node.</DialogDescription>
          </DialogHeader>

          <div className="py-8 space-y-8">
             <div className="grid grid-cols-1 gap-6">
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Total Hours Node</Label>
                   <Input 
                    type="number" step="0.01" 
                    value={correction.hours} 
                    onChange={e => setCorrection({...correction, hours: e.target.value})}
                    placeholder="e.g. 7.50"
                    className="h-14 text-2xl font-black rounded-2xl bg-secondary/10"
                   />
                </div>
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Reason for Modification</Label>
                   <Textarea 
                    placeholder="Provide mandatory technical narrative..." 
                    value={correction.reason}
                    onChange={e => setCorrection({...correction, reason: e.target.value})}
                    className="min-h-[120px] rounded-3xl bg-secondary/10"
                   />
                </div>
             </div>

             <div className="p-6 bg-orange-500/5 rounded-3xl border border-orange-500/20 flex gap-4">
                <AlertTriangle className="w-6 h-6 text-orange-500 shrink-0" />
                <p className="text-[10px] font-bold text-orange-800 dark:text-orange-200 uppercase tracking-widest leading-relaxed">
                  All adjustments are permanently logged for auditing purposes. This action will be attributed to: {profile?.displayName}.
                </p>
             </div>
          </div>

          <DialogFooter className="pt-8 border-t border-border/20 gap-3">
            <Button variant="ghost" onClick={() => setIsEditOpen(false)} disabled={isProcessing !== null} className="flex-1 rounded-xl">Abort</Button>
            <Button 
              onClick={handleSaveCorrection} 
              disabled={isProcessing === 'save_correction'}
              className="flex-1 shadow-2xl h-14 rounded-2xl bg-primary text-white font-black uppercase text-xs tracking-widest"
            >
              {isProcessing === 'save_correction' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />} Stabilize Correction
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
