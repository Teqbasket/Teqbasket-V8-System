'use client';

import React, { useState } from 'react';
import { 
  Calendar, 
  Plus, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  Loader2, 
  ShieldCheck,
  Timer,
  AlertCircle,
  FileText,
  ChevronRight,
  Plane,
  HeartPulse,
  User,
  Activity,
  History,
  Info
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { useQueryMesh, useDocMesh } from '@/hooks/use-db-client';
import { where, orderBy } from 'firebase/firestore';
import { submitLeaveRequest, cancelLeaveRequest } from '@/app/actions/leave-management';
import { format, differenceInDays } from 'date-fns';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { EmptyState } from '@/components/shared/empty-state';
import { GlassCard, GlassSurface, GlassButton } from '@/components/shared/glass';
import { cn } from '@/lib/utils';
import type { LeaveType, HREmployeeProfile } from '@/types/domain';

export default function LeaveManagementHub() {
  const { user } = useUser();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  // Form State
  const [form, setForm] = useState({
    type: 'ANNUAL' as LeaveType,
    startDate: '',
    endDate: '',
    reason: ''
  });

  const { data: hrProfile, loading: loadingProfile } = useDocMesh<HREmployeeProfile>('hr_employees', user?.uid || '');
  const { data: requests, loading: loadingRequests } = useQueryMesh<any>('leave_requests', [where('employeeId', '==', user?.uid || '')]);

  const totalDays = form.startDate && form.endDate 
    ? differenceInDays(new Date(form.endDate), new Date(form.startDate)) + 1 
    : 0;

  const handleRequest = async () => {
    if (!user || totalDays <= 0) return;
    setIsProcessing(true);
    try {
      const result = await submitLeaveRequest({ ...form, totalDays });
      if (result.success) {
        toast({ title: "Request Propagated", description: "Manager approval session initialized." });
        setIsDialogOpen(false);
        setForm({ type: 'ANNUAL', startDate: '', endDate: '', reason: '' });
      } else {
        toast({ variant: "destructive", title: "Propagation Failed", description: result.error });
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCancel = async (requestId: string) => {
    if (!confirm('Execute clinical cancellation for this node?')) return;
    const res = await cancelLeaveRequest(requestId);
    if (res.success) toast({ title: "Node Cancelled" });
  };

  if (loadingProfile || loadingRequests) {
    return <div className="flex justify-center p-24"><Loader2 className="animate-spin text-primary" /></div>;
  }

  const balances = hrProfile?.leaveBalances || { ANNUAL: 0, SICK: 0, PERSONAL: 0 };

  return (
    <div className="space-y-12 pb-32">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">Leave Management</h1>
          <p className="text-muted-foreground text-lg font-medium max-w-xl">Stabilize your availability nodes and track temporal balances.</p>
        </div>
        <Button onClick={() => setIsDialogOpen(true)} className="h-14 px-8 rounded-2xl gap-3 shadow-2xl">
          <Plus className="w-5 h-5" /> Initialize Leave Node
        </Button>
      </div>

      {/* Balance Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <GlassCard className="p-8 border-l-4 border-primary">
          <div className="flex justify-between items-start mb-6">
            <Plane className="w-8 h-8 text-primary" />
            <Badge variant="outline" className="text-[8px] font-black tracking-widest">ANNUAL</Badge>
          </div>
          <p className="text-4xl font-black tracking-tighter">{balances.ANNUAL} Days</p>
          <p className="text-[10px] font-black uppercase text-muted-foreground mt-2">Available Propagation</p>
        </GlassCard>

        <GlassCard className="p-8 border-l-4 border-accent">
          <div className="flex justify-between items-start mb-6">
            <HeartPulse className="w-8 h-8 text-accent" />
            <Badge variant="outline" className="text-[8px] font-black tracking-widest">MEDICAL</Badge>
          </div>
          <p className="text-4xl font-black tracking-tighter">{balances.SICK} Days</p>
          <p className="text-[10px] font-black uppercase text-muted-foreground mt-2">Recovery Allowance</p>
        </GlassCard>

        <GlassCard className="p-8 border-l-4 border-success">
          <div className="flex justify-between items-start mb-6">
            <User className="w-8 h-8 text-success" />
            <Badge variant="outline" className="text-[8px] font-black tracking-widest">PERSONAL</Badge>
          </div>
          <p className="text-4xl font-black tracking-tighter">{balances.PERSONAL} Days</p>
          <p className="text-[10px] font-black uppercase text-muted-foreground mt-2">Identity Stabilization</p>
        </GlassCard>
      </div>

      <div className="grid grid-cols-1 gap-8">
        <Card className="border-none glass-card overflow-hidden">
          <CardHeader className="p-10 border-b border-border/30">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20">
                <History className="w-6 h-6 text-primary" />
              </div>
              <CardTitle className="text-2xl font-black tracking-tight">Temporal Ledger</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="p-0">
             {requests.length === 0 ? (
               <EmptyState icon={Clock} title="No Temporal Nodes" description="You have not initialized any leave requests in the current registry." className="border-none" />
             ) : (
               <div className="overflow-x-auto">
                 <table className="w-full text-left">
                   <thead className="bg-secondary/5 border-b border-border/30">
                     <tr>
                       <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Request / ID</th>
                       <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Type</th>
                       <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Period</th>
                       <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Intensity (Days)</th>
                       <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Status</th>
                       <th className="p-6 text-right text-[10px] font-black uppercase tracking-widest text-muted-foreground">Actions</th>
                     </tr>
                   </thead>
                   <tbody className="divide-y divide-border/20">
                     {requests.map((req: any) => (
                       <tr key={req.id} className="group hover:bg-secondary/5 transition-all">
                         <td className="p-6">
                           <div className="flex items-center gap-4">
                              <div className="w-10 h-10 rounded-xl bg-primary/5 flex items-center justify-center border border-primary/10 group-hover:scale-110 transition-transform">
                                <Calendar className="w-5 h-5 text-primary" />
                              </div>
                              <div>
                                <p className="font-bold text-sm">{req.reason || 'General Leave'}</p>
                                <p className="text-[9px] font-mono text-muted-foreground uppercase">{req.displayId}</p>
                              </div>
                           </div>
                         </td>
                         <td className="p-6">
                           <Badge variant="outline" className="text-[8px] border-primary/20 text-primary">{req.type}</Badge>
                         </td>
                         <td className="p-6">
                           <p className="text-xs font-bold text-foreground/80">
                             {format(req.startDate.toDate(), 'MMM dd')} - {format(req.endDate.toDate(), 'MMM dd, yyyy')}
                           </p>
                         </td>
                         <td className="p-6 font-black text-sm">{req.totalDays}d</td>
                         <td className="p-6"><StatusIndicator status={req.status === 'APPROVED' ? 'success' : req.status === 'REJECTED' ? 'error' : 'pending'} label={req.status} /></td>
                         <td className="p-6 text-right">
                           {req.status === 'PENDING' && (
                             <Button variant="ghost" size="sm" onClick={() => handleCancel(req.id)} className="text-destructive hover:bg-destructive/10 rounded-xl font-black uppercase text-[10px] tracking-widest h-9">
                               Cancel
                             </Button>
                           )}
                         </td>
                       </tr>
                     ))}
                   </tbody>
                 </table>
               </div>
             )}
          </CardContent>
        </Card>
      </div>

      {/* Initiation Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="glass-card border-none max-w-2xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4">
            <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 mx-auto">
              <Plane className="w-10 h-10 text-primary" />
            </div>
            <DialogTitle className="text-3xl font-black tracking-tight text-center">Leave Initiation</DialogTitle>
            <DialogDescription className="text-lg font-medium text-center">Define temporal absence parameters for registry approval.</DialogDescription>
          </DialogHeader>

          <div className="py-8 space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Leave Category</Label>
                <Select value={form.type} onValueChange={(v: LeaveType) => setForm({...form, type: v})}>
                  <SelectTrigger className="rounded-2xl h-12"><SelectValue /></SelectTrigger>
                  <SelectContent className="rounded-xl">
                    <SelectItem value="ANNUAL">Annual Protocol</SelectItem>
                    <SelectItem value="SICK">Medical/Recovery</SelectItem>
                    <SelectItem value="PERSONAL">Personal Node Stabilization</SelectItem>
                    <SelectItem value="UNPAID">Unpaid Presence Node</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                 <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Temporal Intensity</Label>
                 <div className="h-12 bg-secondary/10 rounded-2xl border border-border/50 flex items-center justify-center font-black text-xl">
                   {totalDays} <span className="text-xs ml-1 opacity-60">Days</span>
                 </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Start Terminus</Label>
                  <Input type="date" value={form.startDate} onChange={e => setForm({...form, startDate: e.target.value})} className="h-12 rounded-2xl" />
               </div>
               <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">End Terminus</Label>
                  <Input type="date" value={form.endDate} onChange={e => setForm({...form, endDate: e.target.value})} className="h-12 rounded-2xl" />
               </div>
            </div>

            <div className="space-y-2">
               <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Narrative Reason</Label>
               <Textarea 
                placeholder="Clinical justification for absence..." 
                className="min-h-[120px] rounded-3xl"
                value={form.reason}
                onChange={e => setForm({...form, reason: e.target.value})}
               />
            </div>

            <div className="p-6 bg-primary/5 rounded-[2rem] border border-primary/20 flex gap-4">
              <ShieldCheck className="w-5 h-5 text-primary shrink-0" />
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest leading-relaxed">
                Requests are forensicially logged. Balances are clinically deducted only upon manager stabilization (approval).
              </p>
            </div>
          </div>

          <DialogFooter className="pt-8 border-t border-border/20">
            <Button variant="ghost" onClick={() => setIsDialogOpen(false)} disabled={isProcessing}>Abort Mission</Button>
            <Button onClick={handleRequest} disabled={isProcessing || !form.startDate || !form.endDate} className="px-12 h-14 rounded-2xl shadow-2xl font-black uppercase tracking-widest text-xs">
              {isProcessing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Send className="w-4 h-4 mr-2" />}
              Dispatch Request
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

import { Send } from 'lucide-react';
