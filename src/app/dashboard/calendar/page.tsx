
'use client';

import React, { useState, useMemo } from 'react';
import { 
  Calendar as CalendarIcon, 
  ChevronLeft, 
  ChevronRight, 
  Clock, 
  Target, 
  Briefcase, 
  Loader2, 
  Zap, 
  ShieldCheck,
  CheckCircle2,
  HeartPulse,
  LayoutGrid,
  ListTodo,
  FileText,
  Globe,
  Radio,
  Filter,
  ArrowUpRight,
  Bell,
  AlertCircle
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useQueryMesh, useFetchMesh } from '@/hooks/use-db-client';
import { usePermissions } from '@/hooks/use-permissions';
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
  addWeeks,
  subWeeks,
  addDays,
  subDays,
  isSameMonth,
  eachHourOfInterval,
  setHours,
  startOfDay,
  endOfDay,
  isAfter,
  isBefore
} from 'date-fns';
import { cn } from '@/lib/utils';
import { GlassCard } from '@/components/shared/glass';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { where } from 'firebase/firestore';

type CalendarView = 'month' | 'week' | 'day' | 'agenda';

interface CalendarEvent {
  id: string;
  type: 'PROJECT' | 'TASK' | 'LEAVE' | 'INVOICE' | 'DOMAIN' | 'HOSTING' | 'SSL' | 'CAMPAIGN' | 'REMINDER';
  title: string;
  start: Date;
  end?: Date;
  allDay?: boolean;
  status?: string;
  color: string;
  icon: any;
  resourceId: string;
}

