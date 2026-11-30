'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { 
  Calendar as CalendarIcon, 
  ChevronLeft, 
  ChevronRight, 
  Clock, 
  Briefcase, 
  Loader2, 
  Zap, 
  ShieldCheck,
  CheckCircle2,
  Users,
  LayoutGrid,
  FileText,
  Globe,
  Plus,
  X,
  MoreVertical,
  History as HistoryIcon,
  Info,
  ExternalLink,
  Target as TargetIcon,
  Search,
  UserPlus,
  Trash2,
  Edit3,
  Video,
  MapPin,
  Save,
  Check,
  ArrowRight,
  TriangleAlert,
  AlertCircle,
  ShieldAlert,
  ChevronDown,
  Mail,
  Send,
  RefreshCcw,
  BellRing,
  LogOut,
  Ban,
  FileEdit,
  ClipboardList,
  BadgeCheck,
  UserCheck,
  Rocket,
  Terminal,
  Copy,
  RotateCcw
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription, 
  DialogFooter
} from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, SelectGroup, SelectLabel } from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useQueryMesh, useFetchMesh } from '@/hooks/use-db-client';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { 
  format, 
  startOfMonth, 
  endOfMonth, 
  eachDayOfInterval, 
  isSameDay, 
  addMonths, 
  subMonths, 
  startOfWeek, 
  endOfWeek, 
  isToday,
  addDays,
  isSameMonth,
  startOfDay,
  endOfDay,
  isAfter,
  isBefore
} from 'date-fns';
import { cn } from '@/lib/utils';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { EmptyState } from '@/components/shared/empty-state';
import { 
  stabilizeAppointmentNode, 
  purgeAppointmentNode, 
  updateAppointmentStatus, 
  retryAppointmentNotification,
  saveAppointmentFollowUp,
  convertAppointmentToProject
} from '@/app/actions/appointment-ops';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { normalizeStorageUrl } from '@/lib/media-utils';
import { where, orderBy } from 'firebase/firestore';
import { useRouter } from 'next/navigation';

type CalendarView = 'month' | 'agenda';

