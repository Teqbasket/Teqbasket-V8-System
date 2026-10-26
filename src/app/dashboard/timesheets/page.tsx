'use client';

import React, { useState, useMemo } from 'react';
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
  FileEdit
} from 'lucide-react';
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
import { useQueryMesh } from '@/hooks/use-db-client';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { updateTimeManual } from '@/app/actions/time-tracking';
import { useToast } from '@/hooks/use-toast';
import { format, startOfWeek, endOfWeek, eachDayOfInterval, isSameDay, isWeekend } from 'date-fns';
import { cn } from '@/lib/utils';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { where } from 'firebase/firestore';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { EmptyState } from '@/components/shared/empty-state';

export default function TimesheetHub() {
  const { profile, hasPermission, isLoaded: permissionsLoaded } = usePermissions();
  const { toast } = useToast();
  const [selectedWeek, setSelectedWeek] = useState(new Date());
  const [isEditDialogOpen, setIsEditOpen] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<any>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Correction Form
  const [correction, setCorrection] = useState({ hours: '', reason: '' });

  const weekStart = startOfWeek(selectedWeek, { weekStartsOn: 1 });
  const weekEnd = endOfWeek(selectedWeek, { weekStartsOn: 1 });
  const days = eachDayOfInterval({ start: weekStart, end: weekEnd });

  const isStaffMember = profile?.roles?.some((r: string) => r !== 'CLIENT');

  // --- IDENTITY ISOLATION MESH ---
  const leaveConstraints = useMemo(() => [where('status', '==', 'APPROVED')], []);

  const timeConstraints = useMemo(() => {
    if (!profile) return [where('isDeleted', '==', true)];
    return isStaffMember ? [] : [where('userId', '==', profile.uid)];
  }, [profile, isStaffMember]);

  const taskConstraints = useMemo(() => {
    if (!profile) return [where('isDeleted', '==', true)];
    return isStaffMember ? [] : [where('clientId', '==', profile.uid)];
  }, [profile, isStaffMember]);

  const { data: entries, loading: loadingEntries } = useQueryMesh<any>('timeEntries', timeConstraints, 500, permissionsLoaded);
  const { data: tasks, loading: loadingTasks } = useQueryMesh<any>('tasks', taskConstraints, 500, permissionsLoaded);
  const { data: projects, loading: loadingProjects } = useQueryMesh<any>('projects', taskConstraints, 500, permissionsLoaded);
  const { data: staff, loading: loadingStaff } = useQueryMesh<any>('staff_members', [], 100, permissionsLoaded && isStaffMember);
  const { data: leaves, loading: loadingLeaves } = useQueryMesh<any>('leave_requests', leaveConstraints, 100, permissionsLoaded && isStaffMember);

  const isLoading = !permissionsLoaded || loadingEntries || loadingTasks || loadingProjects;

  const handleEditTime = (entry: any) => {
    if (!hasPermission(APN_PERMISSIONS.TASKS_TIME_MANUAL_CORRECTION)) {
       toast({ variant: "destructive", title: "Access Denied", description: "You do not have permission to correct time records." });
       return;
    }
    setSelectedEntry(entry);
    setCorrection({ hours: (entry.totalSeconds / 3600).toFixed(2), reason: '' });
    setIsEditOpen(true);
  };

  const handleSaveCorrection = async () => {
    if (!profile || !selectedEntry) return;
    setIsProcessing(true);
    try {
      const newSeconds = parseFloat(correction.hours) * 3600;
      const result = await updateTimeManual(profile.uid, selectedEntry.id, newSeconds, correction.reason);
      if (result.success) {
        toast({ title: "Time Updated", description: "The time record has been corrected." });
        setIsEditOpen(false);
      } else {
        toast({ variant: "destructive", title: "Error", description: result.error });
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const formatSeconds = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    return `${h}h ${m}m`;
  };

  return (
    <div className="space-y-12 pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            Timesheets
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-w-xl">
            Track and manage employee time records across projects.
          </p>
        </div>
        <div className="flex gap-4">
           <div className="flex items-center bg-secondary/30 rounded-2xl border border-border/50 p-1 backdrop-blur-sm">
             <Button variant="ghost" size="icon" onClick={() => setSelectedWeek(d => new Date(d.getTime() - 7 * 86400000))} className="rounded-xl"><ChevronLeft className="w-4 h-4" /></Button>
             <span className="px-4 text-[10px] font-black uppercase tracking-widest min-w-[180px] text-center">
               {format(weekStart, 'MMM dd')} - {format(weekEnd, 'MMM dd, yyyy')}
             </span>
             <Button variant="ghost" size="icon" onClick={() => setSelectedWeek(d => new Date(d.getTime() + 7 * 86400000))} className="rounded-xl"><ChevronRight className="w-4 h-4" /></Button>
           </div>
           <Button variant="outline" className="rounded-2xl gap-2 h-12 font-black uppercase text-[10px] tracking-widest border-border/50">
             <Download className="w-4 h-4" /> Export
           </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8">
        <Card className="border-none glass-card overflow-hidden shadow-2xl">
          <CardHeader className="p-8 pb-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20">
                  <Clock className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-2xl font-black tracking-tight font-headline uppercase">Weekly Summary</CardTitle>
                  <CardDescription className="font-medium">Total hours logged per task and team member.</CardDescription>
                </div>
              </div>
              <div className="flex gap-4">
                 <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-green-500/10 border border-green-500/20">
                    <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
                    <span className="text-[9px] font-black uppercase text-green-600 tracking-widest">Live Sync</span>
                 </div>
                 <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-orange-500/10 border border-orange-500/20">
                    <TrendingUp className="w-3.5 h-3.5 text-orange-500" />
                    <span className="text-[9px] font-black uppercase text-orange-600 tracking-widest">Overtime Tracked</span>
                 </div>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="p-24 text-center"><Loader2 className="w-12 h-12 animate-spin text-primary mx-auto" /></div>
            ) : entries.length === 0 ? (
              <EmptyState icon={Clock} title="No time records" description="No hours have been logged for this period." className="border-none" />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="sticky left-0 bg-background/95 backdrop-blur-md z-20 border-r border-border/10">Staff / Task</TableHead>
                    {days.map(day => (
                      <TableHead key={day.toISOString()} className="text-center w-24">
                        <span className="opacity-60">{format(day, 'EEE')}</span>
                        <br/>
                        <span className="text-sm font-black">{format(day, 'dd')}</span>
                      </TableHead>
                    ))}
                    <TableHead className="text-right text-primary">Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {Object.entries(entries.reduce((acc: any, entry: any) => {
                    const key = `${entry.userId}_${entry.taskId}`;
                    if (!acc[key]) acc[key] = [];
                    acc[key].push(entry);
                    return acc;
                  }, {})).map(([key, taskEntries]: [string, any]) => {
                    const [uid, taskId] = key.split('_');
                    const member = staff.find((s: any) => s.uid === uid);
                    const task = tasks.find((t: any) => t.id === taskId);
                    const project = projects.find((p: any) => p.id === task?.projectId);
                    
                    let rowTotal = 0;

                    return (
                      <TableRow key={key}>
                        <TableCell className="sticky left-0 bg-background/95 backdrop-blur-md z-20 border-r border-border/10">
                          <div className="flex items-center gap-4">
                            <Avatar className="h-10 w-10 border-2 border-primary/10 rounded-xl">
                              <AvatarFallback className="text-[10px] font-black bg-primary/5 text-primary">{member?.name?.charAt(0) || 'U'}</AvatarFallback>
                            </Avatar>
                            <div className="min-w-0">
                              <p className="text-sm font-black leading-tight truncate">{task?.title || 'General Work'}</p>
                              <p className="text-[9px] font-black uppercase text-primary/70 tracking-widest mt-1 truncate">
                                {project?.title || 'INTERNAL'} • {member?.name || 'User'}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        {days.map(day => {
                          const dateStr = format(day, 'yyyy-MM-dd');
                          const entry = taskEntries.find((e: any) => e.date === dateStr);
                          const onLeave = leaves.find((l: any) => l.employeeId === uid && isSameDay(day, l.startDate.toDate()));
                          
                          if (entry) rowTotal += entry.totalSeconds;
                          
                          return (
                            <TableCell key={day.toISOString()} className={cn("p-2 text-center", isWeekend(day) && "bg-secondary/5")}>
                              {onLeave ? (
                                 <div className="flex flex-col items-center gap-1 opacity-60">
                                    <HeartPulse className="w-3.5 h-3.5 text-primary" />
                                    <span className="text-[7px] font-black uppercase tracking-tighter">LEAVE</span>
                                 </div>
                              ) : entry ? (
                                <div 
                                  onClick={() => handleEditTime(entry)}
                                  className={cn(
                                    "cursor-pointer p-2 rounded-xl border-2 transition-all group/cell relative mx-auto w-16",
                                    entry.status === 'RUNNING' ? "bg-primary/10 border-primary shadow-lg" : "bg-background/50 border-transparent hover:border-primary/30"
                                  )}
                                >
                                  <p className={cn("text-xs font-black", entry.isOvertime ? "text-orange-500" : "text-foreground")}>
                                    {(entry.totalSeconds / 3600).toFixed(2)}h
                                  </p>
                                  <div className="flex items-center justify-center gap-1 mt-0.5">
                                     {entry.isManual && <Edit3 className="w-2 h-2 text-accent" />}
                                     {entry.status === 'RUNNING' && <div className="w-1 h-1 bg-primary rounded-full animate-ping" />}
                                  </div>
                                  {entry.isOvertime && <div className="absolute -top-1 -right-1 w-2 h-2 bg-orange-500 rounded-full border border-background shadow-lg" />}
                                </div>
                              ) : (
                                !isWeekend(day) ? (
                                   <div className="w-1 h-1 bg-border/40 rounded-full mx-auto" />
                                ) : (
                                   <span className="text-[8px] font-black text-muted-foreground opacity-20">WKD</span>
                                )
                              )}
                            </TableCell>
                          );
                        })}
                        <TableCell className="text-right">
                           <span className="text-sm font-black text-primary bg-primary/5 px-3 py-1.5 rounded-xl border border-primary/20">
                             {(rowTotal / 3600).toFixed(2)}h
                           </span>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Audit Log Mesh */}
        <Card className="border-none glass-card overflow-hidden">
          <CardHeader className="p-8 border-b border-border/30 bg-secondary/5">
            <CardTitle className="text-xl font-black flex items-center gap-3 font-headline uppercase">
              <History className="w-6 h-6 text-accent" />
              Correction History
            </CardTitle>
            <CardDescription className="font-medium">Log of all manual time adjustments and overrides.</CardDescription>
          </CardHeader>
          <CardContent className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {entries.filter((e: any) => e.isManual).slice(0, 6).map((entry: any) => (
                <div key={entry.id} className="p-6 bg-secondary/5 rounded-[2rem] border border-border/50 group hover:border-accent/30 transition-all">
                  <div className="flex justify-between items-start mb-6">
                     <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-accent/10 rounded-2xl flex items-center justify-center shrink-0 border border-accent/20 text-accent group-hover:scale-110 transition-all">
                           <FileEdit className="w-6 h-6" />
                        </div>
                        <div>
                           <p className="font-black text-sm uppercase tracking-tight">{tasks.find((t: any) => t.id === entry.taskId)?.title || 'Registry Node'}</p>
                           <p className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest mt-1">{entry.displayId}</p>
                        </div>
                     </div>
                     <Badge variant="outline" className="text-[8px] font-black uppercase tracking-widest bg-background border-border/50">{entry.date}</Badge>
                  </div>
                  <div className="space-y-4">
                    {entry.editHistory?.slice(-1).map((log: any, i: number) => (
                      <div key={i} className="space-y-3">
                         <div className="flex justify-between items-end border-b border-border/30 pb-3">
                            <div className="space-y-1">
                               <p className="text-[9px] font-black uppercase text-muted-foreground opacity-60">Approver</p>
                               <p className="text-xs font-bold">{staff.find((s: any) => s.uid === log.actorUid)?.name || 'System Agent'}</p>
                            </div>
                            <div className="text-right space-y-1">
                               <p className="text-[9px] font-black uppercase text-muted-foreground opacity-60">Adjustment</p>
                               <p className="text-xs font-black text-accent">{(log.newSeconds / 3600).toFixed(2)}h</p>
                            </div>
                         </div>
                         <p className="text-[10px] font-medium text-muted-foreground italic leading-relaxed">"{log.reason}"</p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              {entries.filter((e: any) => e.isManual).length === 0 && !isLoading && (
                <div className="col-span-full py-12 text-center text-xs font-black uppercase text-muted-foreground border-2 border-dashed border-border/30 rounded-3xl opacity-40">
                   No time corrections recorded in the current period.
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Manual Correction Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="glass-card border-none max-w-xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4 text-center">
             <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto border border-primary/20">
                <Edit3 className="w-8 h-8 text-primary" />
             </div>
             <DialogTitle className="text-3xl font-black tracking-tight">Manual Correction</DialogTitle>
             <DialogDescription className="text-lg font-medium text-center">Enter the correct total hours and provide a reason for the adjustment.</DialogDescription>
          </DialogHeader>

          <div className="py-8 space-y-8">
             <div className="grid grid-cols-1 gap-6">
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Correct Hours</Label>
                   <Input 
                    type="number" 
                    step="0.01" 
                    value={correction.hours} 
                    onChange={e => setCorrection({...correction, hours: e.target.value})}
                    placeholder="e.g. 7.50"
                    className="h-14 text-2xl font-black rounded-2xl bg-secondary/10"
                   />
                </div>
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Reason for Adjustment</Label>
                   <Textarea 
                    placeholder="Provide a mandatory reason for this correction..." 
                    value={correction.reason}
                    onChange={e => setCorrection({...correction, reason: e.target.value})}
                    className="min-h-[120px] rounded-3xl bg-secondary/10"
                   />
                </div>
             </div>

             <div className="p-6 bg-orange-500/5 rounded-3xl border border-orange-500/20 flex gap-4">
                <AlertTriangle className="w-6 h-6 text-orange-500 shrink-0" />
                <p className="text-[10px] font-bold text-orange-800 dark:text-orange-200 uppercase tracking-widest leading-relaxed">
                  All adjustments are permanently logged for auditing purposes. Ensure the details are accurate before saving.
                </p>
             </div>
          </div>

          <DialogFooter className="pt-8 border-t border-border/20">
            <Button variant="ghost" onClick={() => setIsEditOpen(false)} disabled={isProcessing} className="flex-1 rounded-xl">Cancel</Button>
            <Button 
              onClick={handleSaveCorrection} 
              disabled={isProcessing || !correction.hours || !correction.reason}
              className="flex-1 shadow-2xl h-14 rounded-2xl uppercase tracking-widest text-xs"
            >
              {isProcessing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <CheckCircle2 className="w-4 h-4 mr-2" />}
              Save Correction
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
