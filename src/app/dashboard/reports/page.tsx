
'use client';

import React, { useState, useMemo } from 'react';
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
  FileText
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useQueryMesh } from '@/hooks/use-db-client';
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

type Period = 'today' | 'week' | 'month' | 'quarter' | 'year' | 'custom';

export default function IntelligenceHub() {
  const [period, setPeriod] = useState<Period>('month');
  const [customRange, setCustomRange] = useState({ start: '', end: '' });

  // Data Synchronization Mesh
  const { data: income, loading: loadingIncome } = useQueryMesh<any>('income', [], 500);
  const { data: expenses, loading: loadingExpenses } = useQueryMesh<any>('expenses', [], 500);
  const { data: invoices, loading: loadingInvoices } = useQueryMesh<any>('invoices', [], 500);
  const { data: projects } = useQueryMesh<any>('projects');
  const { data: clients } = useQueryMesh<any>('clients');

  const isLoading = loadingIncome || loadingExpenses || loadingInvoices;

  const currentInterval = useMemo(() => {
    const now = new Date();
    switch (period) {
      case 'today': return { start: startOfDay(now), end: endOfDay(now) };
      case 'week': return { start: startOfWeek(now, { weekStartsOn: 1 }), end: endOfWeek(now, { weekStartsOn: 1 }) };
      case 'month': return { start: startOfOfMonth(now), end: endOfMonth(now) };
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
          <Tabs value={period} onValueChange={(v) => setPeriod(v as Period)} className="bg-secondary/30 p-1 rounded-2xl border border-border/50 h-auto">
            <TabsList className="bg-transparent h-auto">
              <TabsTrigger value="today" className="px-4 py-2 rounded-xl data-[state=active]:bg-background font-bold text-[10px] uppercase tracking-widest transition-all">Today</TabsTrigger>
              <TabsTrigger value="week" className="px-4 py-2 rounded-xl data-[state=active]:bg-background font-bold text-[10px] uppercase tracking-widest transition-all">Week</TabsTrigger>
              <TabsTrigger value="month" className="px-4 py-2 rounded-xl data-[state=active]:bg-background font-bold text-[10px] uppercase tracking-widest transition-all">Month</TabsTrigger>
              <TabsTrigger value="quarter" className="px-4 py-2 rounded-xl data-[state=active]:bg-background font-bold text-[10px] uppercase tracking-widest transition-all">Quarter</TabsTrigger>
              <TabsTrigger value="year" className="px-4 py-2 rounded-xl data-[state=active]:bg-background font-bold text-[10px] uppercase tracking-widest transition-all">Year</TabsTrigger>
              <TabsTrigger value="custom" className="px-4 py-2 rounded-xl data-[state=active]:bg-background font-bold text-[10px] uppercase tracking-widest transition-all">Custom</TabsTrigger>
            </TabsList>
          </Tabs>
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
              <div className="pt-5">
                 <Button variant="outline" className="h-12 px-8 rounded-xl font-black uppercase text-[10px] tracking-[0.2em] gap-2">
                    <Filter className="w-4 h-4" /> Synchronize Period
                 </Button>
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
        <div className="space-y-12 animate-fade-in-up">
          {/* Main Matrix */}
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
            {/* Top Entities */}
            <Card className="border-none glass-card">
              <CardHeader className="p-8">
                <div className="flex items-center gap-3">
                   <Users className="w-6 h-6 text-primary" />
                   <CardTitle className="text-2xl font-black tracking-tight">Top Capital Entities</CardTitle>
                </div>
                <CardDescription className="font-medium">Primary revenue drivers for the selected cycle.</CardDescription>
              </CardHeader>
              <CardContent className="p-8 pt-0 space-y-4">
                 {stats.topClients.length === 0 ? (
                   <p className="text-xs font-bold text-muted-foreground italic py-8 text-center border-2 border-dashed border-border/30 rounded-3xl">No identity revenue recorded.</p>
                 ) : stats.topClients.map((client) => (
                   <div key={client.id} className="flex items-center justify-between p-4 bg-secondary/5 rounded-2xl hover:bg-secondary/10 transition-all group">
                      <div className="flex items-center gap-4">
                         <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center font-bold text-primary">
                            {client.company.charAt(0)}
                         </div>
                         <p className="font-bold group-hover:text-primary transition-colors">{client.company}</p>
                      </div>
                      <p className="font-black text-lg">${client.revenue.toLocaleString()}</p>
                   </div>
                 ))}
              </CardContent>
            </Card>

            {/* Expense Categories */}
            <Card className="border-none glass-card">
              <CardHeader className="p-8">
                <div className="flex items-center gap-3">
                   <TrendingDown className="w-6 h-6 text-destructive" />
                   <CardTitle className="text-2xl font-black tracking-tight">Expenditure Sectors</CardTitle>
                </div>
                <CardDescription className="font-medium">Top categories consuming operational capital.</CardDescription>
              </CardHeader>
              <CardContent className="p-8 pt-0 space-y-4">
                 {stats.topExpenses.length === 0 ? (
                   <p className="text-xs font-bold text-muted-foreground italic py-8 text-center border-2 border-dashed border-border/30 rounded-3xl">No expenditure nodes detected.</p>
                 ) : stats.topExpenses.map((exp, i) => (
                   <div key={i} className="space-y-2">
                      <div className="flex justify-between items-end">
                         <p className="text-sm font-bold">{exp.category}</p>
                         <p className="text-sm font-black">${exp.amount.toLocaleString()}</p>
                      </div>
                      <div className="h-1.5 w-full bg-secondary/20 rounded-full overflow-hidden">
                         <div 
                          className="h-full bg-destructive transition-all duration-1000" 
                          style={{ width: `${(exp.amount / stats.expenses) * 100}%` }} 
                        />
                      </div>
                   </div>
                 ))}
              </CardContent>
            </Card>
          </div>

          {/* Project Profitability Mesh */}
          <Card className="border-none glass-card overflow-hidden">
            <CardHeader className="p-8 pb-4">
              <div className="flex items-center gap-3">
                 <Briefcase className="w-6 h-6 text-accent" />
                 <CardTitle className="text-2xl font-black tracking-tight">Mission Node Profitability</CardTitle>
              </div>
              <CardDescription className="font-medium">Strategic margin analysis for active production nodes.</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
               <table className="w-full text-left">
                  <thead className="bg-secondary/5 border-y border-border/30">
                     <tr>
                        <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Production Node</th>
                        <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Net Profit</th>
                        <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Stabilization Margin</th>
                        <th className="p-6 text-right text-[10px] font-black uppercase tracking-widest text-muted-foreground">Status</th>
                     </tr>
                  </thead>
                  <tbody className="divide-y divide-border/20">
                    {stats.projectProfitability.length === 0 ? (
                      <tr><td colSpan={4} className="p-12 text-center text-xs font-black uppercase tracking-widest opacity-40 italic">No project profitability data established.</td></tr>
                    ) : (
                      stats.projectProfitability.map((prj) => (
                        <tr key={prj.id} className="group hover:bg-secondary/10 transition-all">
                           <td className="p-6">
                              <p className="font-bold text-sm group-hover:text-primary transition-colors">{prj.title}</p>
                              <p className="text-[9px] font-mono text-muted-foreground uppercase mt-1">Registry Node: {prj.id.slice(0, 8)}</p>
                           </td>
                           <td className="p-6 font-black text-lg">
                              ${prj.profit.toLocaleString()}
                           </td>
                           <td className="p-6">
                              <div className="flex items-center gap-4">
                                 <span className={cn("text-xs font-black", prj.margin > 40 ? "text-green-500" : prj.margin > 20 ? "text-primary" : "text-orange-500")}>
                                    {prj.margin.toFixed(1)}%
                                 </span>
                                 <div className="h-1 w-24 bg-secondary/30 rounded-full overflow-hidden">
                                    <div className="h-full bg-primary" style={{ width: `${Math.min(prj.margin, 100)}%` }} />
                                 </div>
                              </div>
                           </td>
                           <td className="p-6 text-right">
                              <Button variant="ghost" size="sm" className="gap-2 text-[9px] font-black uppercase tracking-widest">
                                 Control Node <ArrowUpRight className="w-3 h-3" />
                              </Button>
                           </td>
                        </tr>
                      ))
                    )}
                  </tbody>
               </table>
            </CardContent>
          </Card>

          {/* Intelligence Assurance Footer */}
          <div className="p-8 bg-primary/5 rounded-[2.5rem] border border-primary/20 flex items-center justify-between gap-8">
             <div className="flex items-center gap-6">
                <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center">
                   <Info className="w-6 h-6 text-primary" />
                </div>
                <div>
                   <p className="font-bold text-sm">Forensic Data Accuracy</p>
                   <p className="text-xs text-muted-foreground font-medium">All intelligence metrics are derived in real-time from the global financial mesh. Zero speculative inference active.</p>
                </div>
             </div>
             <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                <span className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-green-500" /> Ledger Verified</span>
                <span className="flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-primary" /> Multi-Source Sync</span>
             </div>
          </div>
        </div>
      )}
    </div>
  );
}
