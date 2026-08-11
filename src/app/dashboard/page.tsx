
'use client';

import React, { useState } from 'react';
import { 
  TrendingUp, 
  Users, 
  ArrowUpRight, 
  Plus,
  Briefcase,
  AlertCircle,
  ShieldCheck,
  CreditCard,
  Target,
  BarChart3,
  Layers,
  Zap,
  Globe,
  Clock,
  Calendar,
  RefreshCcw,
  Loader2,
  ChevronRight
} from 'lucide-react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { generateAPNId } from '@/lib/id-generator';
import { useQueryMesh } from '@/hooks/use-db-client';
import { where, orderBy } from 'firebase/firestore';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { synchronizeDeadlineMesh } from '@/app/actions/deadline-kernel';
import { format, differenceInDays } from 'date-fns';

export default function DashboardHub() {
  const { hasPermission } = usePermissions();
  const { user } = useUser();
  const { toast } = useToast();
  const [isSyncing, setIsSyncing] = useState(false);

  const { data: projects } = useQueryMesh<any>('projects', [
    where('status', 'in', ['ACTIVE', 'DEVELOPMENT', 'TESTING', 'CLIENT_REVIEW']),
    orderBy('targetDate', 'asc')
  ]);

  const stats = [
    { label: 'Net Profitability', value: '$84,200', change: '+12.5%', icon: TrendingUp, color: 'text-primary', bg: 'bg-primary/10', permission: APN_PERMISSIONS.FINANCE_READ },
    { label: 'Active Projects', value: projects.length.toString(), change: '+2', icon: Briefcase, color: 'text-accent', bg: 'bg-accent/10', permission: APN_PERMISSIONS.PROJECTS_READ },
    { label: 'Pending Capital', value: '$18,500', change: '4 Active', icon: CreditCard, color: 'text-orange-500', bg: 'bg-orange-500/10', permission: APN_PERMISSIONS.FINANCE_READ },
    { label: 'Sales Pipeline', value: '24', change: '+8', icon: Target, color: 'text-purple-500', bg: 'bg-purple-500/10', permission: APN_PERMISSIONS.CLIENTS_READ },
  ];

  const filteredStats = stats.filter(stat => !stat.permission || hasPermission(stat.permission as any));

  const handleSyncDeadlines = async () => {
    if (!user) return;
    setIsSyncing(true);
    try {
      const result = await synchronizeDeadlineMesh(user.uid);
      if (result.success) {
        toast({ title: "Intelligence Mesh Sync", description: `${result.notificationCount} new alerts propagated to identity nodes.` });
      }
    } finally {
      setIsSyncing(false);
    }
  };

  // Filter for urgent deadlines
  const urgentDeadlines = projects.filter((p: any) => {
    if (!p.targetDate) return false;
    const days = differenceInDays(p.targetDate.toDate(), new Date());
    return days <= 7;
  }).slice(0, 3);

  return (
    <div className="space-y-12 pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 mb-2">
            <span className="px-3 py-1 bg-primary/10 text-primary text-[10px] font-black uppercase tracking-widest rounded-full border border-primary/20">
              Live Ecosystem v2.0
            </span>
          </div>
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            Executive Dashboard
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-w-xl">
            Unified mission control for APN WebWorks Global Operations and Strategic Growth.
          </p>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={handleSyncDeadlines}
            disabled={isSyncing}
            className="inline-flex items-center px-6 py-3 border border-border/50 glass-card hover:bg-secondary/80 transition-all text-sm font-bold rounded-2xl gap-2 group"
          >
            {isSyncing ? <Loader2 className="w-4 h-4 animate-spin text-primary" /> : <RefreshCcw className="w-4 h-4 text-primary group-hover:rotate-180 transition-transform duration-500" />}
            Sync Registry
          </button>
          {hasPermission(APN_PERMISSIONS.PROJECTS_CREATE) && (
            <button className="inline-flex items-center px-6 py-3 bg-primary text-primary-foreground rounded-2xl hover:opacity-90 transition-all text-sm font-bold gap-2 shadow-2xl shadow-primary/25">
              <Plus className="w-5 h-5" />
              Initiate Operation
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {filteredStats.map((stat) => (
          <Card key={stat.label} className="border-none glass-card hover:scale-[1.03] transition-all duration-500 group overflow-hidden relative">
            <CardContent className="pt-8 pb-6 px-8 relative z-10">
              <div className="flex justify-between items-start mb-6">
                <div className={cn("p-4 rounded-2xl", stat.bg)}>
                  <stat.icon className={cn("w-6 h-6", stat.color)} />
                </div>
                <span className="text-[10px] font-black text-green-500 bg-green-500/10 border border-green-500/20 px-3 py-1.5 rounded-full flex items-center gap-1.5 uppercase tracking-widest">
                  {stat.change}
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </span>
              </div>
              <p className="text-4xl font-black tracking-tighter leading-none">{stat.value}</p>
              <p className="text-sm font-bold text-muted-foreground mt-2 uppercase tracking-widest opacity-80">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {urgentDeadlines.length > 0 && (
            <Card className="border-none glass-card bg-orange-500/5 border-orange-500/20 overflow-hidden">
               <CardHeader className="p-8 pb-4">
                <CardTitle className="text-xl font-black flex items-center gap-3 text-orange-500">
                  <AlertCircle className="w-6 h-6" />
                  Critical Deadline Warnings
                </CardTitle>
                <CardDescription className="font-medium">Production nodes requiring immediate operational stabilization.</CardDescription>
              </CardHeader>
              <CardContent className="px-8 pb-8 space-y-4">
                {urgentDeadlines.map((p: any) => {
                  const days = differenceInDays(p.targetDate.toDate(), new Date());
                  return (
                    <div key={p.id} className="flex items-center justify-between p-5 bg-background/50 rounded-2xl border border-orange-500/10 group hover:border-orange-500/30 transition-all">
                      <div className="flex items-center gap-4">
                        <div className={cn(
                          "w-10 h-10 rounded-xl flex items-center justify-center border",
                          days < 0 ? "bg-destructive/10 border-destructive/20 text-destructive" : "bg-orange-500/10 border-orange-500/20 text-orange-500"
                        )}>
                          <Clock className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="font-bold text-sm leading-tight">{p.title}</p>
                          <p className="text-[10px] font-mono text-muted-foreground mt-1">{p.displayId}</p>
                        </div>
                      </div>
                      <div className="text-right flex items-center gap-4">
                        <div>
                          <p className={cn(
                            "text-[10px] font-black uppercase tracking-widest",
                            days < 0 ? "text-destructive" : "text-orange-500"
                          )}>
                            {days < 0 ? `OVERDUE BY ${Math.abs(days)}d` : `${days} DAYS REMAINING`}
                          </p>
                          <p className="text-[9px] font-bold text-muted-foreground">{format(p.targetDate.toDate(), 'MMM dd, yyyy')}</p>
                        </div>
                        <Link href={`/dashboard/projects/${p.id}`} className="p-2 rounded-xl hover:bg-orange-500/10 text-orange-500 transition-colors">
                          <ChevronRight className="w-5 h-5" />
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          )}

          {hasPermission(APN_PERMISSIONS.PROJECTS_READ) && (
            <Card className="border-none glass-card overflow-hidden">
              <CardHeader className="p-8 pb-0">
                <CardTitle className="text-2xl font-black tracking-tight flex items-center gap-3">
                  <Layers className="w-6 h-6 text-primary" />
                  Project Execution Mesh
                </CardTitle>
                <CardDescription className="text-base mt-2 font-medium">Real-time propagation status of active production nodes.</CardDescription>
              </CardHeader>
              <CardContent className="p-8 space-y-10">
                {projects.slice(0, 3).map((project: any) => (
                  <div key={project.id} className="space-y-4 group">
                    <div className="flex justify-between items-end">
                      <div className="space-y-1.5">
                        <p className="text-lg font-bold group-hover:text-primary transition-colors tracking-tight">{project.title}</p>
                        <div className="flex items-center gap-3">
                          <span className="text-[10px] font-bold font-mono uppercase tracking-widest text-primary/70">
                            {project.displayId}
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] mb-1.5 text-primary">
                          {project.status}
                        </p>
                        <p className="text-sm font-black tracking-tighter">{project.progress}% Complete</p>
                      </div>
                    </div>
                    <div className="h-3 w-full bg-secondary/50 rounded-full overflow-hidden p-0.5 border border-border/20">
                      <div 
                        className="h-full rounded-full transition-all duration-1000 bg-primary" 
                        style={{ width: `${project.progress}%` }} 
                      />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>

        <div className="space-y-8">
          {hasPermission(APN_PERMISSIONS.SECURITY_AUDIT_READ) && (
            <Card className="border-none glass-card bg-primary text-primary-foreground shadow-2xl shadow-primary/20 overflow-hidden relative">
              <CardHeader className="p-8 pb-4">
                <CardTitle className="text-xl font-black flex items-center gap-3">
                  <ShieldCheck className="w-6 h-6 text-accent-foreground" />
                  Security Guard
                </CardTitle>
                <CardDescription className="text-primary-foreground/70 font-medium">OS Hardening & Access Telemetry</CardDescription>
              </CardHeader>
              <CardContent className="p-8 pt-0 space-y-6">
                <div className="flex items-center justify-between p-4 rounded-2xl bg-white/10 backdrop-blur-xl border border-white/10">
                  <div className="flex items-center gap-3">
                    <div className="w-2.5 h-2.5 rounded-full bg-accent animate-pulse"></div>
                    <span className="text-[11px] font-black uppercase tracking-[0.2em]">Firewall Optimal</span>
                  </div>
                  <Zap className="w-5 h-5 text-accent" />
                </div>
                <div className="text-[11px] text-primary-foreground/60 space-y-3 font-bold uppercase tracking-widest">
                  <p className="flex justify-between border-b border-white/5 pb-2"><span>Last Deep Scan</span> <span className="text-white">4m ago</span></p>
                  <p className="flex justify-between border-b border-white/5 pb-2"><span>Encryption</span> <span className="text-white">AES-256-GCM</span></p>
                </div>
              </CardContent>
            </Card>
          )}

          {hasPermission(APN_PERMISSIONS.DEVOPS_READ) && (
            <Card className="border-none glass-card">
              <CardHeader className="p-6 pb-2">
                <CardTitle className="text-lg font-black flex items-center gap-2 tracking-tight">
                  <Globe className="w-5 h-5 text-accent" />
                  Network Events
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 pt-2 space-y-2">
                {[
                  { label: 'SSL Auto-Renewal', date: '12 Days Pending', icon: AlertCircle, color: 'text-orange-500', serial: 442, type: 'DOC' as const },
                  { label: 'Payment API Handshake', date: 'Stripe Verified', icon: Zap, color: 'text-primary', serial: 991, type: 'PAY' as const },
                  { label: 'Mail Dispatcher', date: '1,204 Sent', icon: Clock, color: 'text-purple-500', serial: 331, type: 'DOC' as const },
                ].map((alert) => (
                  <div key={alert.label} className="flex items-center gap-4 p-4 rounded-2xl hover:bg-secondary/50 transition-all cursor-pointer group border border-transparent hover:border-border/50">
                    <div className={cn("p-2 rounded-xl bg-background border", alert.color.replace('text-', 'border-').replace('500', '200'))}>
                      <alert.icon className={cn("w-4 h-4 shrink-0", alert.color)} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold truncate group-hover:text-primary transition-colors tracking-tight">{alert.label}</p>
                      <p className="text-[10px] font-bold text-primary/60 font-mono uppercase tracking-widest mt-0.5">
                        {generateAPNId(alert.type, alert.serial)}
                      </p>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-all translate-x-[-10px] group-hover:translate-x-0" />
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
