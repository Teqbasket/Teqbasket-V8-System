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

export default function TimesheetHub() {
  const { profile, hasPermission } = usePermissions();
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

  // Stabilize constraints to prevent listener storms (ID: ca9)
  const leaveConstraints = useMemo(() => [where('status', '==', 'APPROVED')], []);

  const { data: entries, loading } = useQueryMesh<any>('timeEntries');
  const { data: tasks } = useQueryMesh<any>('tasks');
  const { data: projects } = useQueryMesh<any>('projects');
  const { data: staff } = useQueryMesh<any>('staff_members');
  const { data: leaves } = useQueryMesh<any>('leave_requests', leaveConstraints);

  const handleEditTime = (entry: any) => {
    if (!hasPermission(APN_PERMISSIONS.TASKS_TIME_MANUAL_CORRECTION)) {
       toast({ variant: "destructive", title: "Access Denied", description: "Privileged time correction required." });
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
        toast({ title: "Time Record Corrected", description: "Audit ledger updated with manual override." });
        setIsEditOpen(false);
      } else {
        toast({ variant: "destructive", title: "Correction Failed", description: result.error });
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
            Personnel Throughput
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-w-xl">
            Integrated ecosystem for operational distribution and workforce telemetry.
          </p>
        </div>
        <div className="flex gap-4">
           <div className="flex items-center bg-secondary/30 rounded-2xl border border-border/50 p-1 backdrop-blur-sm">
             <Button variant="ghost" size="icon" onClick={() => setSelectedWeek(d => new Date(d.getTime() - 7 * 86400000))}><ChevronLeft className="w-4 h-4" /></Button>
             <span className="px-4 text-[10px] font-black uppercase tracking-widest min-w-[180px] text-center">
               {format(weekStart, 'MMM dd')} - {format(weekEnd, 'MMM dd, yyyy')}
             </span>
             <Button variant="ghost" size="icon" onClick={() => setSelectedWeek(d => new Date(d.getTime() + 7 * 86400000))}><ChevronRight className="w-4 h-4" /></Button>
           </div>
           <Button variant="outline" className="rounded-2xl gap-2 h-12 font-black uppercase text-[10px] tracking-widest border-border/50">
             <Download className="w-4 h-4" /> Export Ledger
           </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8">
        <Card className="border-none glass-card overflow-hidden shadow-2xl">
          <CardHeader className="p-8 pb-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20">
                  <Clock className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-2xl font-black tracking-tight">Throughput Distribution</CardTitle>
                  <CardDescription className="font-medium">Personnel presence and mission-linked intensity.</CardDescription>
                </div>
              </div>
              <div className="flex gap-4">
                 <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-green-500/10 border border-green-500/20">
                    <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
                    <span className="text-[10px] font-black uppercase text-green-600">Active Mesh</span>
                 </div>
                 <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-orange-500/10 border border-orange-500/20">
                    <TrendingUp className="w-3.5 h-3.5 text-orange-500" />
                    <span className="text-[10px] font-black uppercase text-orange-600">Overtime Detection</span>
                 </div>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-8">
            <div className="overflow-x-auto custom-scrollbar">
              <table className="w-full text-left border-collapse min-w-[1000px]">
                <thead>
                  <tr className="border-b border-border/50 bg-secondary/5">
                    <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground sticky left-0 bg-background/80 backdrop-blur-md z-10">Agent / Mission Node</th>
                    {days.map(day => (
                      <th key={day.toISOString()} className="p-6 text-center text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                        {format(day, 'EEE')}<br/>{format(day, 'dd')}
                      </th>
                    ))}
                    <th className="p-6 text-right text-[10px] font-black uppercase tracking-widest text-primary">Throughput</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/20">
                  {loading ? (
                    <tr><td colSpan={9} className="p-12 text-center"><Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" /></td></tr>
                  ) : Object.keys(entries).length === 0 ? (
                    <tr><td colSpan={9} className="p-12 text-center text-xs font-black uppercase text-muted-foreground italic">No operational nodes stabilized for this interval.</td></tr>
                  ) : (
                    Object.entries(entries.reduce((acc: any, entry: any) => {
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
                        <tr key={key} className="group hover:bg-secondary/5 transition-all">
                          <td className="p-6 sticky left-0 bg-background/80 backdrop-blur-md z-10 border-r border-border/20">
                            <div className="flex items-center gap-4">
                              <Avatar className="h-10 w-10 border-2 border-primary/10">
                                <AvatarFallback className="text-[10px] font-bold bg-primary/5 text-primary">{member?.name?.charAt(0)}</AvatarFallback>
                              </Avatar>
                              <div className="min-w-0">
                                <p className="text-sm font-bold leading-tight truncate">{task?.title || 'Standalone Node'}</p>
                                <p className="text-[9px] font-black uppercase text-primary/70 tracking-widest mt-1 truncate">
                                  {project?.title || 'GENERAL'} • {member?.name}
                                </p>
                              </div>
                            </div>
                          </td>
                          {days.map(day => {
                            const dateStr = format(day, 'yyyy-MM-dd');
                            const entry = taskEntries.find((e: any) => e.date === dateStr);
                            const onLeave = leaves.find((l: any) => l.employeeId === uid && isSameDay(day, l.startDate.toDate()));
                            
                            if (entry) rowTotal += entry.totalSeconds;
                            
                            return (
                              <td key={day.toISOString()} className={cn("p-6 text-center", isWeekend(day) && "bg-secondary/[0.03]")}>
                                {onLeave ? (
                                   <div className="flex flex-col items-center gap-1 opacity-60">
                                      <HeartPulse className="w-3.5 h-3.5 text-info" />
                                      <span className="text-[8px] font-black uppercase text-info">ON LEAVE</span>
                                   </div>
                                ) : entry ? (
                                  <div 
                                    onClick={() => handleEditTime(entry)}
                                    className={cn(
                                      "cursor-pointer p-2.5 rounded-xl border-2 transition-all group/cell relative",
                                      entry.status === 'RUNNING' ? "bg-primary/10 border-primary shadow-lg shadow-primary/10" : "bg-background/50 border-transparent hover:border-primary/30"
                                    )}
                                  >
                                    <p className={cn("text-xs font-black", entry.isOvertime ? "text-orange-500" : "text-foreground")}>
                                      {(entry.totalSeconds / 3600).toFixed(2)}h
                                    </p>
                                    <div className="flex items-center justify-center gap-1 mt-1">
                                       {entry.isManual && <Edit3 className="w-2.5 h-2.5 text-accent" />}
                                       {entry.status === 'RUNNING' && <div className="w-1 h-1 bg-primary rounded-full animate-ping" />}
                                    </div>
                                    {entry.isOvertime && <div className="absolute -top-1 -right-1 w-2 h-2 bg-orange-500 rounded-full shadow-lg" />}
                                  </div>
                                ) : (
                                  !isWeekend(day) ? (
                                     <div className="w-1 h-1 bg-destructive/20 rounded-full mx-auto" />
                                  ) : (
                                     <span className="text-[8px] font-black text-muted-foreground opacity-20">WKD</span>
                                  )
                                )}
                              </td>
                            );
                          })}
                          <td className="p-6 text-right">
                             <span className="text-sm font-black text-primary bg-primary/5 px-3 py-1 rounded-lg border border-primary/10">
                               {(rowTotal / 3600).toFixed(2)}h
                             </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Audit Log Mesh */}
        <Card className="border-none glass-card">
          <CardHeader className="p-8 border-b border-border/30">
            <CardTitle className="text-xl font-black flex items-center gap-3">
              <History className="w-6 h-6 text-accent" />
              Temporal Integrity Audit
            </CardTitle>
            <CardDescription className="font-medium">Forensic history of all manual registry overrides within the ecosystem.</CardDescription>
          </CardHeader>
          <CardContent className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {entries.filter((e: any) => e.isManual).slice(0, 6).map((entry: any) => (
                <div key={entry.id} className="p-6 bg-secondary/5 rounded-3xl border border-border/50 group hover:border-accent/30 transition-all">
                  <div className="flex justify-between items-start mb-6">
                     <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-accent/10 rounded-2xl flex items-center justify-center shrink-0 border border-accent/20 text-accent group-hover:scale-110 transition-all">
                           <FileEdit className="w-6 h-6" />
                        </div>
                        <div>
                           <p className="font-black text-sm uppercase tracking-tight">{tasks.find((t: any) => t.id === entry.taskId)?.title || 'Registry Node'}</p>
                           <p className="text-[9px] font-mono text-muted-foreground uppercase mt-1">{entry.displayId}</p>
                        </div>
                     </div>
                     <Badge variant="outline" className="text-[8px]">{entry.date}</Badge>
                  </div>
                  <div className="space-y-4">
                    {entry.editHistory?.slice(-1).map((log: any, i: number) => (
                      <div key={i} className="space-y-3">
                         <div className="flex justify-between items-end border-b border-border/30 pb-3">
                            <div className="space-y-1">
                               <p className="text-[9px] font-black uppercase text-muted-foreground">Adjudicator</p>
                               <p className="text-xs font-bold">{staff.find((s: any) => s.uid === log.actorUid)?.name || 'System Agent'}</p>
                            </div>
                            <div className="text-right space-y-1">
                               <p className="text-[9px] font-black uppercase text-muted-foreground">Adjustment Delta</p>
                               <p className="text-xs font-black text-accent">{formatSeconds(log.newSeconds)}</p>
                            </div>
                         </div>
                         <p className="text-[10px] font-medium text-muted-foreground italic leading-relaxed">"{log.reason}"</p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              {entries.filter((e: any) => e.isManual).length === 0 && (
                <div className="col-span-full py-12 text-center text-xs font-black uppercase text-muted-foreground border-2 border-dashed border-border/30 rounded-3xl">
                   No manual overrides recorded in current mesh cycle.
                </div>
              )}
            </div>
            <div className="mt-8 flex justify-center">
               <Button variant="ghost" className="text-[10px] font-black uppercase tracking-widest gap-2">View Full Integrity Ledger <ArrowUpRight className="w-3.5 h-3.5" /></Button>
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
             <DialogTitle className="text-3xl font-black tracking-tight">Registry Override</DialogTitle>
             <DialogDescription className="text-lg font-medium">Record a clinical manual correction for node {selectedEntry?.displayId}.</DialogDescription>
          </DialogHeader>

          <div className="py-8 space-y-8">
             <div className="grid grid-cols-1 gap-6">
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Operational Intensity (Hours)</Label>
                   <Input 
                    type="number" 
                    step="0.01" 
                    value={correction.hours} 
                    onChange={e => setCorrection({...correction, hours: e.target.value})}
                    placeholder="e.g. 7.50"
                    className="h-14 text-2xl font-black rounded-2xl"
                   />
                </div>
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Clinical Justification Narrative</Label>
                   <Textarea 
                    placeholder="Provide mandatory clinical reason for this registry correction..." 
                    value={correction.reason}
                    onChange={e => setCorrection({...correction, reason: e.target.value})}
                    className="min-h-[120px] rounded-3xl"
                   />
                </div>
             </div>

             <div className="p-6 bg-orange-500/5 rounded-2xl border border-orange-500/20 flex gap-4">
                <AlertTriangle className="w-6 h-6 text-orange-500 shrink-0" />
                <p className="text-[10px] font-bold text-orange-800 dark:text-orange-200 uppercase tracking-widest leading-relaxed">
                  This action triggers an immutable entry in the forensic integrity ledger. All parameters, including actor ID and timestamp, are forensicially recorded.
                </p>
             </div>
          </div>

          <DialogFooter className="pt-8 border-t border-border/20">
            <Button variant="ghost" onClick={() => setIsEditOpen(false)} disabled={isProcessing} className="flex-1">Abort</Button>
            <Button 
              onClick={handleSaveCorrection} 
              disabled={isProcessing || !correction.hours || !correction.reason}
              className="flex-1 shadow-2xl"
            >
              {isProcessing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <CheckCircle2 className="w-4 h-4 mr-2" />}
              Stabilize Ledger
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
