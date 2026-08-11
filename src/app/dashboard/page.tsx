
'use client';

import React from 'react';
import { 
  TrendingUp, 
  Users, 
  Clock, 
  CheckCircle2, 
  ArrowUpRight, 
  Plus,
  Briefcase,
  AlertCircle,
  Activity,
  ShieldCheck,
  CreditCard,
  Target,
  BarChart3,
  Layers,
  Zap,
  Globe
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/lib/permissions';
import { generateAPNId } from '@/lib/id-generator';

export default function DashboardHub() {
  const { hasPermission } = usePermissions();

  const stats = [
    { label: 'Net Profitability', value: '$84,200', change: '+12.5%', icon: TrendingUp, color: 'text-primary', bg: 'bg-primary/10', permission: APN_PERMISSIONS.FINANCE_READ },
    { label: 'Active Projects', value: '12', change: '+2', icon: Briefcase, color: 'text-accent', bg: 'bg-accent/10', permission: APN_PERMISSIONS.PROJECTS_READ },
    { label: 'Pending Capital', value: '$18,500', change: '4 Active', icon: CreditCard, color: 'text-orange-500', bg: 'bg-orange-500/10', permission: APN_PERMISSIONS.FINANCE_READ },
    { label: 'Sales Pipeline', value: '24', change: '+8', icon: Target, color: 'text-purple-500', bg: 'bg-purple-500/10', permission: APN_PERMISSIONS.CLIENTS_READ },
  ];

  const filteredStats = stats.filter(stat => !stat.permission || hasPermission(stat.permission as any));

  return (
    <div className="space-y-12 pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 mb-2">
            <span className="px-3 py-1 bg-primary/10 text-primary text-[10px] font-black uppercase tracking-widest rounded-full border border-primary/20">
              Live Ecosystem v2.0
            </span>
            <div className="flex items-center gap-1.5 ml-2">
              <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Global Synchronized</span>
            </div>
          </div>
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            Executive Dashboard
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-w-xl">
            Unified mission control for APN WebWorks Global Operations and Strategic Growth.
          </p>
        </div>
        <div className="flex gap-4">
          {hasPermission(APN_PERMISSIONS.REPORTS_READ) && (
            <button className="inline-flex items-center px-6 py-3 border border-border/50 glass-card hover:bg-secondary/80 transition-all text-sm font-bold rounded-2xl soft-shadow group">
              <BarChart3 className="w-4 h-4 mr-2 text-primary group-hover:scale-110 transition-transform" />
              Intelligence Report
            </button>
          )}
          {hasPermission(APN_PERMISSIONS.PROJECTS_CREATE) && (
            <button className="inline-flex items-center px-6 py-3 bg-primary text-primary-foreground rounded-2xl hover:opacity-90 hover:scale-[1.02] active:scale-[0.98] transition-all text-sm font-bold gap-2 shadow-2xl shadow-primary/25">
              <Plus className="w-5 h-5" />
              Initiate Operation
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {filteredStats.map((stat) => (
          <Card key={stat.label} className="border-none glass-card hover:scale-[1.03] transition-all duration-500 group overflow-hidden relative">
            <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-full -mr-12 -mt-12 transition-transform group-hover:scale-150 duration-700" />
            <CardContent className="pt-8 pb-6 px-8 relative z-10">
              <div className="flex justify-between items-start mb-6">
                <div className={cn("p-4 rounded-2xl shadow-inner", stat.bg)}>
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
        {hasPermission(APN_PERMISSIONS.PROJECTS_READ) && (
          <Card className="lg:col-span-2 border-none glass-card overflow-hidden">
            <CardHeader className="p-8 pb-0 flex flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle className="text-2xl font-black tracking-tight flex items-center gap-3">
                  <Layers className="w-6 h-6 text-primary" />
                  Project Execution Mesh
                </CardTitle>
                <CardDescription className="text-base mt-2 font-medium">Real-time propagation status of active production nodes.</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="p-8 space-y-10">
              {[
                { name: 'Global ERP Infrastructure', client: 'Nexus Corp', progress: 75, status: 'Stabilized', color: 'bg-primary', serial: 882 },
                { name: 'Fintech Mobile Interface', client: 'Apex Finance', progress: 32, status: 'Risk Node', color: 'bg-destructive', warning: true, serial: 914 },
                { name: 'Hyper-Scale Commerce', client: 'RetailFlow', progress: 95, status: 'Testing Phase', color: 'bg-accent', serial: 765 },
              ].map((project) => (
                <div key={project.name} className="space-y-4 group">
                  <div className="flex justify-between items-end">
                    <div className="space-y-1.5">
                      <p className="text-lg font-bold group-hover:text-primary transition-colors tracking-tight">{project.name}</p>
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5" /> {project.client}
                        </span>
                        <span className="w-1 h-1 rounded-full bg-border" />
                        <span className="text-[10px] font-bold font-mono uppercase tracking-widest text-primary/70">
                          {generateAPNId('PRJ', project.serial)}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={cn(
                        "text-[10px] font-black uppercase tracking-[0.2em] mb-1.5",
                        project.warning ? 'text-destructive animate-pulse' : 'text-primary'
                      )}>
                        {project.status}
                      </p>
                      <p className="text-sm font-black tracking-tighter">{project.progress}% Complete</p>
                    </div>
                  </div>
                  <div className="h-3 w-full bg-secondary/50 rounded-full overflow-hidden p-0.5 border border-border/20">
                    <div 
                      className={cn("h-full rounded-full transition-all duration-1000 ease-in-out shadow-[0_0_15px_rgba(0,0,0,0.1)]", project.color)} 
                      style={{ width: `${project.progress}%` }} 
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        <div className="space-y-8">
          {hasPermission(APN_PERMISSIONS.SECURITY_AUDIT_READ) && (
            <Card className="border-none glass-card bg-primary text-primary-foreground shadow-2xl shadow-primary/20 overflow-hidden relative">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16 blur-3xl" />
              <CardHeader className="p-8 pb-4">
                <CardTitle className="text-xl font-black flex items-center gap-3">
                  <ShieldCheck className="w-6 h-6 text-accent-foreground" />
                  Security Guard
                </CardTitle>
                <CardDescription className="text-primary-foreground/70 font-medium">OS Hardening & Access Telemetry</CardDescription>
              </CardHeader>
              <CardContent className="p-8 pt-0 space-y-6">
                <div className="flex items-center justify-between p-4 rounded-2xl bg-white/10 backdrop-blur-xl border border-white/10 shadow-inner">
                  <div className="flex items-center gap-3">
                    <div className="w-2.5 h-2.5 rounded-full bg-accent animate-pulse"></div>
                    <span className="text-[11px] font-black uppercase tracking-[0.2em]">Firewall Optimal</span>
                  </div>
                  <Zap className="w-5 h-5 text-accent" />
                </div>
                <div className="text-[11px] text-primary-foreground/60 space-y-3 font-bold uppercase tracking-widest">
                  <p className="flex justify-between border-b border-white/5 pb-2"><span>Last Deep Scan</span> <span className="text-white">4m ago</span></p>
                  <p className="flex justify-between border-b border-white/5 pb-2"><span>Active Tokens</span> <span className="text-white">1,204</span></p>
                  <p className="flex justify-between"><span>Encryption</span> <span className="text-white">AES-256-GCM</span></p>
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
