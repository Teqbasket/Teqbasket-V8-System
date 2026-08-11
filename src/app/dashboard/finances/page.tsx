
'use client';

import React, { useState } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Plus, 
  Filter, 
  Search, 
  CreditCard, 
  FileText, 
  CheckCircle2, 
  Loader2, 
  ArrowUpRight,
  MoreVertical,
  Calendar,
  PieChart,
  Target,
  Briefcase,
  Paperclip,
  Trash2,
  Edit3,
  ChevronRight,
  AlertCircle,
  ThumbsUp,
  X
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useQueryMesh } from '@/hooks/use-db-client';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { createFinancialEntry, adjudicateFinancialEntry } from '@/app/actions/finance';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

export default function FinanceEngine() {
  const [activeTab, setActiveTab] = useState('income');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<any>(null);
  
  const { user } = useUser();
  const { toast } = useToast();
  const { hasPermission } = usePermissions();

  // Registry Synchronization
  const { data: income, loading: loadingIncome } = useQueryMesh<any>('income');
  const { data: expenses, loading: loadingExpenses } = useQueryMesh<any>('expenses');
  const { data: invoices, loading: loadingInvoices } = useQueryMesh<any>('invoices');
  const { data: projects } = useQueryMesh<any>('projects');

  // Form State
  const [form, setForm] = useState({
    amount: '',
    type: 'INCOME' as 'INCOME' | 'EXPENSE',
    category: '',
    date: format(new Date(), 'yyyy-MM-dd'),
    description: '',
    paymentMethod: 'Bank Transfer',
    projectId: '',
    taxRate: '0',
    notes: '',
    attachments: [] as string[]
  });

  const [reviewForm, setReviewForm] = useState({ decision: 'APPROVED' as 'APPROVED' | 'REJECTED', notes: '' });

  const handleSaveEntry = async () => {
    if (!user) return;
    setIsProcessing(true);
    try {
      const amount = parseFloat(form.amount) || 0;
      const taxRate = parseFloat(form.taxRate) || 0;
      const taxAmount = amount * (taxRate / 100);

      const result = await createFinancialEntry(user.uid, {
        ...form,
        taxAmount,
        status: hasPermission(APN_PERMISSIONS.FINANCE_APPROVE) ? 'APPROVED' : 'PENDING'
      });

      if (result.success) {
        toast({ title: "Capital Node Stabilized", description: `Record ${result.displayId} propagated to global ledger.` });
        setIsDialogOpen(false);
        setForm({
          amount: '', type: 'INCOME', category: '', date: format(new Date(), 'yyyy-MM-dd'), 
          description: '', paymentMethod: 'Bank Transfer', projectId: '', taxRate: '0', notes: '', attachments: []
        });
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleAdjudicate = async () => {
    if (!user || !selectedEntry) return;
    setIsProcessing(true);
    try {
      const result = await adjudicateFinancialEntry(user.uid, selectedEntry.id, selectedEntry.type, reviewForm.decision, reviewForm.notes);
      if (result.success) {
        toast({ title: "Ledger Adjudicated", description: "Decision recorded in forensic audit mesh." });
        setIsReviewOpen(false);
        setSelectedEntry(null);
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const totals = {
    revenue: income.reduce((acc, curr) => acc + (curr.amount || 0), 0),
    expenses: expenses.reduce((acc, curr) => acc + (curr.amount || 0), 0),
    invoices: invoices.filter(i => i.status === 'PAID').reduce((acc, curr) => acc + (curr.amount || 0), 0),
    taxes: (income.reduce((acc, curr) => acc + (curr.taxAmount || 0), 0) + expenses.reduce((acc, curr) => acc + (curr.taxAmount || 0), 0))
  };

  const categories = [
    'Service Revenue', 'Licensing', 'SaaS Subscription', 'Hardware', 'Personnel', 'Infrastructure', 'Marketing', 'Taxes', 'Operational'
  ];

  return (
    <div className="space-y-12 pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            Finance Engine
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-w-xl">
            Planetary revenue mesh and forensic capital orchestration node.
          </p>
        </div>
        <div className="flex gap-4">
          <Button 
            onClick={() => setIsDialogOpen(true)}
            className="inline-flex items-center px-6 py-3 bg-primary text-primary-foreground rounded-2xl hover:scale-[1.02] active:scale-[0.98] transition-all text-sm font-bold gap-2 shadow-2xl shadow-primary/25"
          >
            <Plus className="w-5 h-5" />
            Initialize Entry
          </Button>
        </div>
      </div>

      {/* Financial Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="border-none glass-card bg-primary text-primary-foreground shadow-2xl shadow-primary/20">
          <CardContent className="p-8">
            <TrendingUp className="w-8 h-8 mb-6 opacity-80" />
            <p className="text-4xl font-black tracking-tighter">${(totals.revenue + totals.invoices).toLocaleString()}</p>
            <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mt-2">Gross Revenue Mesh</p>
          </CardContent>
        </Card>
        <Card className="border-none glass-card">
          <CardContent className="p-8">
            <TrendingDown className="w-8 h-8 mb-6 text-destructive" />
            <p className="text-4xl font-black tracking-tighter text-destructive">${totals.expenses.toLocaleString()}</p>
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Operational Expenditure</p>
          </CardContent>
        </Card>
        <Card className="border-none glass-card">
          <CardContent className="p-8">
            <PieChart className="w-8 h-8 mb-6 text-primary" />
            <p className="text-4xl font-black tracking-tighter">${(totals.revenue + totals.invoices - totals.expenses).toLocaleString()}</p>
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Net Profit Stabilization</p>
          </CardContent>
        </Card>
        <Card className="border-none glass-card">
          <CardContent className="p-8">
            <DollarSign className="w-8 h-8 mb-6 text-accent" />
            <p className="text-4xl font-black tracking-tighter text-accent">${totals.taxes.toLocaleString()}</p>
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Tax Liability Registry</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="income" className="space-y-8" onValueChange={setActiveTab}>
        <div className="flex items-center justify-between">
          <TabsList className="bg-secondary/30 p-1.5 rounded-2xl border border-border/50 backdrop-blur-sm h-auto">
            <TabsTrigger value="income" className="px-8 py-3 rounded-xl data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-lg font-bold transition-all">
              Revenue Nodes
            </TabsTrigger>
            <TabsTrigger value="expenses" className="px-8 py-3 rounded-xl data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-lg font-bold transition-all">
              Expenditure Mesh
            </TabsTrigger>
            <TabsTrigger value="invoices" className="px-8 py-3 rounded-xl data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-lg font-bold transition-all">
              Invoices
            </TabsTrigger>
          </TabsList>
          
          <div className="flex gap-4">
             <div className="relative w-64">
               <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
               <Input placeholder="Query Ledger..." className="pl-12" />
             </div>
             <Button variant="outline" className="rounded-2xl gap-2"><Filter className="w-4 h-4" /> Filter</Button>
          </div>
        </div>

        <TabsContent value="income" className="animate-fade-in-up">
           <Card className="border-none glass-card overflow-hidden">
             <table className="w-full text-left">
               <thead className="bg-secondary/5 border-b border-border/30">
                 <tr>
                   <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">ID / Category</th>
                   <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Capital Value</th>
                   <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Tax Mesh</th>
                   <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Status</th>
                   <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground text-right">Actions</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-border/20">
                 {loadingIncome ? (
                   <tr><td colSpan={5} className="p-12 text-center"><Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" /></td></tr>
                 ) : income.length === 0 ? (
                   <tr><td colSpan={5} className="p-12 text-center text-xs font-black uppercase tracking-widest text-muted-foreground italic">Revenue registry is empty.</td></tr>
                 ) : (
                   income.map((item: any) => (
                     <tr key={item.id} className="group hover:bg-secondary/10 transition-all">
                       <td className="p-6">
                         <div className="flex items-center gap-4">
                           <div className="w-10 h-10 bg-green-500/10 rounded-xl flex items-center justify-center border border-green-500/20">
                             <TrendingUp className="w-5 h-5 text-green-500" />
                           </div>
                           <div>
                             <p className="font-bold">{item.category}</p>
                             <p className="text-[9px] font-mono text-muted-foreground">{item.displayId}</p>
                           </div>
                         </div>
                       </td>
                       <td className="p-6">
                         <p className="font-black text-lg">${item.amount?.toLocaleString()}</p>
                         <p className="text-[10px] font-bold text-muted-foreground">{item.paymentMethod}</p>
                       </td>
                       <td className="p-6">
                         <p className="text-xs font-bold text-accent">${item.taxAmount?.toLocaleString()}</p>
                         <p className="text-[9px] font-black uppercase opacity-60">{item.taxRate}% Rate</p>
                       </td>
                       <td className="p-6">
                         <StatusIndicator status={item.status === 'APPROVED' ? 'success' : item.status === 'PENDING' ? 'warning' : 'error'} label={item.status} />
                       </td>
                       <td className="p-6 text-right">
                         <div className="flex justify-end gap-2">
                           {item.status === 'PENDING' && hasPermission(APN_PERMISSIONS.FINANCE_APPROVE) && (
                             <Button size="sm" onClick={() => { setSelectedEntry({...item, type: 'INCOME'}); setIsReviewOpen(true); }} className="rounded-xl bg-primary/10 text-primary hover:bg-primary/20"><CheckCircle2 className="w-4 h-4" /></Button>
                           )}
                           <Button variant="ghost" size="icon" className="rounded-xl"><MoreVertical className="w-4 h-4" /></Button>
                         </div>
                       </td>
                     </tr>
                   ))
                 )}
               </tbody>
             </table>
           </Card>
        </TabsContent>

        <TabsContent value="expenses" className="animate-fade-in-up">
           <Card className="border-none glass-card overflow-hidden">
             <table className="w-full text-left">
               <thead className="bg-secondary/5 border-b border-border/30">
                 <tr>
                   <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">ID / Category</th>
                   <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Capital Value</th>
                   <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Resource Link</th>
                   <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Status</th>
                   <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground text-right">Actions</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-border/20">
                 {loadingExpenses ? (
                   <tr><td colSpan={5} className="p-12 text-center"><Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" /></td></tr>
                 ) : expenses.length === 0 ? (
                   <tr><td colSpan={5} className="p-12 text-center text-xs font-black uppercase tracking-widest text-muted-foreground italic">Expenditure registry is empty.</td></tr>
                 ) : (
                   expenses.map((item: any) => (
                     <tr key={item.id} className="group hover:bg-secondary/10 transition-all">
                       <td className="p-6">
                         <div className="flex items-center gap-4">
                           <div className="w-10 h-10 bg-destructive/10 rounded-xl flex items-center justify-center border border-destructive/20">
                             <TrendingDown className="w-5 h-5 text-destructive" />
                           </div>
                           <div>
                             <p className="font-bold">{item.category}</p>
                             <p className="text-[9px] font-mono text-muted-foreground">{item.displayId}</p>
                           </div>
                         </div>
                       </td>
                       <td className="p-6">
                         <p className="font-black text-lg text-destructive">${item.amount?.toLocaleString()}</p>
                         <p className="text-[10px] font-bold text-muted-foreground">{item.paymentMethod}</p>
                       </td>
                       <td className="p-6">
                         {item.projectId ? (
                           <div className="flex items-center gap-2">
                             <Briefcase className="w-3.5 h-3.5 text-primary" />
                             <span className="text-xs font-bold">{projects.find((p: any) => p.id === item.projectId)?.title || 'Mission Node'}</span>
                           </div>
                         ) : <span className="text-[10px] opacity-40 font-black uppercase">Direct Operational</span>}
                       </td>
                       <td className="p-6">
                         <StatusIndicator status={item.status === 'APPROVED' ? 'success' : item.status === 'PENDING' ? 'warning' : 'error'} label={item.status} />
                       </td>
                       <td className="p-6 text-right">
                         <div className="flex justify-end gap-2">
                           {item.status === 'PENDING' && hasPermission(APN_PERMISSIONS.FINANCE_APPROVE) && (
                             <Button size="sm" onClick={() => { setSelectedEntry({...item, type: 'EXPENSE'}); setIsReviewOpen(true); }} className="rounded-xl bg-primary/10 text-primary hover:bg-primary/20"><CheckCircle2 className="w-4 h-4" /></Button>
                           )}
                           <Button variant="ghost" size="icon" className="rounded-xl"><MoreVertical className="w-4 h-4" /></Button>
                         </div>
                       </td>
                     </tr>
                   ))
                 )}
               </tbody>
             </table>
           </Card>
        </TabsContent>
      </Tabs>

      {/* Entry Initialization Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="glass-card border-none max-w-3xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4">
            <DialogTitle className="text-3xl font-black tracking-tight">Finance Entry Initiation</DialogTitle>
            <DialogDescription className="text-lg font-medium">Synchronize a capital node with the global APN Ledger.</DialogDescription>
          </DialogHeader>

          <div className="py-6 space-y-8 max-h-[60vh] overflow-y-auto custom-scrollbar pr-4">
            <div className="grid grid-cols-2 gap-4 p-2 bg-secondary/10 rounded-2xl">
               <button onClick={() => setForm({...form, type: 'INCOME'})} className={cn("py-4 rounded-xl font-black uppercase tracking-widest text-xs transition-all", form.type === 'INCOME' ? "bg-background text-primary shadow-lg" : "text-muted-foreground hover:text-primary")}>Revenue Node</button>
               <button onClick={() => setForm({...form, type: 'EXPENSE'})} className={cn("py-4 rounded-xl font-black uppercase tracking-widest text-xs transition-all", form.type === 'EXPENSE' ? "bg-background text-destructive shadow-lg" : "text-muted-foreground hover:text-destructive")}>Expenditure Node</button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Capital Amount</label>
                <div className="relative">
                  <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input placeholder="0.00" className="pl-12 text-xl font-black" value={form.amount} onChange={e => setForm({...form, amount: e.target.value})} />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Propagation Date</label>
                <Input type="date" value={form.date} onChange={e => setForm({...form, date: e.target.value})} />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Category Registry</label>
                <Select value={form.category} onValueChange={v => setForm({...form, category: v})}>
                  <SelectTrigger className="rounded-2xl"><SelectValue placeholder="Select Sector" /></SelectTrigger>
                  <SelectContent className="rounded-2xl">
                    {categories.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Payment Infrastructure</label>
                <Select value={form.paymentMethod} onValueChange={v => setForm({...form, paymentMethod: v})}>
                  <SelectTrigger className="rounded-2xl"><SelectValue /></SelectTrigger>
                  <SelectContent className="rounded-2xl">
                    <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
                    <SelectItem value="Stripe Mesh">Stripe Mesh</SelectItem>
                    <SelectItem value="Corporate Card">Corporate Card</SelectItem>
                    <SelectItem value="Crypto Node">Crypto Node</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Project Linkage (Optional)</label>
              <Select value={form.projectId} onValueChange={v => setForm({...form, projectId: v})}>
                <SelectTrigger className="rounded-2xl"><SelectValue placeholder="Internal Operational Only" /></SelectTrigger>
                <SelectContent className="rounded-2xl">
                   <SelectItem value="INTERNAL">Internal Registry</SelectItem>
                   {projects.map((p: any) => <SelectItem key={p.id} value={p.id}>{p.title}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Entry Description</label>
              <Input placeholder="Narrative for capital movement..." value={form.description} onChange={e => setForm({...form, description: e.target.value})} />
            </div>

            <div className="grid grid-cols-2 gap-6">
               <div className="space-y-2">
                 <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Tax Mesh Rate (%)</label>
                 <Input type="number" placeholder="13" value={form.taxRate} onChange={e => setForm({...form, taxRate: e.target.value})} />
               </div>
            </div>
            
            <div className="space-y-4">
               <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Receipt Anchors (URLs)</label>
               <div className="p-8 border-2 border-dashed border-border/50 rounded-[2rem] text-center space-y-4 bg-secondary/5">
                  <Paperclip className="w-8 h-8 text-muted-foreground/30 mx-auto" />
                  <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Digital documentation required for forensic auditing.</p>
                  <Input placeholder="Propagate URL node..." onKeyDown={e => { if (e.key === 'Enter') { const v = e.currentTarget.value.trim(); if (v) { setForm({...form, attachments: [...form.attachments, v]}); e.currentTarget.value = ''; } } }} />
                  <div className="flex flex-wrap gap-2">
                    {form.attachments.map((a, i) => <Badge key={i} className="py-2 px-4 rounded-xl gap-2">{a.substring(0, 20)}... <button onClick={() => setForm({...form, attachments: form.attachments.filter((_, idx) => idx !== i)})}><X className="w-3 h-3" /></button></Badge>)}
                  </div>
               </div>
            </div>
          </div>

          <DialogFooter className="pt-8 border-t border-border/20">
            <Button variant="ghost" onClick={() => setIsDialogOpen(false)} disabled={isProcessing}>Abort Propagation</Button>
            <Button onClick={handleSaveEntry} disabled={isProcessing || !form.amount || !form.category} className="px-12 shadow-2xl">
              {isProcessing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <TrendingUp className="w-4 h-4 mr-2" />}
              Synchronize Ledger
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Review Dialog */}
      <Dialog open={isReviewOpen} onOpenChange={setIsReviewOpen}>
        <DialogContent className="glass-card border-none max-w-xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4 text-center">
             <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto border border-primary/20">
                <AlertCircle className="w-8 h-8 text-primary" />
             </div>
             <DialogTitle className="text-3xl font-black tracking-tight">Ledger Adjudication</DialogTitle>
             <DialogDescription className="text-lg font-medium">Record clinical decision for capital node {selectedEntry?.displayId}.</DialogDescription>
          </DialogHeader>

          <div className="py-8 space-y-8">
            <div className="grid grid-cols-2 gap-4">
               <button 
                onClick={() => setReviewForm({...reviewForm, decision: 'APPROVED'})}
                className={cn(
                  "p-8 rounded-[2rem] border-2 transition-all flex flex-col items-center gap-4 text-center",
                  reviewForm.decision === 'APPROVED' ? "bg-green-500/10 border-green-500 shadow-xl" : "bg-secondary/5 border-transparent grayscale opacity-60"
                )}
               >
                 <ThumbsUp className={cn("w-8 h-8", reviewForm.decision === 'APPROVED' ? "text-green-500" : "text-muted-foreground")} />
                 <p className="text-xs font-black uppercase tracking-widest">Approve Node</p>
               </button>
               <button 
                onClick={() => setReviewForm({...reviewForm, decision: 'REJECTED'})}
                className={cn(
                  "p-8 rounded-[2rem] border-2 transition-all flex flex-col items-center gap-4 text-center",
                  reviewForm.decision === 'REJECTED' ? "bg-destructive/10 border-destructive shadow-xl" : "bg-secondary/5 border-transparent grayscale opacity-60"
                )}
               >
                 <AlertCircle className={cn("w-8 h-8", reviewForm.decision === 'REJECTED' ? "text-destructive" : "text-muted-foreground")} />
                 <p className="text-xs font-black uppercase tracking-widest">Reject Node</p>
               </button>
            </div>

            <div className="space-y-2">
               <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Justification Narrative</label>
               <Textarea 
                placeholder="Document approval reasoning or rejection forensic feedback..." 
                className="min-h-[120px] rounded-3xl"
                value={reviewForm.notes}
                onChange={e => setReviewForm({...reviewForm, notes: e.target.value})}
               />
            </div>
          </div>

          <DialogFooter className="pt-8 border-t border-border/20">
            <Button variant="ghost" onClick={() => setIsReviewOpen(false)} disabled={isProcessing}>Abort</Button>
            <Button 
              onClick={handleAdjudicate} 
              disabled={isProcessing}
              className={cn("px-12 shadow-2xl", reviewForm.decision === 'APPROVED' ? 'bg-green-500 hover:bg-green-600' : 'bg-destructive hover:bg-destructive/90')}
            >
              {isProcessing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <CheckCircle2 className="w-4 h-4 mr-2" />}
              Synchronize Ledger
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
