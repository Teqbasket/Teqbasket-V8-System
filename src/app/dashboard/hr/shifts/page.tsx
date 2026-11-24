'use client';

import React, { useState, useMemo } from 'react';
import { 
  Calendar, 
  Plus, 
  Clock, 
  CheckCircle2, 
  Loader2, 
  ShieldCheck,
  User,
  Building2,
  MapPin,
  ChevronRight,
  MoreVertical,
  X,
  History,
  Target,
  Zap,
  RotateCcw,
  AlertCircle,
  FileEdit,
  Trash2,
  Check,
  Undo2,
  ListTodo,
  Info,
  PlusCircle,
  Save
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useQueryMesh } from '@/hooks/use-db-client';
import { useUser } from '@/hooks/use-user';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { useToast } from '@/hooks/use-toast';
import { 
  stabilizeShiftNode, 
  submitShiftChangeRequest, 
  adjudicateShiftChange,
  purgeShiftNode
} from '@/app/actions/shift-management';
import { format, startOfWeek, endOfWeek, addWeeks, isSameDay } from 'date-fns';
import { cn } from '@/lib/utils';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { EmptyState } from '@/components/shared/empty-state';
import { where, orderBy } from 'firebase/firestore';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import type { Shift, ShiftChangeRequest, ShiftChangeStatus } from '@/types/domain';

/**
 * APN Shift Management Hub - STABILIZED v1.3
 * 
 * Resolved Build Error: Unexpected token div (JSX parsing mesh failure).
 * Corrected state setter references (setForm -> setShiftForm/setRequestForm).
 */
