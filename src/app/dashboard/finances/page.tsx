
'use client';

import React, { useState, useMemo } from 'react';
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
  X,
  FilePlus2
} from 'lucide-react';
import Link from 'next/link';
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
import { createFinancialEntry, adjudicateFinancialEntry, createInvoiceNode } from '@/app/actions/finance';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { format, addDays } from 'date-fns';
import { cn } from '@/lib/utils';

export default function FinanceEngine() {
  const [activeTab, setActiveTab] = useState('income');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isInvoiceDialogOpen, setIsInvoiceDialogOpen] = useState(false);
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
  const { data: clients } = useQueryMesh<any>('clients');

  // Form States
  const [form, setForm] = useState({
    amount: '', type: 'INCOME' as 'INCOME' | 'EXPENSE', category: '', date: format(new Date(), 'yyyy-MM-dd'),
    description: '', paymentMethod: 'Bank Transfer', projectId: '', taxRate: '0', notes: '', attachments: [] as string[]
  });

  const [invoiceForm, setInvoiceForm] = useState({
    clientId: '', projectId: '', dueDate: format(addDays(new Date(), 30), 'yyyy-MM-dd'),
    taxRate: '13', notes: '', lineItems: [{ description: '', quantity: 1, unitPrice: '' }]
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
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCreateInvoice = async () => {
    if (!user) return;
    setIsProcessing(true);
    try {
      const lineItems = invoiceForm.lineItems.map(item => ({
        ...item,
        unitPrice: parseFloat(item.unitPrice as string) || 0,
        total: (parseFloat(item.unitPrice as string) || 0) * (item.quantity || 1)
      }));

      const subtotal = lineItems.reduce((acc, curr) => acc + curr.total, 0);
      const taxRate = parseFloat(invoiceForm.taxRate) || 0;
      const tax = subtotal * (taxRate / 100);

      const result = await createInvoiceNode(user.uid, {
        ...invoiceForm,
        lineItems,
        amount: subtotal,
        tax,
        taxRate
      });

      if (result.success) {
        toast({ title: "Invoice Generated", description: `Registry node ${result.displayId} synchronized.` });
        setIsInvoiceDialogOpen(false);
        router.push(`/dashboard/finances/invoices/${result.id}`);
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
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const totals = {
    revenue: income.reduce((acc, curr) => acc + (curr.amount || 0), 0),
    expenses: expenses.reduce((acc, curr) => acc + (curr.amount || 0), 0),
    invoices: invoices.filter(i => i.status === 'PAID').reduce((acc, curr) => acc + (curr.total || 0), 0),
    taxes: (income.reduce((acc, curr) => acc + (curr.taxAmount || 0), 0) + expenses.reduce((acc, curr) => acc + (curr.taxAmount || 0), 0))
  };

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
            variant="outline"
            onClick={() => setIsInvoiceDialogOpen(true)}
            className="rounded-2xl gap-2 h-12 font-black uppercase text-[10px] tracking-widest border-primary/20 text-primary"
          >
            <FilePlus2 className="w-4 h-4" /> Create Invoice
          </Button>
          <Button 
            onClick={() => setIsDialogOpen(true)}
            className="inline-flex items-center px-6 py-3 bg-primary text-primary-foreground rounded-2xl hover:scale-[1.02] active:scale-[0.98] transition-all text-sm font-bold gap-2 shadow-2xl shadow-primary/25"
          >
            <Plus className="w-5 h-5" /> Initialize Entry
          </Button>
        </div>
      </div>

      {/* Financial Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="border-none glass-card bg-primary text-primary-foreground shadow-2xl shadow-primary/20 p-8">
          <TrendingUp className="w-8 h-8 mb-6 opacity-80" />
          <p className="text-4xl font-black tracking-tighter">${(totals.revenue + totals.invoices).toLocaleString()}</p>
          <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mt-2">Gross Revenue Mesh</p>
        </Card>
        <Card className="border-none glass-card p-8">
          <TrendingDown className="w-8 h-8 mb-6 text-destructive" />
          <p className="text-4xl font-black tracking-tighter text-destructive">${totals.expenses.toLocaleString()}</p>
          <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Operational Expenditure</p>
        </Card>
        <Card className="border-none glass-card p-8">
          <PieChart className="w-8 h-8 mb-6 text-primary" />
          <p className="text-4xl font-black tracking-tighter">${(totals.revenue + totals.invoices - totals.expenses).toLocaleString()}</p>
          <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Net Profit Stabilization</p>
        </Card>
        <Card className="border-none glass-card p-8">
          <DollarSign className="w-8 h-8 mb-6 text-accent" />
          <p className="text-4xl font-black tracking-tighter text-accent">${totals.taxes.toLocaleString()}</p>
          <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Tax Liability Registry</p>
        </Card>
      </div>

      <Tabs defaultValue="income" className="space-y-8" onValueChange={setActiveTab}>
        <div className="flex items-center justify-between">
          <TabsList className="bg-secondary/30 p-1.5 rounded-2xl border border-border/50 backdrop-blur-sm h-auto">
            <TabsTrigger value="income" className="px-8 py-3 rounded-xl data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-lg font-bold transition-all">Revenue</TabsTrigger>
            <TabsTrigger value="expenses" className="px-8 py-3 rounded-xl data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-lg font-bold transition-all">Expenses</TabsTrigger>
            <TabsTrigger value="invoices" className="px-8 py-3 rounded-xl data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-lg font-bold transition-all">Invoices</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="income" className="animate-fade-in-up">
           <Card className="border-none glass-card overflow-hidden">
             <table className="w-full text-left">
               <thead className="bg-secondary/5 border-b border-border/30">
                 <tr>
                   <th className="p-6 text-[10px] font-black uppercase tracking-widest">Transaction</th>
                   <th className="p-6 text-[10px] font-black uppercase tracking-widest">Capital</th>
                   <th className="p-6 text-[10px] font-black uppercase tracking-widest">Status</th>
                   <th className="p-6 text-right text-[10px] font-black uppercase tracking-widest">Actions</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-border/20">
                 {income.map((item: any) => (
                   <tr key={item.id} className="group hover:bg-secondary/10 transition-all">
                     <td className="p-6">
                       <p className="font-bold">{item.category}</p>
                       <p className="text-[9px] font-mono opacity-60">{item.displayId}</p>
                     </td>
                     <td className="p-6 font-black text-lg">${item.amount?.toLocaleString()}</td>
                     <td className="p-6"><StatusIndicator status={item.status === 'APPROVED' ? 'success' : 'pending'} label={item.status} /></td>
                     <td className="p-6 text-right"><Button variant="ghost" size="icon" className="rounded-xl"><MoreVertical className="w-4 h-4" /></Button></td>
                   </tr>
                 ))}
               </tbody>
             </table>
           </Card>
        </TabsContent>

        <TabsContent value="invoices" className="animate-fade-in-up">
           <Card className="border-none glass-card overflow-hidden">
             <table className="w-full text-left">
               <thead className="bg-secondary/5 border-b border-border/30">
                 <tr>
                   <th className="p-6 text-[10px] font-black uppercase tracking-widest">Invoice / Entity</th>
                   <th className="p-6 text-[10px] font-black uppercase tracking-widest">Capital Value</th>
                   <th className="p-6 text-[10px] font-black uppercase tracking-widest">Due Date</th>
                   <th className="p-6 text-[10px] font-black uppercase tracking-widest">Status</th>
                   <th className="p-6 text-right text-[10px] font-black uppercase tracking-widest">Actions</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-border/20">
                 {invoices.map((inv: any) => (
                   <tr key={inv.id} className="group hover:bg-secondary/10 transition-all">
                     <td className="p-6">
                       <p className="font-bold">{clients.find(c => c.id === inv.clientId)?.company || 'Resolving...'}</p>
                       <p className="text-[9px] font-mono text-primary/60">{inv.displayId}</p>
                     </td>
                     <td className="p-6">
                        <p className="font-black">${inv.total.toLocaleString()}</p>
                        <p className="text-[9px] font-bold text-muted-foreground">Balance: ${inv.balance.toLocaleString()}</p>
                     </td>
                     <td className="p-6 font-medium text-sm">{format(new Date(inv.dueDate), 'MMM dd, yyyy')}</td>
                     <td className="p-6"><StatusIndicator status={inv.status === 'PAID' ? 'success' : inv.status === 'OVERDUE' ? 'error' : 'warning'} label={inv.status} /></td>
                     <td className="p-6 text-right">
                       <Link href={`/dashboard/finances/invoices/${inv.id}`}>
                         <Button variant="ghost" size="sm" className="gap-2 text-[9px] font-black uppercase tracking-widest hover:text-primary">
                           View Document <ArrowUpRight className="w-3.5 h-3.5" />
                         </Button>
                       </Link>
                     </td>
                   </tr>
                 ))}
               </tbody>
             </table>
           </Card>
        </TabsContent>
      </Tabs>

      {/* Invoice Initiation Dialog */}
      <Dialog open={isInvoiceDialogOpen} onOpenChange={setIsInvoiceDialogOpen}>
        <DialogContent className="glass-card border-none max-w-3xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4">
            <DialogTitle className="text-3xl font-black tracking-tight">Invoice Node Propagation</DialogTitle>
            <DialogDescription className="text-lg font-medium">Orchestrate a new capital request within the APN mesh.</DialogDescription>
          </DialogHeader>

          <div className="py-6 space-y-8 max-h-[60vh] overflow-y-auto custom-scrollbar pr-4">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Target Client</label>
                   <Select value={invoiceForm.clientId} onValueChange={v => setInvoiceForm({...invoiceForm, clientId: v})}>
                      <SelectTrigger className="rounded-2xl"><SelectValue placeholder="Select Identity" /></SelectTrigger>
                      <SelectContent className="rounded-2xl">
                         {clients.map(c => <SelectItem key={c.id} value={c.id}>{c.company}</SelectItem>)}
                      </SelectContent>
                   </Select>
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Production Link</label>
                   <Select value={invoiceForm.projectId} onValueChange={v => setInvoiceForm({...invoiceForm, projectId: v})}>
                      <SelectTrigger className="rounded-2xl"><SelectValue placeholder="Select Project (Optional)" /></SelectTrigger>
                      <SelectContent className="rounded-2xl">
                         <SelectItem value="DIRECT">Direct Service</SelectItem>
                         {projects.filter(p => p.clientId === invoiceForm.clientId).map(p => <SelectItem key={p.id} value={p.id}>{p.title}</SelectItem>)}
                      </SelectContent>
                   </Select>
                </div>
             </div>

             <div className="space-y-4">
                <div className="flex items-center justify-between">
                   <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Registry Line Items</label>
                   <Button variant="ghost" size="sm" onClick={() => setInvoiceForm({...invoiceForm, lineItems: [...invoiceForm.lineItems, { description: '', quantity: 1, unitPrice: '' }]})} className="h-8 text-[9px] font-black uppercase tracking-widest">
                      <Plus className="w-3 h-3 mr-1" /> Add Node
                   </Button>
                </div>
                <div className="space-y-3">
                   {invoiceForm.lineItems.map((item, idx) => (
                      <div key={idx} className="flex gap-4 p-4 bg-secondary/5 rounded-2xl border border-border/50 relative group">
                         <div className="flex-1 space-y-2">
                            <Input placeholder="Technical Description" value={item.description} onChange={e => { const items = [...invoiceForm.lineItems]; items[idx].description = e.target.value; setInvoiceForm({...invoiceForm, lineItems: items}); }} />
                         </div>
                         <div className="w-24">
                            <Input type="number" placeholder="Qty" value={item.quantity} onChange={e => { const items = [...invoiceForm.lineItems]; items[idx].quantity = parseInt(e.target.value); setInvoiceForm({...invoiceForm, lineItems: items}); }} />
                         </div>
                         <div className="w-32">
                            <Input type="number" placeholder="Price" value={item.unitPrice} onChange={e => { const items = [...invoiceForm.lineItems]; items[idx].unitPrice = e.target.value; setInvoiceForm({...invoiceForm, lineItems: items}); }} />
                         </div>
                         {invoiceForm.lineItems.length > 1 && (
                            <Button variant="ghost" size="icon" onClick={() => setInvoiceForm({...invoiceForm, lineItems: invoiceForm.lineItems.filter((_, i) => i !== idx)})} className="rounded-xl h-11 w-11 shrink-0">
                               <X className="w-4 h-4 text-muted-foreground" />
                            </Button>
                         )}
                      </div>
                   ))}
                </div>
             </div>

             <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Due Date (Terminus)</label>
                   <Input type="date" value={invoiceForm.dueDate} onChange={e => setInvoiceForm({...invoiceForm, dueDate: e.target.value})} />
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Tax Mesh (%)</label>
                   <Input type="number" value={invoiceForm.taxRate} onChange={e => setInvoiceForm({...invoiceForm, taxRate: e.target.value})} />
                </div>
             </div>
          </div>

          <DialogFooter className="pt-8 border-t border-border/20">
            <Button variant="ghost" onClick={() => setIsInvoiceDialogOpen(false)} disabled={isProcessing}>Abort Propagation</Button>
            <Button onClick={handleCreateInvoice} disabled={isProcessing || !invoiceForm.clientId} className="px-12 shadow-2xl">
              {isProcessing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <CheckCircle2 className="w-4 h-4 mr-2" />}
              Synchronize Invoice
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