export default function BusinessCalendarHub() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [activeView, setActiveView] = useState<CalendarView>('month');
  const [activeFilter, setActiveFilter] = useState<string>('ALL');
  const { profile, isLoaded: permissionsLoaded } = usePermissions();

  const isClient = profile?.roles?.includes('CLIENT');
  const isStaffMember = profile?.roles?.some((r: string) => r !== 'CLIENT');

  // --- OPTIMIZED CALENDAR MESH ---
  const clientConstraints = useMemo(() => {
    if (!profile?.uid || !permissionsLoaded) return [where('isDeleted', '==', true)];
    return !isStaffMember ? [where('clientId', '==', profile.uid)] : [];
  }, [isStaffMember, profile?.uid, permissionsLoaded]);
  
  const reminderConstraints = useMemo(() => {
    if (!profile?.uid || !permissionsLoaded) return [where('isDeleted', '==', true)];
    if (isStaffMember) return [];
    return [where('participants', 'array-contains', profile.uid)];
  }, [profile?.uid, isStaffMember, permissionsLoaded]);

  const fetchEnabled = !!profile && permissionsLoaded;

  const { data: projects, loading: loadingProjects } = useFetchMesh<any>('projects', clientConstraints, 100, fetchEnabled);
  const { data: tasks, loading: loadingTasks } = useFetchMesh<any>('tasks', clientConstraints, 100, fetchEnabled);
  const { data: leave, loading: loadingLeave } = useFetchMesh<any>('leave_requests', [where('status', '==', 'APPROVED')], 100, fetchEnabled && isStaffMember);
  const { data: invoices, loading: loadingInvoices } = useFetchMesh<any>('invoices', clientConstraints, 100, fetchEnabled);
  const { data: domains, loading: loadingDomains } = useFetchMesh<any>('domains', clientConstraints, 100, fetchEnabled);
  const { data: campaigns, loading: loadingCampaigns } = useFetchMesh<any>('newsletter_campaigns', [], 100, fetchEnabled && isStaffMember); 
  
  const { data: reminders, loading: loadingReminders } = useQueryMesh<any>('reminders', reminderConstraints, 100, fetchEnabled);

  const allEvents = useMemo(() => {
    const events: CalendarEvent[] = [];

    // --- TEMPORAL RESOLUTION MESH ---
    // Universal date parsing to handle native Timestamps or serialized strings.
    const resolveDate = (val: any) => val?.toDate ? val.toDate() : (val ? new Date(val) : null);

    projects.forEach(p => {
      const start = resolveDate(p.targetDate);
      if (start) events.push({
        id: `prj-${p.id}`, type: 'PROJECT', title: p.title, start,
        color: 'bg-primary', icon: Briefcase, resourceId: p.id, status: p.status
      });
    });

    tasks.forEach(t => {
      const start = resolveDate(t.dueDate);
      if (start) events.push({
        id: `tsk-${t.id}`, type: 'TASK', title: t.title, start,
        color: 'bg-accent', icon: ListTodo, resourceId: t.projectId
      });
    });

    if (isStaffMember) {
      leave.forEach(l => {
        const start = resolveDate(l.startDate);
        const end = resolveDate(l.endDate);
        if (start) events.push({
          id: `lev-${l.id}`, type: 'LEAVE', title: `${l.employeeName} (${l.type})`,
          start, end: end || undefined, allDay: true,
          color: 'bg-orange-500', icon: HeartPulse, resourceId: l.employeeId
        });
      });
    }

    invoices.forEach(i => {
      const start = resolveDate(i.dueDate);
      if (start) events.push({
        id: `inv-${i.id}`, type: 'INVOICE', title: `Invoice ${i.displayId}`,
        start, color: 'bg-green-500', icon: FileText, resourceId: i.id
      });
    });

    domains.forEach(d => {
      const exp = resolveDate(d.expiryDate);
      const hostExp = resolveDate(d.hostingExpiry);
      if (exp) events.push({
        id: `dom-${d.id}`, type: 'DOMAIN', title: `Domain: ${d.domain}`,
        start: exp, color: 'bg-cyan-500', icon: Globe, resourceId: d.id
      });
      if (hostExp) events.push({
        id: `host-${d.id}`, type: 'HOSTING', title: `Hosting: ${d.domain}`,
        start: hostExp, color: 'bg-purple-500', icon: Zap, resourceId: d.id
      });
    });

    if (isStaffMember) {
      campaigns.forEach(c => {
        const start = resolveDate(c.scheduledAt);
        if (start) events.push({
          id: `camp-${c.id}`, type: 'CAMPAIGN', title: c.subject,
          start, color: 'bg-rose-500', icon: Radio, resourceId: c.id
        });
      });
    }

    reminders.forEach(r => {
      const start = resolveDate(r.nextOccurrence);
      if (start) events.push({
        id: `rem-${r.id}`, type: 'REMINDER', title: r.title,
        start, color: 'bg-indigo-500', icon: Bell, resourceId: r.id
      });
    });

    return events;
  }, [projects, tasks, leave, invoices, domains, campaigns, reminders, isStaffMember]);

  const filteredEvents = useMemo(() => {
    if (activeFilter === 'ALL') return allEvents;
    return allEvents.filter(e => e.type === activeFilter);
  }, [allEvents, activeFilter]);

  const next = () => {
    if (activeView === 'month') setCurrentDate(addMonths(currentDate, 1));
    else if (activeView === 'week') setCurrentDate(addWeeks(currentDate, 1));
    else setCurrentDate(addDays(currentDate, 1));
  };

  const prev = () => {
    if (activeView === 'month') setCurrentDate(subMonths(currentDate, 1));
    else if (activeView === 'week') setCurrentDate(subWeeks(currentDate, 1));
    else setCurrentDate(addDays(currentDate, -1));
  };

  const isLoading = !permissionsLoaded || loadingProjects || loadingTasks || (loadingLeave && isStaffMember) || loadingInvoices || loadingDomains || (loadingCampaigns && isStaffMember) || loadingReminders;

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">Syncing calendar data...</p>
      </div>
    );
  }

  return (
    <div className="space-y-12 pb-32">
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-8">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            Calendar
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-w-xl">
            View project deadlines, schedule, and team availability in one place.
          </p>
        </div>
        
        <div className="flex flex-wrap items-center gap-4">
           <Tabs value={activeView} onValueChange={(v: any) => setActiveView(v)} className="bg-secondary/30 p-1 rounded-2xl border border-border/50 h-auto">
              <TabsList className="bg-transparent gap-1">
                 <TabsTrigger value="month" className="rounded-xl px-4 py-2 font-black text-[10px] uppercase tracking-widest">Month</TabsTrigger>
                 <TabsTrigger value="week" className="rounded-xl px-4 py-2 font-black text-[10px] uppercase tracking-widest">Week</TabsTrigger>
                 <TabsTrigger value="day" className="rounded-xl px-4 py-2 font-black text-[10px] uppercase tracking-widest">Day</TabsTrigger>
                 <TabsTrigger value="agenda" className="rounded-xl px-4 py-2 font-black text-[10px] uppercase tracking-widest">Agenda</TabsTrigger>
              </TabsList>
           </Tabs>

           <div className="flex items-center bg-secondary/30 rounded-2xl border border-border/50 p-1 backdrop-blur-sm">
             <Button variant="ghost" size="icon" onClick={prev} className="rounded-xl h-10 w-10"><ChevronLeft className="w-5 h-5" /></Button>
             <span className="px-6 text-[10px] font-black uppercase tracking-[0.2em] min-w-[160px] text-center">
               {format(currentDate, activeView === 'day' ? 'MMM dd, yyyy' : 'MMMM yyyy')}
             </span>
             <Button variant="ghost" size="icon" onClick={next} className="rounded-xl h-10 w-10"><ChevronRight className="w-5 h-5" /></Button>
           </div>
           
           <Button onClick={() => setCurrentDate(new Date())} variant="outline" className="h-12 px-6 rounded-2xl border-border/50 text-[10px] font-black uppercase tracking-widest">Today</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-3">
          <Card className="border-none glass-card overflow-hidden shadow-2xl">
            <CardContent className="p-0">
               {activeView === 'month' && <MonthView date={currentDate} events={filteredEvents} />}
               {activeView === 'week' && <WeekView date={currentDate} events={filteredEvents} />}
               {activeView === 'day' && <DayView date={currentDate} events={filteredEvents} />}
               {activeView === 'agenda' && <AgendaView date={currentDate} events={filteredEvents} />}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-8">
           <GlassCard className="p-8 space-y-8">
              <div className="space-y-2">
                 <h3 className="text-sm font-black uppercase tracking-widest text-primary flex items-center gap-2">
                    <Filter className="w-4 h-4" /> Event Filters
                 </h3>
                 <p className="text-[10px] font-medium text-muted-foreground">Select data sources to show on the calendar.</p>
              </div>
              
              <div className="space-y-2">
                 {[
                    { id: 'ALL', label: 'All Events', icon: LayoutGrid },
                    { id: 'PROJECT', label: 'Project Deadlines', icon: Briefcase, restricted: false },
                    { id: 'TASK', label: 'Tasks', icon: ListTodo, restricted: false },
                    { id: 'LEAVE', label: 'Absence', icon: HeartPulse, restricted: !isStaffMember },
                    { id: 'INVOICE', label: 'Invoices', icon: FileText, restricted: false },
                    { id: 'DOMAIN', label: 'Asset Renewals', icon: Globe, restricted: false },
                    { id: 'CAMPAIGN', label: 'Campaigns', icon: Radio, restricted: !isStaffMember },
                    { id: 'REMINDER', label: 'Reminders', icon: Bell, restricted: false },
                 ].filter(s => !s.restricted).map((source) => (
                   <button
                    key={source.id}
                    onClick={() => setActiveFilter(source.id)}
                    className={cn(
                      "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-left",
                      activeFilter === source.id ? "bg-primary text-primary-foreground shadow-lg" : "hover:bg-secondary/10 text-muted-foreground"
                    )}
                   >
                     <source.icon className={cn("w-4 h-4", activeFilter === source.id ? "" : "text-primary/60")} />
                     <span className="text-[10px] font-black uppercase tracking-widest">{source.label}</span>
                   </button>
                 ))}
              </div>
           </GlassCard>

           <div className="p-8 bg-primary/5 rounded-[2.5rem] border border-primary/10 space-y-6">
              <h4 className="text-[10px] font-black uppercase tracking-widest text-primary">Timezone Status</h4>
              <div className="space-y-4">
                 <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-muted-foreground">Active Timezone</span>
                    <Badge variant="outline" className="text-[9px] font-mono">{Intl.DateTimeFormat().resolvedOptions().timeZone}</Badge>
                 </div>
                 <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-muted-foreground">Status</span>
                    <StatusIndicator status="success" label="Synced" showDot={true} />
                 </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}