export default function ShiftSchedulePage() {
  const { user } = useUser();
  const { toast } = useToast();
  const { profile, hasPermission, isLoaded: permissionsLoaded } = usePermissions();
  
  const [activeTab, setActiveTab] = useState('my-schedule');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isRequestOpen, setIsRequestOpen] = useState(false);
  const [isAdjudicateOpen, setIsAdjudicateOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState<string | null>(null);

  const [selectedShift, setSelectedShift] = useState<any>(null);
  const [selectedRequest, setSelectedRequest] = useState<any>(null);
  
  const isManager = hasPermission(APN_PERMISSIONS.SHIFTS_MANAGE);

  // REGISTRY SYNC MESH
  const shiftConstraints = useMemo(() => {
    if (!user) return [where('isDeleted', '==', true)];
    return isManager ? [where('isDeleted', '==', false)] : [where('staffId', '==', user.uid), where('isDeleted', '==', false)];
  }, [user?.uid, isManager]);

  const { data: shifts, loading: loadingShifts } = useQueryMesh<any>('shifts', shiftConstraints, 100, permissionsLoaded);
  const { data: staff } = useQueryMesh<any>('staff_members', [where('isDeleted', '==', false)], 100, isManager);
  const { data: requests, loading: loadingRequests } = useQueryMesh<any>('shift_change_requests', [], 50, isManager);

  // Forms
  const [shiftForm, setShiftForm] = useState<any>({
    staffId: '', staffName: '', date: format(new Date(), 'yyyy-MM-dd'),
    startTime: '09:00', endTime: '17:00', breakMinutes: 30,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    location: 'Remote', department: 'General', role: 'Personnel',
    notes: '', isRecurring: false
  });

  const [requestForm, setRequestForm] = useState({
    type: 'TIME_CHANGE' as any,
    reason: '',
    proposedStartTime: '',
    proposedEndTime: '',
    proposedDate: ''
  });

  const [reviewNote, setReviewNote] = useState('');

  const handleCreateShift = async () => {
    if (!user) return;
    setIsProcessing('save_shift');
    try {
      const staffMember = staff.find(s => s.uid === shiftForm.staffId);
      const res = await stabilizeShiftNode(user.uid, {
        ...shiftForm,
        staffName: staffMember?.name || 'Staff Node'
      });
      if (res.success) {
        toast({ title: "Registry Stabilized", description: "Shift node propagated to personnel." });
        setIsDialogOpen(false);
      } else {
        toast({ variant: "destructive", title: "Action Refused", description: res.error });
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handleRequestChange = async () => {
    if (!user || !selectedShift) return;
    setIsProcessing('submit_request');
    try {
      const res = await submitShiftChangeRequest(user.uid, {
        ...requestForm,
        shiftId: selectedShift.id
      });
      if (res.success) {
        toast({ title: "Request Sent", description: "Waiting for management approval." });
        setIsRequestOpen(false);
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handleAdjudicate = async (decision: 'APPROVE' | 'REJECT') => {
    if (!user || !selectedRequest) return;
    setIsProcessing(decision);
    try {
      const res = await adjudicateShiftChange(user.uid, selectedRequest.id, decision, reviewNote);
      if (res.success) {
        toast({ title: `Request ${decision === 'APPROVE' ? 'Approved' : 'Rejected'}` });
        setIsAdjudicateOpen(false);
        setReviewNote('');
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handlePurge = async (id: string) => {
    if (!user || !confirm('Permanently purge this shift node?')) return;
    await purgeShiftNode(user.uid, id);
    toast({ title: "Node Purged" });
  };

  const handleNewNode = () => {
    setSelectedShift(null);
    setShiftForm({
      staffId: '', staffName: '', date: format(new Date(), 'yyyy-MM-dd'),
      startTime: '09:00', endTime: '17:00', breakMinutes: 30,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      location: 'Remote', department: 'General', role: 'Personnel',
      notes: '', isRecurring: false
    });
    setIsDialogOpen(true);
  };

  if (loadingShifts) {
    return (
      <div className="flex flex-col items-center justify-center p-24 space-y-4">
        <Loader2 className="animate-spin text-primary w-12 h-12" />
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">Syncing Temporal Mesh...</p>
      </div>
    );
  }

  return (
    <div className="space-y-12 pb-32 animate-fade-in-up">
      {/* 1. Header Command Ribbon */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">Shift Schedule</h1>
          <p className="text-muted-foreground text-lg font-medium max-xl">Orchestrate workforce temporal availability.</p>
        </div>
        <div className="flex gap-4">
           {isManager && (
             <Button onClick={handleNewNode} className="h-14 px-10 rounded-[2rem] shadow-2xl gap-3 bg-primary text-white">
               <Plus className="w-5 h-5" /> Initialize Shift
             </Button>
           )}
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
        <TabsList className="bg-secondary/30 p-1.5 rounded-2xl border border-border/50 backdrop-blur-sm h-auto inline-flex overflow-x-auto custom-scrollbar">
          <TabsTrigger value="my-schedule" className="px-8 py-3 rounded-xl font-bold text-[10px] uppercase tracking-widest">My Shifts</TabsTrigger>
          {isManager && <TabsTrigger value="team-schedule" className="px-8 py-3 rounded-xl font-bold text-[10px] uppercase tracking-widest">Team Mesh</TabsTrigger>}
          {isManager && <TabsTrigger value="requests" className="px-8 py-3 rounded-xl font-bold text-[10px] uppercase tracking-widest">Change Queue</TabsTrigger>}
        </TabsList>

        <TabsContent value="my-schedule" className="animate-fade-in-up">
           {shifts.length === 0 ? (
             <EmptyState icon={Calendar} title="Registry Quiescent" description="You have no assigned shifts in the current cycle." />
           ) : (
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
               {shifts.map((s: Shift) => (
                 <Card key={s.id} className={cn(
                   "border-none glass-card group hover:scale-[1.02] transition-all duration-500 overflow-hidden relative",
                   s.status === 'CANCELLED' && "opacity-60 grayscale"
                 )}>
                    <CardHeader className="p-8 pb-4">
                       <div className="flex justify-between items-start mb-4">
                          <Badge variant="outline" className="font-mono text-[8px] opacity-60 uppercase">{s.displayId}</Badge>
                          <StatusIndicator status={s.status} label={s.status} />
                       </div>
                       <CardTitle className="text-2xl font-black">{format(new Date(s.date), 'EEEE, MMM dd')}</CardTitle>
                    </CardHeader>
                    <CardContent className="p-8 pt-0 space-y-6">
                       <div className="grid grid-cols-2 gap-4 p-4 bg-primary/5 rounded-2xl border border-primary/10">
                          <div><p className="text-[9px] font-black uppercase opacity-40">Start</p><p className="font-black text-lg">{s.startTime}</p></div>
                          <div className="text-right"><p className="text-[9px] font-black uppercase opacity-40">End</p><p className="font-black text-lg">{s.endTime}</p></div>
                       </div>
                       <div className="space-y-3">
                          <div className="flex items-center gap-3 text-xs font-bold text-muted-foreground"><MapPin className="w-4 h-4 text-primary" /> {s.location}</div>
                          <div className="flex items-center gap-3 text-xs font-bold text-muted-foreground"><Clock className="w-4 h-4 text-primary" /> {s.breakMinutes}m Break</div>
                       </div>
                       <div className="pt-6 border-t border-border/10">
                          <Button variant="ghost" onClick={() => { setSelectedShift(s); setRequestForm({...requestForm, proposedDate: s.date, proposedStartTime: s.startTime, proposedEndTime: s.endTime}); setIsRequestOpen(true); }} className="w-full rounded-xl gap-2 font-black uppercase text-[10px] tracking-widest">
                             <Edit3 className="w-3.5 h-3.5" /> Request Shift Change
                          </Button>
                       </div>
                    </CardContent>
                 </Card>
               ))}
             </div>
           )}
        </TabsContent>

        {isManager && (
          <TabsContent value="team-schedule" className="animate-fade-in-up">
            <Card className="border-none glass-card overflow-hidden shadow-2xl">
               <Table>
                 <TableHeader><TableRow><TableHead>Identity Node</TableHead><TableHead>Temporal Window</TableHead><TableHead>Location</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Action</TableHead></TableRow></TableHeader>
                 <TableBody>
                   {shifts.map((s: Shift) => (
                     <TableRow key={s.id}>
                        <TableCell>
                           <div className="flex items-center gap-4">
                              <Avatar className="h-10 w-10 border-2 border-primary/10 rounded-xl"><AvatarFallback className="font-black bg-primary/5 text-primary">{s.staffName?.charAt(0)}</AvatarFallback></Avatar>
                              <div><p className="font-bold text-sm">{s.staffName}</p><p className="text-[9px] font-mono opacity-40 uppercase">{s.role}</p></div>
                           </div>
                        </TableCell>
                        <TableCell>
                           <div className="space-y-1">
                              <p className="text-xs font-bold">{format(new Date(s.date), 'MMM dd, yyyy')}</p>
                              <p className="text-[10px] font-black uppercase text-primary">{s.startTime} - {s.endTime}</p>
                           </div>
                        </TableCell>
                        <TableCell><Badge variant="outline" className="text-[8px] font-black uppercase">{s.location}</Badge></TableCell>
                        <TableCell><StatusIndicator status={s.status} label={s.status} /></TableCell>
                        <TableCell className="text-right">
                           <DropdownMenu>
                              <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="rounded-xl"><MoreVertical className="w-4 h-4" /></Button></DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-48 glass-card p-2 rounded-2xl">
                                 <DropdownMenuItem onClick={() => { setSelectedShift(s); setShiftForm(s); setIsDialogOpen(true); }} className="rounded-xl gap-3 font-bold text-xs"><Edit3 className="w-4 h-4" /> Edit Registry</DropdownMenuItem>
                                 <DropdownMenuItem onClick={() => handlePurge(s.id)} className="rounded-xl gap-3 font-bold text-xs text-destructive"><Trash2 className="w-4 h-4" /> Purge Node</DropdownMenuItem>
                              </DropdownMenuContent>
                           </DropdownMenu>
                        </TableCell>
                     </TableRow>
                   ))}
                 </TableBody>
               </Table>
            </Card>
          </TabsContent>
        )}

        {isManager && (
          <TabsContent value="requests" className="animate-fade-in-up">
             {requests.length === 0 ? (
               <EmptyState icon={History} title="Queue Quiescent" description="No pending shift change requests resolved." />
             ) : (
               <div className="space-y-4">
                  {requests.map((req: ShiftChangeRequest) => (
                    <Card key={req.id} className="border-none glass-card p-6 flex items-center justify-between group hover:border-primary/20 transition-all">
                       <div className="flex items-center gap-6">
                          <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center border border-primary/20 shrink-0"><Clock className="w-6 h-6 text-primary" /></div>
                          <div>
                             <div className="flex items-center gap-3">
                                <p className="font-black text-lg uppercase tracking-tight">{req.staffName}</p>
                                <Badge variant="outline" className="text-[8px] font-black uppercase text-accent border-accent/20">{req.type}</Badge>
                             </div>
                             <p className="text-xs font-medium text-muted-foreground mt-1">Reason: <span className="italic">"{req.reason}"</span></p>
                             <div className="flex items-center gap-4 mt-3 text-[9px] font-black uppercase tracking-widest text-primary/60">
                                {req.proposedDate && <span className="flex items-center gap-1.5"><Calendar className="w-3 h-3" /> {req.proposedDate}</span>}
                                {req.proposedStartTime && <span className="flex items-center gap-1.5"><Clock className="w-3 h-3" /> {req.proposedStartTime} - {req.proposedEndTime}</span>}
                             </div>
                          </div>
                       </div>
                       <div className="flex gap-3">
                          <StatusIndicator status={req.status} label={req.status} />
                          {req.status === 'PENDING' && (
                            <Button onClick={() => { setSelectedRequest(req); setIsAdjudicateOpen(true); }} className="h-10 px-6 rounded-xl font-black uppercase text-[10px] bg-primary text-white shadow-xl">Adjudicate</Button>
                          )}
                       </div>
                    </Card>
                  ))}
               </div>
             )}
          </TabsContent>
        )}
      </Tabs>

      {/* 2. Shift Initiation Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="glass-card border-none max-w-2xl rounded-[3rem] p-12 shadow-2xl">
          <DialogHeader className="space-y-4 text-center">
             <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 mx-auto">
               <PlusCircle className="w-10 h-10 text-primary" />
             </div>
             <DialogTitle className="text-3xl font-black tracking-tight uppercase">Shift Architect</DialogTitle>
             <DialogDescription className="text-lg font-medium text-center">Orchestrate a new temporal assignment node.</DialogDescription>
          </DialogHeader>

          <div className="py-6 space-y-8 max-h-[60vh] overflow-y-auto custom-scrollbar pr-4">
             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-primary ml-1">Staff Identity</Label>
                <Select value={shiftForm.staffId} onValueChange={v => setShiftForm({...shiftForm, staffId: v})}>
                   <SelectTrigger className="h-12 rounded-xl bg-background border-border/50 shadow-inner">
                      <SelectValue placeholder="Select Staff Member" />
                   </SelectTrigger>
                   <SelectContent className="rounded-xl">
                      {staff.map(s => <SelectItem key={s.uid || s.id} value={s.uid || s.id}>{s.name} ({s.designation})</SelectItem>)}
                   </SelectContent>
                </Select>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase text-primary ml-1">Registry Date</Label>
                   <Input type="date" value={shiftForm.date} onChange={e => setShiftForm({...shiftForm, date: e.target.value})} className="h-12 rounded-xl" />
                </div>
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase text-primary ml-1">Work Location</Label>
                   <Input placeholder="e.g. Toronto Office" value={shiftForm.location} onChange={e => setShiftForm({...shiftForm, location: e.target.value})} className="h-12 rounded-xl" />
                </div>
             </div>

             <div className="grid grid-cols-3 gap-6">
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Start Time</Label>
                   <Input type="time" value={shiftForm.startTime} onChange={e => setShiftForm({...shiftForm, startTime: e.target.value})} className="h-11 rounded-xl" />
                </div>
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase opacity-60 ml-1">End Time</Label>
                   <Input type="time" value={shiftForm.endTime} onChange={e => setShiftForm({...shiftForm, endTime: e.target.value})} className="h-11 rounded-xl" />
                </div>
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Break (Mins)</Label>
                   <Input type="number" value={shiftForm.breakMinutes} onChange={e => setShiftForm({...shiftForm, breakMinutes: parseInt(e.target.value) || 0})} className="h-11 rounded-xl" />
                </div>
             </div>

             <div className="flex items-center justify-between p-6 bg-secondary/10 rounded-[2rem] border border-border/50 shadow-inner">
                <div className="space-y-1">
                   <p className="text-[10px] font-black uppercase tracking-widest text-primary">Recurrence Protocol</p>
                   <p className="text-[8px] font-medium text-muted-foreground uppercase leading-relaxed">Automatically generate nodes for the next 4 weeks.</p>
                </div>
                <Switch checked={shiftForm.isRecurring} onCheckedChange={c => setShiftForm({...shiftForm, isRecurring: c})} />
             </div>
          </div>

          <DialogFooter className="pt-8 border-t border-border/20 gap-3">
             <Button variant="ghost" onClick={() => setIsDialogOpen(false)} disabled={isProcessing !== null} className="rounded-xl h-12 px-8">Abort</Button>
             <Button onClick={handleCreateShift} disabled={isProcessing !== null || !shiftForm.staffId} className="px-12 shadow-3xl h-14 rounded-2xl font-black uppercase text-xs tracking-widest bg-primary text-white">
                {isProcessing === 'save_shift' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />} 
                Stabilize Shift
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 3. Change Request Dialog */}
      <Dialog open={isRequestOpen} onOpenChange={setIsRequestOpen}>
        <DialogContent className="glass-card border-none max-w-lg rounded-[2.5rem] p-12 shadow-3xl">
          <DialogHeader className="space-y-4 text-center">
             <div className="w-20 h-20 bg-accent/10 rounded-2xl flex items-center justify-center border border-accent/20 mx-auto"><Clock className="w-10 h-10 text-accent" /></div>
             <DialogTitle className="text-3xl font-black tracking-tight uppercase">Request Modification</DialogTitle>
             <DialogDescription className="text-center font-medium">Initialize a proposal for shift alteration.</DialogDescription>
          </DialogHeader>
          <div className="py-8 space-y-6">
             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-primary ml-1">Modification Type</Label>
                <Select value={requestForm.type} onValueChange={v => setRequestForm({...requestForm, type: v})}>
                   <SelectTrigger className="h-12 rounded-xl bg-secondary/10 border-border/50"><SelectValue /></SelectTrigger>
                   <SelectContent className="rounded-xl"><SelectItem value="TIME_CHANGE">Time Shift</SelectItem><SelectItem value="SWAP">Identity Swap</SelectItem><SelectItem value="UNAVAILABLE">Registry Removal</SelectItem></SelectContent>
                </Select>
             </div>
             {requestForm.type === 'TIME_CHANGE' && (
               <div className="grid grid-cols-2 gap-4 animate-fade-in-up">
                  <div className="space-y-2"><Label className="text-[9px] font-black uppercase opacity-60">New Start</Label><Input type="time" value={requestForm.proposedStartTime} onChange={e => setRequestForm({...requestForm, proposedStartTime: e.target.value})} className="h-11 rounded-xl" /></div>
                  <div className="space-y-2"><Label className="text-[9px] font-black uppercase opacity-60">New End</Label><Input type="time" value={requestForm.proposedEndTime} onChange={e => setRequestForm({...requestForm, proposedEndTime: e.target.value})} className="h-11 rounded-xl" /></div>
               </div>
             )}
             <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-primary ml-1">Handshake Reason</Label><Textarea placeholder="Explain the requirement..." value={requestForm.reason} onChange={e => setRequestForm({...requestForm, reason: e.target.value})} className="min-h-[100px] rounded-2xl bg-secondary/5 border-border/50" /></div>
          </div>
          <DialogFooter className="gap-3">
             <Button variant="ghost" onClick={() => setIsRequestOpen(false)} disabled={isProcessing !== null} className="rounded-xl h-12 px-8">Abort</Button>
             <Button onClick={handleRequestChange} disabled={isProcessing !== null || !requestForm.reason} className="flex-1 shadow-3xl h-14 rounded-2xl font-black uppercase text-xs bg-primary text-white tracking-widest">Initialize Request</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 4. Adjudication Dialog */}
      <Dialog open={isAdjudicateOpen} onOpenChange={setIsAdjudicateOpen}>
        <DialogContent className="glass-card border-none max-w-xl rounded-[2.5rem] p-12 shadow-3xl">
           <DialogHeader className="space-y-4 text-center">
              <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 mx-auto"><ShieldCheck className="w-10 h-10 text-primary" /></div>
              <DialogTitle className="text-3xl font-black tracking-tight text-center uppercase">Adjudicate Change</DialogTitle>
              <DialogDescription className="text-center font-medium text-muted-foreground">Review and finalize the modification request.</DialogDescription>
           </DialogHeader>
           <div className="py-8 space-y-6">
              <div className="p-6 bg-secondary/10 rounded-2xl border border-border/50 text-sm font-medium italic opacity-60 text-center shadow-inner">"{selectedRequest?.reason}"</div>
              <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-primary ml-1">Executive Note</Label><Textarea placeholder="Provide feedback narrative..." value={reviewNote} onChange={e => setReviewNote(e.target.value)} className="min-h-[100px] rounded-3xl bg-secondary/5 border-border/50" /></div>
           </div>
           <DialogFooter className="gap-3 border-t border-border/10 pt-8">
              <Button variant="ghost" onClick={() => setIsAdjudicateOpen(false)} disabled={isProcessing !== null} className="rounded-xl h-12 px-10">Abort</Button>
              <div className="flex-1 flex gap-3">
                <Button onClick={() => handleAdjudicate('REJECT')} disabled={isProcessing !== null} variant="destructive" className="flex-1 rounded-xl h-12 font-black uppercase text-[10px] tracking-widest">Reject Node</Button>
                <Button onClick={() => handleAdjudicate('APPROVE')} disabled={isProcessing !== null} className="flex-1 shadow-3xl bg-primary text-white rounded-xl h-12 font-black uppercase text-[10px] tracking-widest">Approve Change</Button>
              </div>
           </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}