'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  PieChart, 
  Users, 
  Briefcase, 
  Calendar,
  Filter,
  ArrowUpRight,
  Loader2,
  ChevronRight,
  Info,
  CheckCircle2,
  AlertCircle,
  FileText,
  Zap,
  Activity,
  ShieldAlert,
  ArrowRight,
  Clock,
  Layout,
  RefreshCcw,
  Target,
  Sparkles,
  SearchCode,
  ShieldCheck,
  TriangleAlert,
  Download,
  SendHorizontal,
  ClipboardCheck,
  Timer,
  UserCheck
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { useQueryMesh, useFetchMesh } from '@/hooks/use-db-client';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { getExecutiveSynthesis, dispatchExecutiveMonthlyBrief } from '@/app/actions/executive-reporting';
import { 
  format, 
  startOfDay, 
  endOfDay, 
  startOfWeek, 
  endOfWeek, 
  startOfMonth, 
  endOfMonth, 
  startOfQuarter, 
  endOfQuarter, 
  startOfYear, 
  endOfYear, 
  isWithinInterval 
} from 'date-fns';
import { cn } from '@/lib/utils';
import { StatusIndicator } from '@/components/shared/status-indicator';
import type { ExecutiveSynthesis, ExecutiveSynthesisMetric, ExecutiveInsight } from '@/types/domain';

type Period = 'today' | 'week' | 'month' | 'quarter' | 'year' | 'custom';

function TrendIndicator({ metric, inverted = false }: { metric: ExecutiveSynthesisMetric; inverted?: boolean }) {
  const isPositive = metric.trend >= 0;
  const isNeutral = metric.trend === 0;
  const color = isNeutral ? 'text-muted-foreground' : (isPositive ? (inverted ? 'text-destructive' : 'text-green-500') : (inverted ? 'text-green-500' : 'text-destructive'));
  const Icon = isPositive ? TrendingUp : TrendingDown;

  return (
    <div className={cn("flex items-center gap-1 text-[10px] font-black uppercase tracking-tighter", color)}>
      {!isNeutral && <Icon className="w-3 h-3" />}
      {Math.abs(metric.trend).toFixed(1)}% vs Last Period
    </div>
  );
}