function MonthView({ date, events }: { date: Date, events: CalendarEvent[] }) {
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
          {calendarDays.map((day, i) => {
            const dayEvents = events.filter(e => isSameDay(e.start, day));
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
                    "text-[10px] font-black h-6 w-6 flex items-center justify-center rounded-lg transition-all",
                    isToday(day) ? "bg-primary text-white shadow-lg" : "text-muted-foreground"
                  )}>
                    {format(day, 'd')}
                  </span>
                </div>
                <div className="flex-1 space-y-1 overflow-y-auto custom-scrollbar max-h-[100px] px-1">
                  {dayEvents.slice(0, 4).map(ev => (
                    <div key={ev.id} className={cn(
                      "px-2 py-1 rounded-lg flex items-center gap-2 border-l-2 group cursor-pointer transition-all hover:scale-[1.02]",
                      ev.color, "bg-opacity-10", ev.color.replace('bg-', 'border-')
                    )}>
                      <ev.icon className={cn("w-3 h-3", ev.color.replace('bg-', 'text-'))} />
                      <p className="text-[9px] font-bold truncate leading-tight">{ev.title}</p>
                    </div>
                  ))}
                  {dayEvents.length > 4 && (
                    <p className="text-[8px] font-black uppercase text-muted-foreground text-center pt-1">+{dayEvents.length - 4} more</p>
                  )}
                </div>
              </div>
            );
          })}
       </div>
    </div>
  );
}