function MonthGrid({ date, events, onSelect }: { date: Date, events: any[], onSelect: (ev: any) => void }) {
  const monthStart = startOfMonth(date);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart, { weekStartsOn: 1 });
  const endDate = endOfWeek(monthEnd, { weekStartsOn: 1 });
  const calendarDays = eachDayOfInterval({ start: startDate, end: endDate });

  return (
    <div className="flex flex-col">
       <div className="grid grid-cols-7 border-b border-border/30 bg-secondary/5">
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => (
            <div key={d} className="p-4 text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground text-center">{d}</div>
          ))}
       </div>
       <div className="grid grid-cols-7">
          {calendarDays.map((day) => {
            const dayEvents = events.filter(e => isSameDay(new Date(e.startTime.toDate ? e.startTime.toDate() : e.startTime), day));
            const isCurrentMonth = isSameMonth(day, monthStart);
            
            return (
              <div 
                key={day.toISOString()} 
                className={cn(
                  "min-h-[140px] p-2 border-r border-b border-border/20 transition-all hover:bg-primary/[0.02] flex flex-col gap-1",
                  !isCurrentMonth && "opacity-20 bg-secondary/5 grayscale",
                  isToday(day) && "bg-primary/[0.03]"
                )}
              >
                <div className="flex justify-between items-start mb-1">
                  <span className={cn(
                    "text-[10px] font-black h-6 w-6 flex items-center justify-center rounded-lg",
                    isToday(day) ? "bg-primary text-white shadow-lg" : "text-muted-foreground"
                  )}>{format(day, 'd')}</span>
                </div>
                <div className="space-y-1">
                  {dayEvents.slice(0, 3).map(ev => (
                    <div key={ev.id} onClick={() => onSelect(ev)} className="p-2 rounded-lg bg-primary/10 border-l-4 border-primary shadow-sm cursor-pointer hover:bg-primary/20 transition-all">
                      <p className="text-[8px] font-black uppercase tracking-tighter truncate leading-none">{ev.title}</p>
                      <p className="text-[7px] font-bold opacity-60 uppercase mt-0.5">{format(ev.startTime.toDate ? ev.startTime.toDate() : new Date(ev.startTime), 'HH:mm')}</p>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
       </div>
    </div>
  );
}

function AppointmentCard({ appointment: ev, staff, reminders, isProcessing, onRetry, onEdit, onFollowUp, onStatus }: { appointment: any, staff: any[], reminders: any[], isProcessing: boolean, onRetry: () => void, onEdit: () => void, onFollowUp: () => void, onStatus: (s: any) => void }) {
  const start = ev.startTime.toDate ? ev.startTime.toDate() : new Date(ev.startTime);

  return (
    <Card className="border-none glass-card p-6 flex flex-col md:flex-row items-center justify-between gap-8 group hover:border-primary/30 transition-all duration-500">
       <div className="flex items-center gap-8 flex-1 min-w-0">
          <div className="text-center min-w-[80px]">
             <p className="text-lg font-black text-primary uppercase leading-none">{format(start, 'MMM dd')}</p>
             <p className="text-[10px] font-bold text-muted-foreground uppercase mt-1">{format(start, 'HH:mm')}</p>
          </div>
          <div className="w-px h-12 bg-border/40 hidden md:block" />
          <div className="flex items-center gap-6 flex-1 min-w-0">
             <div className="w-12 h-12 rounded-2xl bg-primary/5 flex items-center justify-center border border-primary/10 group-hover:scale-110 transition-transform shadow-inner shrink-0">
                <TargetIcon className="w-6 h-6 text-primary" />
             </div>
             <div className="min-w-0">
                <h4 className="text-xl font-black uppercase tracking-tight leading-none group-hover:text-primary transition-colors truncate">{ev.title}</h4>
                <div className="flex flex-wrap items-center gap-4 mt-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                   <span className="flex items-center gap-1.5 font-bold">{ev.clientName}</span>
                   {ev.convertedProjectId && <Badge variant="success" className="text-[7px] font-black h-4">MISSION ACTIVE</Badge>}
                </div>
             </div>
          </div>
       </div>

       <div className="flex items-center gap-8 shrink-0">
          <div className="flex items-center gap-3">
             <StatusIndicator status={ev.status} label={ev.status} />
             <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={onFollowUp} className="h-10 px-4 rounded-xl gap-2 font-black uppercase text-[9px] tracking-widest border-primary/20 text-primary">
                  <ClipboardList className="w-3.5 h-3.5" /> Follow-up
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="rounded-xl h-10 w-10 border border-border/50"><MoreVertical className="w-4 h-4" /></Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56 glass-card p-2 rounded-2xl">
                    <DropdownMenuItem onClick={onEdit} className="rounded-xl gap-3 font-bold text-xs"><Edit3 className="w-4 h-4" /> Edit Meeting</DropdownMenuItem>
                    <DropdownMenuSeparator className="bg-border/30" />
                    <DropdownMenuItem onClick={onRetry} disabled={isProcessing} className="rounded-xl gap-3 font-bold text-xs"><RefreshCcw className="w-4 h-4" /> Resend Confirm</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => onStatus('CANCELLED')} className="rounded-xl gap-3 font-bold text-xs text-destructive"><Ban className="w-4 h-4" /> Cancel</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
             </div>
          </div>
       </div>
    </Card>
  );
}

export default function TeamAppointmentsHub() {
  const [currentDate, setCurrentDate] = useState<Date>(new Date(2025, 0, 1));
  const [activeView, setActiveView] = useState<CalendarView>('month');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isFollowUpOpen, setIsFollowUpOpen] = useState(false);
  const [isConvertOpen, setIsConvertOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [hasMounted, setHasMounted] = useState(false);
  
  const [conflicts, setConflicts] = useState<any[]>([]);
  const [showConflictWarning, setShowConflictWarning] = useState(false);

  const { user } = useUser();
  const { toast } = useToast();
  const { profile, hasPermission, isLoaded: permissionsLoaded } = usePermissions();
  const router = useRouter();

  const isStaff = profile?.roles?.some((r: string) => r !== 'CLIENT');
  const canManage = hasPermission(APN_PERMISSIONS.APPOINTMENTS_MANAGE);
  const isAdmin = profile?.roles?.some((r: string) => ['SUPER_ADMIN', 'OWNER', 'ADMIN'].includes(r));

  useEffect(() => {
    setCurrentDate(new Date());
    setHasMounted(true);
  }, []);

  // REGISTRY HANDSHAKE: Resolve all internal appointments
  const { data: appointments, loading, error: queryError } = useQueryMesh<any>(
    'team_appointments',
    [where('isDeleted', '==', false), orderBy('startTime', 'asc')],
    200,
    permissionsLoaded && isStaff && hasMounted
  );

  const { data: staffMembers } = useFetchMesh<any>('staff_members', [where('isDeleted', '==', false)], 100, hasMounted);
  const { data: clients } = useFetchMesh<any>('clients', [where('isDeleted', '==', false)], 500, hasMounted);
  const { data: reminders } = useQueryMesh<any>('reminders', [where('isDeleted', '==', false)], 500, hasMounted);
  const { data: services } = useQueryMesh<any>('managed_content', [where('category', '==', 'SERVICE'), where('status', '==', 'published')], 100, hasMounted);

  const [form, setForm] = useState<any>({
    id: '',
    title: '',
    description: '',
    clientName: '',
    clientEmail: '',
    clientPhone: '',
    date: format(new Date(2025, 0, 1), 'yyyy-MM-dd'),
    startTime: '10:00',
    endTime: '11:00',
    timezone: 'America/Toronto',
    location: '',
    internalNotes: '',
    type: 'CLIENT_SYNC',
    status: 'SCHEDULED',
    participantIds: []
  });

  const [followUpForm, setFollowUpForm] = useState({
    status: 'COMPLETED' as any,
    meetingNotes: '',
    nextSteps: ''
  });

  const [convertForm, setConvertForm] = useState({
    clientId: '',
    companyName: '',
    serviceId: '',
    description: '',
    cost: '0',
    budget: '2500-5000'
  });

  const [selectedAppointment, setSelectedAppointment] = useState<any>(null);

  const resolveDate = (val: any) => val?.toDate ? val.toDate() : (val ? new Date(val) : null);

  const handleSave = async (force: boolean = false) => {
    if (!user) return;
    setIsProcessing('save');
    setConflicts([]);
    setShowConflictWarning(false);

    try {
      const startDateTime = new Date(`${form.date}T${form.startTime}`);
      const endDateTime = new Date(`${form.date}T${form.endTime}`);
      
      if (isBefore(endDateTime, startDateTime)) {
        toast({ variant: 'destructive', title: "Temporal Anomaly", description: "Terminus must occur after initialization." });
        setIsProcessing(null);
        return;
      }

      const result = await stabilizeAppointmentNode({
        ...form,
        startTime: startDateTime,
        endTime: endDateTime
      }, force);

      if (result.success) {
        toast({ title: "Appointment Stabilized" });
        setIsDialogOpen(false);
        resetForm();
      } else if (result.conflictError) {
        setConflicts(result.conflicts || []);
        setShowConflictWarning(true);
        toast({ variant: 'warning', title: "Temporal Collision", description: result.error });
      } else {
        toast({ variant: 'destructive', title: "Action Refused", description: result.error });
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handleFollowUpSave = async () => {
    if (!selectedAppointment) return;
    setIsProcessing('save_follow_up');
    try {
      const res = await saveAppointmentFollowUp(selectedAppointment.id, followUpForm);
      if (res.success) {
        toast({ title: "Follow-up Stabilized", description: "Outcome recorded in registry." });
        setIsFollowUpOpen(false);
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handleFinalizeConversion = async () => {
    if (!selectedAppointment) return;
    setIsProcessing('convert');
    try {
      const res = await convertAppointmentToProject(selectedAppointment.id, convertForm);
      if (res.success) {
        toast({ title: "Mission Initialized", description: "Redirecting to new Project Hub..." });
        setIsConvertOpen(false);
        router.push(`/dashboard/projects/${res.projectId}`);
      } else {
        toast({ variant: "destructive", title: "Conversion Failed", description: res.error });
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handleOpenFollowUp = (ev: any) => {
     setSelectedAppointment(ev);
     setFollowUpForm({
        status: ev.status === 'SCHEDULED' ? 'COMPLETED' : ev.status,
        meetingNotes: ev.meetingNotes || '',
        nextSteps: ev.nextSteps || ''
     });
     setIsFollowUpOpen(true);
  };

  const handleOpenConvert = (ev: any) => {
     setSelectedAppointment(ev);
     
     // Detect if client already exists by email
     const existingClient = clients.find(c => c.email?.toLowerCase() === ev.clientEmail?.toLowerCase());
     
     setConvertForm({
        clientId: existingClient?.id || '',
        companyName: existingClient?.company || ev.clientName || '',
        serviceId: '',
        description: ev.description || '',
        cost: '0',
        budget: '2500-5000'
     });
     setIsConvertOpen(true);
  };

  const handleStatusUpdate = async (id: string, status: any) => {
     setIsProcessing(id);
     try {
        const res = await updateAppointmentStatus(id, status);
        if (res.success) {
           toast({ title: `Node status: ${status}` });
        }
     } finally {
        setIsProcessing(null);
     }
  };

  const handleRetryDispatch = async (id: string) => {
     setIsProcessing(id);
     try {
        const res = await retryAppointmentNotification(id);
        if (res.success) {
           toast({ title: "Dispatch Mesh Synchronized" });
        }
     } finally {
        setIsProcessing(null);
     }
  };

  const handleEditNode = (ev: any) => {
    const start = resolveDate(ev.startTime);
    const end = resolveDate(ev.endTime);
    
    setForm({
      id: ev.id,
      title: ev.title || '',
      description: ev.description || '',
      clientName: ev.clientName || '',
      clientEmail: ev.clientEmail || '',
      clientPhone: ev.clientPhone || '',
      date: start ? format(start, 'yyyy-MM-dd') : format(new Date(), 'yyyy-MM-dd'),
      startTime: start ? format(start, 'HH:mm') : '10:00',
      endTime: end ? format(end, 'HH:mm') : '11:00',
      timezone: ev.timezone || 'America/Toronto',
      location: ev.location || '',
      internalNotes: ev.internalNotes || '',
      type: ev.type || 'CLIENT_SYNC',
      status: ev.status || 'SCHEDULED',
      participantIds: ev.participantIds || []
    });
    setIsDialogOpen(true);
  };

  const resetForm = () => {
    setForm({
      id: '', title: '', description: '', clientName: '', clientEmail: '', clientPhone: '',
      date: format(new Date(), 'yyyy-MM-dd'), startTime: '10:00', endTime: '11:00',
      timezone: 'America/Toronto', location: '', internalNotes: '', type: 'CLIENT_SYNC',
      status: 'SCHEDULED', participantIds: []
    });
    setConflicts([]);
    setShowConflictWarning(false);
  };

  const toggleParticipant = (uid: string) => {
    const current = form.participantIds || [];
    const updated = current.includes(uid) ? current.filter((id: string) => id !== uid) : [...current, uid];
    setForm({ ...form, participantIds: updated });
  };

  const filteredAppointments = useMemo(() => {
    return appointments.filter(a => 
      !searchQuery || 
      a.title?.toLowerCase().includes(searchQuery.toLowerCase()) || 
      a.clientName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.displayId?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [appointments, searchQuery]);

  const sortedEvents = useMemo(() => {
    return filteredAppointments.sort((a, b) => {
      const ta = resolveDate(a.startTime)?.getTime() || 0;
      const tb = resolveDate(b.startTime)?.getTime() || 0;
      return ta - tb;
    });
  }, [filteredAppointments]);

  const renderDiagnosticPanel = (err: any) => {
    if (!err || !isStaff) return null;
    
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
           <div className="p-4 bg-background/5 rounded-xl border border-destructive/10">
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
           <Button variant="outline" onClick={() => { navigator.clipboard.writeText(msg); toast({ title: "Diagnostics Copied" }); }} className="rounded-xl border-destructive/20 text-destructive h-11 px-6 gap-2 text-[10px] font-black uppercase tracking-widest">
              <HistoryIcon className="w-4 h-4" /> Copy Error Details
           </Button>
        </div>
      </div>
    );
  };

  if (!hasMounted) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Initializing...</p>
      </div>
    );
  }

  return (
    <div className="space-y-12 pb-32 animate-fade-in-up">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9] uppercase">
            Team Appointments
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-xl leading-relaxed">
             Orchestrate discovery sessions and technical syncs. Internal staff only.
          </p>
        </div>
        <div className="flex gap-4">
           <Button onClick={() => { resetForm(); setIsDialogOpen(true); }} className="h-14 px-10 rounded-[2rem] shadow-2xl gap-3 bg-primary text-white font-black uppercase text-xs">
              <Plus className="w-5 h-5" /> Initialize Meeting
           </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-3">
          <Card className="border-none glass-card overflow-hidden shadow-2xl rounded-[3rem]">
            <header className="p-8 border-b border-border/30 bg-secondary/5 flex flex-col md:flex-row items-center gap-6 justify-between">
               <div className="flex items-center gap-4">
                 <div className="flex items-center bg-background/50 rounded-2xl border border-border/50 p-1">
                    <Button variant="ghost" size="icon" onClick={() => setCurrentDate(subMonths(currentDate, 1))} className="rounded-xl"><ChevronLeft className="w-5 h-5" /></Button>
                    <span className="px-6 text-[10px] font-black uppercase tracking-widest min-w-[160px] text-center">
                      {format(currentDate, 'MMMM yyyy')}
                    </span>
                    <Button variant="ghost" size="icon" onClick={() => setCurrentDate(addMonths(currentDate, 1))} className="rounded-xl"><ChevronRight className="w-5 h-5" /></Button>
                 </div>
                 <Button variant="outline" onClick={() => setCurrentDate(new Date())} className="h-11 px-6 rounded-xl border-border/50 text-[10px] font-black uppercase">Today</Button>
               </div>
               
               <div className="flex items-center gap-4 w-full md:w-auto">
                  <div className="relative flex-1 md:w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground opacity-40" />
                    <Input 
                      placeholder="Query Registry..." 
                      className="pl-10 h-11 rounded-xl bg-background border-border/50" 
                      value={searchQuery}
                      onChange={e => setSearchQuery(e.target.value)}
                    />
                  </div>
                  <div className="flex bg-background/50 p-1 rounded-xl border border-border/50">
                     <button onClick={() => setActiveView('month')} className={cn("px-4 py-2 rounded-lg text-[10px] font-black uppercase transition-all", activeView === 'month' ? "bg-primary text-white shadow-lg" : "text-muted-foreground hover:bg-secondary/10")}><LayoutGrid className="w-4 h-4" /></button>
                     <button onClick={() => setActiveView('agenda')} className={cn("px-4 py-2 rounded-lg text-[10px] font-black uppercase transition-all", activeView === 'agenda' ? "bg-primary text-white shadow-lg" : "text-muted-foreground hover:bg-secondary/10")}><HistoryIcon className="w-4 h-4" /></button>
                  </div>
               </div>
            </header>

            <CardContent className="p-0">
               {queryError ? (
                 <div className="py-24 text-center space-y-8 animate-fade-in-up">
                    <div className="w-20 h-20 bg-destructive/10 rounded-[2.5rem] flex items-center justify-center mx-auto border border-destructive/20 shadow-xl">
                      <AlertCircle className="w-10 h-10 text-destructive" />
                    </div>
                    <div className="space-y-2">
                      <h2 className="text-2xl font-black uppercase tracking-tight">Registry Handshake Failed</h2>
                      <p className="text-muted-foreground font-medium max-w-md mx-auto leading-relaxed">
                        The technical discovery mesh for appointments could not be established. 
                        This node encountered an infrastructure anomaly or missing registry index.
                      </p>
                    </div>
                    {renderDiagnosticPanel(queryError)}
                    <Button 
                      variant="outline" 
                      onClick={() => window.location.reload()} 
                      className="rounded-full px-12 h-14 gap-3 font-black uppercase text-xs tracking-widest border-border hover:bg-secondary/5 transition-all shadow-2xl"
                    >
                      <RotateCcw className="w-4 h-4" /> Retry Handshake
                    </Button>
                 </div>
               ) : activeView === 'month' ? (
                 <MonthGrid date={currentDate} events={sortedEvents} onSelect={handleEditNode} />
               ) : (
                 <div className="p-10 space-y-6">
                    {sortedEvents.length === 0 ? (
                      <EmptyState icon={Clock} title="Registry Empty" description="No appointments resolved in current cycle." />
                    ) : (
                      sortedEvents.map((ev) => (
                        <AppointmentCard 
                           key={ev.id} 
                           appointment={ev} 
                           staff={staffMembers} 
                           reminders={reminders.filter(r => r.metadata?.appointmentId === ev.id)}
                           isProcessing={isProcessing === ev.id}
                           onRetry={() => handleRetryDispatch(ev.id)}
                           onEdit={() => handleEditNode(ev)}
                           onFollowUp={() => handleOpenFollowUp(ev)}
                           onStatus={(s) => handleStatusUpdate(ev.id, s)}
                        />
                      ))
                    )}
                 </div>
               )}
            </CardContent>
          </Card>
        </div>

        <aside className="space-y-8">
           <Card className="border-none glass-card p-8 space-y-8">
              <h3 className="text-sm font-black uppercase tracking-widest text-primary flex items-center gap-2">
                 <Zap className="w-4 h-4" /> Upcoming Session
              </h3>
              {(() => {
                const next = sortedEvents.find(e => e.status === 'SCHEDULED' && isAfter(resolveDate(e.startTime)!, new Date()));
                if (!next) return <p className="text-xs font-bold text-muted-foreground italic">No pending sessions.</p>;
                return (
                  <div className="space-y-4">
                    <div className="p-5 bg-primary/5 border border-primary/20 rounded-2xl animate-fade-in-up">
                       <p className="text-[10px] font-black uppercase text-primary mb-2">Technical Discovery</p>
                       <p className="font-bold text-sm leading-tight uppercase">{next.title}</p>
                       <div className="flex items-center gap-2 mt-3 text-[9px] font-black uppercase text-muted-foreground">
                          <Clock className="w-3 h-3" />
                          {format(resolveDate(next.startTime)!, 'MMM dd, HH:mm')}
                       </div>
                    </div>
                  </div>
                );
              })()}
           </Card>

           <div className="p-8 bg-primary/5 rounded-[2.5rem] border border-primary/20 space-y-6 shadow-inner">
              <div className="flex items-center gap-4">
                 <ShieldCheck className="w-6 h-6 text-primary" />
                 <h4 className="text-sm font-black uppercase tracking-widest">Team Node</h4>
              </div>
              <p className="text-[10px] font-medium text-muted-foreground leading-relaxed uppercase tracking-wider">
                Appointments are strictly isolated to the organizational staff mesh. Internal notes are forensicially restricted to the administrative hub.
              </p>
           </div>
        </aside>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="glass-card border-none max-w-4xl rounded-[3rem] p-12 h-[90vh] flex flex-col shadow-3xl">
           <DialogHeader className="text-center space-y-4 shrink-0">
              <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 mx-auto">
                 <TargetIcon className="w-10 h-10 text-primary" />
              </div>
              <DialogTitle className="text-3xl font-black uppercase tracking-tight">{selectedAppointment ? 'Modify Hub' : 'Appointment Architect'}</DialogTitle>
           </DialogHeader>

           <div className="flex-1 py-8 space-y-12 overflow-y-auto custom-scrollbar pr-4">
              {showConflictWarning && (
                <div className="p-8 bg-destructive/5 border-2 border-destructive/20 rounded-[2rem] space-y-6 animate-fade-in-up">
                   <div className="flex items-center gap-4">
                      <ShieldAlert className="w-10 h-10 text-destructive" />
                      <div className="space-y-1">
                         <p className="text-xl font-black uppercase text-destructive tracking-tight">Temporal Collision</p>
                         <p className="text-xs font-bold text-destructive/60 uppercase tracking-widest">Overlap detected in personnel registry.</p>
                      </div>
                   </div>
                   {isAdmin && (
                      <div className="flex items-center justify-between gap-6 pt-4 border-t border-destructive/10">
                         <p className="text-[10px] font-medium text-muted-foreground uppercase leading-relaxed">Administrative override available.</p>
                         <Button onClick={() => handleSave(true)} className="rounded-xl h-11 px-8 bg-destructive text-white font-black uppercase text-[9px] shadow-xl">Force Stabilize</Button>
                      </div>
                   )}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                 <div className="space-y-8">
                    <h3 className="text-xs font-black uppercase tracking-[0.3em] text-primary flex items-center gap-2"><FileText className="w-4 h-4" /> Core Context</h3>
                    <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-primary ml-1">Meeting Purpose</Label><Input value={form.title} onChange={e => setForm({...form, title: e.target.value})} className="h-12 rounded-xl font-bold" /></div>
                    <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-primary ml-1">Client Node</Label><Input value={form.clientName} onChange={e => setForm({...form, clientName: e.target.value})} className="h-12 rounded-xl" /></div>
                    <div className="grid grid-cols-2 gap-4">
                       <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-primary ml-1">Email</Label><Input value={form.clientEmail} onChange={e => setForm({...form, clientEmail: e.target.value})} className="h-11 rounded-xl" /></div>
                       <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-primary ml-1">Phone</Label><Input value={form.clientPhone} onChange={e => setForm({...form, clientPhone: e.target.value})} className="h-11 rounded-xl" /></div>
                    </div>
                 </div>

                 <div className="space-y-8">
                    <h3 className="text-xs font-black uppercase tracking-[0.3em] text-accent flex items-center gap-2"><Clock className="w-4 h-4" /> Temporal Mesh</h3>
                    <div className="space-y-2"><Label className="text-[10px] font-black uppercase ml-1">Date</Label><Input type="date" value={form.date} onChange={e => setForm({...form, date: e.target.value})} className="h-11 rounded-xl" /></div>
                    <div className="grid grid-cols-2 gap-4">
                       <div className="space-y-2"><Label className="text-[10px] font-black uppercase ml-1">Start</Label><Input type="time" value={form.startTime} onChange={e => setForm({...form, startTime: e.target.value})} className="h-11 rounded-xl" /></div>
                       <div className="space-y-2"><Label className="text-[10px] font-black uppercase ml-1">End</Label><Input type="time" value={form.endTime} onChange={e => setForm({...form, endTime: e.target.value})} className="h-11 rounded-xl" /></div>
                    </div>
                    <div className="space-y-2">
                       <Label className="text-[10px] font-black uppercase ml-1">Link / Location</Label>
                       <Input value={form.location} onChange={e => setForm({...form, location: e.target.value})} className="h-11 rounded-xl" />
                    </div>
                 </div>
              </div>

              <div className="space-y-6 pt-10 border-t border-border/10">
                 <h3 className="text-xs font-black uppercase tracking-[0.3em] text-primary flex items-center gap-2"><Users className="w-4 h-4" /> Participation Mesh</h3>
                 <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {staffMembers.map(member => {
                       const uid = member.uid || member.id;
                       const isSelected = form.participantIds.includes(uid);
                       return (
                          <div key={uid} onClick={() => toggleParticipant(uid)} className={cn("p-3 rounded-xl border-2 transition-all cursor-pointer flex items-center justify-between", isSelected ? "bg-primary/10 border-primary" : "bg-secondary/5 border-transparent")}>
                             <div className="flex items-center gap-3"><Avatar className="h-8 w-8"><AvatarFallback className="text-[8px] font-black">{member.name?.charAt(0)}</AvatarFallback></Avatar><span className="text-[10px] font-bold uppercase truncate">{member.name}</span></div>
                             {isSelected && <Check className="w-4 h-4 text-primary" />}
                          </div>
                       );
                    })}
                 </div>
              </div>
           </div>

           <DialogFooter className="pt-8 border-t border-border/20 shrink-0 gap-3">
              <Button variant="ghost" onClick={() => setIsDialogOpen(false)} className="rounded-xl h-12 px-8">Abort</Button>
              <Button onClick={() => handleSave(false)} disabled={isProcessing === 'save' || !form.title} className="flex-1 shadow-3xl h-14 rounded-2xl bg-primary text-white font-black uppercase text-xs">
                 {isProcessing === 'save' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                 Stabilize Meeting
              </Button>
           </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* --- FOLLOW-UP VIEWPORT DIALOG --- */}
      <Dialog open={isFollowUpOpen} onOpenChange={setIsFollowUpOpen}>
        <DialogContent className="glass-card border-none max-w-4xl rounded-[3rem] p-12 h-[80vh] flex flex-col shadow-3xl">
           <DialogHeader className="text-center space-y-4 shrink-0">
              <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 mx-auto">
                 <FileEdit className="w-10 h-10 text-primary" />
              </div>
              <DialogTitle className="text-3xl font-black uppercase">Follow-up Protocol</DialogTitle>
              <DialogDescription className="text-lg font-medium text-center">Stabilize meeting results and next steps.</DialogDescription>
           </DialogHeader>

           <div className="flex-1 py-8 space-y-8 overflow-y-auto custom-scrollbar pr-4">
              <div className="space-y-2">
                 <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Registry Outcome (Status)</Label>
                 <Select value={followUpForm.status} onValueChange={(v: any) => setFollowUpForm({...followUpForm, status: v})}>
                    <SelectTrigger className="h-12 rounded-xl bg-secondary/10 border-border/50"><SelectValue /></SelectTrigger>
                    <SelectContent className="rounded-xl">
                       <SelectItem value="COMPLETED">COMPLETED (Node Stabilized)</SelectItem>
                       <SelectItem value="NO_SHOW">NO-SHOW (Liaison Absent)</SelectItem>
                       <SelectItem value="CANCELLED">CANCELLED (Terminated)</SelectItem>
                    </SelectContent>
                 </Select>
              </div>

              <div className="space-y-2">
                 <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Internal Meeting Notes (Private)</Label>
                 <Textarea value={followUpForm.meetingNotes} onChange={e => setFollowUpForm({...followUpForm, meetingNotes: e.target.value})} className="min-h-[150px] rounded-3xl" placeholder="Record technical discovery details..." />
              </div>

              <div className="space-y-2">
                 <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Propagated Next Steps</Label>
                 <Textarea value={followUpForm.nextSteps} onChange={e => setFollowUpForm({...followUpForm, nextSteps: e.target.value})} className="min-h-[100px] rounded-3xl" placeholder="Define subsequent mission objectives..." />
              </div>
           </div>

           <DialogFooter className="pt-8 border-t border-border/20 shrink-0 gap-3">
              <Button variant="ghost" onClick={() => setIsFollowUpOpen(false)} className="rounded-xl h-12 px-8">Abort</Button>
              <div className="flex gap-4 flex-1">
                 {followUpForm.status === 'COMPLETED' && !selectedAppointment?.convertedProjectId && (
                    <Button variant="outline" onClick={() => handleOpenConvert(selectedAppointment)} className="h-12 px-8 rounded-xl font-black uppercase text-[10px] border-primary/20 text-primary">
                       <Rocket className="w-4 h-4 mr-2" /> Convert to Mission
                    </Button>
                 )}
                 <Button onClick={handleFollowUpSave} disabled={isProcessing === 'save_follow_up'} className="flex-1 shadow-3xl h-14 rounded-2xl bg-primary text-white font-black uppercase text-xs">
                    {isProcessing === 'save_follow_up' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <CheckCircle2 className="w-4 h-4 mr-2" />}
                    Save Follow-up
                 </Button>
              </div>
           </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* --- MISSION CONVERSION DIALOG --- */}
      <Dialog open={isConvertOpen} onOpenChange={setIsConvertOpen}>
        <DialogContent className="glass-card border-none max-w-4xl rounded-[3rem] p-12 shadow-3xl">
           <DialogHeader className="text-center space-y-4">
              <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 mx-auto shadow-inner">
                 <Rocket className="w-10 h-10 text-primary animate-pulse" />
              </div>
              <DialogTitle className="text-3xl font-black uppercase">Mission Conversion</DialogTitle>
              <DialogDescription className="text-lg font-medium">Initialize a new production project from this discovery node.</DialogDescription>
           </DialogHeader>

           <div className="py-8 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-10 bg-primary/5 rounded-[2rem] border border-primary/20">
                 <div className="space-y-4">
                    <Label className="text-[10px] font-black uppercase text-primary ml-1">Identity Mesh Resolution</Label>
                    {convertForm.clientId ? (
                      <div className="p-4 bg-background border border-primary/20 rounded-2xl flex items-center gap-3">
                         <UserCheck className="w-5 h-5 text-green-500" />
                         <span className="font-bold text-sm">Identity Resolved: {convertForm.companyName}</span>
                      </div>
                    ) : (
                      <div className="p-4 bg-background border border-orange-500/20 rounded-2xl flex items-center gap-3">
                         <UserPlus className="w-5 h-5 text-orange-500" />
                         <span className="font-bold text-sm">New Identity Initialization Required</span>
                      </div>
                    )}
                 </div>
                 <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-primary ml-1">Service Module</Label>
                    <Select value={convertForm.serviceId} onValueChange={v => setConvertForm({...convertForm, serviceId: v})}>
                       <SelectTrigger className="h-11 rounded-xl bg-background border-border/50"><SelectValue placeholder="Select Capability" /></SelectTrigger>
                       <SelectContent className="rounded-xl">
                          {services.map(s => <SelectItem key={s.id} value={s.id}>{s.title.toUpperCase()}</SelectItem>)}
                       </SelectContent>
                    </Select>
                 </div>
              </div>

              <div className="space-y-2">
                 <Label className="text-[10px] font-black uppercase text-primary ml-1">Production Narrative</Label>
                 <Textarea value={convertForm.description} onChange={e => setConvertForm({...convertForm, description: e.target.value})} className="min-h-[120px] rounded-3xl" />
              </div>
           </div>

           <DialogFooter className="gap-3">
              <Button variant="ghost" onClick={() => setIsConvertOpen(false)} className="rounded-xl h-12">Abort</Button>
              <Button onClick={handleFinalizeConversion} disabled={isProcessing === 'convert' || !convertForm.serviceId} className="flex-1 shadow-3xl h-14 rounded-2xl bg-primary text-white font-black uppercase text-xs tracking-widest">
                 {isProcessing === 'convert' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <ShieldCheck className="w-4 h-4 mr-2" />}
                 Initialize Mission Hub
              </Button>
           </DialogFooter>
        </DialogContent>
      </Dialog>
      
      <div className="pt-20 text-center space-y-6 opacity-30 select-none border-t border-border/20">
         <ShieldCheck className="w-6 h-6 text-primary mx-auto mb-4" />
         <p className="text-[9px] font-black uppercase tracking-[0.5em] px-4 leading-loose">
            APN BUSINESS OS • INTERNAL TEAM CALENDAR • PROTECTED IDENTITY MESH
         </p>
      </div>
    </div>
  );
}