export default function ReportsHub() {
  const [period, setPeriod] = useState<Period>('month');
  const [activeTab, setActiveTab] = useState('intelligence');
  const [customRange, setCustomRange] = useState({ start: '', end: '' });
  const [summary, setSummary] = useState<ExecutiveSynthesis | null>(null);
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [isDispatching, setIsDispatching] = useState(false);

  const { user } = useUser();
  const { toast } = useToast();

  // --- PERFORMANCE OPTIMIZATION: USE FETCH FOR REPORTS ---
  // Reports require large snapshots but don't need second-by-second updates.
  // One-time fetches are significantly faster for large data sets.
  const { data: income, loading: loadingIncome } = useFetchMesh<any>('income', [], 500);
  const { data: expenses, loading: loadingExpenses } = useFetchMesh<any>('expenses', [], 500);
  const { data: invoices, loading: loadingInvoices } = useFetchMesh<any>('invoices', [], 500);
  
  // Background mesh - Fetch once
  const { data: projects } = useFetchMesh<any>('projects');
  const { data: clients } = useFetchMesh<any>('clients');
  const { data: tasks } = useFetchMesh<any>('tasks');
  const { data: staff } = useFetchMesh<any>('staff_members');

  const isLoading = loadingIncome || loadingExpenses || loadingInvoices;

  const loadSummary = async () => {
    if (!user) return;
    setLoadingSummary(true);
    try {
      const result = await getExecutiveSynthesis(user.uid);
      if (result.success && result.data) {
        setSummary(result.data);
      }
    } finally {
      setLoadingSummary(false);
    }
  };

  const handleDispatchBrief = async () => {
    if (!user) return;
    setIsDispatching(true);
    try {
      const result = await dispatchExecutiveMonthlyBrief(user.uid);
      if (result.success) {
        toast({ title: "Briefing Sent", description: "The monthly report has been dispatched to owners." });
      } else {
        toast({ variant: "destructive", title: "Error", description: result.error });
      }
    } finally {
      setIsDispatching(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'summary') {
      loadSummary();
    }
  }, [activeTab, user]);

  const currentInterval = useMemo(() => {
    const now = new Date();
    switch (period) {
      case 'today': return { start: startOfDay(now), end: endOfDay(now) };
      case 'week': return { start: startOfWeek(now, { weekStartsOn: 1 }), end: endOfWeek(now, { weekStartsOn: 1 }) };
      case 'month': return { start: startOfMonth(now), end: endOfMonth(now) };
      case 'quarter': return { start: startOfQuarter(now), end: endOfQuarter(now) };
      case 'year': return { start: startOfYear(now), end: endOfYear(now) };
      case 'custom': return customRange.start && customRange.end ? { start: new Date(customRange.start), end: new Date(customRange.end) } : { start: startOfMonth(now), end: endOfMonth(now) };
      default: return { start: startOfMonth(now), end: endOfMonth(now) };
    }
  }, [period, customRange]);

  const stats = useMemo(() => {
    if (isLoading) return null;

    const filterByDate = (items: any[]) => items.filter(item => {
      const date = item.createdAt?.toDate?.() || new Date(item.date);
      return isWithinInterval(date, currentInterval);
    });

    const filteredIncome = filterByDate(income).filter(i => i.status === 'APPROVED');
    const filteredExpenses = filterByDate(expenses).filter(e => e.status === 'APPROVED');
    const filteredInvoices = filterByDate(invoices);
    const paidInvoices = filteredInvoices.filter(i => i.status === 'PAID');
    const receivables = filterByDate(invoices).filter(i => i.status === 'SENT' || i.status === 'OVERDUE');

    const revenue = filteredIncome.reduce((acc, curr) => acc + (curr.amount || 0), 0) + 
                    paidInvoices.reduce((acc, curr) => acc + (curr.total || 0), 0);
    
    const expenseTotal = filteredExpenses.reduce((acc, curr) => acc + (curr.amount || 0), 0);
    const profit = revenue - expenseTotal;
    const receivableTotal = receivables.reduce((acc, curr) => acc + (curr.total || 0), 0);

    const clientRevenue: Record<string, number> = {};
    [...filteredIncome, ...paidInvoices].forEach(item => {
      const cid = item.clientId || projects.find(p => p.id === item.projectId)?.clientId;
      if (cid) clientRevenue[cid] = (clientRevenue[cid] || 0) + (item.amount || item.total || 0);
    });
    const topClients = Object.entries(clientRevenue)
      .map(([id, rev]) => ({ id, company: clients.find(c => c.id === id)?.company || 'Unknown Entity', revenue: rev }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);

    const taskMetrics = {
       total: tasks.length,
       approved: tasks.filter(t => t.status === 'APPROVED').length,
       pending: tasks.filter(t => t.status === 'SUBMITTED').length
    };

    return { revenue, expenses: expenseTotal, profit, receivables: receivableTotal, topClients, taskMetrics };
  }, [isLoading, income, expenses, invoices, currentInterval, projects, clients, tasks]);

  return (
    <div className="space-y-8 md:space-y-12 pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-4xl md:text-5xl font-black tracking-tighter text-gradient leading-[0.9]">Business Reports</h1>
          <p className="text-muted-foreground text-sm md:text-lg font-medium max-w-xl">Track your business growth and performance stats.</p>
        </div>
        <Tabs value={activeTab} onValueChange={setActiveTab} className="bg-secondary/30 p-1 rounded-2xl md:rounded-[2rem] border border-border/50 h-auto">
             <TabsList className="bg-transparent h-auto p-0">
                <TabsTrigger value="intelligence" className="px-4 md:px-6 py-2 md:py-3 rounded-xl md:rounded-[1.5rem] data-[state=active]:bg-background font-bold gap-2 text-xs">
                   <BarChart3 className="w-3.5 h-3.5 md:w-4 md:h-4" /> Live Stats
                </TabsTrigger>
                <TabsTrigger value="summary" className="px-4 md:px-6 py-2 md:py-3 rounded-xl md:rounded-[1.5rem] data-[state=active]:bg-background font-bold gap-2 text-xs">
                   <Zap className="w-3.5 h-3.5 md:w-4 md:h-4" /> Monthly Summary
                </TabsTrigger>
             </TabsList>
          </Tabs>
      </div>

      <Tabs value={activeTab} className="space-y-8 md:space-y-12">
        <TabsContent value="intelligence" className="animate-fade-in-up space-y-8 md:space-y-12">
          <div className="flex flex-col lg:flex-row justify-between items-center gap-4 bg-secondary/10 p-2 rounded-[1.5rem] md:rounded-[2rem] border border-border/50">
             <Tabs value={period} onValueChange={(v) => setPeriod(v as Period)} className="h-auto w-full lg:w-auto overflow-x-auto custom-scrollbar">
              <TabsList className="bg-transparent h-auto p-0 inline-flex whitespace-nowrap">
                {['today', 'week', 'month', 'quarter', 'year', 'custom'].map(p => (
                  <TabsTrigger key={p} value={p} className="px-4 md:px-6 py-2 md:py-2.5 rounded-xl md:rounded-2xl data-[state=active]:bg-background font-bold text-[9px] md:text-[10px] uppercase tracking-widest">
                    {p}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
            <div className="px-4 md:px-6 text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/60">
               {format(currentInterval.start, 'MMM dd')} - {format(currentInterval.end, 'MMM dd, yyyy')}
            </div>
          </div>

          {isLoading ? (
            <div className="flex flex-col items-center justify-center p-24 gap-4">
              <Loader2 className="w-12 h-12 text-primary animate-spin" />
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Aggregating Stats...</p>
            </div>
          ) : stats && (
            <div className="space-y-8 md:space-y-12">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card className="border-none glass-card p-8 bg-primary text-primary-foreground shadow-2xl">
                   <TrendingUp className="w-8 h-8 mb-6 opacity-80" />
                   <p className="text-4xl font-black tracking-tighter">${stats.revenue.toLocaleString()}</p>
                   <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mt-2">Revenue</p>
                </Card>
                <Card className="border-none glass-card p-8">
                   <UserCheck className="w-8 h-8 mb-6 text-primary" />
                   <p className="text-4xl font-black tracking-tighter">{stats.taskMetrics.approved}</p>
                   <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Finished Tasks</p>
                </Card>
                <Card className="border-none glass-card p-8">
                   <Timer className="w-8 h-8 mb-6 text-accent" />
                   <p className="text-4xl font-black tracking-tighter">{stats.taskMetrics.pending}</p>
                   <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Awaiting Review</p>
                </Card>
                <Card className="border-none glass-card p-8">
                   <AlertCircle className="w-8 h-8 mb-6 text-orange-500" />
                   <p className="text-4xl font-black tracking-tighter">${stats.receivables.toLocaleString()}</p>
                   <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Unpaid Amount</p>
                </Card>
              </div>

              <Card className="border-none glass-card">
                 <CardHeader className="p-10"><CardTitle className="text-2xl font-black flex items-center gap-3"><ClipboardCheck className="w-6 h-6 text-primary" /> Team Performance</CardTitle></CardHeader>
                 <CardContent className="p-10 pt-0">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                       {staff.slice(0, 6).map((member: any) => {
                          const memberTasks = tasks.filter((t: any) => t.assignees?.includes(member.uid));
                          const completionRate = memberTasks.length > 0 ? (memberTasks.filter((t: any) => t.status === 'APPROVED').length / memberTasks.length) * 100 : 0;
                          
                          return (
                            <div key={member.id} className="p-6 rounded-3xl bg-secondary/5 border border-border/50 group hover:border-primary/20 transition-all">
                               <div className="flex items-center gap-4 mb-6">
                                  <Avatar className="h-12 w-12 border-2 border-background shadow-lg"><AvatarFallback className="font-black">{member.name?.charAt(0)}</AvatarFallback></Avatar>
                                  <div>
                                     <p className="font-bold text-sm">{member.name}</p>
                                     <p className="text-[9px] font-black uppercase text-muted-foreground">{member.designation}</p>
                                  </div>
                               </div>
                               <div className="space-y-4">
                                  <div className="flex justify-between items-end">
                                     <span className="text-[9px] font-black uppercase text-primary">Success Rate</span>
                                     <span className="text-lg font-black">{completionRate.toFixed(1)}%</span>
                                  </div>
                                  <Progress value={completionRate} className="h-1.5" />
                                  <div className="flex justify-between text-[9px] font-bold text-muted-foreground uppercase">
                                     <span>{memberTasks.filter((t: any) => t.status === 'APPROVED').length} Done</span>
                                     <span>{memberTasks.length} Assigned</span>
                                  </div>
                               </div>
                            </div>
                          );
                       })}
                    </div>
                 </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>

        <TabsContent value="summary" className="animate-fade-in-up space-y-12">
          <div className="flex justify-between items-center bg-primary/5 p-6 rounded-[2rem] border border-primary/20">
             <div className="flex items-center gap-4">
                <Sparkles className="w-8 h-8 text-primary" />
                <div>
                   <h3 className="text-xl font-black">Monthly Summary</h3>
                   <p className="text-sm font-medium text-muted-foreground">Detailed check of the system status compared to last month.</p>
                </div>
             </div>
             <Button onClick={handleDispatchBrief} disabled={isDispatching} className="rounded-2xl gap-2 font-black uppercase text-[10px] tracking-widest shadow-2xl h-12 px-8">
                {isDispatching ? <Loader2 className="w-4 h-4 animate-spin" /> : <SendHorizontal className="w-4 h-4" />}
                Send Monthly Briefing
             </Button>
          </div>

          {loadingSummary ? <div className="flex justify-center py-32"><Loader2 className="w-12 h-12 text-primary animate-spin" /></div> : summary && (
            <div className="space-y-12">
               <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <Card className="border-none glass-card p-10 space-y-10">
                     <h3 className="text-2xl font-black tracking-tight flex items-center gap-3"><Zap className="w-6 h-6 text-primary" /> Performance Changes</h3>
                     <div className="space-y-8">
                        <div className="space-y-2">
                           <div className="flex justify-between font-black uppercase text-[10px]"><p>Work Progress</p><p>{summary.operations.taskCompletionRate.current.toFixed(1)}%</p></div>
                           <Progress value={summary.operations.taskCompletionRate.current} className="h-2" />
                           <TrendIndicator metric={summary.operations.taskCompletionRate} />
                        </div>
                        <div className="space-y-2">
                           <div className="flex justify-between font-black uppercase text-[10px]"><p>Profit</p><p>${summary.capital.profit.current.toLocaleString()}</p></div>
                           <Progress value={Math.min(100, summary.capital.profit.current / 1000)} className="h-2" />
                           <TrendIndicator metric={summary.capital.profit} />
                        </div>
                     </div>
                  </Card>

                  <Card className="border-none glass-card p-10">
                     <h3 className="text-2xl font-black tracking-tight mb-8">Business Insights</h3>
                     <div className="space-y-4">
                        {summary.insights.map((insight, i) => (
                           <div key={i} className="flex items-start gap-4 p-5 bg-secondary/5 rounded-2xl border border-border/50 group hover:border-primary/20 transition-all">
                              <div className={cn(
                                 "w-10 h-10 rounded-xl flex items-center justify-center border shrink-0",
                                 insight.severity === 'critical' ? "bg-destructive/10 border-destructive/20 text-destructive" :
                                 insight.severity === 'warning' ? "bg-orange-500/10 border-orange-500/20 text-orange-500" :
                                 "bg-primary/10 border-primary/20 text-primary"
                              )}>
                                 {insight.severity === 'critical' ? <ShieldAlert className="w-5 h-5" /> : <Info className="w-5 h-5" />}
                              </div>
                              <div className="space-y-1">
                                 <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{insight.label}</p>
                                 <p className="text-sm font-bold leading-relaxed">{insight.statement}</p>
                              </div>
                           </div>
                        ))}
                     </div>
                  </Card>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  {[
                    { label: 'Revenue', metric: summary.capital.revenue, prefix: '$' },
                    { label: 'Spending', metric: summary.capital.expenses, prefix: '$', inverted: true },
                    { label: 'Total Hours', metric: summary.operations.totalHours, suffix: 'h' },
                    { label: 'Unpaid Invoices', metric: summary.capital.outstandingReceivables, prefix: '$', inverted: true }
                  ].map((m, i) => (
                    <Card key={i} className="border-none glass-card p-8">
                       <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">{m.label}</p>
                       <p className="text-3xl font-black tracking-tighter">
                         {m.prefix}{m.metric.current.toLocaleString()}{m.suffix}
                       </p>
                       <div className="mt-4"><TrendIndicator metric={m.metric} inverted={m.inverted} /></div>
                    </Card>
                  ))}
               </div>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

function Avatar({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("relative flex h-10 w-10 shrink-0 overflow-hidden rounded-full", className)}>{children}</div>;
}

function AvatarFallback({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("flex h-full w-full items-center justify-center rounded-full bg-muted", className)}>{children}</div>;
}
