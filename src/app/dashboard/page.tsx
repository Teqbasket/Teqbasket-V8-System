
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
  Target
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

export default function DashboardHub() {
  const stats = [
    { label: 'Project Profitability', value: '$84,200', change: '+12.5%', icon: TrendingUp, color: 'text-green-600', bg: 'bg-green-500/10' },
    { label: 'Active Projects', value: '12', change: '+2', icon: Briefcase, color: 'text-blue-600', bg: 'bg-blue-500/10' },
    { label: 'Open Invoices', value: '$18,500', change: '4 Pending', icon: CreditCard, color: 'text-orange-600', bg: 'bg-orange-500/10' },
    { label: 'Leads Pipeline', value: '24', change: '+8', icon: Target, color: 'text-purple-600', bg: 'bg-purple-500/10' },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight">Executive Hub</h1>
          <p className="text-muted-foreground mt-1">Unified telemetry for APN WebWorks Global Operations.</p>
        </div>
        <div className="flex gap-3">
          <button className="inline-flex items-center px-4 py-2 border rounded-xl bg-card hover:bg-secondary transition-all text-sm font-semibold shadow-sm">
            Generate Q3 Report
          </button>
          <button className="inline-flex items-center px-4 py-2 bg-primary text-primary-foreground rounded-xl hover:opacity-90 transition-all text-sm font-semibold gap-2 shadow-lg shadow-primary/20">
            <Plus className="w-4 h-4" />
            New Operation
          </button>
        </div>
      </div>

      {/* Quick Telemetry */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <Card key={stat.label} className="border-none shadow-sm hover:shadow-md transition-all duration-300">
            <CardContent className="pt-6">
              <div className="flex justify-between items-start mb-4">
                <div className={cn("p-2.5 rounded-xl", stat.bg)}>
                  <stat.icon className={cn("w-5 h-5", stat.color)} />
                </div>
                <span className="text-[10px] font-bold text-green-600 bg-green-500/10 px-2 py-1 rounded-full flex items-center gap-1 uppercase tracking-wider">
                  {stat.change}
                  <ArrowUpRight className="w-3 h-3" />
                </span>
              </div>
              <p className="text-3xl font-bold tracking-tight">{stat.value}</p>
              <p className="text-xs font-medium text-muted-foreground mt-1">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Project Workload Mesh */}
        <Card className="lg:col-span-2 border-none shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-7">
            <div>
              <CardTitle className="text-xl">Project Delivery Mesh</CardTitle>
              <CardDescription>Live health status of active production nodes.</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <span className="flex h-2 w-2 rounded-full bg-green-500"></span>
              <span className="text-[10px] font-bold uppercase text-muted-foreground">Synchronized</span>
            </div>
          </CardHeader>
          <CardContent className="space-y-8">
            {[
              { name: 'Global ERP Mesh', client: 'Nexus Corp', progress: 75, status: 'On Track', color: 'bg-blue-600' },
              { name: 'Fintech Mobile UI', client: 'Apex Finance', progress: 32, status: 'Delayed', color: 'bg-destructive', warning: true },
              { name: 'E-commerce Gateway', client: 'RetailFlow', progress: 95, status: 'Testing', color: 'bg-green-600' },
            ].map((project) => (
              <div key={project.name} className="space-y-3 group">
                <div className="flex justify-between items-end">
                  <div className="space-y-1">
                    <p className="text-sm font-bold group-hover:text-primary transition-colors">{project.name}</p>
                    <p className="text-xs text-muted-foreground flex items-center gap-2">
                      <Users className="w-3 h-3" /> {project.client}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className={cn(
                      "text-[10px] font-black uppercase tracking-widest",
                      project.warning ? 'text-destructive' : 'text-primary'
                    )}>
                      {project.status}
                    </p>
                    <p className="text-xs font-medium text-muted-foreground mt-0.5">{project.progress}% Propagated</p>
                  </div>
                </div>
                <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                  <div 
                    className={cn("h-full transition-all duration-1000 ease-out", project.color)} 
                    style={{ width: `${project.progress}%` }} 
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* System Monitoring & Security */}
        <div className="space-y-6">
          <Card className="border-none shadow-sm bg-primary text-primary-foreground">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-green-400" />
                Security Kernel
              </CardTitle>
              <CardDescription className="text-primary-foreground/70">OS Hardening & Access Logs</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-3 rounded-xl bg-white/10 backdrop-blur-sm border border-white/10">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
                  <span className="text-xs font-bold uppercase tracking-wider">Firewall Active</span>
                </div>
                <Zap className="w-4 h-4 text-yellow-400" />
              </div>
              <div className="text-[10px] text-primary-foreground/60 space-y-2">
                <p className="flex justify-between"><span>Last Threat Scan:</span> <span className="font-bold text-white">4m ago</span></p>
                <p className="flex justify-between"><span>Encrypted Sessions:</span> <span className="font-bold text-white">128 Bit AES</span></p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <Activity className="w-4 h-4 text-orange-500" />
                Infrastructure Health
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                { label: 'SSL Renewal', date: '12 Days Left', icon: AlertCircle, color: 'text-orange-500' },
                { label: 'CFO Approval', date: 'Invoice #882', icon: Clock, color: 'text-blue-500' },
              ].map((alert) => (
                <div key={alert.label} className="flex items-center gap-4 p-3 rounded-xl hover:bg-secondary transition-colors cursor-pointer group">
                  <alert.icon className={cn("w-4 h-4 shrink-0", alert.color)} />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold truncate group-hover:text-primary transition-colors">{alert.label}</p>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{alert.date}</p>
                  </div>
                  <ArrowUpRight className="w-3 h-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-all" />
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
