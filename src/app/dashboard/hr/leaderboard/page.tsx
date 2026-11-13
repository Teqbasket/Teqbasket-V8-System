'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { 
  Trophy, 
  Target, 
  Zap, 
  Clock, 
  ArrowUpRight, 
  Loader2, 
  Search, 
  Filter, 
  Medal, 
  Crown,
  ChevronRight,
  ShieldCheck,
  TrendingUp,
  User,
  Users,
  Briefcase,
  History,
  Info,
  Star,
  Award,
  AlertCircle,
  RefreshCcw,
  Terminal,
  ExternalLink,
  Copy
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { useQueryMesh } from '@/hooks/use-db-client';
import { usePermissions } from '@/hooks/use-permissions';
import { calculateRankings } from '@/lib/performance-scoring';
import { 
  startOfDay, 
  endOfDay, 
  startOfWeek, 
  endOfWeek, 
  startOfMonth, 
  endOfMonth, 
  startOfQuarter, 
  endOfQuarter,
  format
} from 'date-fns';
import { cn } from '@/lib/utils';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { EmptyState } from '@/components/shared/empty-state';
import { useToast } from '@/hooks/use-toast';

type Period = 'all' | 'today' | 'week' | 'month' | 'quarter';

export default function TeamLeaderboard() {
  const [period, setPeriod] = useState<Period>('month');
  const [deptFilter, setDeptFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  
  const { profile, isLoaded: permissionsLoaded } = usePermissions();
  const { toast } = useToast();

  const isStaffMember = permissionsLoaded && profile?.roles?.some((r: string) => r !== 'CLIENT');

  // 1. Registry Synchronization Mesh - Real-time listeners for production telemetry
  const { data: staff, loading: loadingStaff, error: errorStaff } = useQueryMesh<any>('hr_employees', [], 100, permissionsLoaded);
  const { data: tasks, loading: loadingTasks, error: errorTasks } = useQueryMesh<any>('tasks', [], 500, permissionsLoaded);
  const { data: projects, loading: loadingProjects, error: errorProjects } = useQueryMesh<any>('projects', [], 100, permissionsLoaded);
  const { data: timeEntries, loading: loadingTime, error: errorTime } = useQueryMesh<any>('timeEntries', [], 1000, permissionsLoaded);

  // 2. Temporal Interval Resolution
  const interval = useMemo(() => {
    const now = new Date();
    switch (period) {
      case 'today': return { start: startOfDay(now), end: endOfDay(now) };
      case 'week': return { start: startOfWeek(now, { weekStartsOn: 1 }), end: endOfWeek(now, { weekStartsOn: 1 }) };
      case 'month': return { start: startOfMonth(now), end: endOfMonth(now) };
      case 'quarter': return { start: startOfQuarter(now), end: endOfQuarter(now) };
      default: return undefined;
    }
  }, [period]);

  // 3. Performance Ranking Synthesis
  const leaderboard = useMemo(() => {
    if (loadingStaff || loadingTasks || loadingProjects || loadingTime || staff.length === 0) return [];

    try {
      const allRanks = calculateRankings(staff, tasks, projects, timeEntries, interval);
      
      return allRanks
        .map(rank => {
          const member = staff.find(s => s.uid === rank.uid || s.id === rank.uid);
          return {
            ...rank,
            member
          };
        })
        .filter(item => {
          const matchesSearch = item.member?.name?.toLowerCase().includes(searchQuery.toLowerCase());
          const matchesDept = deptFilter === 'ALL' || item.member?.department === deptFilter;
          return matchesSearch && matchesDept;
        })
        .sort((a, b) => a.overallRank - b.overallRank);
    } catch (e) {
      console.error('[LEADERBOARD] Synthesis Error:', e);
      return [];
    }
  }, [staff, tasks, projects, timeEntries, interval, searchQuery, deptFilter, loadingStaff, loadingTasks, loadingProjects, loadingTime]);

  const departments = useMemo(() => {
    const set = new Set<string>();
    staff.forEach(s => { if (s.department) set.add(s.department); });
    return Array.from(set);
  }, [staff]);

  const isLoading = !permissionsLoaded || loadingStaff || loadingTasks || loadingProjects || loadingTime;
  const activeError = errorStaff || errorTasks || errorProjects || errorTime;

  // --- DIAGNOSTIC UTILITIES ---
  const extractIndexUrl = (error: any): string | null => {
    if (!error?.message) return null;
    const match = error.message.match(/https?:\/\/console\.firebase\.google\.com[^\s]+/);
    return match ? match[0] : null;
  };

  const copyErrorToClipboard = (error: any) => {
    if (!error) return;
    const payload = JSON.stringify({
      code: error.code || 'UNKNOWN',
      message: error.message,
      stack: error.stack,
      timestamp: new Date().toISOString()
    }, null, 2);
    
    navigator.clipboard.writeText(payload);
    toast({ title: "Diagnostics Copied", description: "Error node saved to clipboard." });
  };

  const renderDiagnosticPanel = (error: any) => {
    if (!error || !isStaffMember) return null;
    
    const indexUrl = extractIndexUrl(error);
    const errorCode = (error as any).code || 'FIRESTORE_EXCEPTION';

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
           
           <div className="p-4 bg-background/50 rounded-xl border border-destructive/10">
              <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-2">Technical Narrative</p>
              <p className="text-xs font-medium text-destructive leading-relaxed font-mono whitespace-pre-wrap">{error.message}</p>
           </div>
        </div>

        <div className="flex flex-wrap gap-4 pt-2">
           {indexUrl && (
             <Button 
              onClick={() => window.open(indexUrl, '_blank')}
              className="bg-destructive hover:bg-destructive/90 text-white font-black uppercase text-[10px] tracking-widest rounded-xl h-11 px-6 gap-2"
             >
                <ExternalLink className="w-4 h-4" /> Create Required Index
             </Button>
           )}
           <Button 
            variant="outline" 
            onClick={() => copyErrorToClipboard(error)}
            className="rounded-xl border-destructive/20 text-destructive h-11 px-6 gap-2 text-[10px] font-black uppercase tracking-widest"
           >
              <Copy className="w-4 h-4" /> Copy Error Details
           </Button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-12 pb-32">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            Leaderboard
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-xl">
            High-fidelity performance metrics synthesized from real-time operational registries.
          </p>
        </div>
      </div>

      <Card className="border-none glass-card p-4 md:p-6">
        <div className="flex flex-col lg:flex-row items-center gap-6">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Query Name..." 
              className="pl-12 h-12 rounded-2xl"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>
          
          <div className="flex items-center gap-4 w-full lg:w-auto">
            <Select value={period} onValueChange={(v: any) => setPeriod(v)}>
              <SelectTrigger className="w-full lg:w-48 h-12 rounded-2xl">
                <SelectValue placeholder="Period" />
              </SelectTrigger>
              <SelectContent className="rounded-2xl">
                <SelectItem value="all">ALL TIME</SelectItem>
                <SelectItem value="today">TODAY</SelectItem>
                <SelectItem value="week">THIS WEEK</SelectItem>
                <SelectItem value="month">THIS MONTH</SelectItem>
                <SelectItem value="quarter">THIS QUARTER</SelectItem>
              </SelectContent>
            </Select>

            <Select value={deptFilter} onValueChange={setDeptFilter}>
              <SelectTrigger className="w-full lg:w-48 h-12 rounded-2xl">
                <SelectValue placeholder="Department" />
              </SelectTrigger>
              <SelectContent className="rounded-2xl">
                <SelectItem value="ALL">ALL DEPARTMENTS</SelectItem>
                {departments.map(d => (
                  <SelectItem key={d} value={d}>{d.toUpperCase()}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </Card>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-32 space-y-4 text-center">
          <Loader2 className="w-12 h-12 text-primary animate-spin" />
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">Synchronizing Metrics...</p>
        </div>
      ) : activeError ? (
        <div className="p-12 text-center glass-card border-destructive/20 bg-destructive/5 rounded-[3rem] space-y-4 shadow-2xl">
          <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
          <div className="space-y-2">
            <p className="text-sm font-black uppercase tracking-widest text-destructive">Resolution Failure</p>
            <p className="text-xs font-medium text-muted-foreground">Unable to resolve the performance mesh. This may be due to missing composite indexes.</p>
          </div>
          
          {renderDiagnosticPanel(activeError)}

          <Button variant="outline" className="mt-10 rounded-2xl h-12 px-10 gap-2 font-black uppercase text-xs border-destructive/20 text-destructive hover:bg-destructive/5 shadow-xl transition-all" onClick={() => window.location.reload()}>
            <RefreshCcw className="w-4 h-4" /> Retry Handshake
          </Button>
        </div>
      ) : leaderboard.length === 0 ? (
        <EmptyState 
          icon={Trophy} 
          title="No Data Resolved" 
          description="No identity nodes were resolved for the current parameters." 
        />
      ) : (
        <div className="space-y-12">
          {/* Top 3 Visual Mesh */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
             {leaderboard.slice(0, 3).map((item, i) => {
               const colors = [
                 "from-yellow-400/20 via-yellow-400/5 to-transparent border-yellow-400/30",
                 "from-slate-300/20 via-slate-300/5 to-transparent border-slate-300/30",
                 "from-orange-400/20 via-orange-400/5 to-transparent border-orange-400/30",
               ];
               const icons = [Crown, Medal, Award];
               const Icon = icons[i];

               return (
                 <Card key={item.uid} className={cn(
                   "border-none glass-card p-10 relative overflow-hidden group hover:scale-[1.03] transition-all duration-700",
                   "bg-gradient-to-br", colors[i]
                 )}>
                    <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none group-hover:scale-110 group-hover:opacity-20 transition-all duration-700">
                       <Icon className="w-32 h-32" />
                    </div>
                    <div className="relative z-10 flex flex-col items-center text-center space-y-6">
                       <div className="relative">
                          <Avatar className="h-24 w-24 border-4 border-background shadow-2xl rounded-[2.5rem]">
                            <AvatarImage src={item.member?.photoURL} className="object-cover" />
                            <AvatarFallback className="text-2xl font-black bg-primary/10 text-primary">{item.member?.name?.charAt(0)}</AvatarFallback>
                          </Avatar>
                          <div className={cn(
                            "absolute -bottom-2 -right-2 h-10 w-10 rounded-2xl flex items-center justify-center border-2 border-background shadow-xl font-black text-sm",
                            i === 0 ? "bg-yellow-400 text-yellow-950" : i === 1 ? "bg-slate-300 text-slate-900" : "bg-orange-400 text-orange-950"
                          )}>
                             #{i + 1}
                          </div>
                       </div>
                       <div className="space-y-1">
                          <h3 className="text-2xl font-black tracking-tight">{item.member?.name}</h3>
                          <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{item.member?.role}</p>
                       </div>
                       <div className="space-y-2 w-full">
                          <div className="flex justify-between items-end px-1">
                             <span className="text-[9px] font-black uppercase text-primary">Rating</span>
                             <span className="text-2xl font-black">{item.score}</span>
                          </div>
                          <Progress value={item.score} className="h-2" />
                       </div>
                       <Link href={`/dashboard/hr/${item.uid}`} className="w-full pt-4">
                          <Button variant="outline" className="w-full rounded-xl gap-2 font-black uppercase text-[10px] tracking-widest h-11 border-border/50 hover:bg-primary hover:text-white transition-all">
                             View Node <ChevronRight className="w-3.5 h-3.5" />
                          </Button>
                       </Link>
                    </div>
                 </Card>
               );
             })}
          </div>

          {/* Main Registry Table */}
          <Card className="border-none glass-card overflow-hidden">
            <div className="overflow-x-auto">
               <table className="w-full text-left">
                  <thead className="bg-secondary/5 border-b border-border/30">
                     <tr>
                        <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground w-20">Rank</th>
                        <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Identity Node</th>
                        <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Department</th>
                        <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground text-center">Tasks</th>
                        <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground text-center">Precision</th>
                        <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground text-right">Rating</th>
                        <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground text-right w-16"></th>
                     </tr>
                  </thead>
                  <tbody className="divide-y divide-border/20">
                     {leaderboard.map((item) => (
                        <tr key={item.uid} className="group hover:bg-secondary/5 transition-all">
                           <td className="p-6">
                              <span className={cn(
                                "text-lg font-black tracking-tighter",
                                item.overallRank <= 3 ? "text-primary" : "text-muted-foreground/60"
                              )}>
                                #{item.overallRank}
                              </span>
                           </td>
                           <td className="p-6">
                              <Link href={`/dashboard/hr/${item.uid}`} className="flex items-center gap-4 group/name">
                                 <Avatar className="h-10 w-10 border-2 border-primary/10 rounded-xl">
                                    <AvatarImage src={item.member?.photoURL} className="object-cover" />
                                    <AvatarFallback className="text-xs font-black">{item.member?.name?.charAt(0)}</AvatarFallback>
                                 </Avatar>
                                 <div>
                                    <p className="font-bold text-sm group-hover/name:text-primary transition-colors">{item.member?.name}</p>
                                    <p className="text-[9px] font-black uppercase text-muted-foreground/60 tracking-widest mt-0.5">{item.member?.role}</p>
                                 </div>
                              </Link>
                           </td>
                           <td className="p-6">
                              <Badge variant="outline" className="text-[8px] bg-secondary/10 uppercase border-border/50">{item.member?.department}</Badge>
                           </td>
                           <td className="p-6 text-center">
                              <div className="flex flex-col items-center">
                                 <span className="text-sm font-black">{item.metrics.completedCount}</span>
                                 <span className="text-[8px] font-black uppercase text-muted-foreground/60">Stabilized</span>
                              </div>
                           </td>
                           <td className="p-6 text-center">
                              <div className="flex flex-col items-center">
                                 <span className={cn(
                                   "text-sm font-black",
                                   item.metrics.onTimeRate >= 90 ? "text-green-500" : item.metrics.onTimeRate >= 75 ? "text-orange-500" : "text-destructive"
                                 )}>
                                   {Math.round(item.metrics.onTimeRate)}%
                                 </span>
                                 <span className="text-[8px] font-black uppercase text-muted-foreground/60">Precision</span>
                              </div>
                           </td>
                           <td className="p-6 text-right">
                              <div className="inline-flex items-center gap-3">
                                 <div className="w-16 h-1 bg-secondary/20 rounded-full overflow-hidden hidden sm:block">
                                    <div className="h-full bg-primary" style={{ width: `${item.score}%` }} />
                                 </div>
                                 <span className="text-lg font-black text-primary">{item.score}</span>
                              </div>
                           </td>
                           <td className="p-6 text-right">
                              <Link href={`/dashboard/hr/${item.uid}`}>
                                <Button variant="ghost" size="icon" className="rounded-xl opacity-0 group-hover:opacity-100 transition-opacity">
                                   <ArrowUpRight className="w-4 h-4" />
                                </Button>
                              </Link>
                           </td>
                        </tr>
                     ))}
                  </tbody>
               </table>
            </div>
          </Card>
        </div>
      )}

      {/* Security Mesh Footer */}
      <div className="pt-20 flex flex-col items-center space-y-6 opacity-30 select-none">
         <div className="flex items-center gap-4">
            <div className="h-[1px] w-24 bg-border" />
            <ShieldCheck className="w-5 h-5" />
            <div className="h-[1px] w-24 bg-border" />
         </div>
         <p className="text-[8px] font-black uppercase tracking-[0.5em] text-center max-w-sm leading-relaxed">
            APN-PERF-LEADERBOARD • ANALYTICS REGISTRY SYNC • PROTECTED IDENTITY MESH
         </p>
      </div>
    </div>
  );
}