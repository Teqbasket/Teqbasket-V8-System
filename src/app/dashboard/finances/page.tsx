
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
  FilePlus2,
  Receipt,
  Download,
  ShieldCheck,
  Clock
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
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
import { EmptyState } from '@/components/shared/empty-state';

function ExecutiveFinanceHub({ 
  income, expenses, invoices, projects, clients, user, hasPermission 
}: { 
  income: any[]; expenses: any[]; invoices: any[]; projects: any[]; clients: any[]; user: any; hasPermission: any 
}) {
  const [activeTab, setActiveTab] = useState('income');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isInvoiceDialogOpen, setIsInvoiceDialogOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const [form, setForm] = useState({
    amount: '', type: 'INCOME' as 'INCOME' | 'EXPENSE', category: '', date: format(new Date(), 'yyyy-MM-dd'),
    description: '', paymentMethod: 'Bank Transfer', projectId: '', taxRate: '0', notes: '', attachments: [] as string[]
  });

  const [invoiceForm, setInvoiceForm] = useState({
    clientId: '', projectId: '', dueDate: format(addDays(new Date(), 30), 'yyyy-MM-dd'),
    taxRate: '13', notes: '', lineItems: [{ description: '', quantity: 1, unitPrice: '' }]
  });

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
        toast({ title: "Capital Node Stabilized" });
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
        toast({ title: "Invoice Generated" });
        setIsInvoiceDialogOpen(false);
        router.push(`/dashboard/finances/invoices/${result.id}`);
      }
    } finally {
      setIsProcessing(false);
    }
  };

  // Strategic Deduplication: Sum income that IS NOT linked to an invoice (direct sales) 
  // + all paid invoices (automatic settlement)
  const totals = useMemo(() => {
    const directIncome = income.filter(i => !i.invoiceId && i.status === 'APPROVED').reduce((acc, curr) => acc + (curr.amount || 0), 0);
    const settledInvoices = invoices.filter(i => i.status === 'PAID').reduce((acc, curr) => acc + (curr.total || 0), 0);
    const operationalSpend = expenses.filter(e => e.status === 'APPROVED').reduce((acc, curr) => acc + (curr.amount || 0), 0);
    
    return {
      revenue: directIncome + settledInvoices,
      expenses: operationalSpend,
      net: (directIncome + settledInvoices) - operationalSpend
    };
  }, [income, expenses, invoices]);

  return (
    <div className="space-y-8 md:space-y-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-4xl md:text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            Finance Engine
          </h1>
          <p className="text-muted-foreground text-sm md:text-lg font-medium max-w-xl">
            Forensic capital orchestration and planetary revenue mesh.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button 
            variant="outline"
            onClick={() => setIsInvoiceDialogOpen(true)}
            className="flex-1 md:flex-none rounded-2xl gap-2 h-12 font-black uppercase text-[10px] tracking-widest border-primary/20 text-primary shadow-2xl"
          >
            <FilePlus2 className="w-4 h-4" /> Create Invoice
          </Button>
          <Button 
            onClick={() => setIsDialogOpen(true)}
            className="flex-1 md:flex-none inline-flex items-center justify-center px-6 py-3 bg-primary text-primary-foreground rounded-2xl hover:scale-[1.02] active:scale-[0.98] transition-all text-sm font-bold gap-2 shadow-2xl"
          >
            <Plus className="w-5 h-5" /> Initialize Entry
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <Card className="border-none glass-card bg-primary text-primary-foreground shadow-2xl p-6 md:p-8">
          <TrendingUp className="w-6 h-6 md:w-8 md:h-8 mb-4 md:mb-6 opacity-80" />
          <p className="text-3xl md:text-4xl font-black tracking-tighter leading-none">${totals.revenue.toLocaleString()}</p>
          <p className="text-[9px] md:text-[10px] font-black uppercase tracking-widest opacity-60 mt-2">Gross Revenue</p>
        </Card>
        <Card className="border-none glass-card p-6 md:p-8">
          <TrendingDown className="w-6 h-6 md:w-8 md:h-8 mb-4 md:mb-6 text-destructive" />
          <p className="text-3xl md:text-4xl font-black tracking-tighter text-destructive leading-none">${totals.expenses.toLocaleString()}</p>
          <p className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Operational Spend</p>
        </Card>
        <Card className="border-none glass-card p-6 md:p-8">
          <PieChart className="w-6 h-6 md:w-8 md:h-8 mb-4 md:mb-6 text-primary" />
          <p className="text-3xl md:text-4xl font-black tracking-tighter leading-none">${totals.net.toLocaleString()}</p>
          <p className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Net Stabilization</p>
        </Card>
        <Card className="border-none glass-card p-6 md:p-8">
          <DollarSign className="w-6 h-6 md:w-8 md:h-8 mb-4 md:mb-6 text-accent" />
          <p className="text-3xl md:text-4xl font-black tracking-tighter leading-none">$---</p>
          <p className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Tax Liability</p>
        </Card>
      </div>

      <Tabs defaultValue="income" className="space-y-6 md:space-y-8" onValueChange={setActiveTab}>
        <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
          <TabsList className="bg-secondary/30 p-1.5 rounded-2xl border border-border/50 backdrop-blur-sm h-auto inline-flex overflow-x-auto custom-scrollbar">
            <TabsTrigger value="income" className="px-6 md:px-8 py-2.5 md:py-3 rounded-xl data-[state=active]:bg-background data-[state=active]:text-primary font-bold text-xs md:text-sm">Revenue Ledger</TabsTrigger>
            <TabsTrigger value="invoices" className="px-6 md:px-8 py-2.5 md:py-3 rounded-xl data-[state=active]:bg-background data-[state=active]:text-primary font-bold text-xs md:text-sm">Invoices</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="income" className="animate-fade-in-up">
           <Card className="border-none glass-card overflow-hidden">
             <div className="overflow-x-auto custom-scrollbar">
               <table className="w-full text-left border-collapse min-w-[600px]">
                 <thead className="bg-secondary/5 border-b border-border/10">
                   <tr>
                     <th className="p-6 text-[10px] font-black uppercase tracking-widest">Transaction / Category</th>
                     <th className="p-6 text-[10px] font-black uppercase tracking-widest">Capital Value</th>
                     <th className="p-6 text-[10px] font-black uppercase tracking-widest">Status</th>
                     <th className="p-6 text-right text-[10px] font-black uppercase tracking-widest">Actions</th>
                   </tr>
                 </thead>
                 <tbody className="divide-y divide-border/10">
                   {income.map((item: any) => (
                     <tr key={item.id} className="group hover:bg-secondary/5 transition-all">
                       <td className="p-6">
                         <p className="font-bold text-sm">{item.category}</p>
                         <p className="text-[9px] font-mono opacity-60 uppercase">{item.displayId}</p>
                       </td>
                       <td className="p-6 font-black text-lg">${item.amount?.toLocaleString()}</td>
                       <td className="p-6"><StatusIndicator status={item.status === 'APPROVED' ? 'success' : 'pending'} label={item.status} /></td>
                       <td className="p-6 text-right"><Button variant="ghost" size="icon" className="rounded-xl"><MoreVertical className="w-4 h-4" /></Button></td>
                     </tr>
                   ))}
                 </tbody>
               </table>
             </div>
           </Card>
        </TabsContent>

        <TabsContent value="invoices" className="animate-fade-in-up">
           <Card className="border-none glass-card overflow-hidden">
             <div className="overflow-x-auto custom-scrollbar">
               <table className="w-full text-left border-collapse min-w-[700px]">
                 <thead className="bg-secondary/5 border-b border-border/10">
                   <tr>
                     <th className="p-6 text-[10px] font-black uppercase tracking-widest">Invoice / Target</th>
                     <th className="p-6 text-[10px] font-black uppercase tracking-widest">Capital Value</th>
                     <th className="p-6 text-[10px] font-black uppercase tracking-widest">Terminus (Due)</th>
                     <th className="p-6 text-[10px] font-black uppercase tracking-widest">Status</th>
                     <th className="p-6 text-right text-[10px] font-black uppercase tracking-widest">Actions</th>
                   </tr>
                 </thead>
                 <tbody className="divide-y divide-border/10">
                   {invoices.map((inv: any) => (
                     <tr key={inv.id} className="group hover:bg-secondary/5 transition-all">
                       <td className="p-6">
                         <p className="font-bold text-sm">{clients.find(c => c.id === inv.clientId)?.company || 'Resolving...'}</p>
                         <p className="text-[9px] font-mono text-primary/60 uppercase">{inv.displayId}</p>
                       </td>
                       <td className="p-6">
                          <p className="font-black text-sm">${inv.total.toLocaleString()}</p>
                          <p className="text-[9px] font-bold text-muted-foreground mt-0.5">Bal: ${inv.balance.toLocaleString()}</p>
                       </td>
                       <td className="p-6 font-medium text-xs uppercase">{format(new Date(inv.dueDate), 'MMM dd, yyyy')}</td>
                       <td className="p-6"><StatusIndicator status={inv.status === 'PAID' ? 'success' : 'warning'} label={inv.status} /></td>
                       <td className="p-6 text-right">
                         <Link href={`/dashboard/finances/invoices/${inv.id}`}>
                           <Button variant="ghost" size="sm" className="gap-2 text-[9px] font-black uppercase tracking-widest">
                             View <ArrowUpRight className="w-3.5 h-3.5" />
                           </Button>
                         </Link>
                       </td>
                     </tr>
                   ))}
                 </tbody>
               </table>
             </div>
           </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function ClientBillingPortal({ invoices }: { invoices: any[] }) {
  const [activeTab, setActiveTab] = useState('pending');

  const stats = useMemo(() => {
    const pending = invoices.filter(i => i.status === 'SENT' || i.status === 'OVERDUE');
    const paid = invoices.filter(i => i.status === 'PAID');
    const totalPending = pending.reduce((acc, curr) => acc + curr.balance, 0);
    const totalPaid = paid.reduce((acc, curr) => acc + curr.total, 0);

    return { totalPending, totalPaid, count: invoices.length };
  }, [invoices]);

  const filteredInvoices = useMemo(() => {
    switch (activeTab) {
      case 'pending': return invoices.filter(i => i.status === 'SENT' || i.status === 'OVERDUE');
      case 'paid': return invoices.filter(i => i.status === 'PAID');
      default: return invoices;
    }
  }, [invoices, activeTab]);

  return (
    <div className="space-y-8 md:space-y-12 pb-12">
      <div className="space-y-2">
        <h1 className="text-4xl md:text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
          Billing Portal
        </h1>
        <p className="text-muted-foreground text-sm md:text-lg font-medium max-w-xl">
          Secure management of your capital nodes and service receipts.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
        <Card className="border-none glass-card p-6 md:p-8 bg-destructive/5 border-destructive/10 shadow-2xl">
          <AlertCircle className="w-8 h-8 mb-4 md:mb-6 text-destructive" />
          <p className="text-3xl md:text-4xl font-black tracking-tighter text-destructive leading-none">${stats.totalPending.toLocaleString()}</p>
          <p className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Outstanding Balance</p>
        </Card>
        <Card className="border-none glass-card p-6 md:p-8 bg-green-500/5 border-green-500/10 shadow-2xl">
          <ShieldCheck className="w-8 h-8 mb-4 md:mb-6 text-green-500" />
          <p className="text-3xl md:text-4xl font-black tracking-tighter text-green-600 leading-none">${stats.totalPaid.toLocaleString()}</p>
          <p className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Capital Stabilized</p>
        </Card>
        <Card className="border-none glass-card p-6 md:p-8 shadow-2xl">
          <Clock className="w-8 h-8 mb-4 md:mb-6 text-primary" />
          <p className="text-3xl md:text-4xl font-black tracking-tighter leading-none">{stats.count}</p>
          <p className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Registry Nodes</p>
        </Card>
      </div>

      <Tabs defaultValue="pending" className="space-y-6 md:space-y-8" onValueChange={setActiveTab}>
        <TabsList className="bg-secondary/30 p-1.5 rounded-2xl border border-border/50 backdrop-blur-sm h-auto inline-flex overflow-x-auto custom-scrollbar">
          <TabsTrigger value="pending" className="px-6 md:px-8 py-2.5 md:py-3 rounded-xl font-bold text-xs">Unpaid</TabsTrigger>
          <TabsTrigger value="paid" className="px-6 md:px-8 py-2.5 md:py-3 rounded-xl font-bold text-xs">Receipts</TabsTrigger>
          <TabsTrigger value="all" className="px-6 md:px-8 py-2.5 md:py-3 rounded-xl font-bold text-xs">History</TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="animate-fade-in-up">
           {filteredInvoices.length === 0 ? (
             <EmptyState icon={Receipt} title="Registry Quiescent" description="No billing records found for current parameters." />
           ) : (
             <Card className="border-none glass-card overflow-hidden">
               <div className="overflow-x-auto custom-scrollbar">
                 <table className="w-full text-left border-collapse min-w-[600px]">
                   <thead className="bg-secondary/5 border-b border-border/10">
                     <tr>
                       <th className="p-6 text-[10px] font-black uppercase tracking-widest">Document</th>
                       <th className="p-6 text-[10px] font-black uppercase tracking-widest">Capital</th>
                       <th className="p-6 text-[10px] font-black uppercase tracking-widest">Terminus</th>
                       <th className="p-6 text-[10px] font-black uppercase tracking-widest">Status</th>
                       <th className="p-6 text-right text-[10px] font-black uppercase tracking-widest">Actions</th>
                     </tr>
                   </thead>
                   <tbody className="divide-y divide-border/10">
                     {filteredInvoices.map((inv: any) => (
                       <tr key={inv.id} className="group hover:bg-secondary/5 transition-all">
                         <td className="p-6">
                           <p className="font-bold text-sm">Invoice {inv.displayId}</p>
                         </td>
                         <td className="p-6">
                            <p className="font-black text-sm">${inv.total.toLocaleString()}</p>
                            {inv.balance > 0 && <p className="text-[9px] font-bold text-destructive">Due: ${inv.balance.toLocaleString()}</p>}
                         </td>
                         <td className="p-6 text-xs uppercase font-medium">{format(new Date(inv.dueDate), 'MMM dd, yyyy')}</td>
                         <td className="p-6"><StatusIndicator status={inv.status === 'PAID' ? 'success' : 'warning'} label={inv.status} /></td>
                         <td className="p-6 text-right flex justify-end gap-2">
                           <Link href={`/dashboard/finances/invoices/${inv.id}`}>
                             <Button variant={inv.status === 'PAID' ? 'outline' : 'default'} size="sm" className="h-9 gap-2 text-[9px] font-black uppercase tracking-widest shadow-2xl">
                               {inv.status === 'PAID' ? <FileText className="w-3.5 h-3.5" /> : <CreditCard className="w-3.5 h-3.5" />}
                               {inv.status === 'PAID' ? 'View' : 'Pay'}
                             </Button>
                           </Link>
                         </td>
                       </tr>
                     ))}
                   </tbody>
                 </table>
               </div>
             </Card>
           )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default function FinanceHub() {
  const { user } = useUser();
  const { hasPermission, profile } = usePermissions();
  const isClient = profile?.roles?.includes('CLIENT');

  const { data: income, loading: loadingIncome } = useQueryMesh<any>('income');
  const { data: expenses, loading: loadingExpenses } = useQueryMesh<any>('expenses');
  const { data: invoices, loading: loadingInvoices } = useQueryMesh<any>('invoices');
  const { data: projects } = useQueryMesh<any>('projects');
  const { data: clients } = useQueryMesh<any>('clients');

  const isLoading = loadingIncome || loadingExpenses || loadingInvoices;

  if (isLoading) {
    return <div className="flex items-center justify-center p-24"><Loader2 className="w-12 h-12 text-primary animate-spin" /></div>;
  }

  if (isClient) {
    const clientInvoices = invoices.filter(i => i.clientId === profile.uid || i.clientId === profile.id);
    return <ClientBillingPortal invoices={clientInvoices} />;
  }

  return (
    <ExecutiveFinanceHub 
      income={income} expenses={expenses} invoices={invoices} 
      projects={projects} clients={clients} user={user} hasPermission={hasPermission} 
    />
  );
}
