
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
  SendHorizontal
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useQueryMesh } from '@/hooks/use-db-client';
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
      {Math.abs(metric.trend).toFixed(1)}% vs Prev
    </div>
  );
}

export default function IntelligenceHub() {
  const [period, setPeriod] = useState<Period>('month');
  const [activeTab, setActiveTab] = useState('intelligence');
  const [customRange, setCustomRange] = useState({ start: '', end: '' });
  const [synthesis, setSynthesis] = useState<ExecutiveSynthesis | null>(null);
  const [loadingSynthesis, setLoadingSynthesis] = useState(false);
  const [isDispatching, setIsDispatching] = useState(false);

  const { user } = useUser();
  const { toast } = useToast();

  // Data Synchronization Mesh
  const { data: income, loading: loadingIncome } = useQueryMesh<any>('income', [], 500);
  const { data: expenses, loading: loadingExpenses } = useQueryMesh<any>('expenses', [], 500);
  const { data: invoices, loading: loadingInvoices } = useQueryMesh<any>('invoices', [], 500);
  const { data: projects } = useQueryMesh<any>('projects');
  const { data: clients } = useQueryMesh<any>('clients');

  const isLoading = loadingIncome || loadingExpenses || loadingInvoices;

  const loadSynthesis = async () => {
    if (!user) return;
    setLoadingSynthesis(true);
    try {
      const result = await getExecutiveSynthesis(user.uid);
      if (result.success && result.data) {
        setSynthesis(result.data);
      }
    } finally {
      setLoadingSynthesis(false);
    }
  };

  const handleDispatchBrief = async () => {
    if (!user) return;
    setIsDispatching(true);
    try {
      const result = await dispatchExecutiveMonthlyBrief(user.uid);
      if (result.success) {
        toast({ title: "Briefing Dispatched", description: "Executive monthly report sent to ownership registry." });
      } else {
        toast({ variant: "destructive", title: "Dispatch Failed", description: result.error });
      }
    } finally {
      setIsDispatching(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'synthesis') {
      loadSynthesis();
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
      const date = item.createdAt?.toDate() || new Date(item.date);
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
    const tax = filteredIncome.reduce((acc, curr) => acc + (curr.taxAmount || 0), 0) + 
                paidInvoices.reduce((acc, curr) => acc + (curr.tax || 0), 0);
    const receivableTotal = receivables.reduce((acc, curr) => acc + (curr.total || 0), 0);

    // Top Clients (by revenue)
    const clientRevenue: Record<string, number> = {};
    [...filteredIncome, ...paidInvoices].forEach(item => {
      const cid = item.clientId || projects.find(p => p.id === item.projectId)?.clientId;
      if (cid) clientRevenue[cid] = (clientRevenue[cid] || 0) + (item.amount || item.total || 0);
    });
    const topClients = Object.entries(clientRevenue)
      .map(([id, rev]) => ({ id, company: clients.find(c => c.id === id)?.company || 'Unknown Entity', revenue: rev }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);

    // Top Expense Categories
    const expenseCategories: Record<string, number> = {};
    filteredExpenses.forEach(e => {
      expenseCategories[e.category] = (expenseCategories[e.category] || 0) + (e.amount || 0);
    });
    const topExpenses = Object.entries(expenseCategories)
      .map(([category, amount]) => ({ category, amount }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5);

    // Project Profitability
    const projectStats: Record<string, { rev: number, exp: number }> = {};
    filteredIncome.concat(paidInvoices).forEach(i => {
      if (i.projectId) {
        if (!projectStats[i.projectId]) projectStats[i.projectId] = { rev: 0, exp: 0 };
        projectStats[i.projectId].rev += (i.amount || i.total || 0);
      }
    });
    filteredExpenses.forEach(e => {
      if (e.projectId) {
        if (!projectStats[e.projectId]) projectStats[e.projectId] = { rev: 0, exp: 0 };
        projectStats[e.projectId].exp += (e.amount || 0);
      }
    });
    const projectProfitability = Object.entries(projectStats)
      .map(([id, data]) => ({ 
        id, 
        title: projects.find(p => p.id === id)?.title || 'Unknown Project', 
        profit: data.rev - data.exp,
        margin: data.rev > 0 ? ((data.rev - data.exp) / data.rev) * 100 : 0
      }))
      .sort((a, b) => b.profit - a.profit)
      .slice(0, 5);

    return { revenue, expenses: expenseTotal, profit, tax, receivables: receivableTotal, topClients, topExpenses, projectProfitability };
  }, [isLoading, income, expenses, invoices, currentInterval, projects, clients]);

  return (
    <div className="space-y-12 pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            Intelligence Hub
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-w-xl">
            Strategic business telemetry and planetary operational analytics.
          </p>
        </div>
        <div className="flex gap-4">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="bg-secondary/30 p-1 rounded-[2rem] border border-border/50 h-auto">
             <TabsList className="bg-transparent h-auto">
                <TabsTrigger value="intelligence" className="px-6 py-3 rounded-[1.5rem] data-[state=active]:bg-background font-bold gap-2">
                   <BarChart3 className="w-4 h-4" /> Real-time Mesh
                </TabsTrigger>
                <TabsTrigger value="synthesis" className="px-6 py-3 rounded-[1.5rem] data-[state=active]:bg-background font-bold gap-2">
                   <Zap className="w-4 h-4" /> Executive Synthesis
                </TabsTrigger>
             </TabsList>
          </Tabs>
        </div>
      </div>

      <Tabs value={activeTab} className="space-y-12">
        <TabsContent value="intelligence" className="animate-fade-in-up space-y-12">
          <div className="flex justify-between items-center bg-secondary/10 p-2 rounded-[2rem] border border-border/50">
             <Tabs value={period} onValueChange={(v) => setPeriod(v as Period)} className="h-auto">
              <TabsList className="bg-transparent h-auto p-0">
                <TabsTrigger value="today" className="px-6 py-2.5 rounded-2xl data-[state=active]:bg-background font-bold text-[10px] uppercase tracking-widest transition-all">Today</TabsTrigger>
                <TabsTrigger value="week" className="px-6 py-2.5 rounded-2xl data-[state=active]:bg-background font-bold text-[10px] uppercase tracking-widest transition-all">Week</TabsTrigger>
                <TabsTrigger value="month" className="px-6 py-2.5 rounded-2xl data-[state=active]:bg-background font-bold text-[10px] uppercase tracking-widest transition-all">Month</TabsTrigger>
                <TabsTrigger value="quarter" className="px-6 py-2.5 rounded-2xl data-[state=active]:bg-background font-bold text-[10px] uppercase tracking-widest transition-all">Quarter</TabsTrigger>
                <TabsTrigger value="year" className="px-6 py-2.5 rounded-2xl data-[state=active]:bg-background font-bold text-[10px] uppercase tracking-widest transition-all">Year</TabsTrigger>
                <TabsTrigger value="custom" className="px-6 py-2.5 rounded-2xl data-[state=active]:bg-background font-bold text-[10px] uppercase tracking-widest transition-all">Custom</TabsTrigger>
              </TabsList>
            </Tabs>
            <div className="px-6 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/60">
               Cycle: {format(currentInterval.start, 'MMM dd')} - {format(currentInterval.end, 'MMM dd, yyyy')}
            </div>
          </div>

          {period === 'custom' && (
            <Card className="border-none glass-card p-6 animate-fade-in-up">
              <div className="flex flex-wrap items-center gap-6">
                  <div className="space-y-1.5 flex-1 min-w-[200px]">
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-primary ml-1">Cycle Start</label>
                    <Input type="date" value={customRange.start} onChange={e => setCustomRange({...customRange, start: e.target.value})} className="h-12 rounded-xl" />
                  </div>
                  <div className="space-y-1.5 flex-1 min-w-[200px]">
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-primary ml-1">Cycle Terminus</label>
                    <Input type="date" value={customRange.end} onChange={e => setCustomRange({...customRange, end: e.target.value})} className="h-12 rounded-xl" />
                  </div>
              </div>
            </Card>
          )}

          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-32 space-y-4">
              <Loader2 className="w-12 h-12 text-primary animate-spin" />
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">Aggregating Global Ledger...</p>
            </div>
          ) : stats && (
            <div className="space-y-12">
              <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
                <Card className="border-none glass-card bg-primary text-primary-foreground shadow-2xl shadow-primary/20 p-8">
                  <TrendingUp className="w-8 h-8 mb-6 opacity-80" />
                  <p className="text-3xl font-black tracking-tighter">${stats.revenue.toLocaleString()}</p>
                  <p className="text-[9px] font-black uppercase tracking-widest opacity-60 mt-2">Revenue Mesh</p>
                </Card>
                <Card className="border-none glass-card p-8">
                  <TrendingDown className="w-8 h-8 mb-6 text-destructive" />
                  <p className="text-3xl font-black tracking-tighter">${stats.expenses.toLocaleString()}</p>
                  <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground mt-2">Expenditure Total</p>
                </Card>
                <Card className="border-none glass-card p-8 bg-green-500/5 border-green-500/20">
                  <PieChart className="w-8 h-8 mb-6 text-green-500" />
                  <p className="text-3xl font-black tracking-tighter text-green-600">${stats.profit.toLocaleString()}</p>
                  <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground mt-2">Net Stabilization</p>
                </Card>
                <Card className="border-none glass-card p-8">
                  <DollarSign className="w-8 h-8 mb-6 text-accent" />
                  <p className="text-3xl font-black tracking-tighter">${stats.tax.toLocaleString()}</p>
                  <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground mt-2">Tax Liability Registry</p>
                </Card>
                <Card className="border-none glass-card p-8 bg-orange-500/5 border-orange-500/20">
                  <AlertCircle className="w-8 h-8 mb-6 text-orange-500" />
                  <p className="text-3xl font-black tracking-tighter text-orange-600">${stats.receivables.toLocaleString()}</p>
                  <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground mt-2">Capital Receivables</p>
                </Card>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <Card className="border-none glass-card">
                  <CardHeader className="p-8">
                    <div className="flex items-center gap-3">
                      <Users className="w-6 h-6 text-primary" />
                      <CardTitle className="text-2xl font-black tracking-tight">Top Capital Entities</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="p-8 pt-0 space-y-4">
                    {stats.topClients.map((client) => (
                      <div key={client.id} className="flex items-center justify-between p-4 bg-secondary/5 rounded-2xl hover:bg-secondary/10 transition-all group">
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center font-bold text-primary">{client.company.charAt(0)}</div>
                            <p className="font-bold group-hover:text-primary transition-colors">{client.company}</p>
                          </div>
                          <p className="font-black text-lg">${client.revenue.toLocaleString()}</p>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                <Card className="border-none glass-card">
                  <CardHeader className="p-8">
                    <div className="flex items-center gap-3">
                      <TrendingDown className="w-6 h-6 text-destructive" />
                      <CardTitle className="text-2xl font-black tracking-tight">Expenditure Sectors</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="p-8 pt-0 space-y-4">
                    {stats.topExpenses.map((exp, i) => (
                      <div key={i} className="space-y-2">
                          <div className="flex justify-between items-end"><p className="text-sm font-bold">{exp.category}</p><p className="text-sm font-black">${exp.amount.toLocaleString()}</p></div>
                          <div className="h-1.5 w-full bg-secondary/20 rounded-full overflow-hidden">
                            <div className="h-full bg-destructive transition-all duration-1000" style={{ width: `${(exp.amount / stats.expenses) * 100}%` }} />
                          </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
        </TabsContent>

        <TabsContent value="synthesis" className="animate-fade-in-up space-y-12">
          {loadingSynthesis ? (
            <div className="flex flex-col items-center justify-center py-32 space-y-4">
              <Loader2 className="w-12 h-12 text-primary animate-spin" />
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">Synthesizing Executive Narrative...</p>
            </div>
          ) : synthesis && (
            <div className="space-y-12">
               {/* Dispatch Controls */}
               <div className="flex justify-end">
                  <Button 
                    onClick={handleDispatchBrief} 
                    disabled={isDispatching}
                    className="rounded-[1.5rem] gap-3 px-10 h-14 shadow-2xl shadow-primary/30 font-black uppercase text-[10px] tracking-widest"
                  >
                    {isDispatching ? <Loader2 className="w-4 h-4 animate-spin" /> : <SendHorizontal className="w-4 h-4" />}
                    Dispatch Executive Brief
                  </Button>
               </div>

               {/* Explainable Insights Mesh */}
               <div className="space-y-6">
                  <h3 className="text-sm font-black uppercase tracking-[0.4em] text-primary flex items-center gap-3 ml-1">
                    <Sparkles className="w-5 h-5" /> Explainable Trend Intelligence
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {synthesis.insights.map((insight, i) => (
                      <Card key={i} className={cn(
                        "border-none glass-card p-6 flex flex-col justify-between group hover:scale-[1.02] transition-all duration-500",
                        insight.severity === 'critical' ? "bg-destructive/5 border-l-4 border-destructive" : 
                        insight.severity === 'warning' ? "bg-orange-500/5 border-l-4 border-orange-500" :
                        insight.severity === 'success' ? "bg-green-500/5 border-l-4 border-green-500" :
                        "bg-primary/5 border-l-4 border-primary"
                      )}>
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <Badge variant="outline" className="text-[8px] font-black tracking-widest">{insight.category}</Badge>
                            {insight.severity === 'critical' ? <TriangleAlert className="w-4 h-4 text-destructive" /> : 
                             insight.severity === 'warning' ? <AlertCircle className="w-4 h-4 text-orange-500" /> :
                             insight.severity === 'success' ? <ShieldCheck className="w-4 h-4 text-green-500" /> :
                             <Info className="w-4 h-4 text-primary" />}
                          </div>
                          <p className="text-[11px] font-black uppercase tracking-widest opacity-60">{insight.label}</p>
                          <p className="text-sm font-medium leading-relaxed text-foreground/90">{insight.statement}</p>
                        </div>
                      </Card>
                    ))}
                    {synthesis.insights.length === 0 && (
                      <div className="col-span-full p-12 text-center border-2 border-dashed border-border/30 rounded-[2rem]">
                        <p className="text-xs font-black uppercase tracking-widest text-muted-foreground">Ecosystem stabilized. No anomalous trends detected.</p>
                      </div>
                    )}
                  </div>
               </div>

               {/* Executive Quadrants */}
               <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* 1. Capital Mesh */}
                  <Card className="border-none glass-card p-10">
                     <div className="flex justify-between items-start mb-10">
                        <div className="space-y-1">
                           <h3 className="text-2xl font-black tracking-tight flex items-center gap-3"><DollarSign className="w-6 h-6 text-primary" /> Capital Synthesis</h3>
                           <p className="text-sm font-medium text-muted-foreground">Revenue and expenditure delta analysis.</p>
                        </div>
                        <Badge variant="outline" className="bg-primary/5 text-primary uppercase font-black px-4">{synthesis.period}</Badge>
                     </div>
                     <div className="grid grid-cols-2 gap-10">
                        <div className="space-y-1">
                           <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Gross Revenue</p>
                           <p className="text-4xl font-black tracking-tighter">${synthesis.capital.revenue.current.toLocaleString()}</p>
                           <TrendIndicator metric={synthesis.capital.revenue} />
                        </div>
                        <div className="space-y-1">
                           <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Total Profit</p>
                           <p className="text-4xl font-black tracking-tighter text-green-600">${synthesis.capital.profit.current.toLocaleString()}</p>
                           <TrendIndicator metric={synthesis.capital.profit} />
                        </div>
                        <div className="space-y-1">
                           <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Operational Spend</p>
                           <p className="text-2xl font-black">${synthesis.capital.expenses.current.toLocaleString()}</p>
                           <TrendIndicator metric={synthesis.capital.expenses} inverted />
                        </div>
                        <div className="space-y-1">
                           <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Outstanding Mesh</p>
                           <p className="text-2xl font-black text-orange-500">${synthesis.capital.outstandingReceivables.current.toLocaleString()}</p>
                           <TrendIndicator metric={synthesis.capital.outstandingReceivables} inverted />
                        </div>
                     </div>
                  </Card>

                  {/* 2. Production Pulse */}
                  <Card className="border-none glass-card p-10">
                     <div className="flex justify-between items-start mb-10">
                        <div className="space-y-1">
                           <h3 className="text-2xl font-black tracking-tight flex items-center gap-3"><Briefcase className="w-6 h-6 text-accent" /> Production Pulse</h3>
                           <p className="text-sm font-medium text-muted-foreground">Throughput and mission stabilization tracking.</p>
                        </div>
                     </div>
                     <div className="grid grid-cols-2 gap-10">
                        <div className="space-y-1">
                           <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Missions Started</p>
                           <p className="text-4xl font-black tracking-tighter">{synthesis.production.started}</p>
                           <Badge variant="secondary" className="text-[9px] mt-1">NEW NODES</Badge>
                        </div>
                        <div className="space-y-1">
                           <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Stabilized Nodes</p>
                           <p className="text-4xl font-black tracking-tighter text-primary">{synthesis.production.completed}</p>
                           <Badge variant="success" className="text-[9px] mt-1">COMPLETED</Badge>
                        </div>
                        <div className="space-y-1">
                           <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Overdue Adjacency</p>
                           <p className="text-2xl font-black text-destructive">{synthesis.production.overdue}</p>
                           <p className="text-[9px] font-bold text-muted-foreground uppercase mt-1">ATTENTION REQ.</p>
                        </div>
                        <div className="space-y-1">
                           <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Task Completion</p>
                           <p className="text-2xl font-black">{synthesis.operations.taskCompletionRate.current.toFixed(1)}%</p>
                           <TrendIndicator metric={synthesis.operations.taskCompletionRate} />
                        </div>
                     </div>
                  </Card>

                  {/* 3. Growth & Identity */}
                  <Card className="border-none glass-card p-10">
                     <div className="flex justify-between items-start mb-10">
                        <div className="space-y-1">
                           <h3 className="text-2xl font-black tracking-tight flex items-center gap-3"><Users className="w-6 h-6 text-purple-500" /> Growth Mesh</h3>
                           <p className="text-sm font-medium text-muted-foreground">Identity propagation and lifecycle health.</p>
                        </div>
                     </div>
                     <div className="grid grid-cols-2 gap-10">
                        <div className="space-y-1">
                           <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">New Client Nodes</p>
                           <p className="text-4xl font-black tracking-tighter">{synthesis.growth.newClients}</p>
                           <div className="flex items-center gap-1 text-[10px] font-black text-green-500 uppercase mt-1">
                              <TrendingUp className="w-3 h-3" /> Delta: {synthesis.growth.delta}
                           </div>
                        </div>
                        <div className="space-y-1">
                           <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Lost/Inactive</p>
                           <p className="text-4xl font-black tracking-tighter opacity-40">{synthesis.growth.inactiveClients}</p>
                           <p className="text-[9px] font-bold text-muted-foreground uppercase mt-1">MONTHLY CHURN</p>
                        </div>
                        <div className="space-y-1">
                           <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Total Team Effort</p>
                           <p className="text-2xl font-black">{synthesis.operations.totalHours.current.toFixed(0)}h</p>
                           <TrendIndicator metric={synthesis.operations.totalHours} />
                        </div>
                        <div className="space-y-1">
                           <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Incidents Logged</p>
                           <p className="text-2xl font-black text-destructive">{synthesis.risks.websiteIncidents}</p>
                           <p className="text-[9px] font-bold text-muted-foreground uppercase mt-1">DEVOPS PULSE</p>
                        </div>
                     </div>
                  </Card>

                  {/* 4. Risk & Stability */}
                  <Card className="border-none glass-card p-10 bg-destructive/5 border-destructive/10">
                     <div className="flex justify-between items-start mb-10">
                        <div className="space-y-1">
                           <h3 className="text-2xl font-black tracking-tight flex items-center gap-3 text-destructive"><ShieldAlert className="w-6 h-6" /> Risk Adjacency</h3>
                           <p className="text-sm font-medium text-destructive/70">Forensic threats to operational continuity.</p>
                        </div>
                     </div>
                     <div className="space-y-8">
                        <div className="flex items-center justify-between p-6 bg-background/50 rounded-3xl border border-destructive/20">
                           <div className="flex items-center gap-4">
                              <div className="w-12 h-12 bg-destructive/10 rounded-2xl flex items-center justify-center text-destructive"><Clock className="w-6 h-6" /></div>
                              <div>
                                 <p className="text-lg font-black">{synthesis.risks.renewalRisks}</p>
                                 <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Digital Assets Near Terminus (&lt;30d)</p>
                              </div>
                           </div>
                           <Button variant="ghost" size="sm" onClick={() => router.push('/dashboard/monitor')} className="text-[9px] font-black uppercase tracking-widest text-primary">Resolve Nodes <ArrowRight className="w-3 h-3 ml-2" /></Button>
                        </div>

                        <div className="p-6 bg-primary/5 rounded-3xl border border-primary/20 space-y-4">
                           <div className="flex items-center gap-3">
                              <Info className="w-4 h-4 text-primary" />
                              <p className="text-[10px] font-black uppercase tracking-widest text-primary">Executive Summary Note</p>
                           </div>
                           <p className="text-[11px] font-medium text-muted-foreground leading-relaxed">
                              Operational through-put is currently <span className="text-primary font-bold">{synthesis.capital.revenue.trend >= 0 ? 'expanding' : 'stabilizing'}</span>. 
                              Production health is focused on <span className="font-bold">{synthesis.production.overdue} overdue missions</span> requiring clinical command intervention.
                           </p>
                        </div>
                     </div>
                  </Card>
               </div>

               {/* Intelligence Assurance Footer */}
               <div className="p-8 bg-secondary/10 rounded-[2.5rem] border border-border/50 flex flex-col md:flex-row items-center justify-between gap-8">
                  <div className="flex items-center gap-6">
                    <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center"><Layout className="w-6 h-6 text-primary" /></div>
                    <div><p className="font-bold text-sm">Synthetic Intelligence Registry</p><p className="text-xs text-muted-foreground font-medium">This report is an immutable clinical synthesis of the global Business OS registries as of {format(new Date(), 'PPpp')}.</p></div>
                  </div>
                  <div className="flex gap-4">
                     <Button variant="outline" onClick={loadSynthesis} className="rounded-xl font-black uppercase text-[10px] tracking-widest h-12 gap-2 border-primary/20 text-primary">
                        <RefreshCcw className="w-4 h-4" /> Recalculate Delta
                     </Button>
                     <Button className="rounded-xl font-black uppercase text-[10px] tracking-widest h-12 gap-2 shadow-2xl px-8">
                        <Download className="w-4 h-4" /> Export Node
                     </Button>
                  </div>
               </div>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
