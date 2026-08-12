'use client';

import React, { useState, useMemo } from 'react';
import { 
  Calendar as CalendarIcon, 
  ChevronLeft, 
  ChevronRight, 
  Clock, 
  Target, 
  Plane, 
  Briefcase, 
  Loader2, 
  Zap, 
  ShieldCheck,
  CheckCircle2,
  Info,
  ExternalLink,
  Users
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useQueryMesh } from '@/hooks/use-db-client';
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
  isToday 
} from 'date-fns';
import { cn } from '@/lib/utils';
import { GlassCard, GlassSurface } from '@/components/shared/glass';

/**
 * APN Unified Business Calendar
 * Planetary orchestration of project deadlines, task termini, and personnel leave.
 */
export default function BusinessCalendarHub() {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  // High-Fidelity Data Meshes
  const { data: projects, loading: loadingProjects } = useQueryMesh<any>('projects');
  const { data: tasks, loading: loadingTasks } = useQueryMesh<any>('tasks');
  const { data: leave, loading: loadingLeave } = useQueryMesh<any>('leave_requests', [
    { type: 'where', field: 'status', op: '==', value: 'APPROVED' } as any
  ]);

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart, { weekStartsOn: 1 });
  const endDate = endOfWeek(monthEnd, { weekStartsOn: 1 });
  const calendarDays = eachDayOfInterval({ start: startDate, end: endDate });

  const events = useMemo(() => {
    const list: any[] = [];

    projects.forEach(p => {
      if (p.targetDate) {
        list.push({ id: `p-${p.id}`, type: 'PROJECT', date: p.targetDate.toDate(), title: p.title, label: 'DEADLINE', color: 'bg-primary' });
      }
    });

    tasks.forEach(t => {
      if (t.dueDate) {
        list.push({ id: `t-${t.id}`, type: 'TASK', date: new Date(t.dueDate), title: t.title, label: 'TASK', color: 'bg-accent' });
      }
    });

    leave.forEach(l => {
      const lStart = l.startDate.toDate();
      const lEnd = l.endDate.toDate();
      const leaveDays = eachDayOfInterval({ start: lStart, end: lEnd });
      leaveDays.forEach(day => {
        list.push({ 
          id: `l-${l.id}-${day.getTime()}`, 
          type: 'LEAVE', 
          date: day, 
          title: l.employeeName, 
          label: l.type, 
          color: 'bg-orange-500' 
        });
      });
    });

    return list;
  }, [projects, tasks, leave]);

  const selectedDateEvents = useMemo(() => {
    return events.filter(e => isSameDay(e.date, new Date()));
  }, [events]);

  if (loadingProjects || loadingTasks || loadingLeave) {
    return <div className="flex justify-center p-24"><Loader2 className="animate-spin text-primary" /></div>;
  }

  return (
    <div className="space-y-12 pb-32">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">Business Calendar</h1>
          <p className="text-muted-foreground text-lg font-medium max-w-xl">Forensic visualization of ecosystem termini and personnel availability.</p>
        </div>
        <div className="flex items-center bg-secondary/30 rounded-2xl border border-border/50 p-1">
          <Button variant="ghost" size="icon" onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}><ChevronLeft className="w-5 h-5" /></Button>
          <span className="px-6 text-sm font-black uppercase tracking-[0.2em] min-w-[180px] text-center">
            {format(currentMonth, 'MMMM yyyy')}
          </span>
          <Button variant="ghost" size="icon" onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}><ChevronRight className="w-5 h-5" /></Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Main Grid Mesh */}
        <Card className="lg:col-span-3 border-none glass-card overflow-hidden">
          <div className="grid grid-cols-7 border-b border-border/30 bg-secondary/10">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => (
              <div key={d} className="p-4 text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground text-center">{d}</div>
            ))}
          </div>
          <div className="grid grid-cols-7">
            {calendarDays.map((day, i) => {
              const dayEvents = events.filter(e => isSameDay(e.date, day));
              const isCurrentMonth = isSameDay(startOfMonth(day), monthStart);
              
              return (
                <div 
                  key={day.toISOString()} 
                  className={cn(
                    "min-h-[140px] p-4 border-r border-b border-border/20 transition-all hover:bg-primary/[0.02]",
                    !isCurrentMonth && "opacity-20 bg-secondary/5",
                    isToday(day) && "bg-primary/[0.03]"
                  )}
                >
                  <div className="flex justify-between items-start mb-3">
                    <span className={cn(
                      "text-sm font-black h-7 w-7 flex items-center justify-center rounded-lg",
                      isToday(day) ? "bg-primary text-white shadow-lg" : "text-muted-foreground"
                    )}>
                      {format(day, 'd')}
                    </span>
                  </div>
                  <div className="space-y-1.5 overflow-y-auto max-h-[100px] custom-scrollbar pr-1">
                    {dayEvents.map(ev => (
                      <div key={ev.id} className={cn(
                        "px-2 py-1 rounded-md flex flex-col gap-0.5 group cursor-pointer hover:scale-[1.02] transition-transform",
                        ev.color, "bg-opacity-10 border-l-2", ev.color.replace('bg-', 'border-')
                      )}>
                        <p className="text-[8px] font-black uppercase tracking-tighter opacity-60 leading-none">{ev.label}</p>
                        <p className="text-[10px] font-bold truncate leading-tight">{ev.title}</p>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Intelligence Sidebar */}
        <div className="space-y-8">
           <GlassCard className="p-8 space-y-6">
              <h3 className="text-sm font-black uppercase tracking-widest text-primary flex items-center gap-2">
                 <Zap className="w-4 h-4" /> Capacity Mesh
              </h3>
              <div className="space-y-4">
                 <div className="p-4 bg-secondary/5 rounded-2xl border border-border/50">
                    <p className="text-[9px] font-black uppercase text-muted-foreground">Personnel Availability</p>
                    <p className="text-xl font-black mt-1">{leave.filter(l => isSameDay(l.startDate.toDate(), new Date())).length} Absent Today</p>
                 </div>
                 <div className="p-4 bg-secondary/5 rounded-2xl border border-border/50">
                    <p className="text-[9px] font-black uppercase text-muted-foreground">Terminal Deadlines</p>
                    <p className="text-xl font-black mt-1">{events.filter(e => e.type === 'PROJECT' && isSameDay(e.date, new Date())).length} Today</p>
                 </div>
              </div>
           </GlassCard>

           <Card className="border-none glass-card p-8">
              <h3 className="text-sm font-black uppercase tracking-widest text-primary mb-6">Legend Protocol</h3>
              <div className="space-y-4">
                 <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full bg-primary" />
                    <span className="text-xs font-bold uppercase tracking-widest">Project Termini</span>
                 </div>
                 <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full bg-accent" />
                    <span className="text-xs font-bold uppercase tracking-widest">Mission Tasks</span>
                 </div>
                 <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full bg-orange-500" />
                    <span className="text-xs font-bold uppercase tracking-widest">Personnel Absence</span>
                 </div>
              </div>
           </Card>

           <div className="p-8 bg-primary/5 rounded-[2.5rem] border border-primary/10 space-y-4">
              <div className="flex items-center gap-3">
                 <ShieldCheck className="w-4 h-4 text-primary" />
                 <p className="text-[10px] font-black uppercase tracking-widest">Temporal Intelligence</p>
              </div>
              <p className="text-[10px] font-medium text-muted-foreground leading-relaxed uppercase tracking-wider">
                This registry node forensicially aggregates all temporal data from production and HR meshes to provide an optimal oversight of ecosystem capacity.
              </p>
           </div>
        </div>
      </div>
    </div>
  );
}

import { Menu } from 'lucide-react';
