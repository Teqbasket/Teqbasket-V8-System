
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
  X,
  Users,
  Briefcase,
  Lock,
  Globe,
  Eye,
  EyeOff,
  RefreshCcw as SyncIcon,
  TriangleAlert,
  ArrowRight,
  ListTodo
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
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
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useQueryMesh } from '@/hooks/use-db-client';
import { useUser } from '@/hooks/use-user';
import { usePermissions } from '@/hooks/use-permissions';
import { useToast } from '@/hooks/use-toast';
import { 
  stabilizeReminderNode, 
  completeReminderInstance, 
  snoozeReminder, 
  purgeReminderNode, 
  processDueReminders 
} from '@/app/actions/reminder-management';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { 
  format, 
  isAfter, 
  isBefore, 
  addMinutes, 
  isToday, 
  addDays, 
  startOfDay, 
  endOfDay, 
  isWithinInterval 
} from 'date-fns';
import { cn } from '@/lib/utils';
import { EmptyState } from '@/components/shared/empty-state';
import type { Reminder, RecurrenceFrequency, NotificationChannel } from '@/types/domain';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { where } from 'firebase/firestore';

const FREQUENCIES: { id: RecurrenceFrequency; label: string }[] = [
  { id: 'DAILY', label: 'Every Day' },
  { id: 'WEEKLY', label: 'Every Week' },
  { id: 'MONTHLY', label: 'Every Month' },
  { id: 'YEARLY', label: 'Every Year' },
  { id: 'CUSTOM', label: 'Custom Protocol' },
];

const DAYS_OF_WEEK = [
  { id: 1, label: 'M' },
  { id: 2, label: 'T' },
  { id: 3, label: 'W' },
  { id: 4, label: 'T' },
  { id: 5, label: 'F' },
  { id: 6, label: 'S' },
  { id: 0, label: 'S' },
];

