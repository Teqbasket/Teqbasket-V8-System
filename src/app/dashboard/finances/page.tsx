'use client';

import React, { useState, useMemo, useRef } from 'react';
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
  History,
  Send,
  Tags,
  Building2,
  Info,
  Upload,
  File,
  ImageIcon,
  BarChart3,
  TriangleAlert,
  Box,
  RefreshCcw,
  Tags as TagsIcon,
  Hash,
  Printer,
  RotateCcw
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
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { storage } from '@/core/firebase/client';
import { useQueryMesh, useFetchMesh } from '@/hooks/use-db-client';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { createFinancialEntry, createInvoiceNode } from '@/app/actions/finance';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { format, addDays } from 'date-fns';
import { cn } from '@/lib/utils';
import { EmptyState } from '@/components/shared/empty-state';
import type { InvoiceStatus } from '@/types/domain';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { where } from 'firebase/firestore';
import { LegalLinks } from '@/components/shared/legal-links';

const CURRENCIES = [
  { code: 'USD', label: 'US Dollar ($)' },
  { code: 'CAD', label: 'CA Dollar ($)' },
  { code: 'EUR', label: 'Euro (€)' },
  { code: 'GBP', label: 'Pound Sterling (£)' },
];

const INVOICE_STATUSES: InvoiceStatus[] = ['DRAFT', 'SENT', 'VIEWED', 'PARTIALLY_PAID', 'PAID', 'OVERDUE', 'VOID', 'REFUNDED'];

const FALLBACK_BUDGET_CATEGORIES = [
  'Contractor',
  'Hosting',
  'SSL',
  'Software',
  'Design Asset',
  'API',
  'Marketing',
  'Travel',
  'Other'
];

const INCOME_CATEGORIES = [
  'Service Revenue',
  'Product Sale',
  'Consulting',
  'Subscription',
  'Other'
];