function WeekView({ date, events }: { date: Date, events: CalendarEvent[] }) {
  const weekStart = startOfWeek(date, { weekStartsOn: 1 });
  const weekEnd = endOfWeek(date, { weekStartsOn: 1 });
  const weekDays = eachDayOfInterval({ start: weekStart, end: weekEnd });
  const hours = eachHourOfInterval({ start: setHours(startOfDay(date), 0), end: setHours(startOfDay(date), 23) });

  return (
    <div className="flex flex-col overflow-x-auto custom-scrollbar">
       <div className="flex border-b border-border/30 bg-secondary/5 min-w-[800px]">
          <div className="w-16 shrink-0 border-r border-border/20" />
          {weekDays.map(day => (
            <div key={day.toISOString()} className="flex-1 p-4 text-center border-r border-border/20 last:border-0">
               <p className="text-[8px] font-black uppercase tracking-widest text-muted-foreground">{format(day, 'EEEE')}</p>
               <p className={cn(
                 "text-lg font-black mt-1",
                 isToday(day) ? "text-primary" : "text-foreground"
               )}>{format(day, 'dd')}</p>
            </div>
          ))}
       </div>
       <div className="relative flex min-w-[800px] h-[600px] overflow-y-auto custom-scrollbar">
          <div className="w-16 shrink-0 flex flex-col">
             {hours.map(h => (
               <div key={h.toISOString()} className="h-20 border-b border-border/20 border-r p-2 text-[8px] font-black text-muted-foreground/60 uppercase">
                  {format(h, 'HH:mm')}
               </div>
             ))}
          </div>
          <div className="flex-1 flex relative">
             {weekDays.map(day => {
               const dayEvents = events.filter(e => isSameDay(e.start, day));
               return (
                 <div key={day.toISOString()} className="flex-1 border-r border-border/20 last:border-0 relative h-[1920px]">
                    {dayEvents.map(ev => {
                      const hour = ev.start.getHours();
                      const minute = ev.start.getMinutes();
                      const top = (hour * 80) + (minute / 60 * 80);
                      
                      return (
                        <div 
                          key={ev.id}
                          className={cn(
                            "absolute left-1 right-1 p-2 rounded-xl border-l-4 shadow-xl z-20 transition-all hover:scale-[1.02] cursor-pointer",
                            ev.color, "bg-opacity-20", ev.color.replace('bg-', 'border-')
                          )}
                          style={{ top: `${top}px`, minHeight: '40px' }}
                        >
                           <div className="flex items-center gap-2">
                             <ev.icon className={cn("w-3 h-3", ev.color.replace('bg-', 'text-'))} />
                             <p className="text-[10px] font-black leading-tight line-clamp-1">{ev.title}</p>
                           </div>
                        </div>
                      );
                    })}
                 </div>
               );
             })}
          </div>
       </div>
    </div>
  );
}

