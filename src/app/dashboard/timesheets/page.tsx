
'use client';

import React, { useState } from 'react';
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
  Timer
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
import { format, startOfWeek, endOfWeek, eachDayOfInterval, isSameDay } from 'date-fns';
import { cn } from '@/lib/utils';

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

  const { data: entries, loading } = useQueryMesh<any>('timeEntries');
  const { data: tasks } = useQueryMesh<any>('tasks');
  const { data: projects } = useQueryMesh<any>('projects');
  const { data: staff } = useQueryMesh<any>('staff_members');

  const handleEditTime = (entry: any) => {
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
            Executive Timesheets
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-w-xl">
            Operational throughput mesh and personnel time registry.
          </p>
        </div>
        <div className="flex gap-4">
           <div className="flex items-center bg-secondary/30 rounded-2xl border border-border/50 p-1">
             <Button variant="ghost" size="icon" onClick={() => setSelectedWeek(d => new Date(d.getTime() - 7 * 86400000))}><ChevronLeft className="w-4 h-4" /></Button>
             <span className="px-4 text-xs font-black uppercase tracking-widest">
               {format(weekStart, 'MMM dd')} - {format(weekEnd, 'MMM dd, yyyy')}
             </span>
             <Button variant="ghost" size="icon" onClick={() => setSelectedWeek(d => new Date(d.getTime() + 7 * 86400000))}><ChevronRight className="w-4 h-4" /></Button>
           </div>
           <Button variant="outline" className="rounded-2xl gap-2 h-12">
             <Download className="w-4 h-4" /> Export Node
           </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8">
        <Card className="border-none glass-card overflow-hidden">
          <CardHeader className="p-8 pb-0">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center">
                <Clock className="w-6 h-6 text-primary" />
              </div>
              <div>
                <CardTitle className="text-2xl font-black tracking-tight">Ecosystem Throughput</CardTitle>
                <CardDescription className="font-medium">Daily operational distribution for the selected week.</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-8">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-border/50 bg-secondary/5">
                    <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Personnel / Task</th>
                    {days.map(day => (
                      <th key={day.toISOString()} className="p-6 text-center text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                        {format(day, 'EEE')}<br/>{format(day, 'dd')}
                      </th>
                    ))}
                    <th className="p-6 text-right text-[10px] font-black uppercase tracking-widest text-primary">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/20">
                  {loading ? (
                    <tr><td colSpan={9} className="p-12 text-center"><Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" /></td></tr>
                  ) : entries.length === 0 ? (
                    <tr><td colSpan={9} className="p-12 text-center text-xs font-black uppercase tracking-widest text-muted-foreground italic">No time nodes stabilized for this period.</td></tr>
                  ) : (
                    // Group entries by user and task for the grid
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
                        <tr key={key} className="group hover:bg-secondary/10 transition-all">
                          <td className="p-6">
                            <div className="flex items-center gap-4">
                              <Avatar className="h-10 w-10 border-2 border-background">
                                <AvatarFallback className="text-[10px] font-bold">{member?.name?.charAt(0)}</AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="text-sm font-bold leading-tight">{task?.title || 'Unknown Mission'}</p>
                                <p className="text-[9px] font-black uppercase text-primary tracking-widest mt-1">
                                  {project?.title} • {member?.name}
                                </p>
                              </div>
                            </div>
                          </td>
                          {days.map(day => {
                            const entry = taskEntries.find((e: any) => e.date === format(day, 'yyyy-MM-dd'));
                            if (entry) rowTotal += entry.totalSeconds;
                            
                            return (
                              <td key={day.toISOString()} className="p-6 text-center">
                                {entry ? (
                                  <div 
                                    onClick={() => handleEditTime(entry)}
                                    className={cn(
                                      "cursor-pointer p-2 rounded-xl border border-transparent transition-all",
                                      entry.status === 'RUNNING' ? "bg-primary/10 border-primary animate-pulse" : "hover:border-primary/30"
                                    )}
                                  >
                                    <p className={cn("text-xs font-black", entry.isOvertime ? "text-orange-500" : "text-foreground")}>
                                      {formatSeconds(entry.totalSeconds)}
                                    </p>
                                    {entry.isManual && <div className="w-1 h-1 bg-accent rounded-full mx-auto mt-1" title="Manual Correction" />}
                                  </div>
                                ) : (
                                  <span className="text-[10px] font-black text-muted-foreground opacity-20">-</span>
                                )}
                              </td>
                            );
                          })}
                          <td className="p-6 text-right">
                             <span className="text-sm font-black text-primary">{formatSeconds(rowTotal)}</span>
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
          <CardHeader className="p-8 pb-4">
            <CardTitle className="text-xl font-black flex items-center gap-3">
              <History className="w-6 h-6 text-accent" />
              Correction Ledger
            </CardTitle>
            <CardDescription className="font-medium">Forensic audit history of manual time overrides.</CardDescription>
          </CardHeader>
          <CardContent className="px-8 pb-8">
            <div className="space-y-4">
              {entries.filter((e: any) => e.isManual).map((entry: any) => (
                <div key={entry.id} className="p-6 bg-secondary/5 rounded-[2rem] border border-border/50">
                  <div className="flex justify-between items-start">
                     <div className="space-y-2">
                        <div className="flex items-center gap-3">
                           <Badge variant="outline" className="border-accent text-accent">Correction Node</Badge>
                           <p className="text-[10px] font-mono text-muted-foreground">{entry.displayId}</p>
                        </div>
                        <p className="font-bold">{tasks.find((t: any) => t.id === entry.taskId)?.title}</p>
                     </div>
                     <div className="text-right text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                        {entry.date}
                     </div>
                  </div>
                  <div className="mt-6 space-y-3">
                    {entry.editHistory?.map((log: any, i: number) => (
                      <div key={i} className="flex gap-4 p-4 bg-background/50 rounded-2xl border border-border/30">
                         <div className="w-10 h-10 bg-accent/10 rounded-xl flex items-center justify-center shrink-0">
                            <Edit3 className="w-5 h-5 text-accent" />
                         </div>
                         <div>
                            <p className="text-xs font-bold leading-relaxed">
                               Adjustment: <span className="text-muted-foreground line-through">{formatSeconds(log.oldSeconds)}</span> <span className="text-accent">→ {formatSeconds(log.newSeconds)}</span>
                            </p>
                            <p className="text-[10px] font-medium text-muted-foreground mt-1">Reason: {log.reason}</p>
                            <p className="text-[9px] font-black uppercase tracking-widest text-primary/60 mt-2">Actor: {staff.find((s: any) => s.uid === log.actorUid)?.name || 'System'}</p>
                         </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              {entries.filter((e: any) => e.isManual).length === 0 && (
                <div className="text-center p-12 text-xs font-black uppercase tracking-widest text-muted-foreground opacity-40">
                   No manual overrides recorded in the current mesh.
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
             <DialogTitle className="text-3xl font-black tracking-tight">Time Correction</DialogTitle>
             <DialogDescription className="text-lg font-medium">Record a clinical manual override for entry {selectedEntry?.displayId}.</DialogDescription>
          </DialogHeader>

          <div className="py-8 space-y-8">
             <div className="grid grid-cols-1 gap-6">
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Daily Total (Decimal Hours)</Label>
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
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Justification Narrative</Label>
                   <Textarea 
                    placeholder="Provide mandatory clinical reason for override..." 
                    value={correction.reason}
                    onChange={e => setCorrection({...correction, reason: e.target.value})}
                    className="min-h-[120px] rounded-3xl"
                   />
                </div>
             </div>

             <div className="p-6 bg-orange-500/5 rounded-2xl border border-orange-500/20 flex gap-4">
                <AlertTriangle className="w-6 h-6 text-orange-500 shrink-0" />
                <p className="text-[10px] font-bold text-orange-800 dark:text-orange-200 uppercase tracking-widest leading-relaxed">
                  This action triggers an immutable entry in the forensic audit mesh. All parameters are forensicially logged.
                </p>
             </div>
          </div>

          <DialogFooter className="pt-8 border-t border-border/20">
            <Button variant="ghost" onClick={() => setIsEditOpen(false)} disabled={isProcessing}>Abort</Button>
            <Button 
              onClick={handleSaveCorrection} 
              disabled={isProcessing || !correction.hours || !correction.reason}
              className="px-12 shadow-2xl"
            >
              {isProcessing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <CheckCircle2 className="w-4 h-4 mr-2" />}
              Synchronize Ledger
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