function FinanceOverview({ 
  income, expenses, invoices, projects, clients, services, packages, bookings, user, hasPermission, financeCategories 
}: { 
  income: any[]; expenses: any[]; invoices: any[]; projects: any[]; clients: any[]; services: any[]; packages: any[]; bookings: any[]; user: any; hasPermission: any; financeCategories: string[] 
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
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({
    amount: '', 
    taxAmount: '',
    type: 'INCOME' as 'INCOME' | 'EXPENSE', 
    category: '', 
    date: format(new Date(), 'yyyy-MM-dd'),
    description: '', 
    purpose: '',
    vendor: '',
    paymentMethod: 'Bank Transfer', 
    transactionRef: '',
    projectId: '', 
    clientId: '',
    invoiceId: '',
    bookingId: '',
    notes: '', 
    attachments: [] as { name: string; url: string; size: number; mimeType: string; uploadedAt: any }[]
  });

  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});

  const [invoiceForm, setInvoiceForm] = useState({
    clientId: '', projectId: '', issueDate: format(new Date(), 'yyyy-MM-dd'),
    dueDate: format(addDays(new Date(), 30), 'yyyy-MM-dd'),
    servicePeriodStart: '', servicePeriodEnd: '',
    currency: 'USD', discount: '0', taxRate: '13', notes: '', terms: 'Standard service terms apply.',
    lineItems: [{ description: '', quantity: 1, unitPrice: '' }]
  });

  // Reusable Cost Items Sync
  const { data: standardCostItems } = useQueryMesh<any>('managed_content', [where('category', '==', 'EXPENSE_ITEM'), where('status', '==', 'published')]);

  const budgetAnalytics = useMemo(() => {
    const totalAllocated = projects.reduce((acc, p) => acc + (p.budget || 0), 0);
    const totalSpent = expenses.filter(e => e.status === 'APPROVED').reduce((acc, e) => acc + (e.amount || 0), 0);
    
    const catBudgets: Record<string, { allocated: number, spent: number }> = {};
    financeCategories.forEach(cat => catBudgets[cat] = { allocated: 0, spent: 0 });
    
    projects.forEach(p => {
      if (p.categoryBudgets) {
        Object.entries(p.categoryBudgets).forEach(([cat, amt]) => {
          if (catBudgets[cat]) catBudgets[cat].allocated += (amt as number);
        });
      }
    });

    expenses.filter(e => e.status === 'APPROVED').forEach(e => {
      if (catBudgets[e.category]) catBudgets[e.category].spent += (e.amount || 0);
    });

    return { totalAllocated, totalSpent, catBudgets };
  }, [projects, expenses, financeCategories]);

  const availableProjects = useMemo(() => {
    if (!invoiceForm.clientId) return projects;
    return projects.filter((p: any) => p.clientId === invoiceForm.clientId);
  }, [projects, invoiceForm.clientId]);

  const availableManualProjects = useMemo(() => {
    if (!form.clientId) return projects;
    return projects.filter((p: any) => p.clientId === form.clientId);
  }, [projects, form.clientId]);

  const availableInvoices = useMemo(() => {
    if (!form.clientId) return invoices;
    return invoices.filter((i: any) => i.clientId === form.clientId);
  }, [invoices, form.clientId]);

  const availableBookings = useMemo(() => {
    if (!form.clientId) return bookings;
    return bookings.filter((b: any) => b.clientId === form.clientId);
  }, [bookings, form.clientId]);

  const handleProjectSelect = (projId: string, isInvoice = true) => {
    const proj = projects.find((p: any) => p.id === projId);
    if (proj && projId !== 'NONE') {
      if (isInvoice) {
        setInvoiceForm(prev => ({ ...prev, projectId: projId, clientId: proj.clientId }));
      } else {
        setForm(prev => ({ ...prev, projectId: projId, clientId: proj.clientId }));
      }
    } else {
      if (isInvoice) setInvoiceForm(prev => ({ ...prev, projectId: '' }));
      else setForm(prev => ({ ...prev, projectId: '' }));
    }
  };

  const handleClientSelect = (clientId: string, isInvoice = true) => {
    if (isInvoice) {
      setInvoiceForm(prev => ({ ...prev, clientId, projectId: '' }));
    } else {
      setForm(prev => ({ ...prev, clientId, projectId: '', invoiceId: '', bookingId: '' }));
    }
  };

  const handleCostItemSelect = (itemId: string) => {
    const item = standardCostItems.find((i: any) => i.id === itemId);
    if (item) {
      setForm(prev => ({
        ...prev,
        amount: item.metadata?.basePrice?.toString() || '',
        category: item.metadata?.financeCategory || prev.category,
        description: item.title,
        purpose: item.description || ''
      }));
      toast({ title: "Template Applied", description: `Selected: ${item.title}` });
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || !user) return;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (file.size > 10 * 1024 * 1024) {
        toast({ variant: "destructive", title: "File too large", description: "Limit is 10MB." });
        continue;
      }
      const timestamp = Date.now();
      const safeName = file.name.replace(/[^a-z0-9.]/gi, '_').toLowerCase();
      const storagePath = `finance/${user.uid}/${timestamp}_${safeName}`;
      const storageRef = ref(storage, storagePath);
      const uploadTask = uploadBytesResumable(storageRef, file);

      uploadTask.on('state_changed',
        (snapshot) => {
          const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          setUploadProgress(prev => ({ ...prev, [file.name]: progress }));
        },
        (error) => {
          toast({ variant: "destructive", title: "Upload Failed", description: error.message });
        },
        async () => {
          const url = await getDownloadURL(uploadTask.snapshot.ref);
          setForm(prev => ({
            ...prev,
            attachments: [...prev.attachments, { name: file.name, url, size: file.size, mimeType: file.type, uploadedAt: new Date() }]
          }));
          setUploadProgress(prev => {
            const next = { ...prev };
            delete next[file.name];
            return next;
          });
        }
      );
    }
  };

  const handleSaveEntry = async () => {
    if (!user) return;
    setIsProcessing(true);
    try {
      const result = await createFinancialEntry({
        ...form,
        status: hasPermission(APN_PERMISSIONS.FINANCE_APPROVE) ? 'APPROVED' : 'PENDING'
      });
      if (result.success) {
        toast({ title: "Saved", description: "Financial entry recorded." });
        setIsDialogOpen(false);
        setForm({
          amount: '', taxAmount: '', type: 'INCOME', category: '', date: format(new Date(), 'yyyy-MM-dd'),
          description: '', purpose: '', vendor: '', paymentMethod: 'Bank Transfer', transactionRef: '', 
          projectId: '', clientId: '', invoiceId: '', bookingId: '', notes: '', attachments: []
        });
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
      const result = await createInvoiceNode({ ...invoiceForm, lineItems, amount: subtotal, discount, tax, taxRate } as any);
      if (result.success) {
        toast({ title: "Invoice Created", description: `Invoice ID: ${result.displayId}` });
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
    const cleanPrice = service.metadata?.basePrice ? parseFloat(service.metadata.basePrice.toString()) : 0;
    setInvoiceForm(prev => ({
      ...prev,
      lineItems: [
        ...prev.lineItems.filter(li => li.description !== ''),
        { description: `Service: ${service.title}`, quantity: 1, unitPrice: cleanPrice.toString() }
      ]
    }));
    toast({ title: "Service Added", description: `${service.title} added to invoice.` });
  };

  const ingestPackage = (pkg: any) => {
    const cleanPrice = pkg.metadata?.basePrice ? parseFloat(pkg.metadata.basePrice.toString()) : 0;
    setInvoiceForm(prev => ({
      ...prev,
      lineItems: [
        ...prev.lineItems.filter(li => li.description !== ''),
        { description: `Package: ${pkg.title}`, quantity: 1, unitPrice: cleanPrice.toString() }
      ]
    }));
    toast({ title: "Package Added", description: `${pkg.title} added to invoice.` });
  };

  const ingestAddOn = (addon: any, pkgName: string) => {
    const cleanPrice = addon.price ? parseFloat(addon.price.replace(/[^0-9.]/g, '')) : 0;
    setInvoiceForm(prev => ({
      ...prev,
      lineItems: [...prev.lineItems, { description: `Add-on: ${addon.name} (${pkgName})`, quantity: 1, unitPrice: cleanPrice.toString() }]
    }));
    toast({ title: "Add-on Added", description: `${addon.name} added.` });
  };

  const totals = useMemo(() => {
    const revenueValue = income.filter(i => i.status === 'APPROVED').reduce((acc, curr) => acc + (curr.amount || 0) + (curr.taxAmount || 0), 0);
    const operationalSpend = expenses.filter(e => e.status === 'APPROVED').reduce((acc, curr) => acc + (curr.amount || 0) + (curr.taxAmount || 0), 0);
    return { revenue: revenueValue, expenses: operationalSpend, net: revenueValue - operationalSpend };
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

  const filteredEntries = useMemo(() => {
    const list = activeTab === 'income' ? income : expenses;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return list.filter(item => 
        item.category?.toLowerCase().includes(q) || 
        item.displayId?.toLowerCase().includes(q) ||
        item.vendor?.toLowerCase().includes(q) ||
        item.purpose?.toLowerCase().includes(q) ||
        item.transactionRef?.toLowerCase().includes(q)
      );
    }
    return list;
  }, [income, expenses, activeTab, searchQuery]);

  return (
    <div className="space-y-8 md:space-y-12 pb-24">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-4xl md:text-5xl font-black tracking-tighter text-gradient leading-[0.9]">Finances Hub</h1>
          <p className="text-muted-foreground text-sm md:text-lg font-medium max-w-xl">Orchestrate capital stabilization and project expenditure telemetry.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button variant="outline" onClick={() => setIsInvoiceDialogOpen(true)} className="flex-1 md:flex-none rounded-2xl gap-2 h-12 font-black uppercase text-[10px] tracking-widest border-primary/20 text-primary shadow-2xl">
            <FilePlus2 className="w-4 h-4" /> New Invoice
          </Button>
          <Button onClick={() => setIsDialogOpen(true)} className="flex-1 md:flex-none inline-flex items-center justify-center px-6 py-3 bg-primary text-primary-foreground rounded-2xl hover:scale-[1.02] transition-all text-sm font-bold gap-2 shadow-2xl">
            <Plus className="w-5 h-5" /> Add Transaction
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
          <p className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Total Expenses</p>
        </Card>
        <Card className="border-none glass-card p-6 md:p-8">
          <PieChart className="w-6 h-6 md:w-8 md:h-8 mb-4 md:mb-6 text-primary" />
          <p className="text-3xl md:text-4xl font-black tracking-tighter leading-none">${totals.net.toLocaleString()}</p>
          <p className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Net Profit</p>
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
            <TabsTrigger value="income" className="px-6 md:px-8 py-2.5 md:py-3 rounded-xl font-bold text-xs md:text-sm uppercase tracking-widest">Income</TabsTrigger>
            <TabsTrigger value="expenses" className="px-6 md:px-8 py-2.5 md:py-3 rounded-xl font-bold text-xs md:text-sm uppercase tracking-widest">Expenses</TabsTrigger>
            <TabsTrigger value="invoices" className="px-6 md:px-8 py-2.5 md:py-3 rounded-xl font-bold text-xs md:text-sm uppercase tracking-widest">Invoices</TabsTrigger>
            <TabsTrigger value="budgets" className="px-6 md:px-8 py-2.5 md:py-3 rounded-xl font-bold text-xs md:text-sm uppercase tracking-widest">Budgets</TabsTrigger>
          </TabsList>
          
          <div className="flex flex-col sm:flex-row items-center gap-4 w-full lg:max-w-3xl">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Query registry..." className="pl-12 h-12 rounded-2xl bg-background/50 border-border/50" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
            </div>
            {activeTab === 'invoices' && (
              <div className="flex gap-2 w-full sm:w-auto">
                 <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="h-12 rounded-2xl min-w-[140px] bg-background/50 border-border/50"><SelectValue placeholder="Status" /></SelectTrigger>
                    <SelectContent className="rounded-xl">
                       <SelectItem value="ALL">All Statuses</SelectItem>
                       {INVOICE_STATUSES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                    </SelectContent>
                 </Select>
              </div>
            )}
          </div>
        </div>

        <TabsContent value="income" className="animate-fade-in-up space-y-12">
           <Card className="border-none glass-card overflow-hidden">
             <Table>
               <TableHeader>
                 <TableRow>
                   <TableHead>Transaction / ID</TableHead>
                   <TableHead>Source Node</TableHead>
                   <TableHead>Reference</TableHead>
                   <TableHead>Method</TableHead>
                   <TableHead>Amount</TableHead>
                   <TableHead>Status</TableHead>
                   <TableHead className="text-right">Actions</TableHead>
                 </TableRow>
               </TableHeader>
               <TableBody>
                 {filteredEntries.map((item: any) => (
                   <TableRow key={item.id}>
                     <TableCell>
                       <div className="space-y-0.5">
                         <p className="font-black text-sm">{item.category}</p>
                         <p className="text-[9px] font-mono opacity-60 uppercase tracking-widest">{item.displayId}</p>
                       </div>
                     </TableCell>
                     <TableCell>
                        <div className="flex flex-col gap-1">
                           {item.invoiceId && <Badge variant="outline" className="text-[7px] font-black uppercase tracking-tighter w-fit">INV: {invoices.find(i => i.id === item.invoiceId)?.displayId || 'Resolving...'}</Badge>}
                           {item.projectId && <Badge variant="outline" className="text-[7px] font-black uppercase tracking-tighter w-fit">PRJ: {projects.find(p => p.id === item.projectId)?.title || 'Project'}</Badge>}
                           {!item.invoiceId && !item.projectId && <span className="text-[10px] font-bold opacity-30">Standalone</span>}
                        </div>
                     </TableCell>
                     <TableCell>
                       <p className="text-[10px] font-mono opacity-60 uppercase truncate max-w-[120px]">{item.transactionRef || '---'}</p>
                     </TableCell>
                     <TableCell>
                       <Badge variant="outline" className="text-[8px] uppercase tracking-widest">{item.paymentMethod}</Badge>
                     </TableCell>
                     <TableCell className="font-black text-lg text-primary">${item.amount?.toLocaleString()}</TableCell>
                     <TableCell><StatusIndicator status={item.status === 'APPROVED' ? 'success' : 'pending'} label={item.status} /></TableCell>
                     <TableCell className="text-right"><Button variant="ghost" size="icon" className="rounded-xl h-9 w-9"><MoreVertical className="w-4 h-4" /></Button></TableCell>
                   </TableRow>
                 ))}
                 {filteredEntries.length === 0 && (
                   <TableRow><TableCell colSpan={7} className="p-12 text-center text-xs font-black uppercase text-muted-foreground opacity-40">No income records found</TableCell></TableRow>
                 )}
               </TableBody>
             </Table>
           </Card>
        </TabsContent>

        <TabsContent value="expenses" className="animate-fade-in-up space-y-12">
           <Card className="border-none glass-card overflow-hidden">
             <Table>
               <TableHeader>
                 <TableRow>
                   <TableHead>Expense / Vendor</TableHead>
                   <TableHead>Linked Mission</TableHead>
                   <TableHead>Reference</TableHead>
                   <TableHead>Amount + Tax</TableHead>
                   <TableHead>Status</TableHead>
                   <TableHead className="text-right">Actions</TableHead>
                 </TableRow>
               </TableHeader>
               <TableBody>
                 {filteredEntries.map((item: any) => (
                   <TableRow key={item.id}>
                     <TableCell>
                       <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-destructive/10 rounded-xl flex items-center justify-center border border-destructive/20 transition-transform group-hover:scale-110">
                             <TrendingDown className="w-5 h-5 text-destructive" />
                          </div>
                          <div>
                             <p className="font-black text-sm">{item.vendor || item.category}</p>
                             <p className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest mt-0.5">{item.displayId}</p>
                          </div>
                       </div>
                     </TableCell>
                     <TableCell>
                        <div className="flex flex-col gap-1">
                           {item.projectId ? (
                              <Badge variant="outline" className="text-[8px] bg-secondary/10 border-border/50 uppercase font-black w-fit">{projects.find(p => p.id === item.projectId)?.title || 'Project'}</Badge>
                           ) : (
                              <span className="text-[10px] font-black text-muted-foreground opacity-40 uppercase tracking-widest">General Ops</span>
                           )}
                           {item.bookingId && <Badge variant="outline" className="text-[7px] border-accent/20 text-accent uppercase font-black w-fit">BKG: {bookings.find(b => b.id === item.bookingId)?.displayId || 'Intake'}</Badge>}
                        </div>
                     </TableCell>
                     <TableCell>
                       <p className="text-[10px] font-mono opacity-60 uppercase truncate max-w-[100px]">{item.transactionRef || '---'}</p>
                     </TableCell>
                     <TableCell>
                        <p className="font-black text-sm text-destructive">${item.amount?.toLocaleString()}</p>
                        <p className="text-[9px] font-black uppercase opacity-60 mt-0.5">Tax: ${item.taxAmount?.toLocaleString()}</p>
                     </TableCell>
                     <TableCell><StatusIndicator status={item.status === 'APPROVED' ? 'success' : item.status === 'REJECTED' ? 'error' : 'pending'} label={item.status} /></TableCell>
                     <TableCell className="text-right"><Button variant="ghost" size="icon" className="rounded-xl h-9 w-9"><MoreVertical className="w-4 h-4" /></Button></TableCell>
                   </TableRow>
                 ))}
                 {filteredEntries.length === 0 && (
                   <TableRow><TableCell colSpan={6} className="p-12 text-center text-xs font-black uppercase text-muted-foreground opacity-40">No expense records found</TableCell></TableRow>
                 )}
               </TableBody>
             </Table>
           </Card>
        </TabsContent>

        <TabsContent value="invoices" className="animate-fade-in-up space-y-12">
           {filteredInvoices.length === 0 ? (
             <EmptyState icon={Receipt} title="No Invoices Resolved" description="Try adjusting your query parameters or status filters." />
           ) : (
             <Card className="border-none glass-card overflow-hidden">
               <Table>
                 <TableHeader>
                   <TableRow>
                     <TableHead>Client Identity</TableHead>
                     <TableHead>Mission</TableHead>
                     <TableHead>Value</TableHead>
                     <TableHead>Terminus (Due)</TableHead>
                     <TableHead>Status</TableHead>
                     <TableHead className="text-right">Actions</TableHead>
                   </TableRow>
                 </TableHeader>
                 <TableBody>
                   {filteredInvoices.map((inv: any) => {
                     const clientNode = clients.find(c => c.id === inv.clientId);
                     const projectNode = projects.find(p => p.id === inv.projectId);
                     return (
                       <TableRow key={inv.id}>
                         <TableCell>
                           <div className="flex items-center gap-4">
                              <div className="w-10 h-10 bg-primary/5 rounded-xl flex items-center justify-center border border-primary/10 transition-transform group-hover:scale-110">
                                 <User className="w-5 h-5 text-primary" />
                              </div>
                             <div>
                                 <p className="font-black text-sm transition-colors group-hover:text-primary">{clientNode?.company || 'Client Node'}</p>
                                 <p className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest mt-0.5">{inv.displayId}</p>
                              </div>
                           </div>
                         </TableCell>
                         <TableCell>
                            {projectNode ? (
                              <Badge variant="outline" className="text-[8px] bg-secondary/10 border-border/50 uppercase font-black">{projectNode.title}</Badge>
                            ) : (
                              <span className="text-[10px] font-black text-muted-foreground opacity-30 uppercase tracking-widest">Standalone</span>
                            )}
                         </TableCell>
                         <TableCell>
                            <p className="font-black text-sm text-foreground">{inv.currency} {inv.total.toLocaleString()}</p>
                            {inv.balance > 0 && <p className="text-[9px] font-black text-destructive uppercase mt-0.5">Due: {inv.currency} {inv.balance.toLocaleString()}</p>}
                         </TableCell>
                         <TableCell className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{format(new Date(inv.dueDate), 'MMM dd, yyyy')}</TableCell>
                         <TableCell><StatusIndicator status={inv.status === 'PAID' ? 'success' : inv.status === 'OVERDUE' ? 'error' : inv.status === 'DRAFT' ? 'pending' : 'warning'} label={inv.status} /></TableCell>
                         <TableCell className="text-right"><Link href={`/dashboard/finances/invoices/${inv.id}`}><Button variant="ghost" size="sm" className="gap-2 text-[9px] font-black uppercase tracking-widest hover:text-primary transition-all rounded-xl h-9 px-4">View <ArrowUpRight className="w-3.5 h-3.5" /></Button></Link></TableCell>
                       </TableRow>
                     );
                   })}
                 </TableBody>
               </Table>
             </Card>
           )}
        </TabsContent>

        <TabsContent value="budgets" className="animate-fade-in-up space-y-12">
           <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <Card className="border-none glass-card p-10 space-y-10">
                 <h3 className="text-2xl font-black tracking-tight flex items-center gap-3 font-headline"><Zap className="w-6 h-6 text-primary" /> Budget Utilization</h3>
                 <div className="space-y-6">
                    <div className="space-y-2">
                       <div className="flex justify-between font-black uppercase text-[10px]">
                          <span className="opacity-60">Global Burn Rate</span>
                          <span className="text-primary">{budgetAnalytics.totalAllocated > 0 ? (budgetAnalytics.totalSpent / budgetAnalytics.totalAllocated * 100).toFixed(1) : 0}%</span>
                       </div>
                       <Progress value={budgetAnalytics.totalAllocated > 0 ? (budgetAnalytics.totalSpent / budgetAnalytics.totalAllocated * 100) : 0} className="h-2" />
                    </div>
                    <div className="grid grid-cols-2 gap-6 pt-4">
                       <div className="p-6 bg-secondary/5 rounded-3xl border border-border/50 shadow-inner">
                          <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest">Total Mesh Budget</p>
                          <p className="text-2xl font-black mt-1">${budgetAnalytics.totalAllocated.toLocaleString()}</p>
                       </div>
                       <div className="p-6 bg-secondary/5 rounded-3xl border border-border/50 shadow-inner">
                          <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest">Realized Spending</p>
                          <p className="text-2xl font-black mt-1">${budgetAnalytics.totalSpent.toLocaleString()}</p>
                       </div>
                    </div>
                 </div>
              </Card>

              <div className="p-10 bg-primary/5 rounded-[3rem] border border-primary/20 flex flex-col justify-center gap-6 shadow-2xl">
                 <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 shadow-inner">
                       <ShieldCheck className="w-8 h-8 text-primary" />
                    </div>
                    <div>
                       <h4 className="text-xl font-black tracking-tight font-headline uppercase">Registry Control</h4>
                       <p className="text-sm font-medium text-muted-foreground">Monitoring actual vs planned capital flow.</p>
                    </div>
                 </div>
                 <p className="text-sm text-muted-foreground leading-relaxed font-medium italic border-l-4 border-primary/20 pl-6 py-2">
                    This view aggregates all production mission budgets and compares them against approved operational expenditures in real-time.
                 </p>
              </div>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {Object.entries(budgetAnalytics.catBudgets).map(([cat, val]) => {
                const perc = val.allocated > 0 ? (val.spent / val.allocated * 100) : 0;
                const isOver = val.spent > val.allocated && val.allocated > 0;
                
                return (
                  <Card key={cat} className={cn("border-none glass-card p-8 space-y-6 transition-all duration-500 hover:scale-[1.02]", isOver && "border-l-4 border-destructive bg-destructive/5 shadow-destructive/10")}>
                     <div className="flex justify-between items-start">
                        <Badge variant="outline" className="font-black text-[9px] uppercase tracking-widest">{cat}</Badge>
                        {isOver && <TriangleAlert className="w-4 h-4 text-destructive animate-pulse" />}
                     </div>
                     <div className="space-y-4">
                        <div className="flex justify-between items-end">
                           <span className="text-[10px] font-black uppercase opacity-60">Status</span>
                           <span className={cn("text-xl font-black tracking-tighter", isOver ? "text-destructive" : "")}>{perc.toFixed(0)}%</span>
                        </div>
                        <Progress value={Math.min(100, perc)} className={cn("h-1", isOver ? "[&>div]:bg-destructive" : "")} />
                        <div className="flex justify-between text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground opacity-60">
                           <span>SPENT: ${val.spent.toLocaleString()}</span>
                           <span>LIMIT: ${val.allocated.toLocaleString()}</span>
                        </div>
                     </div>
                  </Card>
                );
              })}
           </div>
        </TabsContent>
      </Tabs>

      {/* --- INVOICE DIALOG --- */}
      <Dialog open={isInvoiceDialogOpen} onOpenChange={setIsInvoiceDialogOpen}>
        <DialogContent className="glass-card border-none max-w-5xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4">
             <DialogTitle className="text-4xl font-black tracking-tight uppercase">New Invoice Node</DialogTitle>
             <DialogDescription className="text-lg font-medium text-muted-foreground">Orchestrate a new capital stabilization node.</DialogDescription>
          </DialogHeader>

          <div className="py-6 space-y-10 max-h-[65vh] overflow-y-auto custom-scrollbar pr-6">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-8 bg-primary/5 rounded-[2rem] border border-primary/10">
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Mission Association (Optional)</Label>
                   <Select value={invoiceForm.projectId} onValueChange={v => handleProjectSelect(v, true)}>
                      <SelectTrigger className="rounded-2xl h-12 bg-background/50 border-border/50">
                        <SelectValue placeholder="Select Project" />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl">
                         <SelectItem value="NONE">STANDALONE INVOICE</SelectItem>
                         {availableProjects.map((p: any) => <SelectItem key={p.id} value={p.id}>{p.title}</SelectItem>)}
                      </SelectContent>
                   </Select>
                </div>
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Entity Identity (Client)</Label>
                   <Select value={invoiceForm.clientId} onValueChange={v => handleClientSelect(v, true)}>
                      <SelectTrigger className="rounded-2xl h-12 bg-background/50 border-border/50">
                        <SelectValue placeholder="Select Client" />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl">
                         {clients.map((c: any) => <SelectItem key={c.id} value={c.id}>{c.company}</SelectItem>)}
                      </SelectContent>
                   </Select>
                </div>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Issue Terminus</Label>
                   <Input type="date" value={invoiceForm.issueDate} onChange={e => setInvoiceForm({...invoiceForm, issueDate: e.target.value})} className="h-12 rounded-xl" />
                </div>
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Due Terminus</Label>
                   <Input type="date" value={invoiceForm.dueDate} onChange={e => setInvoiceForm({...invoiceForm, dueDate: e.target.value})} className="h-12 rounded-xl" />
                </div>
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Capital Unit (Currency)</Label>
                   <Select value={invoiceForm.currency} onValueChange={v => setInvoiceForm({...invoiceForm, currency: v})}>
                      <SelectTrigger className="rounded-xl h-12"><SelectValue /></SelectTrigger>
                      <SelectContent className="rounded-xl">
                         {CURRENCIES.map(c => <SelectItem key={c.code} value={c.code}>{c.label}</SelectItem>)}
                      </SelectContent>
                   </Select>
                </div>
             </div>

             <div className="space-y-6">
                <h4 className="text-[11px] font-black uppercase tracking-[0.25em] text-primary flex items-center gap-3">
                   <Library className="w-4 h-4" /> Technical Catalog Ingestion
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                   <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                         <Button variant="outline" className="h-14 rounded-2xl gap-3 border-border/50 bg-secondary/5 hover:border-primary/40">
                            <Zap className="w-4 h-4 text-primary" />
                            <span className="text-[10px] font-black uppercase tracking-widest">Ingest Service</span>
                         </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent className="w-72 glass-card rounded-2xl p-2" align="start">
                         <DropdownMenuLabel className="text-[9px] font-black uppercase tracking-widest p-3 opacity-60">Service Registry</DropdownMenuLabel>
                         {services.map(s => <DropdownMenuItem key={s.id} onClick={() => ingestService(s)} className="rounded-xl p-3 font-bold gap-3 cursor-pointer"><ArrowUpRight className="w-4 h-4 text-primary" /> {s.title}</DropdownMenuItem>)}
                      </DropdownMenuContent>
                   </DropdownMenu>

                   <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                         <Button variant="outline" className="h-14 rounded-2xl gap-3 border-border/50 bg-secondary/5 hover:border-primary/40">
                            <PackageIcon className="w-4 h-4 text-accent" />
                            <span className="text-[10px] font-black uppercase tracking-widest">Ingest Package</span>
                         </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent className="w-72 glass-card rounded-2xl p-2" align="start">
                         <DropdownMenuLabel className="text-[9px] font-black uppercase tracking-widest p-3 opacity-60">Package Registry</DropdownMenuLabel>
                         {packages.map(p => <DropdownMenuItem key={p.id} onClick={() => ingestPackage(p)} className="rounded-xl p-3 font-bold gap-3 cursor-pointer"><ArrowUpRight className="w-4 h-4 text-accent" /> {p.title}</DropdownMenuItem>)}
                      </DropdownMenuContent>
                   </DropdownMenu>

                   <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                         <Button variant="outline" className="h-14 rounded-2xl gap-3 border-border/50 bg-secondary/5 hover:border-primary/40">
                            <PlusCircle className="w-4 h-4 text-green-500" />
                            <span className="text-[10px] font-black uppercase tracking-widest">Add Node</span>
                         </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent className="w-72 glass-card rounded-2xl p-2" align="end">
                         <DropdownMenuLabel className="text-[9px] font-black uppercase tracking-widest p-3 opacity-60">Technical Extensions</DropdownMenuLabel>
                         {packages.flatMap(p => (p.metadata?.addOns || []).map((a: any) => ({ ...a, pkgName: p.title }))).map((addon: any, idx: number) => (
                           <DropdownMenuItem key={idx} onClick={() => ingestAddOn(addon, addon.pkgName)} className="rounded-xl p-3 font-bold gap-3 cursor-pointer">
                              <ArrowUpRight className="w-4 h-4 text-green-500" /> {addon.name}
                           </DropdownMenuItem>
                         ))}
                      </DropdownMenuContent>
                   </DropdownMenu>
                </div>
             </div>

             <div className="space-y-6">
                <div className="flex justify-between items-center">
                   <h4 className="text-[11px] font-black uppercase tracking-[0.25em] text-primary">Line Item Mesh</h4>
                   <Button variant="ghost" size="sm" onClick={addLineItem} className="text-[9px] font-black uppercase tracking-widest gap-2 rounded-lg hover:bg-primary/5">
                      <PlusCircle className="w-4 h-4" /> Add Item Node
                   </Button>
                </div>
                <div className="space-y-4">
                   {invoiceForm.lineItems.map((item, idx) => (
                     <div key={idx} className="grid grid-cols-12 gap-4 items-center bg-secondary/5 p-6 rounded-[1.5rem] border border-border/50 group animate-fade-in-up">
                        <div className="col-span-12 md:col-span-6">
                           <Label className="text-[8px] font-black uppercase tracking-widest opacity-40 ml-1 mb-1 block">Description</Label>
                           <Input placeholder="Technical deliverable..." value={item.description} onChange={e => updateLineItem(idx, 'description', e.target.value)} className="h-11 rounded-xl bg-background/50" />
                        </div>
                        <div className="col-span-4 md:col-span-2">
                           <Label className="text-[8px] font-black uppercase tracking-widest opacity-40 ml-1 mb-1 block">Qty</Label>
                           <Input type="number" placeholder="1" value={item.quantity} onChange={e => updateLineItem(idx, 'quantity', e.target.value)} className="h-11 rounded-xl bg-background/50" />
                        </div>
                        <div className="col-span-6 md:col-span-3">
                           <Label className="text-[8px] font-black uppercase tracking-widest opacity-40 ml-1 mb-1 block">Rate</Label>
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
             <Button onClick={handleCreateInvoice} disabled={isProcessing || !invoiceForm.clientId || invoiceForm.lineItems.some(l => !l.description)} className="px-16 shadow-2xl h-14 rounded-[2rem] font-black uppercase text-xs tracking-widest bg-primary text-white">
                {isProcessing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                Stabilize Invoice
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Manual Entry Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="glass-card border-none max-w-4xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4 text-center">
             <div className={cn("w-20 h-20 rounded-2xl flex items-center justify-center border mx-auto", form.type === 'INCOME' ? "bg-primary/10 border-primary/20" : "bg-destructive/10 border-destructive/20")}>
                {form.type === 'INCOME' ? <TrendingUp className="w-10 h-10 text-primary" /> : <TrendingDown className="w-10 h-10 text-destructive" />}
             </div>
             <DialogTitle className="text-3xl font-black tracking-tight uppercase">Registry Entry</DialogTitle>
             <DialogDescription className="text-lg font-medium text-muted-foreground">Manually stabilize an income or expenditure record.</DialogDescription>
          </DialogHeader>

          <div className="py-6 space-y-8 max-h-[60vh] overflow-y-auto custom-scrollbar pr-6">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Node Type</Label>
                   <Select value={form.type} onValueChange={(v: any) => setForm({...form, type: v, category: '', invoiceId: '', bookingId: ''})}>
                      <SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger>
                      <SelectContent className="rounded-xl">
                         <SelectItem value="INCOME">INCOME (Stabilization)</SelectItem>
                         <SelectItem value="EXPENSE">EXPENSE (Expenditure)</SelectItem>
                      </SelectContent>
                   </Select>
                </div>
                
                {form.type === 'EXPENSE' && (
                  <div className="space-y-2 animate-fade-in-up">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-accent ml-1 flex items-center gap-2">
                       <TagsIcon className="w-3 h-3" /> Cost Template
                    </Label>
                    <Select onValueChange={handleCostItemSelect}>
                      <SelectTrigger className="h-12 rounded-xl border-accent/20 bg-accent/5">
                        <SelectValue placeholder="Add standard item" />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl">
                        {standardCostItems.map((item: any) => (
                          <SelectItem key={item.id} value={item.id}>
                            <div className="flex justify-between items-center w-full gap-8">
                              <span className="font-bold">{item.title}</span>
                              <span className="text-[10px] font-black opacity-60">${item.metadata?.basePrice}</span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                     <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Capital (Base)</Label>
                     <div className="relative">
                        <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground" />
                        <Input type="number" placeholder="0.00" value={form.amount} onChange={e => setForm({...form, amount: e.target.value})} className="h-12 rounded-xl pl-10 bg-background/50" />
                     </div>
                  </div>
                  <div className="space-y-2">
                     <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Tax Node</Label>
                     <div className="relative">
                        <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground" />
                        <Input type="number" placeholder="0.00" value={form.taxAmount} onChange={e => setForm({...form, taxAmount: e.target.value})} className="h-12 rounded-xl pl-10 bg-background/50" />
                     </div>
                  </div>
                </div>
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Registry Date</Label>
                   <Input type="date" value={form.date} onChange={e => setForm({...form, date: e.target.value})} className="h-12 rounded-xl" />
                </div>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Payment Hub</Label>
                   <Select value={form.paymentMethod} onValueChange={v => setForm({...form, paymentMethod: v})}>
                      <SelectTrigger className="rounded-xl h-12"><SelectValue /></SelectTrigger>
                      <SelectContent className="rounded-xl">
                         <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
                         <SelectItem value="Corporate Card">Corporate Card</SelectItem>
                         <SelectItem value="Stripe">Stripe</SelectItem>
                         <SelectItem value="Cash">Cash Mesh</SelectItem>
                         <SelectItem value="Other">Other Protocol</SelectItem>
                      </SelectContent>
                   </Select>
                </div>
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Verification Ref</Label>
                   <div className="relative">
                      <Hash className="absolute left-4 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground" />
                      <Input placeholder="e.g. pi_3M..." value={form.transactionRef} onChange={e => setForm({...form, transactionRef: e.target.value})} className="h-12 rounded-xl pl-10 font-mono text-xs" />
                   </div>
                </div>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Registry Category</Label>
                   <Select value={form.category} onValueChange={v => setForm({...form, category: v})}>
                      <SelectTrigger className="h-12 rounded-xl">
                         <SelectValue placeholder="Select Domain" />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl">
                         {form.type === 'EXPENSE' ? (
                           financeCategories.map(cat => <SelectItem key={cat} value={cat}>{cat.toUpperCase()}</SelectItem>)
                         ) : (
                           INCOME_CATEGORIES.map(cat => <SelectItem key={cat} value={cat}>{cat.toUpperCase()}</SelectItem>)
                         )}
                      </SelectContent>
                   </Select>
                </div>
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Identity Node (Client)</Label>
                   <Select value={form.clientId} onValueChange={v => handleClientSelect(v, false)}>
                      <SelectTrigger className="rounded-xl h-12"><SelectValue placeholder="Select Client" /></SelectTrigger>
                      <SelectContent className="rounded-xl">
                         <SelectItem value="NONE">NO ENTITY LINK</SelectItem>
                         {clients.map((c: any) => <SelectItem key={c.id} value={c.id}>{c.company}</SelectItem>)}
                      </SelectContent>
                   </Select>
                </div>
             </div>

             <div className="space-y-6 pt-6 border-t border-border/20">
                <h4 className="text-[11px] font-black uppercase tracking-[0.25em] text-primary flex items-center gap-3">
                   <LinkIcon className="w-4 h-4" /> Attribution Mesh
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                      <Label className="text-[9px] font-black uppercase tracking-widest opacity-60 ml-1">Mission Link</Label>
                      <Select value={form.projectId} onValueChange={v => handleProjectSelect(v, false)}>
                          <SelectTrigger className="rounded-xl h-11"><SelectValue placeholder="Select Project" /></SelectTrigger>
                          <SelectContent className="rounded-xl">
                            <SelectItem value="NONE">NO MISSION LINK</SelectItem>
                            {availableManualProjects.map((p: any) => <SelectItem key={p.id} value={p.id}>{p.title}</SelectItem>)}
                          </SelectContent>
                      </Select>
                    </div>

                    {form.type === 'INCOME' && (
                      <div className="space-y-2 animate-fade-in-up">
                        <Label className="text-[9px] font-black uppercase tracking-widest opacity-60 ml-1">Invoice Node</Label>
                        <Select value={form.invoiceId} onValueChange={v => setForm({...form, invoiceId: v})}>
                            <SelectTrigger className="rounded-xl h-11"><SelectValue placeholder="Select Invoice" /></SelectTrigger>
                            <SelectContent className="rounded-xl">
                              <SelectItem value="NONE">NO INVOICE LINK</SelectItem>
                              {availableInvoices.map((i: any) => <SelectItem key={i.id} value={i.id}>{i.displayId}</SelectItem>)}
                            </SelectContent>
                        </Select>
                      </div>
                    )}

                    <div className="space-y-2">
                      <Label className="text-[9px] font-black uppercase tracking-widest opacity-60 ml-1">Intake Association (Booking)</Label>
                      <Select value={form.bookingId} onValueChange={v => setForm({...form, bookingId: v})}>
                          <SelectTrigger className="rounded-xl h-11"><SelectValue placeholder="Select Intake" /></SelectTrigger>
                          <SelectContent className="rounded-xl">
                            <SelectItem value="NONE">NO INTAKE LINK</SelectItem>
                            {availableBookings.map((b: any) => <SelectItem key={b.id} value={b.id}>{b.displayId} - {b.company}</SelectItem>)}
                          </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-[9px] font-black uppercase tracking-widest opacity-60 ml-1">Vendor / Source Node</Label>
                      <div className="relative">
                          <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/40" />
                          <Input placeholder="e.g. AWS, Adobe, Contractor" value={form.vendor} onChange={e => setForm({...form, vendor: e.target.value})} className="h-11 rounded-xl pl-12" />
                      </div>
                    </div>
                </div>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8">
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Mission Details</Label>
                   <Textarea placeholder="Narrative..." value={form.purpose} onChange={e => setForm({...form, purpose: e.target.value})} className="rounded-2xl min-h-[100px] text-sm" />
                </div>
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Internal Ledger Notes</Label>
                   <Textarea placeholder="Confidential..." value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} className="rounded-2xl min-h-[100px] text-sm" />
                </div>
             </div>

             {/* File Upload Zone */}
             <div className="space-y-6 pt-6 border-t border-border/20">
                <h4 className="text-[11px] font-black uppercase tracking-[0.25em] text-primary flex items-center gap-3">
                   <Paperclip className="w-4 h-4" /> Technical Artifacts
                </h4>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="h-32 border-2 border-dashed border-border/50 rounded-3xl bg-secondary/5 hover:bg-secondary/10 hover:border-primary/30 transition-all flex flex-col items-center justify-center cursor-pointer group"
                   >
                      <Upload className="w-8 h-8 text-muted-foreground mb-2 group-hover:scale-110 group-hover:text-primary transition-all duration-500" />
                      <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60">Upload Artifact</span>
                      <input 
                        type="file" 
                        ref={fileInputRef} 
                        className="hidden" 
                        multiple 
                        accept="image/*,application/pdf" 
                        onChange={handleFileUpload}
                      />
                   </div>

                   <div className="space-y-3">
                      {Object.entries(uploadProgress).map(([name, progress]) => (
                        <div key={name} className="p-3 bg-secondary/5 rounded-xl border border-border/50 space-y-2">
                           <div className="flex justify-between items-center text-[8px] font-black uppercase tracking-widest">
                              <span className="truncate max-w-[120px]">{name}</span>
                              <span className="text-primary">{Math.round(progress)}%</span>
                           </div>
                           <Progress value={progress} className="h-1" />
                        </div>
                      ))}

                      {form.attachments.map((file, idx) => (
                        <div key={idx} className="flex items-center justify-between p-3 bg-primary/5 rounded-xl border border-primary/20 animate-fade-in-up">
                           <div className="flex items-center gap-3">
                              {file.mimeType === 'application/pdf' ? <File className="w-4 h-4 text-primary" /> : <ImageIcon className="w-4 h-4 text-primary" />}
                              <span className="text-[10px] font-bold truncate max-w-[150px]">{file.name}</span>
                           </div>
                           <button 
                            onClick={() => setForm(prev => ({ ...prev, attachments: prev.attachments.filter((_, i) => i !== idx) }))}
                            className="h-6 w-6 rounded-lg text-destructive hover:bg-destructive/10"
                           >
                              <X className="w-3.5 h-3.5" />
                           </button>
                        </div>
                      ))}
                   </div>
                </div>
             </div>
          </div>

          <DialogFooter className="pt-8 border-t border-border/30">
            <Button variant="ghost" onClick={() => setIsDialogOpen(false)} disabled={isProcessing}>Abort</Button>
            <Button onClick={handleSaveEntry} disabled={isProcessing || !form.amount || !form.category} className={cn("px-16 shadow-2xl h-14 rounded-[2rem] font-black uppercase text-xs tracking-widest", form.type === 'INCOME' ? "bg-primary text-white" : "bg-destructive text-white")}>
              {isProcessing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <ShieldCheck className="w-4 h-4 mr-2" />}
              Stabilize Entry
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function FinanceHub() {
  const { hasPermission, profile, isLoaded: permissionsLoaded } = usePermissions();
  const { user, loading: userLoading } = useUser();
  
  const isClient = profile?.roles?.includes('CLIENT');
  const isStaffMember = permissionsLoaded && profile?.roles?.some((r: string) => r !== 'CLIENT');
  const isExecutive = permissionsLoaded && (hasPermission(APN_PERMISSIONS.REPORTS_READ) || hasPermission(APN_PERMISSIONS.FINANCE_READ));

  // --- IDENTITY ISOLATION MESH ---
  const incomeConstraints = useMemo(() => {
    if (!permissionsLoaded || !user) return [where('isDeleted', '==', true)];
    if (isClient) return [where('clientId', '==', user.uid)];
    return [];
  }, [isClient, user?.uid, permissionsLoaded]);

  const expenseConstraints = useMemo(() => {
    if (!permissionsLoaded || !user || !isStaffMember) return [where('isDeleted', '==', true)];
    return [];
  }, [isStaffMember, user?.uid, permissionsLoaded]);

  const invoiceConstraints = useMemo(() => {
    if (!permissionsLoaded || !user) return [where('isDeleted', '==', true)];
    if (isClient) return [where('clientId', '==', user.uid)];
    return [];
  }, [isClient, user?.uid, permissionsLoaded]);

  const projectConstraints = useMemo(() => {
    if (!permissionsLoaded || !user) return [where('isDeleted', '==', true)];
    if (isClient) return [where('clientId', '==', user.uid)];
    return [];
  }, [isClient, user?.uid, permissionsLoaded]);

  // Unified Registry Hub Synchronizers
  const { data: incomeData, loading: loadingIncome } = useQueryMesh<any>('income', incomeConstraints);
  const { data: expensesData, loading: loadingExpenses } = useQueryMesh<any>('expenses', expenseConstraints);
  const { data: invoicesData, loading: loadingInvoices } = useQueryMesh<any>('invoices', invoiceConstraints);
  const { data: projectsData, loading: loadingProjects } = useQueryMesh<any>('projects', projectConstraints);
  
  // Auxiliary Metadata (One-time fetches for dropdowns)
  const { data: clients } = useFetchMesh<any>('clients', [], 100, permissionsLoaded && isStaffMember);
  const { data: bookings } = useFetchMesh<any>('bookings', [], 100, permissionsLoaded && isStaffMember);
  
  const { data: services } = useQueryMesh<any>('managed_content', [
    where('category', '==', 'SERVICE'),
    where('status', '==', 'published')
  ]);
  const { data: packages } = useQueryMesh<any>('managed_content', [
    where('category', '==', 'PACKAGES'),
    where('status', '==', 'published')
  ]);

  const { data: catNodes, loading: loadingCats } = useQueryMesh<any>('managed_content', [where('category', '==', 'FINANCE_CATEGORY'), where('status', '==', 'published')], 100, permissionsLoaded);
  
  const FINANCE_CATEGORIES = useMemo(() => {
    if (catNodes.length > 0) return catNodes.map(n => n.title).sort();
    return FALLBACK_BUDGET_CATEGORIES;
  }, [catNodes]);

  const isLoading = userLoading || !permissionsLoaded || !profile || loadingIncome || loadingExpenses || loadingInvoices || loadingProjects || loadingCats;

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center p-24 gap-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">Synchronizing Financial Registry...</p>
      </div>
    );
  }

  if (isClient) {
    return (
      <ClientBillingPortal 
        invoices={invoicesData} 
        income={incomeData}
        projects={projectsData}
      />
    );
  }

  return (
    <FinanceOverview 
      income={incomeData} 
      expenses={expensesData} 
      invoices={invoicesData} 
      projects={projectsData} 
      clients={clients} 
      services={services} 
      packages={packages} 
      bookings={bookings}
      user={user} 
      hasPermission={hasPermission} 
      financeCategories={FINANCE_CATEGORIES}
    />
  );
}

// --- CLIENT BILLING PORTAL (LOCAL SUB-COMPONENT) ---
function ClientBillingPortal({ invoices, income, projects }: { invoices: any[], income: any[], projects: any[] }) {
  const [activeTab, setActiveTab] = useState('pending');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedReceipt, setSelectedReceipt] = useState<any>(null);
  const receiptPrintRef = useRef<HTMLDivElement>(null);

  const stats = useMemo(() => {
    const pending = invoices.filter(i => ['SENT', 'VIEWED', 'PARTIALLY_PAID', 'OVERDUE'].includes(i.status));
    const paid = invoices.filter(i => i.status === 'PAID');
    return { 
      totalPending: pending.reduce((acc, curr) => acc + curr.balance, 0), 
      totalPaid: paid.reduce((acc, curr) => acc + curr.total, 0), 
      count: invoices.length,
      receiptCount: income.length
    };
  }, [invoices, income]);

  const filteredInvoices = useMemo(() => {
    let list = invoices;
    if (activeTab === 'pending') list = list.filter(i => ['SENT', 'VIEWED', 'PARTIALLY_PAID', 'OVERDUE'].includes(i.status));
    if (searchQuery) list = list.filter(i => i.displayId?.toLowerCase().includes(searchQuery.toLowerCase()));
    return list;
  }, [invoices, activeTab, searchQuery]);

  const filteredReceipts = useMemo(() => {
    if (searchQuery) {
      return income.filter(r => r.displayId?.toLowerCase().includes(searchQuery.toLowerCase()) || r.category?.toLowerCase().includes(searchQuery.toLowerCase()));
    }
    return income;
  }, [income, searchQuery]);

  const handlePrintReceipt = () => window.print();

  return (
    <div className="space-y-8 md:space-y-12 pb-24">
      <div className="space-y-2">
        <h1 className="text-4xl md:text-5xl font-black tracking-tighter text-gradient leading-[0.9]">Billing & Invoices</h1>
        <p className="text-muted-foreground text-sm md:text-lg font-medium max-w-xl">View and pay your invoices and download official receipts.</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <Card className="border-none glass-card p-6 md:p-8 bg-destructive/5 border-destructive/10 shadow-2xl">
          <AlertCircle className="w-8 h-8 mb-4 md:mb-6 text-destructive" />
          <p className="text-3xl md:text-4xl font-black tracking-tighter text-destructive leading-none">${stats.totalPending.toLocaleString()}</p>
          <p className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Balance Due</p>
        </Card>
        <Card className="border-none glass-card p-6 md:p-8 bg-green-500/5 border-green-500/10 shadow-2xl">
          <ShieldCheck className="w-8 h-8 mb-4 md:mb-6 text-green-500" />
          <p className="text-3xl md:text-4xl font-black tracking-tighter text-green-600 leading-none">${stats.totalPaid.toLocaleString()}</p>
          <p className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Total Paid</p>
        </Card>
        <Card className="border-none glass-card p-6 md:p-8 shadow-2xl">
           <Clock className="w-8 h-8 mb-4 md:mb-6 text-primary" />
           <p className="text-3xl md:text-4xl font-black tracking-tighter leading-none">{stats.count}</p>
           <p className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Total Invoices</p>
        </Card>
        <Card className="border-none glass-card p-6 md:p-8 shadow-2xl">
           <Receipt className="w-8 h-8 mb-4 md:mb-6 text-accent" />
           <p className="text-3xl md:text-4xl font-black tracking-tighter leading-none">{stats.receiptCount}</p>
           <p className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Receipts Generated</p>
        </Card>
      </div>
      <Tabs defaultValue="pending" className="space-y-6 md:space-y-8" onValueChange={setActiveTab}>
        <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
           <TabsList className="bg-secondary/30 p-1.5 rounded-2xl border border-border/50 h-auto">
             <TabsTrigger value="pending" className="px-8 py-3 rounded-xl font-bold">Unpaid Invoices</TabsTrigger>
             <TabsTrigger value="paid" className="px-8 py-3 rounded-xl font-bold">Official Receipts</TabsTrigger>
           </TabsList>
           <div className="relative w-full lg:max-w-xl"><Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" /><Input placeholder="Search records..." className="pl-12 h-11 rounded-xl bg-background/50 border-border/50" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} /></div>
        </div>
        
        <TabsContent value="pending" className="animate-fade-in-up">
           {filteredInvoices.length === 0 ? <EmptyState icon={Receipt} title="No invoices found" description="You have no unpaid invoices resolved in the current registry." /> : (
             <Card className="border-none glass-card overflow-hidden">
               <Table>
                 <TableHeader>
                   <TableRow>
                     <TableHead>Invoice ID</TableHead>
                     <TableHead>Amount</TableHead>
                     <TableHead>Due Date</TableHead>
                     <TableHead>Status</TableHead>
                     <TableHead className="text-right">Actions</TableHead>
                   </TableRow>
                 </TableHeader>
                 <TableBody>
                   {filteredInvoices.map((inv: any) => (
                     <TableRow key={inv.id}>
                       <TableCell>
                         <div className="flex items-center gap-4">
                           <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center border border-primary/20 transition-transform group-hover:scale-110">
                             <FileText className="w-5 h-5 text-primary" />
                           </div>
                           <div>
                             <p className="font-black text-sm">Invoice</p>
                             <p className="text-[9px] font-mono text-primary opacity-60 uppercase tracking-widest mt-0.5">{inv.displayId}</p>
                           </div>
                         </div>
                       </TableCell>
                       <TableCell>
                         <p className="font-black text-sm text-foreground">{inv.currency} {inv.total.toLocaleString()}</p>
                         {inv.balance > 0 && <p className="text-[9px] font-black text-destructive uppercase mt-0.5">Due: {inv.currency} {inv.balance.toLocaleString()}</p>}
                       </TableCell>
                       <TableCell className="text-xs uppercase font-black text-muted-foreground">{format(new Date(inv.dueDate), 'MMM dd, yyyy')}</TableCell>
                       <TableCell><StatusIndicator status={inv.status === 'PAID' ? 'success' : inv.status === 'OVERDUE' ? 'error' : 'warning'} label={inv.status} /></TableCell>
                       <TableCell className="text-right">
                         <Link href={`/dashboard/finances/invoices/${inv.id}`}>
                           <Button variant="default" size="sm" className="h-9 gap-2 text-[9px] font-black uppercase tracking-widest shadow-xl rounded-xl">
                             Pay Balance
                           </Button>
                         </Link>
                       </TableCell>
                     </TableRow>
                   ))}
                 </TableBody>
               </Table>
             </Card>
           )}
        </TabsContent>

        <TabsContent value="paid" className="animate-fade-in-up">
           {filteredReceipts.length === 0 ? <EmptyState icon={CheckCircle2} title="No receipts detected" description="Individual payment receipts will appear here after capital stabilization." /> : (
             <Card className="border-none glass-card overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Receipt Node</TableHead>
                      <TableHead>Linked Item</TableHead>
                      <TableHead>Payment Method</TableHead>
                      <TableHead>Amount Settled</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredReceipts.map((receipt: any) => (
                      <TableRow key={receipt.id}>
                        <TableCell>
                           <div className="flex items-center gap-4">
                              <div className="w-10 h-10 bg-green-50/10 rounded-xl flex items-center justify-center border border-green-500/20 text-green-600">
                                 <Receipt className="w-5 h-5" />
                              </div>
                              <div>
                                 <p className="font-black text-sm">{receipt.displayId}</p>
                                 <p className="text-[9px] font-bold text-muted-foreground uppercase">{format(receipt.createdAt.toDate(), 'MMM dd, yyyy')}</p>
                              </div>
                           </div>
                        </TableCell>
                        <TableCell>
                           <div className="flex flex-col gap-1">
                              {receipt.invoiceId && <Badge variant="outline" className="text-[8px] w-fit">INV: {invoices.find(i => i.id === receipt.invoiceId)?.displayId || 'Registry'}</Badge>}
                              {receipt.projectId && <Badge variant="outline" className="text-[8px] w-fit">PRJ: {projects.find(p => p.id === receipt.projectId)?.title || 'Mission'}</Badge>}
                           </div>
                        </TableCell>
                        <TableCell>
                           <Badge variant="secondary" className="text-[8px] font-black uppercase tracking-widest">{receipt.paymentMethod}</Badge>
                        </TableCell>
                        <TableCell className="font-black text-lg text-green-600">${receipt.amount?.toLocaleString()}</TableCell>
                        <TableCell className="text-right">
                           <Button variant="ghost" size="sm" onClick={() => setSelectedReceipt(receipt)} className="gap-2 text-[9px] font-black uppercase tracking-widest hover:bg-primary hover:text-white rounded-xl h-9 px-4">
                              <Eye className="w-3.5 h-3.5" /> View Receipt
                           </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
             </Card>
           )}
        </TabsContent>
      </Tabs>

      {/* --- OFFICIAL RECEIPT DIALOG (FOR CLIENT) --- */}
      <Dialog open={!!selectedReceipt} onOpenChange={(open) => !open && setSelectedReceipt(null)}>
        <DialogContent className="glass-card border-none max-w-2xl rounded-[2.5rem] p-0 overflow-hidden shadow-[0_50px_100px_rgba(0,0,0,0.4)]">
          <div className="flex-1 overflow-y-auto max-h-[85vh] custom-scrollbar" ref={receiptPrintRef}>
            {selectedReceipt && (
              <div className="p-10 md:p-16 space-y-12 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 print:p-0 print:m-0">
                <div className="flex justify-between items-start">
                   <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center">
                         <Cpu className="text-white w-6 h-6" />
                      </div>
                      <div>
                         <p className="font-black text-lg tracking-tight uppercase leading-none">APN WebWorks</p>
                         <p className="text-[8px] font-black uppercase text-primary tracking-widest mt-1">Settlement Registry Node</p>
                      </div>
                   </div>
                   <div className="text-right">
                      <h2 className="text-4xl font-black tracking-tighter opacity-10 uppercase leading-none mb-2">RECEIPT</h2>
                      <p className="text-[10px] font-black uppercase text-primary">Receipt Number</p>
                      <p className="font-bold font-mono text-sm">{selectedReceipt.displayId}</p>
                   </div>
                </div>

                <div className="grid grid-cols-2 gap-12 py-8 border-y border-slate-100 dark:border-slate-800">
                   <div className="space-y-3">
                      <p className="text-[9px] font-black uppercase tracking-widest opacity-40">Client Entity</p>
                      <p className="font-black text-lg leading-tight">{invoices.find(i => i.id === selectedReceipt.invoiceId)?.clientName || 'Partner Entity'}</p>
                      <p className="text-xs font-medium opacity-60">Verified Identity Node</p>
                   </div>
                   <div className="space-y-3 text-right">
                      <p className="text-[9px] font-black uppercase tracking-widest opacity-40">Verification</p>
                      <p className="text-xs font-bold">Date: {format(selectedReceipt.createdAt.toDate(), 'MMMM dd, yyyy')}</p>
                      <p className="text-xs font-bold uppercase">Method: {selectedReceipt.paymentMethod}</p>
                   </div>
                </div>

                <div className="space-y-6">
                   <h3 className="text-sm font-black uppercase tracking-widest text-primary border-b border-slate-100 dark:border-slate-800 pb-2">Settlement Detail</h3>
                   <div className="flex justify-between items-center p-8 bg-slate-50 dark:bg-slate-900 rounded-[2rem]">
                      <div>
                        <p className="font-bold text-sm">Payment Verification: {selectedReceipt.category}</p>
                        <p className="text-[10px] font-medium opacity-60 mt-1">Transaction Ref: {selectedReceipt.transactionRef?.slice(0, 16)}...</p>
                      </div>
                      <div className="text-right">
                        <p className="text-3xl font-black tracking-tighter">${selectedReceipt.amount.toLocaleString()}</p>
                        <p className="text-[9px] font-black uppercase text-green-600 tracking-widest">Amount Verified</p>
                      </div>
                   </div>
                </div>

                <div className="space-y-8 pt-8 text-center border-t border-slate-100 dark:border-slate-800 opacity-40">
                  <div className="flex items-center justify-center gap-3">
                    <ShieldCheck className="w-5 h-5 text-primary" />
                    <p className="text-[9px] font-black uppercase tracking-[0.3em]">Authentic Registry Entry • APN Business OS</p>
                  </div>
                  <LegalLinks variant="horizontal" className="justify-center" />
                </div>
              </div>
            )}
          </div>
          <DialogFooter className="p-8 bg-secondary/10 border-t border-border/30 gap-3">
             <Button variant="ghost" onClick={() => setSelectedReceipt(null)} className="rounded-xl font-black text-[10px] uppercase tracking-widest h-12">Close Viewport</Button>
             <Button onClick={handlePrintReceipt} className="rounded-xl gap-2 font-black text-[10px] uppercase tracking-widest h-12 shadow-2xl bg-primary text-white">
                <Printer className="w-4 h-4" /> Print PDF
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function FinanceHubContent() {
  const { hasPermission, profile, isLoaded: permissionsLoaded } = usePermissions();
  const { user, loading: userLoading } = useUser();
  
  const isClient = profile?.roles?.includes('CLIENT');
  const isStaffMember = permissionsLoaded && profile?.roles?.some((r: string) => r !== 'CLIENT');
  const isExecutive = permissionsLoaded && (hasPermission(APN_PERMISSIONS.REPORTS_READ) || hasPermission(APN_PERMISSIONS.FINANCE_READ));

  // --- IDENTITY ISOLATION MESH ---
  const incomeConstraints = useMemo(() => {
    if (!permissionsLoaded || !user) return [where('isDeleted', '==', true)];
    if (isClient) return [where('clientId', '==', user.uid)];
    return [];
  }, [isClient, user?.uid, permissionsLoaded]);

  const expenseConstraints = useMemo(() => {
    if (!permissionsLoaded || !user || !isStaffMember) return [where('isDeleted', '==', true)];
    return [];
  }, [isStaffMember, user?.uid, permissionsLoaded]);

  const invoiceConstraints = useMemo(() => {
    if (!permissionsLoaded || !user) return [where('isDeleted', '==', true)];
    if (isClient) return [where('clientId', '==', user.uid)];
    return [];
  }, [isClient, user?.uid, permissionsLoaded]);

  const projectConstraints = useMemo(() => {
    if (!permissionsLoaded || !user) return [where('isDeleted', '==', true)];
    if (isClient) return [where('clientId', '==', user.uid)];
    return [];
  }, [isClient, user?.uid, permissionsLoaded]);

  // Unified Registry Hub Synchronizers
  const { data: income, loading: loadingIncome } = useQueryMesh<any>('income', incomeConstraints);
  const { data: expenses, loading: loadingExpenses } = useQueryMesh<any>('expenses', expenseConstraints);
  const { data: invoices, loading: loadingInvoices } = useQueryMesh<any>('invoices', invoiceConstraints);
  const { data: projects, loading: loadingProjects } = useQueryMesh<any>('projects', projectConstraints);
  
  // Auxiliary Metadata (One-time fetches for dropdowns)
  const { data: clients } = useFetchMesh<any>('clients', [], 100, permissionsLoaded && isStaffMember);
  const { data: bookings } = useFetchMesh<any>('bookings', [], 100, permissionsLoaded && isStaffMember);
  
  const { data: services } = useQueryMesh<any>('managed_content', [
    where('category', '==', 'SERVICE'),
    where('status', '==', 'published')
  ]);
  const { data: packages } = useQueryMesh<any>('managed_content', [
    where('category', '==', 'PACKAGES'),
    where('status', '==', 'published')
  ]);

  const { data: catNodes, loading: loadingCats } = useQueryMesh<any>('managed_content', [where('category', '==', 'FINANCE_CATEGORY'), where('status', '==', 'published')], 100, permissionsLoaded);
  
  const FINANCE_CATEGORIES = useMemo(() => {
    if (catNodes.length > 0) return catNodes.map(n => n.title).sort();
    return FALLBACK_BUDGET_CATEGORIES;
  }, [catNodes]);

  const isLoading = userLoading || !permissionsLoaded || !profile || loadingIncome || loadingExpenses || loadingInvoices || loadingProjects || loadingCats;

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center p-24 gap-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">Synchronizing Financial Registry...</p>
      </div>
    );
  }

  if (isClient) {
    return (
      <ClientBillingPortal 
        invoices={invoices} 
        income={income}
        projects={projects}
      />
    );
  }

  return (
    <FinanceOverview 
      income={income} 
      expenses={expenses} 
      invoices={invoices} 
      projects={projects} 
      clients={clients} 
      services={services} 
      packages={packages} 
      bookings={bookings}
      user={user} 
      hasPermission={hasPermission} 
      financeCategories={FINANCE_CATEGORIES}
    />
  );
}

export function FinanceHub() {
  return (
    <Suspense fallback={<div className="flex justify-center p-24"><Loader2 className="animate-spin text-primary" /></div>}>
      <FinanceHubContent />
    </Suspense>
  );
}
