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
  Clock,
  User,
  PlusCircle,
  Library,
  Layers,
  Zap,
  Package as PackageIcon,
  Banknote,
  ShieldAlert,
  ArrowDownRight,
  LayoutGrid,
  FileSearch,
  History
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
import { createFinancialEntry, createInvoiceNode } from '@/app/actions/finance';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { format, addDays } from 'date-fns';
import { cn } from '@/lib/utils';
import { EmptyState } from '@/components/shared/empty-state';
import { Label } from '@/components/ui/label';
import type { InvoiceStatus } from '@/types/domain';

const CURRENCIES = [
  { code: 'USD', label: 'US Dollar ($)' },
  { code: 'CAD', label: 'CA Dollar ($)' },
  { code: 'EUR', label: 'Euro (€)' },
  { code: 'GBP', label: 'Pound (£)' },
];

const INVOICE_STATUSES: InvoiceStatus[] = ['DRAFT', 'SENT', 'VIEWED', 'PARTIALLY_PAID', 'PAID', 'OVERDUE', 'VOID', 'REFUNDED'];

function ExecutiveFinanceHub({ 
  income, expenses, invoices, projects, clients, services, packages, user, hasPermission 
}: { 
  income: any[]; expenses: any[]; invoices: any[]; projects: any[]; clients: any[]; services: any[]; packages: any[]; user: any; hasPermission: any 
}) {
  const [activeTab, setActiveTab] = useState('income');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isInvoiceDialogOpen, setIsInvoiceDialogOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [clientFilter, setClientFilter] = useState<string>('ALL');
  const router = useRouter();
  const { toast } = useToast();

  const [form, setForm] = useState({
    amount: '', type: 'INCOME' as 'INCOME' | 'EXPENSE', category: '', date: format(new Date(), 'yyyy-MM-dd'),
    description: '', paymentMethod: 'Bank Transfer', projectId: '', taxRate: '0', notes: '', attachments: [] as string[]
  });

  const [invoiceForm, setInvoiceForm] = useState({
    clientId: '', projectId: '', issueDate: format(new Date(), 'yyyy-MM-dd'),
    dueDate: format(addDays(new Date(), 30), 'yyyy-MM-dd'),
    servicePeriodStart: '', servicePeriodEnd: '',
    currency: 'USD', discount: '0', taxRate: '13', notes: '', terms: 'Standard APN Global Service Level Agreement applied.',
    lineItems: [{ description: '', quantity: 1, unitPrice: '' }]
  });

  // Intelligent Dependency Resolution
  const availableProjects = useMemo(() => {
    if (!invoiceForm.clientId) return projects;
    return projects.filter((p: any) => p.clientId === invoiceForm.clientId);
  }, [projects, invoiceForm.clientId]);

  const handleProjectSelect = (projId: string) => {
    const proj = projects.find((p: any) => p.id === projId);
    if (proj) {
      setInvoiceForm(prev => ({ 
        ...prev, 
        projectId: projId, 
        clientId: proj.clientId 
      }));
    } else {
      setInvoiceForm(prev => ({ ...prev, projectId: '' }));
    }
  };

  const handleClientSelect = (clientId: string) => {
    setInvoiceForm(prev => ({ 
      ...prev, 
      clientId, 
      projectId: '' 
    }));
  };

  const handleSaveEntry = async () => {
    if (!user) return;
    setIsProcessing(true);
    try {
      const amount = parseFloat(form.amount) || 0;
      const taxRate = parseFloat(form.taxRate) || 0;
      const taxAmount = amount * (taxRate / 100);

      const result = await createFinancialEntry({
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
      const discount = parseFloat(invoiceForm.discount) || 0;
      const taxRate = parseFloat(invoiceForm.taxRate) || 0;
      const tax = (subtotal - discount) * (taxRate / 100);

      const result = await createInvoiceNode({
        ...invoiceForm,
        lineItems,
        amount: subtotal,
        discount,
        tax,
        taxRate
      } as any);

      if (result.success) {
        toast({ title: "Invoice Generated" });
        setIsInvoiceDialogOpen(false);
        router.push(`/dashboard/finances/invoices/${result.id}`);
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const updateLineItem = (idx: number, field: string, val: string) => {
    const items = [...invoiceForm.lineItems];
    (items[idx] as any)[field] = val;
    setInvoiceForm({ ...invoiceForm, lineItems: items });
  };

  const addLineItem = () => {
    setInvoiceForm({ ...invoiceForm, lineItems: [...invoiceForm.lineItems, { description: '', quantity: 1, unitPrice: '' }] });
  };

  const ingestService = (service: any) => {
    const cleanPrice = service.price ? parseFloat(service.price.replace(/[^0-9.]/g, '')) : 0;
    setInvoiceForm(prev => ({
      ...prev,
      lineItems: [
        ...prev.lineItems.filter(li => li.description !== ''),
        { description: `Technical Service: ${service.title}`, quantity: 1, unitPrice: cleanPrice.toString() }
      ]
    }));
    toast({ title: "Library Node Ingested", description: `Service "${service.title}" added to mesh.` });
  };

  const ingestPackage = (pkg: any) => {
    const cleanPrice = pkg.price ? parseFloat(pkg.price.replace(/[^0-9.]/g, '')) : 0;
    setInvoiceForm(prev => ({
      ...prev,
      lineItems: [
        ...prev.lineItems.filter(li => li.description !== ''),
        { description: `Standard Package: ${pkg.name}`, quantity: 1, unitPrice: cleanPrice.toString() }
      ]
    }));
    toast({ title: "Library Node Ingested", description: `Package "${pkg.name}" added to mesh.` });
  };

  const totals = useMemo(() => {
    const revenue = income.filter(i => i.status === 'APPROVED').reduce((acc, curr) => acc + (curr.amount || 0) + (curr.taxAmount || 0), 0);
    const operationalSpend = expenses.filter(e => e.status === 'APPROVED').reduce((acc, curr) => acc + (curr.amount || 0) + (curr.taxAmount || 0), 0);
    
    return {
      revenue,
      expenses: operationalSpend,
      net: revenue - operationalSpend
    };
  }, [income, expenses]);

  const filteredInvoices = useMemo(() => {
    return invoices.filter(inv => {
      const clientNode = clients.find(c => c.id === inv.clientId);
      const clientName = clientNode?.company || '';
      const projName = projects.find(p => p.id === inv.projectId)?.title || '';
      
      const matchesSearch = clientName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          inv.displayId?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          projName.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesStatus = statusFilter === 'ALL' || inv.status === statusFilter;
      const matchesClient = clientFilter === 'ALL' || inv.clientId === clientFilter;

      return matchesSearch && matchesStatus && matchesClient;
    });
  }, [invoices, clients, projects, searchQuery, statusFilter, clientFilter]);

  return (
    <div className="space-y-8 md:space-y-12 pb-24">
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
          <p className="text-3xl md:text-4xl font-black tracking-tighter leading-none">${income.filter(i => i.status === 'APPROVED').reduce((acc, curr) => acc + (curr.taxAmount || 0), 0).toLocaleString()}</p>
          <p className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Tax Liability</p>
        </Card>
      </div>

      <Tabs defaultValue="income" className="space-y-6 md:space-y-8" onValueChange={setActiveTab}>
        <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
          <TabsList className="bg-secondary/30 p-1.5 rounded-2xl border border-border/50 backdrop-blur-sm h-auto inline-flex overflow-x-auto custom-scrollbar">
            <TabsTrigger value="income" className="px-6 md:px-8 py-2.5 md:py-3 rounded-xl data-[state=active]:bg-background data-[state=active]:text-primary font-bold text-xs md:text-sm">Revenue Ledger</TabsTrigger>
            <TabsTrigger value="invoices" className="px-6 md:px-8 py-2.5 md:py-3 rounded-xl data-[state=active]:bg-background data-[state=active]:text-primary font-bold text-xs md:text-sm">Invoices</TabsTrigger>
          </TabsList>
          
          <div className="flex flex-col sm:flex-row items-center gap-4 w-full lg:max-w-3xl">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input 
                placeholder="Search registry..." 
                className="pl-12 h-12 rounded-2xl"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            
            {activeTab === 'invoices' && (
              <div className="flex gap-2 w-full sm:w-auto">
                 <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="h-12 rounded-2xl min-w-[140px]"><SelectValue placeholder="Status" /></SelectTrigger>
                    <SelectContent className="rounded-2xl">
                       <SelectItem value="ALL">ALL STATUSES</SelectItem>
                       {INVOICE_STATUSES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                    </SelectContent>
                 </Select>
                 <Select value={clientFilter} onValueChange={setClientFilter}>
                    <SelectTrigger className="h-12 rounded-2xl min-w-[160px]"><SelectValue placeholder="Client" /></SelectTrigger>
                    <SelectContent className="rounded-2xl">
                       <SelectItem value="ALL">ALL CLIENTS</SelectItem>
                       {clients.map((c: any) => <SelectItem key={c.id} value={c.id}>{c.company}</SelectItem>)}
                    </SelectContent>
                 </Select>
              </div>
            )}
          </div>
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
           {filteredInvoices.length === 0 ? (
             <EmptyState icon={Receipt} title="Registry Quiescent" description="No invoices found matching current parameters." />
           ) : (
             <Card className="border-none glass-card overflow-hidden">
               <div className="overflow-x-auto custom-scrollbar">
                 <table className="w-full text-left border-collapse min-w-[1000px]">
                   <thead className="bg-secondary/5 border-b border-border/10">
                     <tr>
                       <th className="p-6 text-[10px] font-black uppercase tracking-widest">Invoice / Target</th>
                       <th className="p-6 text-[10px] font-black uppercase tracking-widest">Production Link</th>
                       <th className="p-6 text-[10px] font-black uppercase tracking-widest">Capital Intensity</th>
                       <th className="p-6 text-[10px] font-black uppercase tracking-widest">Temporal Bound</th>
                       <th className="p-6 text-[10px] font-black uppercase tracking-widest">Status</th>
                       <th className="p-6 text-right text-[10px] font-black uppercase tracking-widest">Actions</th>
                     </tr>
                   </thead>
                   <tbody className="divide-y divide-border/10">
                     {filteredInvoices.map((inv: any) => {
                       const clientNode = clients.find(c => c.id === inv.clientId);
                       const projectNode = projects.find(p => p.id === inv.projectId);
                       return (
                         <tr key={inv.id} className="group hover:bg-secondary/5 transition-all">
                           <td className="p-6">
                             <div className="flex items-center gap-4">
                                <div className="w-10 h-10 bg-primary/5 rounded-xl flex items-center justify-center border border-primary/10">
                                   <User className="w-5 h-5 text-primary" />
                                </div>
                                <div>
                                   <p className="font-bold text-sm group-hover:text-primary transition-colors">{clientNode?.company || 'Standalone Entity'}</p>
                                   <p className="text-[9px] font-mono text-muted-foreground uppercase">{inv.displayId}</p>
                                </div>
                             </div>
                           </td>
                           <td className="p-6">
                              {projectNode ? (
                                <Badge variant="outline" className="text-[8px] bg-secondary/10 border-border/50 uppercase font-black">{projectNode.title}</Badge>
                              ) : (
                                <span className="text-[10px] font-bold text-muted-foreground opacity-40">N/A</span>
                              )}
                           </td>
                           <td className="p-6">
                              <div className="space-y-0.5">
                                 <p className="font-black text-sm">{inv.currency} {inv.total.toLocaleString()}</p>
                                 <p className={cn("text-[9px] font-bold", inv.balance > 0 ? "text-destructive" : "text-green-600")}>
                                    Bal: {inv.currency} {inv.balance.toLocaleString()}
                                 </p>
                              </div>
                           </td>
                           <td className="p-6">
                              <div className="space-y-1">
                                 <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Due {format(new Date(inv.dueDate), 'MMM dd, yyyy')}</p>
                                 <p className="text-[8px] font-black uppercase opacity-40">Issued {format(new Date(inv.issueDate || inv.createdAt.toDate()), 'MMM dd')}</p>
                              </div>
                           </td>
                           <td className="p-6">
                              <StatusIndicator 
                                status={inv.status === 'PAID' ? 'success' : inv.status === 'OVERDUE' ? 'error' : inv.status === 'DRAFT' ? 'pending' : 'warning'} 
                                label={inv.status} 
                              />
                           </td>
                           <td className="p-6 text-right">
                             <div className="flex justify-end gap-2">
                                <Link href={`/dashboard/finances/invoices/${inv.id}`}>
                                   <Button variant="ghost" size="sm" className="gap-2 text-[9px] font-black uppercase tracking-widest hover:text-primary transition-all rounded-xl">
                                      View Artifact <ArrowUpRight className="w-3.5 h-3.5" />
                                   </Button>
                                </Link>
                                <DropdownMenu>
                                   <DropdownMenuTrigger asChild>
                                      <Button variant="ghost" size="icon" className="rounded-xl h-9 w-9"><MoreVertical className="w-4 h-4" /></Button>
                                   </DropdownMenuTrigger>
                                   <DropdownMenuContent align="end" className="w-56 glass-card p-2 rounded-2xl">
                                      <DropdownMenuLabel className="text-[8px] font-black uppercase px-4 py-2">Node Actions</DropdownMenuLabel>
                                      <DropdownMenuItem className="rounded-xl px-4 py-2 font-bold gap-3 text-primary"><Send className="w-4 h-4" /> Dispatch to Client</DropdownMenuItem>
                                      <DropdownMenuItem className="rounded-xl px-4 py-2 font-bold gap-3"><Edit3 className="w-4 h-4" /> Modify Registry</DropdownMenuItem>
                                      <DropdownMenuSeparator className="bg-border/50" />
                                      <DropdownMenuItem className="rounded-xl px-4 py-2 font-bold gap-3 text-destructive focus:text-destructive"><Trash2 className="w-4 h-4" /> Void Node</DropdownMenuItem>
                                   </DropdownMenuContent>
                                </DropdownMenu>
                             </div>
                           </td>
                         </tr>
                       );
                     })}
                   </tbody>
                 </table>
               </div>
             </Card>
           )}
        </TabsContent>
      </Tabs>

      {/* Invoice Initiation Dialog */}
      <Dialog open={isInvoiceDialogOpen} onOpenChange={setIsInvoiceDialogOpen}>
        <DialogContent className="glass-card border-none max-w-5xl rounded-[3rem] p-12">
          <DialogHeader className="space-y-4">
             <DialogTitle className="text-4xl font-black tracking-tight">Invoice Initiation</DialogTitle>
             <DialogDescription className="text-lg font-medium">Orchestrate a new capital stabilization node with intelligent entity resolution.</DialogDescription>
          </DialogHeader>

          <div className="py-6 space-y-10 max-h-[65vh] overflow-y-auto custom-scrollbar pr-4">
             {/* 1. Entity Resolution Mesh */}
             <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-8 bg-primary/5 rounded-[2rem] border border-primary/10">
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Production Node (Project)</Label>
                   <Select value={invoiceForm.projectId} onValueChange={handleProjectSelect}>
                      <SelectTrigger className="rounded-2xl h-12 bg-background/50">
                        <SelectValue placeholder="Select Project (Optional)" />
                      </SelectTrigger>
                      <SelectContent className="rounded-2xl">
                         <SelectItem value="NONE">Standalone Dispatch (No Project)</SelectItem>
                         {projects.map((p: any) => <SelectItem key={p.id} value={p.id}>{p.title}</SelectItem>)}
                      </SelectContent>
                   </Select>
                </div>
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Engagement Entity (Client)</Label>
                   <Select value={invoiceForm.clientId} onValueChange={handleClientSelect}>
                      <SelectTrigger className="rounded-2xl h-12 bg-background/50">
                        <SelectValue placeholder="Select Client" />
                      </SelectTrigger>
                      <SelectContent className="rounded-2xl">
                         {clients.map((c: any) => <SelectItem key={c.id} value={c.id}>{c.company}</SelectItem>)}
                      </SelectContent>
                   </Select>
                </div>
             </div>

             {/* 2. Temporal, Currency & Tax Mesh */}
             <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Issue Date</Label>
                   <Input type="date" value={invoiceForm.issueDate} onChange={e => setInvoiceForm({...invoiceForm, issueDate: e.target.value})} className="h-12 rounded-2xl" />
                </div>
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Terminus Window (Due Date)</Label>
                   <Input type="date" value={invoiceForm.dueDate} onChange={e => setInvoiceForm({...invoiceForm, dueDate: e.target.value})} className="h-12 rounded-2xl" />
                </div>
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Currency Mesh</Label>
                   <Select value={invoiceForm.currency} onValueChange={v => setInvoiceForm({...invoiceForm, currency: v})}>
                      <SelectTrigger className="rounded-2xl h-12"><SelectValue /></SelectTrigger>
                      <SelectContent className="rounded-2xl">
                         {CURRENCIES.map(c => <SelectItem key={c.code} value={c.code}>{c.label}</SelectItem>)}
                      </SelectContent>
                   </Select>
                </div>
             </div>

             {/* 3. Library Ingestion Mesh */}
             <div className="space-y-6">
                <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
                   <Library className="w-4 h-4" /> Ingest from Registry
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                   <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                         <Button variant="outline" className="h-14 rounded-2xl gap-3 border-border/50 bg-secondary/5">
                            <Zap className="w-4 h-4 text-primary" />
                            <span className="text-[10px] font-black uppercase tracking-widest">Inject Technical Service</span>
                         </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent className="w-72 glass-card rounded-2xl p-2">
                         <DropdownMenuLabel className="text-[9px] font-black uppercase tracking-widest p-3">Service Mesh</DropdownMenuLabel>
                         {services.map(s => (
                           <DropdownMenuItem key={s.id} onClick={() => ingestService(s)} className="rounded-xl p-3 font-bold gap-3">
                              <ArrowUpRight className="w-4 h-4 text-primary" /> {s.title}
                           </DropdownMenuItem>
                         ))}
                      </DropdownMenuContent>
                   </DropdownMenu>

                   <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                         <Button variant="outline" className="h-14 rounded-2xl gap-3 border-border/50 bg-secondary/5">
                            <PackageIcon className="w-4 h-4 text-accent" />
                            <span className="text-[10px] font-black uppercase tracking-widest">Inject Solution Package</span>
                         </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent className="w-72 glass-card rounded-2xl p-2">
                         <DropdownMenuLabel className="text-[9px] font-black uppercase tracking-widest p-3">Package Mesh</DropdownMenuLabel>
                         {packages.map(p => (
                           <DropdownMenuItem key={p.id} onClick={() => ingestPackage(p)} className="rounded-xl p-3 font-bold gap-3">
                              <ArrowUpRight className="w-4 h-4 text-accent" /> {p.name}
                           </DropdownMenuItem>
                         ))}
                      </DropdownMenuContent>
                   </DropdownMenu>
                </div>
             </div>

             {/* 4. Line Item Orchestration */}
             <div className="space-y-6">
                <div className="flex justify-between items-center">
                   <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary">Line Item Orchestration</h4>
                   <Button variant="ghost" size="sm" onClick={addLineItem} className="text-[9px] font-black uppercase tracking-widest gap-2">
                      <PlusCircle className="w-4 h-4" /> Manual Node
                   </Button>
                </div>
                
                <div className="space-y-4">
                   {invoiceForm.lineItems.map((item, idx) => (
                     <div key={idx} className="grid grid-cols-12 gap-4 items-center bg-secondary/5 p-6 rounded-[1.5rem] border border-border/50 group animate-fade-in-up">
                        <div className="col-span-12 md:col-span-6">
                           <Label className="text-[8px] font-black uppercase tracking-widest opacity-40 ml-1 mb-1 block">Description</Label>
                           <Input placeholder="Technical Deliverable..." value={item.description} onChange={e => updateLineItem(idx, 'description', e.target.value)} className="h-11 rounded-xl bg-background/50" />
                        </div>
                        <div className="col-span-4 md:col-span-2">
                           <Label className="text-[8px] font-black uppercase tracking-widest opacity-40 ml-1 mb-1 block">Qty</Label>
                           <Input type="number" placeholder="1" value={item.quantity} onChange={e => updateLineItem(idx, 'quantity', e.target.value)} className="h-11 rounded-xl bg-background/50" />
                        </div>
                        <div className="col-span-6 md:col-span-3">
                           <Label className="text-[8px] font-black uppercase tracking-widest opacity-40 ml-1 mb-1 block">Unit Value</Label>
                           <Input type="number" placeholder="0.00" value={item.unitPrice} onChange={e => updateLineItem(idx, 'unitPrice', e.target.value)} className="h-11 rounded-xl bg-background/50 font-bold" />
                        </div>
                        <div className="col-span-2 md:col-span-1 flex justify-end pt-5">
                           <Button variant="ghost" size="icon" onClick={() => setInvoiceForm({...invoiceForm, lineItems: invoiceForm.lineItems.filter((_, i) => i !== idx)})} className="h-10 w-10 rounded-xl text-destructive hover:bg-destructive/10"><Trash2 className="w-4 h-4" /></Button>
                        </div>
                     </div>
                   ))}
                </div>
             </div>
          </div>

          <DialogFooter className="pt-10 border-t border-border/30">
             <Button variant="ghost" onClick={() => setIsInvoiceDialogOpen(false)} disabled={isProcessing} className="px-10 h-14 rounded-2xl">Abort Mission</Button>
             <Button onClick={handleCreateInvoice} disabled={isProcessing || !invoiceForm.clientId || invoiceForm.lineItems.some(l => !l.description)} className="px-16 shadow-2xl h-14 rounded-[2rem] font-black uppercase text-xs tracking-widest">
                {isProcessing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <CheckCircle2 className="w-4 h-4 mr-2" />}
                Propagate Invoice Node
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Basic Financial Entry Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="glass-card border-none max-w-2xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4">
             <DialogTitle className="text-3xl font-black tracking-tight">Financial Stabilization</DialogTitle>
             <DialogDescription className="text-lg font-medium">Record a manual capital entry into the ecosystem ledger.</DialogDescription>
          </DialogHeader>

          <div className="py-6 space-y-6">
             <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary">Entry Type</Label>
                   <Select value={form.type} onValueChange={(v: any) => setForm({...form, type: v})}>
                      <SelectTrigger className="h-12 rounded-2xl"><SelectValue /></SelectTrigger>
                      <SelectContent>
                         <SelectItem value="INCOME">Gross Revenue</SelectItem>
                         <SelectItem value="EXPENSE">Operational Spend</SelectItem>
                      </SelectContent>
                   </Select>
                </div>
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary">Amount</Label>
                   <Input type="number" placeholder="0.00" value={form.amount} onChange={e => setForm({...form, amount: e.target.value})} className="h-12 rounded-2xl text-lg font-black" />
                </div>
             </div>
             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary">Category Designation</Label>
                <Input placeholder="e.g. Server Infrastructure, Client Service" value={form.category} onChange={e => setForm({...form, category: e.target.value})} />
             </div>
             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary">Narrative Description</Label>
                <Textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="rounded-2xl" />
             </div>
          </div>

          <DialogFooter>
             <Button variant="ghost" onClick={() => setIsDialogOpen(false)}>Abort</Button>
             <Button onClick={handleSaveEntry} disabled={isProcessing || !form.amount} className="px-12 shadow-2xl">
                {isProcessing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : "Stabilize Entry"}
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ClientBillingPortal({ invoices }: { invoices: any[] }) {
  const [activeTab, setActiveTab] = useState('pending');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  const stats = useMemo(() => {
    const pending = invoices.filter(i => ['SENT', 'VIEWED', 'PARTIALLY_PAID', 'OVERDUE'].includes(i.status));
    const paid = invoices.filter(i => i.status === 'PAID');
    const totalPending = pending.reduce((acc, curr) => acc + curr.balance, 0);
    const totalPaid = paid.reduce((acc, curr) => acc + curr.total, 0);

    return { totalPending, totalPaid, count: invoices.length };
  }, [invoices]);

  const filteredInvoices = useMemo(() => {
    let list = invoices;
    if (activeTab === 'pending') list = list.filter(i => ['SENT', 'VIEWED', 'PARTIALLY_PAID', 'OVERDUE'].includes(i.status));
    else if (activeTab === 'paid') list = list.filter(i => i.status === 'PAID');
    
    if (searchQuery) {
      list = list.filter(i => i.displayId?.toLowerCase().includes(searchQuery.toLowerCase()));
    }

    if (statusFilter !== 'ALL') {
       list = list.filter(i => i.status === statusFilter);
    }

    return list;
  }, [invoices, activeTab, searchQuery, statusFilter]);

  return (
    <div className="space-y-8 md:space-y-12 pb-24">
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
        <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
           <TabsList className="bg-secondary/30 p-1.5 rounded-2xl border border-border/50 backdrop-blur-sm h-auto inline-flex overflow-x-auto custom-scrollbar">
             <TabsTrigger value="pending" className="px-6 md:px-8 py-2.5 md:py-3 rounded-xl font-bold text-xs">Unpaid Nodes</TabsTrigger>
             <TabsTrigger value="paid" className="px-6 md:px-8 py-2.5 md:py-3 rounded-xl font-bold text-xs">Official Receipts</TabsTrigger>
             <TabsTrigger value="all" className="px-6 md:px-8 py-2.5 md:py-3 rounded-xl font-bold text-xs">Full History</TabsTrigger>
           </TabsList>
           
           <div className="flex flex-col sm:flex-row items-center gap-4 w-full lg:max-w-xl">
             <div className="relative flex-1 w-full">
               <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
               <Input placeholder="Query Invoice ID..." className="pl-12 h-11 rounded-xl" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
             </div>
             <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="h-11 rounded-xl min-w-[140px]"><SelectValue placeholder="Status" /></SelectTrigger>
                <SelectContent className="rounded-xl">
                   <SelectItem value="ALL">ALL STATUSES</SelectItem>
                   {INVOICE_STATUSES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
             </Select>
           </div>
        </div>

        <TabsContent value="pending" className="animate-fade-in-up">
           {filteredInvoices.length === 0 ? (
             <EmptyState icon={Receipt} title="Registry Quiescent" description="No billing records found for current parameters." />
           ) : (
             <Card className="border-none glass-card overflow-hidden">
               <div className="overflow-x-auto custom-scrollbar">
                 <table className="w-full text-left border-collapse min-w-[800px]">
                   <thead className="bg-secondary/5 border-b border-border/10">
                     <tr>
                       <th className="p-6 text-[10px] font-black uppercase tracking-widest">Document / ID</th>
                       <th className="p-6 text-[10px] font-black uppercase tracking-widest">Capital Intensity</th>
                       <th className="p-6 text-[10px] font-black uppercase tracking-widest">Terminus</th>
                       <th className="p-6 text-[10px] font-black uppercase tracking-widest">Status</th>
                       <th className="p-6 text-right text-[10px] font-black uppercase tracking-widest">Actions</th>
                     </tr>
                   </thead>
                   <tbody className="divide-y divide-border/10">
                     {filteredInvoices.map((inv: any) => (
                       <tr key={inv.id} className="group hover:bg-secondary/5 transition-all">
                         <td className="p-6">
                           <div className="flex items-center gap-4">
                              <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
                                 <FileText className="w-5 h-5 text-primary" />
                              </div>
                              <div>
                                 <p className="font-bold text-sm">Invoice Node</p>
                                 <p className="text-[9px] font-mono text-primary opacity-60 uppercase">{inv.displayId}</p>
                              </div>
                           </div>
                         </td>
                         <td className="p-6">
                            <p className="font-black text-sm">{inv.currency} {inv.total.toLocaleString()}</p>
                            {inv.balance > 0 && <p className="text-[9px] font-bold text-destructive">Outstanding: {inv.currency} {inv.balance.toLocaleString()}</p>}
                         </td>
                         <td className="p-6 text-xs uppercase font-medium">{format(new Date(inv.dueDate), 'MMM dd, yyyy')}</td>
                         <td className="p-6"><StatusIndicator status={inv.status === 'PAID' ? 'success' : inv.status === 'OVERDUE' ? 'error' : 'warning'} label={inv.status} /></td>
                         <td className="p-6 text-right flex justify-end gap-2">
                           <Link href={`/dashboard/finances/invoices/${inv.id}`}>
                             <Button variant={inv.status === 'PAID' ? 'outline' : 'default'} size="sm" className="h-9 gap-2 text-[9px] font-black uppercase tracking-widest shadow-2xl rounded-xl">
                               {inv.status === 'PAID' ? <FileText className="w-3.5 h-3.5" /> : <CreditCard className="w-3.5 h-3.5" />}
                               {inv.status === 'PAID' ? 'View Receipt' : 'Stabilize Payment'}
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
  const { data: services } = useQueryMesh<any>('services');
  const { data: packages } = useQueryMesh<any>('packages');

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
      projects={projects} clients={clients} services={services} packages={packages}
      user={user} hasPermission={hasPermission} 
    />
  );
}
