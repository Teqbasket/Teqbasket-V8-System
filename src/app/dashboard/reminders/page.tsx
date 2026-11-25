'use client';

import React, { useState, useMemo, useEffect } from 'react';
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
  RotateCcw,
  Mail,
  Smartphone,
  Info,
  ChevronRight,
  Target,
  Layers,
  Archive,
  X,
  RefreshCcw as SyncIcon,
  TriangleAlert,
  Save,
  Users,
  Monitor,
  FileText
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
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useQueryMesh, useFetchMesh } from '@/hooks/use-db-client';
import { useUser } from '@/hooks/use-user';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { useToast } from '@/hooks/use-toast';
import { 
  stabilizeReminderNode, 
  completeReminderInstance, 
  snoozeReminder, 
  purgeReminderNode, 
  processDueReminders,
  initializeRenewalReminders
} from '@/app/actions/reminder-management';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { 
  format, 
  isAfter, 
  isBefore, 
  isToday, 
  addDays, 
  startOfDay, 
  endOfDay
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

/**
 * APN Reminder Control Center - HYDRATION STABILIZED v2.9
 * Forensic synchronization for temporal nodes.
 */

const FREQUENCIES: { id: RecurrenceFrequency; label: string }[] = [
  { id: 'DAILY', label: 'Every Day' },
  { id: 'WEEKLY', label: 'Every Week' },
  { id: 'MONTHLY', label: 'Every Month' },
  { id: 'YEARLY', label: 'Every Year' },
  { id: 'CUSTOM', label: 'Custom Schedule' },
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
  const { user } = useUser();
  const { profile, hasPermission, isLoaded: permissionsLoaded } = usePermissions();
  const { toast } = useToast();
  
  const [hasMounted, setHasMounted] = useState(false);
  const [activeTab, setActiveTab] = useState('pending');
  const [searchQuery, setSearchQuery] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);

  // Form State initialized to null/static to avoid mismatch
  const [form, setForm] = useState<Partial<Reminder & { protocol?: string }>>({
    title: '',
    description: '',
    scheduledTime: '',
    type: 'ONE_TIME',
    protocol: 'CUSTOM',
    recurrence: { frequency: 'DAILY', interval: 1, daysOfWeek: [] },
    channels: ['IN_APP'],
    participants: [],
    clientId: 'NONE',
    projectId: 'NONE',
    visibility: 'INTERNAL'
  });

  useEffect(() => {
    setHasMounted(true);
    setForm(prev => ({
      ...prev,
      scheduledTime: format(new Date(), "yyyy-MM-dd'T'HH:mm")
    }));
  }, []);

  const reminderConstraints = useMemo(() => {
    if (!user || !permissionsLoaded || !profile || !hasMounted) return [where('isDeleted', '==', true)];
    if (isStaffMember) return [where('isDeleted', '==', false)];
    return [where('participants', 'array-contains', user.uid), where('isDeleted', '==', false)];
  }, [user?.uid, isStaffMember, profile, permissionsLoaded, hasMounted]);

  const { data: reminders, loading } = useQueryMesh<Reminder>(
    'reminders', 
    reminderConstraints, 
    100, 
    !!user && permissionsLoaded && !!profile && hasMounted
  );
  
  const isStaffMember = permissionsLoaded && profile?.roles?.some((r: string) => r !== 'CLIENT');
  const isClient = profile?.roles?.includes('CLIENT');
  
  const { data: staff } = useFetchMesh<any>('staff_members', [where('isDeleted', '==', false)], 50, isStaffMember && hasMounted);
  
  const clientConstraints = useMemo(() => {
    if (!user || !permissionsLoaded || !profile || !hasMounted) return [where('isDeleted', '==', true)];
    if (isClient) return [where('clientId', '==', user.uid), where('isDeleted', '==', false)];
    if (!isStaffMember) return [where('isDeleted', '==', true)];
    return [where('isDeleted', '==', false)];
  }, [isClient, isStaffMember, user?.uid, profile, permissionsLoaded, hasMounted]);

  const { data: clients } = useFetchMesh<any>('clients', clientConstraints, 50, permissionsLoaded && isStaffMember && hasMounted);
  const { data: projects } = useFetchMesh<any>('projects', clientConstraints, 50, permissionsLoaded && !!profile && hasMounted);

  const categorizedReminders = useMemo(() => {
    if (!hasMounted) return { overdue: [], today: [], next7Days: [], upcoming: [], completed: [] };

    const now = new Date();
    const weekFromNow = endOfDay(addDays(now, 7));

    const activeList = reminders.filter(r => 
      (activeTab === 'pending' ? (r.status === 'PENDING' || r.status === 'SNOOZED') : r.status === 'COMPLETED') &&
      (!searchQuery || r.title.toLowerCase().includes(searchQuery.toLowerCase()))
    ).sort((a, b) => {
      const ta = a.nextOccurrence?.toDate ? a.nextOccurrence.toDate().getTime() : (a.nextOccurrence ? new Date(a.nextOccurrence).getTime() : 0);
      const tb = b.nextOccurrence?.toDate ? b.nextOccurrence.toDate().getTime() : (b.nextOccurrence ? new Date(b.nextOccurrence).getTime() : 0);
      return ta - tb;
    });

    if (activeTab === 'completed') return { completed: activeList };

    return {
      overdue: activeList.filter(r => {
        const target = r.nextOccurrence?.toDate ? r.nextOccurrence.toDate() : (r.nextOccurrence ? new Date(r.nextOccurrence) : null);
        return target && isBefore(target, now);
      }),
      today: activeList.filter(r => {
        const target = r.nextOccurrence?.toDate ? r.nextOccurrence.toDate() : (r.nextOccurrence ? new Date(r.nextOccurrence) : null);
        return target && isToday(target);
      }),
      next7Days: activeList.filter(r => {
        const target = r.nextOccurrence?.toDate ? r.nextOccurrence.toDate() : (r.nextOccurrence ? new Date(r.nextOccurrence) : null);
        return target && isAfter(target, endOfDay(now)) && isBefore(target, weekFromNow);
      }),
      upcoming: activeList.filter(r => {
        const target = r.nextOccurrence?.toDate ? r.nextOccurrence.toDate() : (r.nextOccurrence ? new Date(r.nextOccurrence) : null);
        return target && isAfter(target, weekFromNow);
      })
    };
  }, [reminders, activeTab, searchQuery, hasMounted]);

  const handleSyncMesh = async () => {
    if (!user) return;
    setIsSyncing(true);
    try {
      const result = await processDueReminders(user.uid);
      if (result.success) {
        toast({ title: "Mesh Synchronized", description: `${result.processedCount} reminders processed.` });
      }
    } finally {
      setIsSyncing(false);
    }
  };

  const handleSave = async () => {
    if (!user) return;
    setIsProcessing('save');
    try {
      if (form.protocol === 'RENEWAL_MILESTONES') {
        if (form.projectId === 'NONE') throw new Error('Mission node association required for renewal protocol.');
        
        const res = await initializeRenewalReminders(
          user.uid, 
          form.projectId!, 
          form.channels || ['IN_APP']
        );

        if (res.success) {
          toast({ title: "Protocol Stabilized", description: `${res.count} milestone nodes propagated to registry.` });
        } else {
          throw new Error(res.error);
        }
      } else {
        const result = await stabilizeReminderNode(form);
        if (result.success) {
          toast({ title: "Reminder Synchronized" });
        } else {
          throw new Error(result.error);
        }
      }

      setIsDialogOpen(false);
      setForm({
        title: '', description: '', scheduledTime: format(new Date(), "yyyy-MM-dd'T'HH:mm"),
        type: 'ONE_TIME', protocol: 'CUSTOM', recurrence: { frequency: 'DAILY', interval: 1, daysOfWeek: [] },
        channels: ['IN_APP'], participants: [], clientId: 'NONE', projectId: 'NONE', visibility: 'INTERNAL'
      });
    } catch (err: any) {
      toast({ variant: "destructive", title: "Action Refused", description: err.message });
    } finally {
      setIsProcessing(null);
    }
  };

  const handleComplete = async (id: string) => {
    setIsProcessing(id);
    try {
      const res = await completeReminderInstance(id);
      if (res.success) toast({ title: "Status Stabilized" });
    } finally {
      setIsProcessing(null);
    }
  };

  const handleSnooze = async (id: string, mins: number) => {
    setIsProcessing(id);
    try {
      const res = await snoozeReminder(id, mins);
      if (res.success) toast({ title: "Node Snoozed", description: `Temporarily delayed for ${mins}m.` });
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
                {rem.type === 'RECURRING' && <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20 text-[7px] h-4"><RotateCcw className="w-2.5 h-2.5 mr-1" /> RECURRING</Badge>}
             </div>
             <CardTitle className="text-lg font-black tracking-tight group-hover:text-primary transition-colors truncate">{rem.title}</CardTitle>
          </div>
          <StatusIndicator status={rem.status === 'COMPLETED' ? 'success' : rem.status === 'SNOOZED' ? 'warning' : 'pending'} label={rem.status} />
       </CardHeader>
       <CardContent className="p-6 pt-0 space-y-6">
          <p className="text-xs font-medium text-muted-foreground leading-relaxed line-clamp-2">{rem.description}</p>
          
          <div className="grid grid-cols-2 gap-4">
             <div className="space-y-1">
                <p className="text-[8px] font-black uppercase text-muted-foreground tracking-widest">Temporal Terminus</p>
                <div className="flex items-center gap-2 font-bold text-[10px]">
                   <Clock className="w-3.5 h-3.5 text-primary" /> {rem.nextOccurrence ? format(rem.nextOccurrence.toDate ? rem.nextOccurrence.toDate() : new Date(rem.nextOccurrence), 'MMM dd, HH:mm') : 'N/A'}
                </div>
             </div>
             <div className="space-y-1">
                <p className="text-[8px] font-black uppercase text-muted-foreground tracking-widest">Propagation Channels</p>
                <div className="flex items-center gap-2">
                   {rem.channels?.includes('IN_APP') && <Bell className="w-3.5 h-3.5 text-primary" />}
                   {rem.channels?.includes('EMAIL') && <Mail className="w-3.5 h-3.5 text-accent" />}
                   {rem.channels?.includes('SMS') && <Smartphone className="w-3.5 h-3.5 text-orange-500" />}
                </div>
             </div>
          </div>

          <div className="pt-4 border-t border-border/20 flex items-center justify-between gap-4">
             <div className="flex gap-1.5 flex-1">
                <Button onClick={() => handleComplete(rem.id)} disabled={isProcessing === rem.id} className="flex-1 h-9 rounded-xl gap-2 font-black uppercase text-[8px] tracking-widest shadow-lg bg-primary text-white">
                   {isProcessing === rem.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3" />}
                   Settle
                </Button>
                <DropdownMenu>
                   <DropdownMenuTrigger asChild>
                      <Button variant="outline" className="h-9 px-3 rounded-xl border-border/50"><Timer className="w-3.5 h-3.5" /></Button>
                   </DropdownMenuTrigger>
                   <DropdownMenuContent className="w-48 glass-card p-2 rounded-2xl" align="end">
                      <DropdownMenuLabel className="text-[8px] font-black uppercase px-4 py-2">Snooze Node</DropdownMenuLabel>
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

  if (!hasMounted || !permissionsLoaded) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground animate-pulse">Initializing Reminders Mesh...</p>
      </div>
    );
  }

  return (
    <div className="space-y-12 pb-32">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            Reminders Hub
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-xl">
            Stay synchronized with mission-critical tasks and temporal terminii.
          </p>
        </div>
        <div className="flex gap-4">
          <Button variant="outline" onClick={handleSyncMesh} disabled={isSyncing} className="gap-2 h-14 px-6 rounded-2xl border-primary/20 text-primary">
            {isSyncing ? <Loader2 className="w-4 h-4 animate-spin text-primary" /> : <SyncIcon className="w-4 h-4" />}
            Sync Mesh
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
             <TabsTrigger value="completed" className="px-8 py-3 rounded-xl font-bold">Registry Archive</TabsTrigger>
           </TabsList>
           <div className="relative w-full lg:max-w-md">
             <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
             <Input placeholder="Query registry..." className="pl-12 h-12 rounded-2xl" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
           </div>
        </div>

        <TabsContent value="pending" className="animate-fade-in-up space-y-12">
           {loading ? (
             <div className="flex justify-center p-24"><Loader2 className="w-12 h-12 text-primary animate-spin" /></div>
           ) : (
             <div className="space-y-12">
               {categorizedReminders.overdue && categorizedReminders.overdue.length > 0 && (
                 <div className="space-y-6">
                    <div className="flex items-center gap-3">
                       <TriangleAlert className="w-5 h-5 text-destructive animate-pulse" />
                       <h3 className="text-xl font-black uppercase tracking-tighter text-destructive">Mission Critical (Overdue)</h3>
                       <Badge variant="destructive" className="rounded-full h-5 px-2 font-mono">{categorizedReminders.overdue.length}</Badge>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                       {categorizedReminders.overdue.map(rem => <ReminderItem key={rem.id} rem={rem} />)}
                    </div>
                 </div>
               )}

               <div className="space-y-6">
                  <div className="flex items-center gap-3">
                     <Target className="w-5 h-5 text-primary" />
                     <h3 className="text-xl font-black uppercase tracking-tighter">Current Cycle (Today)</h3>
                     <Badge variant="outline" className="rounded-full h-5 px-2 font-mono">{categorizedReminders.today?.length || 0}</Badge>
                  </div>
                  {categorizedReminders.today && categorizedReminders.today.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                       {categorizedReminders.today.map(rem => <ReminderItem key={rem.id} rem={rem} />)}
                    </div>
                  ) : (
                    <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest italic ml-8 opacity-40">No immediate reminders detected in this cycle.</p>
                  )}
               </div>

               <div className="space-y-6">
                  <div className="flex items-center gap-3">
                     <Calendar className="w-5 h-5 text-accent" />
                     <h3 className="text-xl font-black uppercase tracking-tighter">Propagation Window (7 Days)</h3>
                     <Badge variant="outline" className="rounded-full h-5 px-2 font-mono">{categorizedReminders.next7Days?.length || 0}</Badge>
                  </div>
                  {categorizedReminders.next7Days && categorizedReminders.next7Days.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                       {categorizedReminders.next7Days.map(rem => <ReminderItem key={rem.id} rem={rem} />)}
                    </div>
                  ) : (
                    <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest italic ml-8 opacity-40">No reminders scheduled for this window.</p>
                  )}
               </div>

               <div className="space-y-6">
                  <div className="flex items-center gap-3">
                     <Layers className="w-5 h-5 text-muted-foreground" />
                     <h3 className="text-xl font-black uppercase tracking-tighter">Future Terminii</h3>
                     <Badge variant="outline" className="rounded-full h-5 px-2 font-mono opacity-50">{categorizedReminders.upcoming?.length || 0}</Badge>
                  </div>
                  {categorizedReminders.upcoming && categorizedReminders.upcoming.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                       {categorizedReminders.upcoming.map(rem => <ReminderItem key={rem.id} rem={rem} />)}
                    </div>
                  ) : (
                    <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest italic ml-8 opacity-40">No future terminii resolved.</p>
                  )}
               </div>

               {Object.values(categorizedReminders).every(arr => !arr || arr.length === 0) && (
                 <EmptyState icon={Bell} title="Registry Quiescent" description="Your synchronization is complete. No active reminders resolved." />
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
             <EmptyState icon={Archive} title="Archive Empty" description="Historical reminders will be clinically archived here upon completion." />
           )}
        </TabsContent>
      </Tabs>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="glass-card border-none max-w-4xl rounded-[2.5rem] p-12 shadow-[0_50px_100px_-20px_rgba(0,0,0,0.4)]">
          <DialogHeader className="space-y-4 text-center">
            <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 mx-auto">
               <Bell className="w-10 h-10 text-primary" />
            </div>
            <DialogTitle className="text-3xl font-black tracking-tight text-center uppercase">Initialize Reminder</DialogTitle>
            <DialogDescription className="text-lg font-medium text-center">Orchestrate a new temporal alert for the ecosystem mesh.</DialogDescription>
          </DialogHeader>

          <div className="py-6 space-y-10 max-h-[60vh] overflow-y-auto custom-scrollbar pr-4">
             <div className="space-y-6">
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Mission Identifier (Title)</Label>
                   <Input placeholder="e.g. Technical Discovery Call" value={form.title} onChange={e => setForm({...form, title: e.target.value})} className="h-12 text-lg font-bold" />
                </div>
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Instructional Narrative (Details)</Label>
                   <Textarea placeholder="Define technical objectives for this alert..." value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="min-h-[80px] rounded-2xl" />
                </div>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Temporal Start Node</Label>
                   <Input type="datetime-local" value={form.scheduledTime} onChange={e => setForm({...form, scheduledTime: e.target.value})} className="h-12 rounded-xl" disabled={form.protocol === 'RENEWAL_MILESTONES'} />
                </div>
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Reminder Protocol</Label>
                   <Select value={form.protocol || 'CUSTOM'} onValueChange={(v: any) => setForm({...form, protocol: v, type: v === 'RECURRING' ? 'RECURRING' : 'ONE_TIME'})}>
                      <SelectTrigger className="rounded-2xl h-12">
                         <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl">
                         <SelectItem value="CUSTOM">ONE-TIME DISPATCH</SelectItem>
                         <SelectItem value="RECURRING">RECURRING MESH</SelectItem>
                         <SelectItem value="RENEWAL_MILESTONES">RENEWAL PROTOCOL (30, 14, 7, 3, 1d)</SelectItem>
                      </SelectContent>
                   </Select>
                </div>
             </div>

             {form.protocol === 'RECURRING' && (
               <div className="p-8 bg-primary/5 rounded-[2rem] border border-primary/10 space-y-8 animate-fade-in-up">
                  <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary">Recurrence Architecture</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                     <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Frequency</Label>
                        <Select value={form.recurrence?.frequency || 'DAILY'} onValueChange={(v: RecurrenceFrequency) => setForm({...form, recurrence: { ...form.recurrence!, frequency: v }})}>
                           <SelectTrigger className="h-11 rounded-xl bg-background">
                              <SelectValue />
                           </SelectTrigger>
                           <SelectContent className="rounded-xl">
                              {FREQUENCIES.map(f => <SelectItem key={f.id} value={f.id}>{f.label}</SelectItem>)}
                           </SelectContent>
                        </Select>
                     </div>
                     <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Step Interval</Label>
                        <Input type="number" min={1} value={form.recurrence?.interval || 1} onChange={e => setForm({...form, recurrence: { ...form.recurrence!, interval: parseInt(e.target.value) || 1 }})} className="h-11 rounded-xl" />
                     </div>
                  </div>

                  {(form.recurrence?.frequency === 'WEEKLY' || form.recurrence?.frequency === 'CUSTOM') && (
                    <div className="space-y-3">
                       <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Target Days</Label>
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
               </div>
             )}

             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Client Entity (Link)</Label>
                   <Select value={form.clientId || 'NONE'} onValueChange={v => setForm({...form, clientId: v, projectId: 'NONE'})}>
                      <SelectTrigger className="rounded-2xl h-12">
                         <SelectValue placeholder="Select Client" />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl">
                         <SelectItem value="NONE">No Client Link</SelectItem>
                         {clients.map((c: any) => <SelectItem key={c.id || 'CLIENT'} value={c.id || 'CLIENT'}>{c.company}</SelectItem>)}
                      </SelectContent>
                   </Select>
                </div>
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Mission Node (Link)</Label>
                   <Select value={form.projectId || 'NONE'} onValueChange={v => setForm({...form, projectId: v})}>
                      <SelectTrigger className="rounded-2xl h-12">
                         <SelectValue placeholder="Select Project" />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl">
                         <SelectItem value="NONE">No Project Link</SelectItem>
                         {projects.map((p: any) => <SelectItem key={p.id || 'PROJECT'} value={p.id || 'PROJECT'}>{p.title}</SelectItem>)}
                      </SelectContent>
                   </Select>
                </div>
             </div>

             {isStaffMember && staff.length > 0 && (
               <div className="space-y-4">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1 flex items-center gap-2">
                     <Users className="w-3.5 h-3.5" /> Personnel Mesh
                  </Label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                     {staff.map((member: any) => {
                       const mid = member.uid || member.id;
                       return (
                        <div 
                          key={mid} 
                          onClick={() => {
                            const current = form.participants || [];
                            const updated = current.includes(mid) ? current.filter(id => id !== mid) : [...current, mid];
                            setForm({...form, participants: updated});
                          }}
                          className={cn(
                            "p-4 rounded-2xl border transition-all cursor-pointer flex items-center gap-3",
                            form.participants?.includes(mid) ? "bg-primary/5 border-primary" : "bg-secondary/5 border-transparent hover:border-secondary/10"
                          )}
                        >
                            <Avatar className="h-8 w-8 border border-primary/10">
                              <AvatarImage src={member.photoURL} />
                              <AvatarFallback className="text-[8px] font-black">{member.name?.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <span className="text-[10px] font-bold truncate flex-1">{member.name}</span>
                            {form.participants?.includes(mid) && <CheckCircle2 className="w-3 h-3 text-primary" />}
                        </div>
                       );
                     })}
                  </div>
               </div>
             )}

             <div className="grid grid-cols-1 md:grid-cols-2 gap-8 border-t border-border/20 pt-8">
                <div className="space-y-4">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Visibility Scope</Label>
                   <div className="flex items-center gap-4 bg-secondary/5 p-4 rounded-2xl border border-border/50">
                      <div className={cn("p-2 rounded-lg", form.visibility === 'PUBLIC' ? "bg-accent/10 text-accent" : "bg-primary/10 text-primary")}>
                         {form.visibility === 'PUBLIC' ? <Globe className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                      </div>
                      <div className="flex-1">
                         <p className="text-[10px] font-black uppercase tracking-widest">{form.visibility}</p>
                         <p className="text-[8px] font-medium text-muted-foreground uppercase">{form.visibility === 'PUBLIC' ? 'Shared with Client' : 'Internal Personnel'}</p>
                      </div>
                      <Switch 
                        checked={form.visibility === 'PUBLIC'} 
                        onCheckedChange={(c) => setForm({...form, visibility: c ? 'PUBLIC' : 'INTERNAL'})}
                      />
                   </div>
                </div>
                <div className="space-y-4">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Propagation Channels</Label>
                   <div className="flex gap-2">
                      {[
                        { id: 'IN_APP', label: 'In-App', icon: Bell },
                        { id: 'EMAIL', label: 'Email', icon: Mail },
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

             <div className="p-6 bg-primary/5 rounded-[2rem] border border-primary/20 flex gap-4">
                <ShieldCheck className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                <p className="text-[10px] font-bold text-muted-foreground leading-relaxed uppercase tracking-widest">
                  {form.protocol === 'RENEWAL_MILESTONES' 
                    ? 'The Renewal Protocol will automatically generate milestone nodes at 30, 14, 7, 3, and 1-day intervals based on the mission target date.' 
                    : 'Stabilizing a recurring reminder node automatically generates future occurrences in the temporal registry. Idempotency is maintained via the lastDispatchedAt node.'}
                </p>
             </div>
          </div>

          <DialogFooter className="pt-8 border-t border-border/20">
             <Button variant="ghost" onClick={() => setIsDialogOpen(false)} disabled={isProcessing !== null} className="rounded-xl px-8">Abort</Button>
             <Button onClick={handleSave} disabled={isProcessing !== null || (!form.title && form.protocol !== 'RENEWAL_MILESTONES')} className="px-12 shadow-2xl h-14 rounded-2xl font-black uppercase text-xs tracking-[0.1em] bg-primary text-white">
                {isProcessing === 'save' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                {form.protocol === 'RENEWAL_MILESTONES' ? 'Stabilize Protocol' : 'Stabilize Reminder'}
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="pt-20 text-center space-y-4 opacity-40">
        <div className="space-y-2">
          <p className="text-[8px] font-black uppercase tracking-[0.5em]">
            APN-REM-INST-VERIFIED • REGISTRY NODE 01 • GLOBAL BUSINESS OS
          </p>
          <div className="flex items-center justify-center gap-6">
            <div className="h-[1px] w-20 bg-border" />
            <ShieldCheck className="w-4 h-4" />
            <div className="h-[1px] w-20 bg-border" />
          </div>
        </div>
      </div>
    </div>
  );
}