export default function ReminderControlCenter() {
  const [activeTab, setActiveTab] = useState('pending');
  const [searchQuery, setSearchQuery] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  
  const { user } = useUser();
  const { profile, isLoaded: permissionsLoaded } = usePermissions();
  const { toast } = useToast();

  const isStaffMember = profile?.roles?.some((r: string) => r !== 'CLIENT');

  // --- IDENTITY-BOUND QUERY CONSTRAINTS ---
  const reminderConstraints = useMemo(() => {
    if (!user || !permissionsLoaded) return [where('isDeleted', '==', true)]; // Safe block
    if (isStaffMember) return []; // Staff can query all
    
    // Clients only see reminders where they are assigned participants
    return [where('participants', 'array-contains', user.uid)];
  }, [user, isStaffMember, permissionsLoaded]);

  const { data: reminders, loading } = useQueryMesh<Reminder>(
    'reminders', 
    reminderConstraints, 
    50, 
    !!user && permissionsLoaded
  );
  
  const { data: staff } = useQueryMesh<any>('staff_members', [where('isDeleted', '==', false)], 50, isStaffMember);
  const { data: clients } = useQueryMesh<any>('clients', [where('isDeleted', '==', false)]);
  const { data: projects } = useQueryMesh<any>('projects', [where('isDeleted', '==', false)]);

  const [form, setForm] = useState<Partial<Reminder>>({
    title: '',
    description: '',
    scheduledTime: format(new Date(), "yyyy-MM-dd'T'HH:mm"),
    type: 'ONE_TIME',
    recurrence: { frequency: 'DAILY', interval: 1, daysOfWeek: [] },
    channels: ['IN_APP'],
    participants: [],
    clientId: '',
    projectId: '',
    visibility: 'INTERNAL'
  });

  const categorizedReminders = useMemo(() => {
    const now = new Date();
    const weekFromNow = endOfDay(addDays(now, 7));

    const activeList = reminders.filter(r => 
      (activeTab === 'pending' ? (r.status === 'PENDING' || r.status === 'SNOOZED') : r.status === 'COMPLETED') &&
      (!searchQuery || r.title.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    if (activeTab === 'completed') return { completed: activeList };

    return {
      overdue: activeList.filter(r => r.nextOccurrence && isBefore(r.nextOccurrence.toDate(), now)),
      today: activeList.filter(r => r.nextOccurrence && isToday(r.nextOccurrence.toDate())),
      next7Days: activeList.filter(r => 
        r.nextOccurrence && 
        isAfter(r.nextOccurrence.toDate(), endOfDay(now)) && 
        isBefore(r.nextOccurrence.toDate(), weekFromNow)
      ),
      upcoming: activeList.filter(r => r.nextOccurrence && isAfter(r.nextOccurrence.toDate(), weekFromNow))
    };
  }, [reminders, activeTab, searchQuery]);

  const handleSyncMesh = async () => {
    if (!user) return;
    setIsSyncing(true);
    try {
      const result = await processDueReminders(user.uid);
      if (result.success) {
        toast({ title: "Dispatch Mesh Synchronized", description: `${result.processedCount} due reminders propagated.` });
      }
    } finally {
      setIsSyncing(false);
    }
  };

  const handleSave = async () => {
    if (!user) return;
    setIsProcessing('save');
    try {
      const result = await stabilizeReminderNode(form);
      if (result.success) {
        toast({ title: "Node Synchronized", description: "Reminder node propagated to temporal mesh." });
        setIsDialogOpen(false);
        setForm({
          title: '', description: '', scheduledTime: format(new Date(), "yyyy-MM-dd'T'HH:mm"),
          type: 'ONE_TIME', recurrence: { frequency: 'DAILY', interval: 1, daysOfWeek: [] },
          channels: ['IN_APP'], participants: [], clientId: '', projectId: '', visibility: 'INTERNAL'
        });
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handleComplete = async (id: string) => {
    setIsProcessing(id);
    try {
      const res = await completeReminderInstance(id);
      if (res.success) toast({ title: "Node Handled" });
    } finally {
      setIsProcessing(null);
    }
  };

  const handleSnooze = async (id: string, mins: number) => {
    setIsProcessing(id);
    try {
      const res = await snoozeReminder(id, mins);
      if (res.success) toast({ title: "Node Isolated", description: `Snoozed for ${mins}m.` });
    } finally {
      setIsProcessing(null);
    }
  };

  const toggleDay = (dayId: number) => {
    const current = form.recurrence?.daysOfWeek || [];
    const updated = current.includes(dayId) ? current.filter(d => d !== dayId) : [...current, dayId];
    setForm({ ...form, recurrence: { ...form.recurrence!, daysOfWeek: updated } });
  };

  const ReminderItem = ({ rem }: { rem: Reminder }) => (
    <Card key={rem.id} className={cn(
      "border-none glass-card group hover:scale-[1.01] transition-all duration-500 overflow-hidden",
      rem.status === 'SNOOZED' && "opacity-80 grayscale-[0.5]"
    )}>
       <CardHeader className="p-6 pb-4 flex flex-row items-start justify-between">
          <div className="space-y-1.5 flex-1 min-w-0">
             <div className="flex items-center gap-2 mb-1">
                <p className="text-[9px] font-black text-primary uppercase tracking-[0.2em]">{rem.displayId}</p>
                {rem.type === 'RECURRING' && <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20 text-[7px] h-4"><RotateCcw className="w-2 h-2 mr-1" /> RECURRING</Badge>}
             </div>
             <CardTitle className="text-lg font-black tracking-tight group-hover:text-primary transition-colors truncate">{rem.title}</CardTitle>
          </div>
          <StatusIndicator status={rem.status === 'COMPLETED' ? 'success' : rem.status === 'SNOOZED' ? 'warning' : 'pending'} label={rem.status} />
       </CardHeader>
       <CardContent className="p-6 pt-0 space-y-6">
          <p className="text-xs font-medium text-muted-foreground leading-relaxed line-clamp-2">{rem.description}</p>
          
          <div className="grid grid-cols-2 gap-4">
             <div className="space-y-1">
                <p className="text-[8px] font-black uppercase text-muted-foreground tracking-widest">Scheduled Terminal</p>
                <div className="flex items-center gap-2 font-bold text-[10px]">
                   <Clock className="w-3 h-3 text-primary" /> {rem.nextOccurrence ? format(rem.nextOccurrence.toDate(), 'MMM dd, HH:mm') : 'N/A'}
                </div>
             </div>
             <div className="space-y-1">
                <p className="text-[8px] font-black uppercase text-muted-foreground tracking-widest">Propagation Mesh</p>
                <div className="flex items-center gap-2">
                   {rem.channels?.includes('IN_APP') && <Bell className="w-3 h-3 text-primary" />}
                   {rem.channels?.includes('EMAIL') && <Mail className="w-3 h-3 text-accent" />}
                   {rem.channels?.includes('SMS') && <Smartphone className="w-3 h-3 text-orange-500" />}
                </div>
             </div>
          </div>

          <div className="pt-4 border-t border-border/20 flex items-center justify-between gap-4">
             <div className="flex gap-1.5 flex-1">
                <Button onClick={() => handleComplete(rem.id)} disabled={isProcessing === rem.id} className="flex-1 h-9 rounded-xl gap-2 font-black uppercase text-[8px] tracking-widest shadow-lg bg-primary">
                   {isProcessing === rem.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <CheckCircle2 className="w-3 h-3" />}
                   Complete
                </Button>
                <DropdownMenu>
                   <DropdownMenuTrigger asChild>
                      <Button variant="outline" className="h-9 px-3 rounded-xl border-border/50"><Timer className="w-3 h-3" /></Button>
                   </DropdownMenuTrigger>
                   <DropdownMenuContent className="w-48 glass-card p-2 rounded-2xl">
                      <DropdownMenuLabel className="text-[8px] font-black uppercase px-4 py-2">Snooze Protocol</DropdownMenuLabel>
                      {[15, 60, 240, 1440].map(m => (
                        <DropdownMenuItem key={m} onClick={() => handleSnooze(rem.id, m)} className="rounded-xl px-4 py-2 font-bold text-[10px]">
                           {m >= 60 ? `${m/60} Hour${m > 60 ? 's' : ''}` : `${m} Minutes`}
                        </DropdownMenuItem>
                      ))}
                   </DropdownMenuContent>
                </DropdownMenu>
             </div>
             <div className="flex gap-1">
                <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl border border-border/50"><Edit3 className="w-3.5 h-3.5" /></Button>
                <Button variant="ghost" size="icon" onClick={() => purgeReminderNode(rem.id, 'SERIES')} className="h-9 w-9 rounded-xl border border-border/50 text-destructive"><Trash2 className="w-3.5 h-3.5" /></Button>
             </div>
          </div>
       </CardContent>
    </Card>
  );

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
        <div className="flex gap-4">
          <Button variant="outline" onClick={handleSyncMesh} disabled={isSyncing} className="gap-2 h-14 px-6 rounded-2xl border-primary/20 text-primary">
            {isSyncing ? <Loader2 className="w-4 h-4 animate-spin text-primary" /> : <SyncIcon className="w-4 h-4" />}
            Sync Dispatch Mesh
          </Button>
          <Button onClick={() => setIsDialogOpen(true)} className="gap-2 h-14 px-10 rounded-[2rem] shadow-2xl shadow-primary/30">
            <Plus className="w-5 h-5" /> Initialize Reminder
          </Button>
        </div>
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

        <TabsContent value="pending" className="animate-fade-in-up space-y-12">
           {loading ? (
             <div className="flex justify-center p-24"><Loader2 className="w-12 h-12 text-primary animate-spin" /></div>
           ) : (
             <div className="space-y-12">
               {/* OVERDUE SECTION */}
               {categorizedReminders.overdue && categorizedReminders.overdue.length > 0 && (
                 <div className="space-y-6">
                    <div className="flex items-center gap-3">
                       <TriangleAlert className="w-5 h-5 text-destructive animate-pulse" />
                       <h3 className="text-xl font-black uppercase tracking-tighter text-destructive">Critical Adjacency (Overdue)</h3>
                       <Badge variant="destructive" className="rounded-full h-5 px-2">{categorizedReminders.overdue.length}</Badge>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                       {categorizedReminders.overdue.map(rem => <ReminderItem key={rem.id} rem={rem} />)}
                    </div>
                 </div>
               )}

               {/* TODAY SECTION */}
               <div className="space-y-6">
                  <div className="flex items-center gap-3">
                     <Target className="w-5 h-5 text-primary" />
                     <h3 className="text-xl font-black uppercase tracking-tighter">Today's Mission</h3>
                     <Badge variant="outline" className="rounded-full h-5 px-2">{categorizedReminders.today?.length || 0}</Badge>
                  </div>
                  {categorizedReminders.today && categorizedReminders.today.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                       {categorizedReminders.today.map(rem => <ReminderItem key={rem.id} rem={rem} />)}
                    </div>
                  ) : (
                    <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest italic ml-8 opacity-40">No immediate nodes for current cycle.</p>
                  )}
               </div>

               {/* NEXT 7 DAYS SECTION */}
               <div className="space-y-6">
                  <div className="flex items-center gap-3">
                     <Calendar className="w-5 h-5 text-accent" />
                     <h3 className="text-xl font-black uppercase tracking-tighter">Next 7 Cycles</h3>
                     <Badge variant="outline" className="rounded-full h-5 px-2 font-mono">{categorizedReminders.next7Days?.length || 0}</Badge>
                  </div>
                  {categorizedReminders.next7Days && categorizedReminders.next7Days.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                       {categorizedReminders.next7Days.map(rem => <ReminderItem key={rem.id} rem={rem} />)}
                    </div>
                  ) : (
                    <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest italic ml-8 opacity-40">Weekly horizon clear.</p>
                  )}
               </div>

               {/* UPCOMING EVENTS SECTION */}
               <div className="space-y-6">
                  <div className="flex items-center gap-3">
                     <Layers className="w-5 h-5 text-muted-foreground" />
                     <h3 className="text-xl font-black uppercase tracking-tighter">Strategic Upcoming</h3>
                     <Badge variant="outline" className="rounded-full h-5 px-2 font-mono opacity-50">{categorizedReminders.upcoming?.length || 0}</Badge>
                  </div>
                  {categorizedReminders.upcoming && categorizedReminders.upcoming.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                       {categorizedReminders.upcoming.map(rem => <ReminderItem key={rem.id} rem={rem} />)}
                    </div>
                  ) : (
                    <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest italic ml-8 opacity-40">No long-term dispatches planned.</p>
                  )}
               </div>

               {Object.values(categorizedReminders).every(arr => !arr || arr.length === 0) && (
                 <EmptyState icon={Bell} title="Registry Quiescent" description="No active reminder nodes resolved in the temporal mesh." />
               )}
             </div>
           )}
        </TabsContent>

        <TabsContent value="completed" className="animate-fade-in-up">
           {categorizedReminders.completed && categorizedReminders.completed.length > 0 ? (
             <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
               {categorizedReminders.completed.map(rem => <ReminderItem key={rem.id} rem={rem} />)}
             </div>
           ) : (
             <EmptyState icon={Archive} title="Archive Quiescent" description="No stabilized reminder nodes detected in the mission archive." />
           )}
        </TabsContent>
      </Tabs>

      {/* Initiation Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="glass-card border-none max-w-4xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4">
             <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 mx-auto">
                <Bell className="w-10 h-10 text-primary" />
             </div>
             <DialogTitle className="text-3xl font-black tracking-tight text-center">Node Initiation</DialogTitle>
             <DialogDescription className="text-lg font-medium text-center">Orchestrate a new high-fidelity reminder node within the APN mesh.</DialogDescription>
          </DialogHeader>

          <div className="py-6 space-y-8 max-h-[60vh] overflow-y-auto custom-scrollbar pr-4">
             <div className="space-y-6">
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Mission Identifier (Title)</Label>
                   <Input placeholder="e.g. Monthly Capital Synchronization" value={form.title} onChange={e => setForm({...form, title: e.target.value})} className="h-12 text-lg font-bold" />
                </div>
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Objective Narrative (Description)</Label>
                   <Textarea placeholder="Define the operational goal..." value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="min-h-[80px] rounded-2xl" />
                </div>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Terminal Window (Scheduled Time)</Label>
                   <Input type="datetime-local" value={form.scheduledTime} onChange={e => setForm({...form, scheduledTime: e.target.value})} className="h-12 rounded-2xl" />
                </div>
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Temporal Type</Label>
                   <Select value={form.type} onValueChange={(v: any) => setForm({...form, type: v})}>
                      <SelectTrigger className="rounded-2xl h-12"><SelectValue /></SelectTrigger>
                      <SelectContent className="rounded-2xl">
                         <SelectItem value="ONE_TIME">ONE-TIME HANDSHAKE</SelectItem>
                         <SelectItem value="RECURRING">RECURRING SERIES</SelectItem>
                      </SelectContent>
                   </Select>
                </div>
             </div>

             {form.type === 'RECURRING' && (
               <div className="p-8 bg-primary/5 rounded-[2rem] border border-primary/10 space-y-8 animate-fade-in-up">
                  <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary">Recurrence Mesh Protocol</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                     <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Frequency Cycle</Label>
                        <Select value={form.recurrence?.frequency} onValueChange={(v: RecurrenceFrequency) => setForm({...form, recurrence: { ...form.recurrence!, frequency: v }})}>
                           <SelectTrigger className="h-11 rounded-xl"><SelectValue /></SelectTrigger>
                           <SelectContent className="rounded-xl">
                              {FREQUENCIES.map(f => <SelectItem key={f.id} value={f.id}>{f.label}</SelectItem>)}
                           </SelectContent>
                        </Select>
                     </div>
                     <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Cycle Interval</Label>
                        <Input type="number" min={1} value={form.recurrence?.interval} onChange={e => setForm({...form, recurrence: { ...form.recurrence!, interval: parseInt(e.target.value) || 1 }})} className="h-11 rounded-xl" />
                     </div>
                  </div>

                  {(form.recurrence?.frequency === 'WEEKLY' || form.recurrence?.frequency === 'CUSTOM') && (
                    <div className="space-y-3">
                       <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Target Workdays</Label>
                       <div className="flex gap-2">
                          {DAYS_OF_WEEK.map(day => (
                            <button
                              key={day.id}
                              type="button"
                              onClick={() => toggleDay(day.id)}
                              className={cn(
                                "h-10 w-10 rounded-xl border-2 transition-all font-black text-xs",
                                form.recurrence?.daysOfWeek?.includes(day.id) ? "bg-primary border-primary text-white shadow-lg" : "bg-background border-border/50 text-muted-foreground hover:border-primary/30"
                              )}
                            >
                              {day.label}
                            </button>
                          ))}
                       </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Series Terminus (End Date)</Label>
                      <Input type="date" value={form.recurrence?.endDate ? format(form.recurrence.endDate instanceof Date ? form.recurrence.endDate : form.recurrence.endDate.toDate(), 'yyyy-MM-dd') : ''} onChange={e => setForm({...form, recurrence: { ...form.recurrence!, endDate: e.target.value ? new Date(e.target.value) : undefined }})} className="h-11 rounded-xl" />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Occurrence Quota (Max Count)</Label>
                      <Input type="number" placeholder="No Limit" value={form.recurrence?.count || ''} onChange={e => setForm({...form, recurrence: { ...form.recurrence!, count: e.target.value ? parseInt(e.target.value) : undefined }})} className="h-11 rounded-xl" />
                    </div>
                  </div>
               </div>
             )}

             {/* Mission Link Mesh */}
             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Entity Hub (Client)</Label>
                   <Select value={form.clientId} onValueChange={v => setForm({...form, clientId: v, projectId: ''})}>
                      <SelectTrigger className="rounded-2xl h-12"><SelectValue placeholder="Select Client" /></SelectTrigger>
                      <SelectContent className="rounded-2xl">
                         <SelectItem value="NONE">No Client Node</SelectItem>
                         {clients.map((c: any) => <SelectItem key={c.id} value={c.id}>{c.company}</SelectItem>)}
                      </SelectContent>
                   </Select>
                </div>
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Production Link (Project)</Label>
                   <Select value={form.projectId} onValueChange={v => setForm({...form, projectId: v})}>
                      <SelectTrigger className="rounded-2xl h-12"><SelectValue placeholder="Select Project" /></SelectTrigger>
                      <SelectContent className="rounded-2xl">
                         <SelectItem value="NONE">No Project Link</SelectItem>
                         {projects.filter((p: any) => p.clientId === form.clientId).map((p: any) => <SelectItem key={p.id} value={p.id}>{p.title}</SelectItem>)}
                      </SelectContent>
                   </Select>
                </div>
             </div>

             {/* Participant Mesh */}
             <div className="space-y-4">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1 flex items-center gap-2">
                   <Users className="w-3.5 h-3.5" /> Personnel Mesh (Participants)
                </Label>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                   {staff.map((member: any) => (
                     <div 
                      key={member.uid} 
                      onClick={() => {
                        const current = form.participants || [];
                        const updated = current.includes(member.uid) ? current.filter(id => id !== member.uid) : [...current, member.uid];
                        setForm({...form, participants: updated});
                      }}
                      className={cn(
                        "flex items-center gap-3 p-3 rounded-2xl border transition-all cursor-pointer group",
                        form.participants?.includes(member.uid) ? "bg-primary/5 border-primary" : "bg-secondary/5 border-transparent hover:bg-secondary/10"
                      )}
                     >
                        <Avatar className="h-8 w-8 border border-primary/10">
                           <AvatarFallback className="text-[8px] font-black">{member.name?.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <span className="text-[10px] font-bold truncate flex-1">{member.name}</span>
                        {form.participants?.includes(member.uid) && <CheckCircle2 className="w-3 h-3 text-primary" />}
                     </div>
                   ))}
                </div>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-8 border-t border-border/20 pt-8">
                <div className="space-y-4">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Visibility Protocol</Label>
                   <div className="flex items-center gap-4 bg-secondary/5 p-4 rounded-2xl border border-border/50">
                      <div className={cn("p-2 rounded-lg", form.visibility === 'PUBLIC' ? "bg-accent/10 text-accent" : "bg-primary/10 text-primary")}>
                         {form.visibility === 'PUBLIC' ? <Globe className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                      </div>
                      <div className="flex-1">
                         <p className="text-[10px] font-black uppercase tracking-widest">{form.visibility}</p>
                         <p className="text-[8px] font-medium text-muted-foreground uppercase">{form.visibility === 'PUBLIC' ? 'Client Node Visible' : 'Internal Personnel Only'}</p>
                      </div>
                      <Switch 
                        checked={form.visibility === 'PUBLIC'} 
                        onCheckedChange={(c) => setForm({...form, visibility: c ? 'PUBLIC' : 'INTERNAL'})}
                      />
                   </div>
                </div>
                <div className="space-y-4">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Propagation Mesh</Label>
                   <div className="flex gap-2">
                      {[
                        { id: 'IN_APP', label: 'App', icon: Bell },
                        { id: 'EMAIL', label: 'Mail', icon: Mail },
                        { id: 'SMS', label: 'SMS', icon: Smartphone },
                      ].map(ch => (
                        <button 
                          key={ch.id} 
                          type="button"
                          onClick={() => {
                            const current = form.channels || [];
                            const updated = current.includes(ch.id as any) ? current.filter(c => c !== ch.id) : [...current, ch.id as any];
                            setForm({...form, channels: updated});
                          }}
                          className={cn(
                            "flex-1 flex flex-col items-center justify-center p-3 rounded-2xl border transition-all gap-1.5",
                            form.channels?.includes(ch.id as any) ? "bg-primary/5 border-primary text-primary" : "bg-secondary/5 border-transparent text-muted-foreground hover:bg-secondary/10"
                          )}
                        >
                           <ch.icon className="w-4 h-4" />
                           <span className="text-[8px] font-black uppercase tracking-widest">{ch.label}</span>
                        </button>
                      ))}
                   </div>
                </div>
             </div>
          </div>

          <DialogFooter className="pt-8 border-t border-border/20">
             <Button variant="ghost" onClick={() => setIsDialogOpen(false)} disabled={isProcessing !== null}>Abort Mission</Button>
             <Button onClick={handleSave} disabled={isProcessing !== null || !form.title} className="px-16 shadow-2xl h-14 rounded-2xl font-black uppercase text-xs tracking-[0.1em]">
                {isProcessing === 'save' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <ShieldCheck className="w-4 h-4 mr-2" />}
                Stabilize Node
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