function DayView({ date, events }: { date: Date, events: CalendarEvent[] }) {
  const dayEvents = events.filter(e => isSameDay(e.start, date)).sort((a, b) => a.start.getTime() - b.start.getTime());
  const hours = eachHourOfInterval({ start: setHours(startOfDay(date), 0), end: setHours(startOfDay(date), 23) });

  return (
    <div className="flex flex-col h-[700px]">
       <div className="p-8 border-b border-border/30 bg-secondary/5 flex justify-between items-center">
          <div className="space-y-1">
             <h2 className="text-3xl font-black tracking-tighter">{format(date, 'EEEE, MMMM dd')}</h2>
             <p className="text-[10px] font-black uppercase tracking-widest text-primary">{dayEvents.length} Events Today</p>
          </div>
          <Badge variant="outline" className="px-4 py-1.5 uppercase font-black tracking-widest">{isToday(date) ? 'Live' : 'Calendar Entry'}</Badge>
       </div>
       <div className="flex-1 overflow-y-auto custom-scrollbar flex">
          <div className="w-24 shrink-0 bg-secondary/5 border-r border-border/20">
             {hours.map(h => (
               <div key={h.toISOString()} className="h-24 p-4 text-[10px] font-black text-muted-foreground/40 border-b border-border/10 text-right">
                  {format(h, 'HH:mm')}
               </div>
             ))}
          </div>
          <div className="flex-1 relative bg-secondary/[0.02]">
             {dayEvents.map(ev => {
               const hour = ev.start.getHours();
               const minute = ev.start.getMinutes();
               const top = (hour * 96) + (minute / 60 * 96);
               
               return (
                 <div 
                  key={ev.id}
                  className={cn(
                    "absolute left-4 right-4 p-6 rounded-[2rem] border-l-8 shadow-2xl z-20 group hover:scale-[1.02] transition-all",
                    ev.color, "bg-opacity-10", ev.color.replace('bg-', 'border-')
                  )}
                  style={{ top: `${top}px`, minHeight: '80px' }}
                 >
                    <div className="flex justify-between items-start">
                       <div className="flex items-center gap-6">
                          <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center bg-white/50", ev.color.replace('bg-', 'text-'))}>
                             <ev.icon className="w-6 h-6" />
                          </div>
                          <div>
                             <p className="text-[9px] font-black uppercase tracking-[0.2em] opacity-60">{ev.type}</p>
                             <h4 className="text-xl font-black tracking-tight mt-1">{ev.title}</h4>
                          </div>
                       </div>
                       <Button variant="ghost" size="icon" className="rounded-full opacity-0 group-hover:opacity-100 transition-opacity"><ArrowUpRight className="w-5 h-5" /></Button>
                    </div>
                 </div>
               );
             })}
          </div>
       </div>
    </div>
  );
}

function AgendaView({ date, events }: { date: Date, events: CalendarEvent[] }) {
  const upcoming = events
    .filter(e => isAfter(e.start, startOfDay(date)))
    .sort((a, b) => a.start.getTime() - b.start.getTime())
    .slice(0, 15);

  return (
    <div className="flex flex-col">
       <div className="p-8 border-b border-border/30 bg-secondary/5">
          <h2 className="text-2xl font-black tracking-tight">Upcoming Schedule</h2>
          <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-1">Nearing deadlines and events</p>
       </div>
       <div className="p-8 space-y-4">
          {upcoming.length === 0 ? (
            <div className="p-12 text-center border-2 border-dashed border-border/30 rounded-3xl opacity-40">
               <Info className="w-12 h-12 mx-auto mb-4" />
               <p className="text-sm font-black uppercase tracking-widest">No upcoming schedule found.</p>
            </div>
          ) : (
            upcoming.map((ev) => (
              <div key={ev.id} className="flex flex-col md:flex-row md:items-center justify-between p-6 bg-secondary/10 rounded-[2rem] border border-transparent hover:border-primary/20 transition-all group">
                 <div className="flex items-center gap-8">
                    <div className="text-center min-w-[80px]">
                       <p className="text-sm font-black text-primary">{format(ev.start, 'MMM dd')}</p>
                       <p className="text-[10px] font-bold text-muted-foreground uppercase">{format(ev.start, 'HH:mm')}</p>
                    </div>
                    <div className="w-[1px] h-12 bg-border/50 hidden md:block" />
                    <div className="flex items-center gap-6">
                       <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center", ev.color, "bg-opacity-10")}>
                          <ev.icon className={cn("w-6 h-6", ev.color.replace('bg-', 'text-'))} />
                       </div>
                       <div>
                          <p className="text-[9px] font-black uppercase tracking-widest text-primary opacity-60">{ev.type}</p>
                          <h4 className="text-lg font-black tracking-tight mt-0.5">{ev.title}</h4>
                       </div>
                    </div>
                 </div>
                 <div className="mt-4 md:mt-0 flex gap-4">
                    <StatusIndicator status="success" label="Active" />
                    <Button variant="ghost" size="icon" className="rounded-xl h-10 w-10 opacity-0 group-hover:opacity-100 transition-opacity"><MoreVertical className="w-4 h-4" /></Button>
                 </div>
              </div>
            ))
          )}
       </div>
    </div>
  );
}
