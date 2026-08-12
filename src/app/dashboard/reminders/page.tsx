'use client';

import React, { useState, useMemo } from 'react';
import { 
  Bell, 
  Plus, 
  Search, 
  Clock, 
  Calendar, 
  Loader2, 
  CheckCircle2, 
  MoreVertical, 
  Trash2, 
  Edit3, 
  Timer, 
  Zap, 
  ShieldCheck,
  AlertCircle,
  RotateCcw,
  Mail,
  Smartphone,
  Info,
  ChevronRight,
  Target,
  Layers,
  Archive,
  RefreshCw,
  X
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { useQueryMesh } from '@/hooks/use-db-client';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { stabilizeReminderNode, completeReminderInstance, snoozeReminder, purgeReminderNode } from '@/app/actions/reminder-management';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { format, isAfter, isBefore, addMinutes } from 'date-fns';
import { cn } from '@/lib/utils';
import { EmptyState } from '@/components/shared/empty-state';
import type { Reminder, RecurrenceFrequency, NotificationChannel } from '@/types/domain';

export default function ReminderControlCenter() {
  const [activeTab, setActiveTab] = useState('pending');
  const [searchQuery, setSearchQuery] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  
  const { user } = useUser();
  const { toast } = useToast();
  const { data: reminders, loading } = useQueryMesh<Reminder>('reminders');

  const [form, setForm] = useState<Partial<Reminder>>({
    title: '',
    description: '',
    scheduledTime: format(new Date(), "yyyy-MM-dd'T'HH:mm"),
    type: 'ONE_TIME',
    recurrence: { frequency: 'DAILY', interval: 1 },
    channels: ['IN_APP']
  });

  const filteredReminders = useMemo(() => {
    let list = reminders;
    if (activeTab === 'pending') list = list.filter(r => r.status === 'PENDING' || r.status === 'SNOOZED');
    else if (activeTab === 'completed') list = list.filter(r => r.status === 'COMPLETED');
    
    if (searchQuery) {
      list = list.filter(r => r.title.toLowerCase().includes(searchQuery.toLowerCase()));
    }
    return list;
  }, [reminders, activeTab, searchQuery]);

  const handleSave = async () => {
    if (!user) return;
    setIsProcessing('save');
    try {
      // Ensure date is processed for Firestore
      const payload = {
        ...form,
        scheduledTime: adminTimestamp(form.scheduledTime)
      };
      const result = await stabilizeReminderNode(payload);
      if (result.success) {
        toast({ title: "Node Synchronized", description: "Reminder node propagated to temporal mesh." });
        setIsDialogOpen(true);
      }
    } finally {
      setIsProcessing(null);
      setIsDialogOpen(false);
    }
  };

  const handleComplete = async (id: string) => {
    setIsProcessing(id);
    try {
      const res = await completeReminderInstance(id);
      if (res.success) toast({ title: "Node Handled", description: "Registry status updated." });
    } finally {
      setIsProcessing(null);
    }
  };

  const handleSnooze = async (id: string, mins: number) => {
    setIsProcessing(id);
    try {
      const res = await snoozeReminder(id, mins);
      if (res.success) toast({ title: "Node Isolated", description: `Snoozed for ${mins} minutes.` });
    } finally {
      setIsProcessing(null);
    }
  };

  const adminTimestamp = (dateStr: any) => {
    if (!dateStr) return null;
    return new Date(dateStr);
  };

  return (
    <div className="space-y-12 pb-32">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            Reminders & Alerts
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-w-xl">
            Orchestrate clinical temporal dispatches and planetary recurrence rules.
          </p>
        </div>
        <Button onClick={() => setIsDialogOpen(true)} className="gap-2 h-14 px-10 rounded-[2rem] shadow-2xl shadow-primary/30">
          <Plus className="w-5 h-5" /> Initialize Reminder
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
           <TabsList className="bg-secondary/30 p-1.5 rounded-2xl border border-border/50 backdrop-blur-sm h-auto">
             <TabsTrigger value="pending" className="px-8 py-3 rounded-xl font-bold">Active Mesh</TabsTrigger>
             <TabsTrigger value="completed" className="px-8 py-3 rounded-xl font-bold">Stabilized Ledger</TabsTrigger>
           </TabsList>
           <div className="relative w-full lg:max-w-md">
             <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
             <Input placeholder="Query Temporal Registry..." className="pl-12 h-12" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
           </div>
        </div>

        <TabsContent value={activeTab} className="animate-fade-in-up">
           {loading ? (
             <div className="flex justify-center p-24"><Loader2 className="w-12 h-12 text-primary animate-spin" /></div>
           ) : filteredReminders.length === 0 ? (
             <EmptyState icon={Bell} title="Registry Quiescent" description="No active reminder nodes resolved in the temporal mesh." />
           ) : (
             <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
               {filteredReminders.map((rem) => (
                 <Card key={rem.id} className={cn(
                   "border-none glass-card group hover:scale-[1.01] transition-all duration-500 overflow-hidden",
                   rem.status === 'SNOOZED' && "opacity-80 grayscale-[0.5]"
                 )}>
                    <CardHeader className="p-10 pb-6 flex flex-row items-start justify-between">
                       <div className="space-y-2 flex-1">
                          <div className="flex items-center gap-3">
                             <p className="text-[10px] font-black text-primary uppercase tracking-[0.2em]">{rem.displayId}</p>
                             {rem.type === 'RECURRING' && <Badge variant="outline" className="bg-primary/5 text-primary border-primary/10 text-[7px]"><RotateCcw className="w-2.5 h-2.5 mr-1" /> RECURRING</Badge>}
                          </div>
                          <CardTitle className="text-2xl font-black tracking-tight leading-tight group-hover:text-primary transition-colors">{rem.title}</CardTitle>
                       </div>
                       <StatusIndicator status={rem.status === 'COMPLETED' ? 'success' : rem.status === 'SNOOZED' ? 'warning' : 'pending'} label={rem.status} />
                    </CardHeader>
                    <CardContent className="p-10 pt-0 space-y-8">
                       <p className="text-sm font-medium text-muted-foreground leading-relaxed line-clamp-2">{rem.description}</p>
                       
                       <div className="grid grid-cols-2 gap-8">
                          <div className="space-y-1.5">
                             <p className="text-[10px] font-black uppercase text-muted-foreground">Scheduled Terminal</p>
                             <div className="flex items-center gap-2 font-bold text-sm">
                                <Clock className="w-4 h-4 text-primary" /> {rem.nextOccurrence ? format(rem.nextOccurrence.toDate(), 'MMM dd, HH:mm') : 'N/A'}
                             </div>
                          </div>
                          <div className="space-y-1.5">
                             <p className="text-[10px] font-black uppercase text-muted-foreground">Propagation Mesh</p>
                             <div className="flex items-center gap-2">
                                {rem.channels.includes('IN_APP') && <Bell className="w-3.5 h-3.5 text-primary" />}
                                {rem.channels.includes('EMAIL') && <Mail className="w-3.5 h-3.5 text-accent" />}
                                {rem.channels.includes('SMS') && <Smartphone className="w-3.5 h-3.5 text-orange-500" />}
                             </div>
                          </div>
                       </div>

                       <div className="pt-8 border-t border-border/20 flex flex-col sm:flex-row items-center justify-between gap-6">
                          <div className="flex gap-2 w-full sm:w-auto">
                             <Button onClick={() => handleComplete(rem.id)} disabled={isProcessing === rem.id} className="flex-1 sm:flex-none h-11 px-8 rounded-xl gap-2 font-black uppercase text-[10px] tracking-widest shadow-xl bg-primary">
                                {isProcessing === rem.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                                Complete
                             </Button>
                             <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                   <Button variant="outline" className="h-11 px-4 rounded-xl border-border/50"><Timer className="w-4 h-4" /></Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent className="w-48 glass-card p-2 rounded-2xl">
                                   <DropdownMenuLabel className="text-[9px] font-black uppercase px-4 py-2">Snooze Protocol</DropdownMenuLabel>
                                   {[15, 60, 240, 1440].map(m => (
                                     <DropdownMenuItem key={m} onClick={() => handleSnooze(rem.id, m)} className="rounded-xl px-4 py-2 font-bold text-xs">
                                        {m >= 60 ? `${m/60} Hour${m > 60 ? 's' : ''}` : `${m} Minutes`}
                                     </DropdownMenuItem>
                                   ))}
                                </DropdownMenuContent>
                             </DropdownMenu>
                          </div>
                          <div className="flex gap-2">
                             <Button variant="ghost" size="icon" className="h-11 w-11 rounded-xl border border-border/50"><Edit3 className="w-4 h-4" /></Button>
                             <Button variant="ghost" size="icon" onClick={() => purgeReminderNode(rem.id, 'SERIES')} className="h-11 w-11 rounded-xl border border-border/50 text-destructive"><Trash2 className="w-4 h-4" /></Button>
                          </div>
                       </div>
                    </CardContent>
                 </Card>
               ))}
             </div>
           )}
        </TabsContent>
      </Tabs>

      {/* Initiation Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="glass-card border-none max-w-2xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4">
             <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 mx-auto">
                <Bell className="w-10 h-10 text-primary" />
             </div>
             <DialogTitle className="text-3xl font-black tracking-tight text-center">Node Initiation</DialogTitle>
             <DialogDescription className="text-lg font-medium text-center">Orchestrate a new temporal reminder node within the ecosystem.</DialogDescription>
          </DialogHeader>

          <div className="py-6 space-y-6 max-h-[60vh] overflow-y-auto custom-scrollbar pr-4">
             <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Mission Identifier (Title)</label>
                <Input placeholder="e.g. Monthly Capital Synchronization" value={form.title} onChange={e => setForm({...form, title: e.target.value})} className="h-12 text-lg font-bold" />
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Terminal Window (Scheduled Time)</label>
                   <Input type="datetime-local" value={form.scheduledTime} onChange={e => setForm({...form, scheduledTime: e.target.value})} className="h-12 rounded-2xl" />
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Temporal Type</label>
                   <Select value={form.type} onValueChange={(v: any) => setForm({...form, type: v})}>
                      <SelectTrigger className="rounded-2xl h-12">
                         <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="rounded-2xl">
                         <SelectItem value="ONE_TIME">ONE-TIME HANDSHAKE</SelectItem>
                         <SelectItem value="RECURRING">RECURRING SERIES</SelectItem>
                      </SelectContent>
                   </Select>
                </div>
             </div>

             {form.type === 'RECURRING' && (
               <div className="p-6 bg-secondary/5 rounded-3xl border border-border/50 space-y-6 animate-fade-in-up">
                  <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary">Recurrence Logic</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                     <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest opacity-60">Frequency</label>
                        <Select value={form.recurrence?.frequency} onValueChange={(v: any) => setForm({...form, recurrence: { ...form.recurrence!, frequency: v }})}>
                           <SelectTrigger><SelectValue /></SelectTrigger>
                           <SelectContent>
                              <SelectItem value="DAILY">DAILY</SelectItem>
                              <SelectItem value="WEEKLY">WEEKLY</SelectItem>
                              <SelectItem value="MONTHLY">MONTHLY</SelectItem>
                              <SelectItem value="YEARLY">YEARLY</SelectItem>
                           </SelectContent>
                        </Select>
                     </div>
                     <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest opacity-60">Interval Factor</label>
                        <Input type="number" min="1" value={form.recurrence?.interval} onChange={e => setForm({...form, recurrence: { ...form.recurrence!, interval: parseInt(e.target.value) }})} />
                     </div>
                  </div>
               </div>
             )}

             <div className="space-y-4">
                <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Propagation Mesh (Channels)</label>
                <div className="flex flex-wrap gap-4">
                   {[
                     { id: 'IN_APP', label: 'In-App', icon: Bell },
                     { id: 'EMAIL', label: 'Email Node', icon: Mail },
                     { id: 'SMS', label: 'SMS Handshake', icon: Smartphone },
                   ].map(ch => (
                     <div key={ch.id} className={cn(
                       "flex items-center gap-3 p-4 rounded-2xl border transition-all cursor-pointer",
                       form.channels?.includes(ch.id as any) ? "bg-primary/5 border-primary" : "bg-secondary/5 border-transparent hover:bg-secondary/10"
                     )} onClick={() => {
                        const current = form.channels || [];
                        const updated = current.includes(ch.id as any) ? current.filter(c => c !== ch.id) : [...current, ch.id as any];
                        setForm({...form, channels: updated});
                     }}>
                        <ch.icon className={cn("w-4 h-4", form.channels?.includes(ch.id as any) ? "text-primary" : "text-muted-foreground")} />
                        <span className="text-[10px] font-black uppercase tracking-widest">{ch.label}</span>
                     </div>
                   ))}
                </div>
             </div>

             <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Mission Narrative (Description)</label>
                <Textarea placeholder="Define the operational objective..." value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="min-h-[100px] rounded-[2rem]" />
             </div>
          </div>

          <DialogFooter className="pt-8 border-t border-border/20">
             <Button variant="ghost" onClick={() => setIsDialogOpen(false)} disabled={isProcessing !== null}>Abort Mission</Button>
             <Button onClick={handleSave} disabled={isProcessing !== null || !form.title} className="px-12 shadow-2xl h-14 rounded-2xl font-black uppercase text-xs tracking-widest">
                {isProcessing === 'save' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <ShieldCheck className="w-4 h-4 mr-2" />}
                Stabilize Node
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Simple dropdown menu for snooze
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
