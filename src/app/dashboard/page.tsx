
'use client';

import React from 'react';
import { 
  TrendingUp, 
  Users, 
  Clock, 
  CheckCircle2, 
  ArrowUpRight, 
  Plus,
  MoreVertical,
  Briefcase,
  AlertCircle
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

export default function DashboardHub() {
  const stats = [
    { label: 'Project Profitability', value: '$84,200', change: '+12.5%', icon: TrendingUp, color: 'text-green-600' },
    { label: 'Active Projects', value: '12', change: '+2', icon: Briefcase, color: 'text-blue-600' },
    { label: 'Open Tasks', value: '48', change: '-5', icon: CheckCircle2, color: 'text-indigo-600' },
    { label: 'Leads Pipeline', value: '24', change: '+8', icon: Users, color: 'text-orange-600' },
  ];

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Executive Hub</h1>
          <p className="text-muted-foreground">Neural overview of APN WebWorks operations.</p>
        </div>
        <div className="flex gap-3">
          <button className="inline-flex items-center px-4 py-2 border rounded-xl bg-background hover:bg-secondary transition-all text-sm font-medium">
            Export Report
          </button>
          <button className="inline-flex items-center px-4 py-2 bg-primary text-primary-foreground rounded-xl hover:opacity-90 transition-all text-sm font-medium gap-2">
            <Plus className="w-4 h-4" />
            New Operation
          </button>
        </div>
      </div>

      {/* Quick Telemetry */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <Card key={stat.label} className="border-none shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="pt-6">
              <div className="flex justify-between items-start mb-4">
                <div className={`p-2 rounded-lg bg-secondary`}>
                  <stat.icon className={`w-5 h-5 ${stat.color}`} />
                </div>
                <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full flex items-center gap-1">
                  {stat.change}
                  <ArrowUpRight className="w-3 h-3" />
                </span>
              </div>
              <p className="text-2xl font-bold">{stat.value}</p>
              <p className="text-xs text-muted-foreground mt-1">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Project Health */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Project Workload</CardTitle>
              <CardDescription>Live health status of active deliveries.</CardDescription>
            </div>
            <button className="p-2 hover:bg-secondary rounded-full transition-colors">
              <MoreVertical className="w-4 h-4" />
            </button>
          </CardHeader>
          <CardContent className="space-y-6">
            {[
              { name: 'Global ERP Mesh', client: 'Nexus Corp', progress: 75, status: 'On Track' },
              { name: 'Fintech Mobile UI', client: 'Apex Finance', progress: 32, status: 'Delayed', warning: true },
              { name: 'E-commerce Gateway', client: 'RetailFlow', progress: 95, status: 'Testing' },
            ].map((project) => (
              <div key={project.name} className="space-y-2">
                <div className="flex justify-between items-end">
                  <div>
                    <p className="text-sm font-semibold">{project.name}</p>
                    <p className="text-xs text-muted-foreground">{project.client}</p>
                  </div>
                  <div className="text-right">
                    <p className={`text-xs font-medium ${project.warning ? 'text-destructive' : 'text-primary'}`}>
                      {project.status}
                    </p>
                    <p className="text-xs text-muted-foreground">{project.progress}% Complete</p>
                  </div>
                </div>
                <Progress value={project.progress} className="h-2" />
              </div>
            ))}
          </CardContent>
        </Card>

        {/* System Monitoring */}
        <Card>
          <CardHeader>
            <CardTitle>OS Health</CardTitle>
            <CardDescription>DevOps and Security Telemetry</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center gap-4 p-4 rounded-xl bg-secondary/30">
              <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center">
                <Activity className="w-5 h-5 text-green-600" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold">Mesh Connectivity</p>
                <p className="text-xs text-muted-foreground">99.98% Uptime</p>
              </div>
            </div>
            
            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Active Alerts</h4>
              {[
                { label: 'SSL Renewal', date: 'In 12 days', icon: AlertCircle },
                { label: 'CFO Approval Needed', date: 'Invoice #882', icon: Clock },
              ].map((alert) => (
                <div key={alert.label} className="flex items-center gap-3">
                  <alert.icon className="w-4 h-4 text-orange-500" />
                  <div>
                    <p className="text-sm font-medium">{alert.label}</p>
                    <p className="text-xs text-muted-foreground">{alert.date}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Activity({ className }: { className?: string }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width="24" 
      height="24" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
    </svg>
  );
}
