
'use client';

import React, { useRef, useState, useMemo, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  Printer, 
  Mail, 
  CreditCard, 
  Cpu, 
  Loader2, 
  ShieldCheck,
  CheckCircle2,
  Clock,
  ExternalLink,
  ChevronRight,
  AlertCircle,
  Briefcase,
  History as HistoryIcon,
  User,
  FileEdit,
  X,
  PlusCircle,
  Save,
  Trash2,
  FileCheck,
  Send,
  Mailbox,
  SendHorizontal,
  ShieldAlert,
  Inbox,
  FileSearch,
  Zap,
  Lock,
  Banknote,
  TrendingUp,
  CreditCard as PaymentIcon,
  Download,
  Receipt,
  Info
} from 'lucide-react';
import { useDocMesh, useQueryMesh } from '@/hooks/use-db-client';
import { where, orderBy } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { initializeInvoicePayment, sendInvoiceToClient, updateInvoiceNode, confirmManualInvoicePayment } from '@/app/actions/finance';
import { useToast } from '@/hooks/use-toast';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { LegalLinks } from '@/components/shared/legal-links';
import type { EmailMessage, Invoice, InvoiceStatus } from '@/types/domain';

/**
 * APN Invoice Document Viewport - STABILIZED v10.2
 * Corrected invalid FileCheck reference to ShieldCheck.
 */

const CURRENCIES = [
  { code: 'USD', label: 'US Dollar ($)' },
  { code: 'CAD', label: 'CA Dollar ($)' },
  { code: 'EUR', label: 'Euro (€)' },
  { code: 'GBP', label: 'Pound Sterling (£)' },
];

export default function InvoiceDocument() {
  const { id } = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const { profile, hasPermission, isLoaded: permissionsLoaded } = usePermissions();
  const printRef = useRef<HTMLDivElement>(null);
  const receiptPrintRef = useRef<HTMLDivElement>(null);
  
  const [isPaying, setIsPaying] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isSettleDialogOpen, setIsSettleDialogOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<any>(null);
  const [settleReason, setSettleReason] = useState('');
  
  const { data: invoice, loading: invoiceLoading } = useDocMesh<Invoice>('invoices', id as string);
  const { data: client, loading: clientLoading } = useDocMesh<any>('clients', invoice?.clientId || '');

  const isStaffMember = profile?.roles?.some((r: string) => r !== 'CLIENT');

  // --- IDENTITY ISOLATION MESH ---
  const projectConstraints = useMemo(() => {
    if (!profile) return [where('isDeleted', '==', true)];
    return isStaffMember ? [] : [where('clientId', '==', profile.uid)];
  }, [profile, isStaffMember]);

  const { data: projects, loading: loadingProjects } = useQueryMesh<any>('projects', projectConstraints, 100, permissionsLoaded);
  
  const project = useMemo(() => 
    projects.find((p: any) => p.id === invoice?.projectId),
    [projects, invoice?.projectId]
  );
  
  const { data: payments, loading: loadingPayments } = useQueryMesh<any>('income', [
    where('invoiceId', '==', id),
    orderBy('createdAt', 'desc')
  ], 50, permissionsLoaded);

  const [editForm, setEditForm] = useState<any>(null);

  const handlePrint = () => window.print();
  const handlePrintReceipt = () => window.print();

  const handlePay = async () => {
    setIsPaying(true);
    try {
      const result = await initializeInvoicePayment(id as string);
      if (result.success && result.url) {
        window.location.href = result.url;
      } else {
        toast({ variant: "destructive", title: "Handshake Failed", description: result.error });
      }
    } finally {
      setIsPaying(false);
    }
  };

  const handleDispatch = async () => {
    setIsSending(true);
    try {
      const result = await sendInvoiceToClient(id as string);
      if (result.success) {
        toast({ title: "Document Propagated", description: "Identity node has been notified." });
      } else {
        toast({ variant: "destructive", title: "Dispatch Failed", description: result.error });
      }
    } finally {
      setIsSending(false);
    }
  };

  const handleManualSettle = async () => {
    if (!id || !settleReason) return;
    setIsProcessing(true);
    try {
      const res = await confirmManualInvoicePayment(id as string, settleReason);
      if (res.success) {
        toast({ title: "Invoice Settled", description: "Registry stabilized and payment verified." });
        setIsSettleDialogOpen(false);
      } else {
        toast({ variant: "destructive", title: "Settlement Refused", description: res.error });
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleOpenEdit = () => {
    if (!invoice) return;
    setEditForm({
      issueDate: invoice.issueDate || format(new Date(), 'yyyy-MM-dd'),
      dueDate: invoice.dueDate,
      servicePeriodStart: invoice.servicePeriodStart || '',
      servicePeriodEnd: invoice.servicePeriodEnd || '',
      currency: invoice.currency || 'USD',
      discount: invoice.discount?.toString() || '0',
      taxRate: invoice.taxRate?.toString() || '0',
      status: invoice.status,
      notes: invoice.notes || '',
      terms: invoice.terms || '',
      lineItems: [...(invoice.lineItems || [])]
    });
    setIsEditing(true);
  };

  const handleUpdate = async () => {
    setIsProcessing(true);
    try {
      const subtotal = editForm.lineItems.reduce((acc: number, curr: any) => acc + (parseFloat(curr.unitPrice) * curr.quantity), 0);
      const res = await updateInvoiceNode(id as string, {
        ...editForm,
        amount: subtotal
      });
      if (res.success) {
        toast({ title: "Registry Synchronized", description: "Invoice parameters stabilized." });
        setIsEditing(false);
      } else {
        toast({ variant: "destructive", title: "Update Failed", description: res.error });
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const updateLineItem = (idx: number, field: string, val: string) => {
    const items = [...editForm.lineItems];
    (items[idx] as any)[field] = val;
    setEditForm({ ...editForm, lineItems: items });
  };

  if (invoiceLoading || clientLoading || loadingProjects) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Synchronizing Capital Node...</p>
      </div>
    );
  }

  const resolveDate = (val: any) => {
    if (!val) return null;
    if (typeof val.toDate === 'function') return val.toDate();
    if (val instanceof Date) return val;
    if (val && typeof val === 'object' && val._seconds !== undefined) {
      return new Date(val._seconds * 1000 + (val._nanoseconds || 0) / 1000000);
    }
    const d = new Date(val);
    return isNaN(d.getTime()) ? null : d;
  };

  if (!invoice || !client) {
    return (
      <div className="p-24 text-center glass-card border-dashed border-2 border-border/30 rounded-[2.5rem]">
        <p className="text-sm font-black uppercase tracking-widest text-muted-foreground">Invoice Node Not Found</p>
        <Button onClick={() => router.push('/dashboard/finances')} className="mt-8">Return to Ledger</Button>
      </div>
    );
  }

  const isPaid = invoice.status === 'PAID';
  const isPartial = invoice.status === 'PARTIALLY_PAID';
  const currencySymbol = CURRENCIES.find(c => c.code === invoice.currency)?.symbol || '$';

  const statusTypeMap: Record<InvoiceStatus, any> = {
    PENDING: 'pending',
    PROCESSING: 'info',
    PAID: 'success',
    PARTIALLY_PAID: 'warning',
    FAILED: 'error',
    REFUNDED: 'warning',
    CANCELLED: 'error',
    DRAFT: 'secondary',
    SENT: 'info',
    VIEWED: 'info',
    OVERDUE: 'error',
    VOID: 'secondary'
  };

  return (
    <div className="space-y-12 pb-32">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 print:hidden">
        <div className="space-y-2">
          <button onClick={() => router.back()} className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground group">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back to Ledger
          </button>
          <div className="flex items-center gap-4">
            <h1 className="text-4xl font-black tracking-tighter text-gradient">
              {isPaid ? 'Payment Receipt' : 'Invoice Node'}
            </h1>
            <Badge variant="outline" className="font-mono text-[10px] opacity-60 uppercase">{invoice.displayId}</Badge>
            {isPaid && (invoice.stripeSessionId || invoice.manualConfirmation) && (
              <Badge variant="success" className="gap-1.5 py-1 px-3">
                 <ShieldCheck className="w-3 h-3" /> Verified Transaction
              </Badge>
            )}
          </div>
        </div>
        <div className="flex flex-wrap gap-4">
          <Button variant="outline" onClick={handlePrint} className="rounded-2xl gap-2 h-12 font-black uppercase text-[10px] tracking-widest border-border/50">
            <Printer className="w-4 h-4" /> Print Artifact
          </Button>

          {isStaffMember && (
            <>
               {!isPaid && hasPermission(APN_PERMISSIONS.FINANCE_APPROVE) && (
                 <Button onClick={() => setIsSettleDialogOpen(true)} className="rounded-2xl gap-2 h-12 shadow-2xl px-8 font-black uppercase text-[10px] tracking-widest bg-green-600 text-white">
                    <CheckCircle2 className="w-4 h-4" /> Manual Settle
                 </Button>
               )}
               <Button variant="outline" onClick={handleOpenEdit} className="rounded-2xl gap-2 h-12 font-black uppercase text-[10px] tracking-widest border-border/50">
                  <FileEdit className="w-4 h-4" /> {isPaid ? 'Edit Metadata' : 'Modify Node'}
               </Button>
               <Button onClick={handleDispatch} disabled={isSending} className="rounded-2xl gap-2 h-12 shadow-2xl px-8 font-black uppercase text-[10px] tracking-widest bg-secondary text-primary">
                  {isSending ? <Loader2 className="animate-spin w-4 h-4" /> : <Send className="w-4 h-4" />}
                  {invoice.sendHistory && invoice.sendHistory.length > 0 ? 'Resend Dispatch' : 'Propagate to Client'}
               </Button>
            </>
          )}

          {!isPaid && !isStaffMember && (
            <Button onClick={handlePay} disabled={isPaying} className="rounded-2xl gap-2 h-12 shadow-2xl px-10 font-black uppercase text-[10px] tracking-widest bg-primary text-primary-foreground">
              {isPaying ? <Loader2 className="animate-spin w-4 h-4" /> : <CreditCard className="w-4 h-4" />}
              {isPartial ? 'Pay Balance' : 'Initialize Payment'}
            </Button>
          )}
        </div>
      </div>

      <div className="max-w-[1000px] mx-auto" ref={printRef}>
        <Card className="border-none glass-card shadow-2xl rounded-[3rem] overflow-hidden print:shadow-none print:border-none print:rounded-none">
          {isPaid && (
            <div className="bg-primary h-2 w-full" />
          )}
          <CardContent className="p-12 md:p-20 space-y-16">
            <div className="flex flex-col md:flex-row justify-between items-start gap-12">
               <div className="space-y-6">
                 <div className="flex items-center gap-4">
                   <div className="w-14 h-14 bg-primary rounded-2xl flex items-center justify-center shadow-2xl shadow-primary/20">
                     <Cpu className="text-primary-foreground w-8 h-8" />
                   </div>
                   <div className="flex flex-col">
                     <span className="font-black text-2xl tracking-tighter leading-none">APN WebWorks</span>
                     <span className="text-[10px] font-black text-primary uppercase tracking-[0.4em] mt-1">Capital Mesh Node</span>
                   </div>
                 </div>
                 <div className="text-xs font-medium text-muted-foreground leading-relaxed">
                   123 Silicon Discovery Hub<br/>
                   Toronto, ON, Canada<br/>
                   billing@apnwebworks.com
                 </div>
               </div>
               <div className="text-right space-y-4">
                 <h2 className="text-6xl font-black tracking-tighter text-muted-foreground/10 uppercase select-none leading-none">
                   {isPaid ? 'RECEIPT' : 'INVOICE'}
                 </h2>
                 <div className="space-y-1">
                    <p className="text-[10px] font-black uppercase tracking-widest text-primary">Registry Token</p>
                    <p className="text-2xl font-black">{invoice.displayId}</p>
                 </div>
               </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-16 border-y border-border/30 py-12">
               <div className="space-y-4">
                  <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Engagement Entity</h4>
                  <div className="space-y-1">
                    <p className="text-2xl font-black tracking-tight">{client.company}</p>
                    <p className="text-sm font-medium text-muted-foreground">Represented by: {client.name}</p>
                    <p className="text-sm font-medium text-muted-foreground">{client.email}</p>
                  </div>
               </div>
               <div className="space-y-6">
                  <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Financial Status</h4>
                  <div className="flex items-center justify-between bg-secondary/5 p-6 rounded-3xl border border-border/50">
                    <StatusIndicator status={statusTypeMap[invoice.status]} label={invoice.status} />
                    <div className="text-right">
                       <p className="text-[9px] font-black uppercase opacity-40">Due Date</p>
                       <p className="font-bold text-sm">{format(new Date(invoice.dueDate), 'MMM dd, yyyy')}</p>
                    </div>
                  </div>
                  {(isPaid || isPartial) && (
                    <div className="flex items-center gap-3 p-4 bg-primary/5 border border-primary/20 rounded-2xl">
                       <ShieldCheck className="w-5 h-5 text-primary" />
                       <p className="text-[10px] font-black uppercase tracking-widest text-primary">Verified Handshake(s) Recorded</p>
                    </div>
                  )}
               </div>
            </div>

            <div className="space-y-6">
               <div className="grid grid-cols-12 px-6 text-[10px] font-black uppercase text-muted-foreground tracking-widest">
                  <div className="col-span-8">Technical Deliverable / Description</div>
                  <div className="col-span-1 text-center">Qty</div>
                  <div className="col-span-3 text-right">Value</div>
               </div>
               <div className="space-y-3">
                 {invoice.lineItems?.map((item: any, i: number) => (
                   <div key={i} className="grid grid-cols-12 p-6 bg-secondary/5 rounded-2xl items-center border border-transparent hover:border-border/50 transition-all">
                      <div className="col-span-8">
                        <p className="font-bold text-sm">{item.description}</p>
                        {project && <p className="text-[9px] font-black uppercase text-primary/60 mt-1">Project: {project.title}</p>}
                      </div>
                      <div className="col-span-1 text-center font-bold text-xs opacity-60">{item.quantity}</div>
                      <div className="col-span-3 text-right font-black text-sm">{currencySymbol}{item.total?.toLocaleString()}</div>
                   </div>
                 ))}
               </div>
            </div>

            <div className="flex flex-col md:flex-row justify-between gap-12 pt-12">
               <div className="flex-1 space-y-8">
                  <div className="space-y-4">
                    <h4 className="text-[10px] font-black uppercase tracking-widest text-primary">Strategic Terms</h4>
                    <p className="text-xs font-medium text-muted-foreground leading-relaxed max-w-md">
                      {invoice.terms || "Standard APN WebWorks service terms applied. Capital stabilization required for production node maintenance."}
                    </p>
                  </div>
               </div>
               <div className="w-full md:w-96 p-10 bg-secondary/10 rounded-[2.5rem] space-y-6 border border-border/50">
                  <div className="space-y-3">
                    <div className="flex justify-between items-center text-xs font-bold opacity-60 uppercase tracking-widest">
                       <span>Subtotal</span>
                       <span>{currencySymbol}{invoice.amount?.toLocaleString()}</span>
                    </div>
                    {invoice.discount > 0 && (
                      <div className="flex justify-between items-center text-xs font-bold text-destructive uppercase tracking-widest">
                         <span>Discount</span>
                         <span>-{currencySymbol}{invoice.discount?.toLocaleString()}</span>
                    </div>
                    )}
                    <div className="flex justify-between items-center text-xs font-bold opacity-60 uppercase tracking-widest">
                       <span>Tax ({invoice.taxRate}%)</span>
                       <span>{currencySymbol}{invoice.tax?.toLocaleString()}</span>
                    </div>
                    <div className="h-[1px] w-full bg-border/50" />
                    <div className="flex justify-between items-end">
                       <span className="text-[11px] font-black uppercase tracking-widest text-primary">Net Total</span>
                       <span className="text-4xl font-black tracking-tighter">{currencySymbol}{invoice.total?.toLocaleString()}</span>
                    </div>
                  </div>
                  
                  {isPaid ? (
                    <div className="flex items-center gap-3 pt-6 border-t border-border/20 justify-center">
                       <CheckCircle2 className="w-5 h-5 text-green-500" />
                       <span className="text-[11px] font-black uppercase tracking-widest text-green-600">Balance Settled</span>
                    </div>
                  ) : (
                    <div className="space-y-4 pt-6 border-t border-border/20">
                       <div className="flex justify-between items-center">
                          <span className="text-[10px] font-black uppercase opacity-60">Amount Paid</span>
                          <span className="text-sm font-bold">{currencySymbol}{invoice.amountPaid?.toLocaleString()}</span>
                       </div>
                       <div className="flex justify-between items-center">
                          <span className="text-[10px] font-black uppercase opacity-60">Outstanding</span>
                          <span className="text-lg font-black text-destructive">{currencySymbol}{invoice.balance?.toLocaleString()}</span>
                       </div>
                    </div>
                  )}
               </div>
            </div>

            {isPaid && invoice.manualConfirmation && (
              <div className="mt-8 p-6 bg-green-500/5 rounded-3xl border border-green-500/20 flex gap-4">
                 <ShieldCheck className="w-6 h-6 text-green-600" />
                 <div className="space-y-1">
                    <p className="text-[10px] font-black uppercase text-green-700 tracking-widest">Manual Confirmation Verified</p>
                    <p className="text-xs font-medium text-green-600/80">Authorized by {invoice.manualConfirmation.confirmedByEmail} on {format(resolveDate(invoice.manualConfirmation.confirmedAt)!, 'PPpp')}</p>
                    {invoice.manualConfirmation.reason && <p className="text-[9px] italic text-green-600/60 mt-1">Reason: {invoice.manualConfirmation.reason}</p>}
                 </div>
              </div>
            )}

            <div className="pt-20 text-center space-y-8 opacity-40">
              <div className="space-y-2">
                <p className="text-[8px] font-black uppercase tracking-[0.5em]">
                  APN-INV-INST-VERIFIED • REGISTRY NODE 01 • GLOBAL BUSINESS OS
                </p>
                <div className="flex items-center justify-center gap-6">
                  <div className="h-[1px] w-20 bg-border" />
                  <ShieldCheck className="w-4 h-4" />
                  <div className="h-[1px] w-20 bg-border" />
                </div>
              </div>
              
              <div className="flex justify-center pt-4 border-t border-border/10">
                <LegalLinks variant="horizontal" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Forensic Payment History Ledger */}
        <div className="mt-12 space-y-12 print:hidden animate-fade-in-up">
           <div className="space-y-6">
              <h3 className="text-xl font-black tracking-tight flex items-center gap-3 ml-4">
                <Banknote className="w-5 h-5 text-green-500" /> Payment History & Receipts
              </h3>
              <div className="space-y-3">
                 {loadingPayments ? (
                   <div className="flex justify-center p-8"><Loader2 className="animate-spin w-5 h-5 text-primary" /></div>
                 ) : payments.length === 0 ? (
                   <p className="p-10 text-center text-xs font-black uppercase text-muted-foreground border-2 border-dashed border-border/30 rounded-3xl">No capital stabilization nodes found.</p>
                 ) : (
                   payments.map((p: any) => (
                     <Card key={p.id} className="border-none glass-card p-5 flex items-center justify-between group hover:border-green-500/20 transition-all">
                        <div className="flex items-center gap-5">
                           <div className="w-10 h-10 bg-green-500/10 rounded-xl flex items-center justify-center border border-green-500/20 text-green-600">
                              <PaymentIcon className="w-5 h-5" />
                           </div>
                           <div>
                              <div className="flex items-center gap-2">
                                <p className="font-bold text-sm">Amount: {currencySymbol}{p.amount?.toLocaleString()}</p>
                                <Badge variant="outline" className="text-[7px] font-black uppercase opacity-60">Receipt: {p.displayId}</Badge>
                              </div>
                              <div className="flex items-center gap-3 text-[9px] font-black uppercase tracking-widest text-muted-foreground/60 mt-1">
                                 <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> {format(resolveDate(p.createdAt)!, 'MMM dd, yyyy HH:mm')}</span>
                                 <span className="flex items-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5" /> {p.paymentMethod}</span>
                              </div>
                           </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <Button variant="ghost" size="sm" onClick={() => setSelectedPayment(p)} className="h-9 px-4 rounded-xl gap-2 font-black uppercase text-[8px] tracking-widest hover:bg-primary hover:text-white">
                            <Receipt className="w-3 h-3" /> View Receipt
                          </Button>
                          <Badge variant="success" className="text-[7px] font-black uppercase h-5">VERIFIED</Badge>
                        </div>
                     </Card>
                   ))
                 )}
              </div>
           </div>
        </div>
      </div>

      {/* --- MANUAL SETTLE DIALOG --- */}
      <Dialog open={isSettleDialogOpen} onOpenChange={setIsSettleDialogOpen}>
        <DialogContent className="glass-card border-none max-w-xl rounded-[2.5rem] p-12 shadow-[0_50px_100px_-20px_rgba(0,0,0,0.4)]">
          <DialogHeader className="space-y-4 text-center">
             <div className="w-20 h-20 bg-green-500/10 rounded-2xl flex items-center justify-center border border-green-500/20 mx-auto">
                <ShieldCheck className="w-10 h-10 text-green-600" />
             </div>
             <DialogTitle className="text-3xl font-black tracking-tight text-center uppercase">Manual Settlement</DialogTitle>
             <DialogDescription className="text-lg font-medium text-center">Record a clinical payment confirmation for this registry node.</DialogDescription>
          </DialogHeader>

          <div className="py-8 space-y-6">
             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Confirmation Reason / Note</Label>
                <Textarea 
                  placeholder="e.g. Bank transfer verified. Order ID: 412..." 
                  value={settleReason}
                  onChange={e => setSettleReason(e.target.value)}
                  className="min-h-[120px] rounded-3xl"
                />
             </div>

             <div className="p-6 bg-primary/5 rounded-[2rem] border border-primary/20 flex gap-4">
                <Info className="w-5 h-5 text-primary shrink-0" />
                <p className="text-[10px] font-bold text-muted-foreground leading-relaxed uppercase tracking-widest">
                  Manual settlement triggers the license entitlement flow for eligible products. This action is permanently logged to your identity node.
                </p>
             </div>
          </div>

          <DialogFooter className="pt-8 border-t border-border/20 gap-3">
             <Button variant="ghost" onClick={() => setIsSettleDialogOpen(false)} disabled={isProcessing}>Abort</Button>
             <Button onClick={handleManualSettle} disabled={isProcessing || !settleReason} className="px-12 shadow-2xl h-14 rounded-2xl font-black uppercase text-xs tracking-widest bg-green-600 text-white">
                {isProcessing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <ShieldCheck className="w-4 h-4 mr-2" />}
                Confirm Settle
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Official Receipt Viewer */}
      <Dialog open={!!selectedPayment} onOpenChange={(open) => !open && setSelectedPayment(null)}>
        <DialogContent className="glass-card border-none max-w-2xl rounded-[2.5rem] p-0 overflow-hidden shadow-[0_50px_100px_rgba(0,0,0,0.4)]">
          <div className="flex-1 overflow-y-auto max-h-[85vh] custom-scrollbar" ref={receiptPrintRef}>
            {selectedPayment && (
              <div className="p-10 md:p-16 space-y-12 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 print:p-0 print:m-0">
                <div className="flex justify-between items-start">
                   <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center">
                         <Cpu className="text-white w-6 h-6" />
                      </div>
                      <div>
                         <p className="font-black text-lg tracking-tight uppercase leading-none">APN WebWorks</p>
                         <p className="text-[8px] font-black uppercase text-primary tracking-widest mt-1">Registry Settlement Node</p>
                      </div>
                   </div>
                   <div className="text-right">
                      <h2 className="text-4xl font-black tracking-tighter opacity-10 uppercase leading-none mb-2">RECEIPT</h2>
                      <p className="text-[10px] font-black uppercase text-primary">Receipt Number</p>
                      <p className="font-bold font-mono text-sm">{selectedPayment.displayId}</p>
                   </div>
                </div>

                <div className="grid grid-cols-2 gap-12 py-8 border-y border-slate-100 dark:border-slate-800">
                   <div className="space-y-3">
                      <p className="text-[9px] font-black uppercase tracking-widest opacity-40">Settlement Entity</p>
                      <p className="font-black text-lg leading-tight">{client.company}</p>
                      <p className="text-xs font-medium opacity-60">{client.email}</p>
                   </div>
                   <div className="space-y-3 text-right">
                      <p className="text-[9px] font-black uppercase tracking-widest opacity-40">Payment Metadata</p>
                      <p className="text-xs font-bold">Date: {format(resolveDate(selectedPayment.createdAt)!, 'MMMM dd, yyyy')}</p>
                      <p className="text-xs font-bold uppercase">Method: {selectedPayment.paymentMethod}</p>
                      <p className="text-[9px] font-mono opacity-40 uppercase truncate">Ref: {selectedPayment.transactionRef?.slice(0, 20)}...</p>
                   </div>
                </div>

                <div className="space-y-6">
                   <h3 className="text-sm font-black uppercase tracking-widest text-primary border-b border-slate-100 dark:border-slate-800 pb-2">Line Item Allocation</h3>
                   <div className="flex justify-between items-center p-6 bg-slate-50 dark:bg-slate-900 rounded-2xl">
                      <div>
                        <p className="font-bold text-sm">Payment against Invoice {invoice.displayId}</p>
                        <p className="text-[10px] font-medium opacity-60 mt-1">Project: {project?.title || 'General Account'}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-black tracking-tighter">{currencySymbol}{selectedPayment.amount.toLocaleString()}</p>
                        <p className="text-[9px] font-black uppercase text-green-600 tracking-widest">Amount Settled</p>
                      </div>
                   </div>
                </div>

                <div className="space-y-8 pt-8 text-center border-t border-slate-100 dark:border-slate-800 opacity-40">
                  <div className="flex items-center justify-center gap-3">
                    <ShieldCheck className="w-5 h-5 text-primary" />
                    <p className="text-[9px] font-black uppercase tracking-[0.3em]">Verified Transaction Node • APN Business OS</p>
                  </div>
                  <LegalLinks variant="horizontal" className="justify-center" />
                </div>
              </div>
            )}
          </div>
          <DialogFooter className="p-8 bg-secondary/10 border-t border-border/30 gap-3">
             <Button variant="ghost" onClick={() => setSelectedPayment(null)} className="rounded-xl font-black text-[10px] uppercase tracking-widest h-12">Close Hub</Button>
             <Button onClick={handlePrintReceipt} className="rounded-xl gap-2 font-black text-[10px] uppercase tracking-widest h-12 shadow-2xl">
                <Printer className="w-4 h-4" /> Print Receipt
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Manual Correction Dialog (Existing) */}
      <Dialog open={isEditing} onOpenChange={setIsEditing}>
        <DialogContent className="glass-card border-none max-w-4xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4">
             <DialogTitle className="text-3xl font-black tracking-tight">Registry Override</DialogTitle>
             <DialogDescription className="text-lg font-medium">Record clinical manual modifications for node {invoice.displayId}.</DialogDescription>
          </DialogHeader>

          {editForm && (
            <div className="py-6 space-y-8 max-h-[60vh] overflow-y-auto custom-scrollbar pr-4">
               <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                     <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Issue Date</Label>
                     <Input type="date" value={editForm.issueDate} onChange={e => setEditForm({...editForm, issueDate: e.target.value})} className="h-12 rounded-2xl" />
                  </div>
                  <div className="space-y-2">
                     <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Due Date</Label>
                     <Input type="date" value={editForm.dueDate} onChange={e => setEditForm({...editForm, dueDate: e.target.value})} className="h-12 rounded-2xl" />
                  </div>
                  <div className="space-y-2">
                     <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Status Protocol</Label>
                     <Select 
                      disabled={isPaid}
                      value={editForm.status} 
                      onValueChange={(v: any) => setEditForm({...editForm, status: v})}
                     >
                        <SelectTrigger className="h-12 rounded-2xl"><SelectValue /></SelectTrigger>
                        <SelectContent className="rounded-xl">
                           <SelectItem value="PENDING">PENDING</SelectItem>
                           <SelectItem value="PROCESSING">PROCESSING</SelectItem>
                           <SelectItem value="PARTIALLY_PAID">PARTIALLY PAID</SelectItem>
                           <SelectItem value="FAILED">FAILED</SelectItem>
                           <SelectItem value="REFUNDED">REFUNDED</SelectItem>
                           <SelectItem value="CANCELLED">CANCELLED</SelectItem>
                           <SelectItem value="DRAFT">DRAFT</SelectItem>
                           <SelectItem value="SENT">SENT</SelectItem>
                           <SelectItem value="VIEWED">VIEWED</SelectItem>
                           <SelectItem value="OVERDUE">OVERDUE</SelectItem>
                           <SelectItem value="VOID">VOID</SelectItem>
                        </SelectContent>
                     </Select>
                  </div>
               </div>

               <div className="grid grid-cols-2 gap-6 p-6 bg-secondary/10 rounded-[2rem] border border-border/50">
                  <div className="space-y-2">
                     <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Service Start</Label>
                     <Input type="date" value={editForm.servicePeriodStart} onChange={e => setEditForm({...editForm, servicePeriodStart: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                     <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Service End</Label>
                     <Input type="date" value={editForm.servicePeriodEnd} onChange={e => setEditForm({...editForm, servicePeriodEnd: e.target.value})} />
                  </div>
               </div>

               <div className="grid grid-cols-3 gap-6">
                  <div className="space-y-2">
                     <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Currency</Label>
                     <Select disabled={isPaid} value={editForm.currency} onValueChange={v => setEditForm({...editForm, currency: v})}>
                        <SelectTrigger className="h-12 rounded-2xl"><SelectValue /></SelectTrigger>
                        <SelectContent className="rounded-xl">
                           {CURRENCIES.map(c => <SelectItem key={c.code} value={c.code}>{c.code}</SelectItem>)}
                        </SelectContent>
                     </Select>
                  </div>
                  <div className="space-y-2">
                     <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Discount</Label>
                     <Input disabled={isPaid} type="number" value={editForm.discount} onChange={e => setEditForm({...editForm, discount: e.target.value})} className="h-12 rounded-2xl" />
                  </div>
                  <div className="space-y-2">
                     <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Tax (%)</Label>
                     <Input disabled={isPaid} type="number" value={editForm.taxRate} onChange={e => setEditForm({...editForm, taxRate: e.target.value})} className="h-12 rounded-2xl" />
                  </div>
               </div>

               <div className="space-y-6">
                  <div className="flex justify-between items-center">
                     <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary">Line Item Mesh</h4>
                     {!isPaid && (
                       <Button variant="ghost" size="sm" onClick={() => setEditForm({...editForm, lineItems: [...editForm.lineItems, { description: '', quantity: 1, unitPrice: '' }]})} className="text-[9px] font-black uppercase tracking-widest gap-2">
                          <PlusCircle className="w-3.5 h-3.5" /> Add Node
                       </Button>
                     )}
                  </div>
                  <div className="space-y-3">
                     {editForm.lineItems.map((item: any, idx: number) => (
                        <div key={idx} className="grid grid-cols-12 gap-4 items-center bg-secondary/5 p-4 rounded-2xl border border-border/50">
                           <div className="col-span-12 md:col-span-6">
                              <Input disabled={isPaid} placeholder="Description" value={item.description} onChange={e => updateLineItem(idx, 'description', e.target.value)} className="h-10 text-xs" />
                           </div>
                           <div className="col-span-5 md:col-span-2">
                              <Input disabled={isPaid} type="number" placeholder="Qty" value={item.quantity} onChange={e => updateLineItem(idx, 'quantity', e.target.value)} className="h-10 text-xs" />
                           </div>
                           <div className="col-span-5 md:col-span-3">
                              <Input disabled={isPaid} type="number" placeholder="Rate" value={item.unitPrice} onChange={e => updateLineItem(idx, 'unitPrice', e.target.value)} className="h-10 text-xs" />
                           </div>
                           <div className="col-span-2 md:col-span-1 flex justify-end">
                              <Button disabled={isPaid} variant="ghost" size="icon" onClick={() => setEditForm({...editForm, lineItems: editForm.lineItems.filter((_: any, i: number) => i !== idx)})} className="h-8 w-8 text-destructive"><X className="w-4 h-4" /></Button>
                           </div>
                        </div>
                     ))}
                  </div>
               </div>

               <div className="p-6 bg-orange-500/5 rounded-3xl border border-orange-500/20 flex gap-4">
                  <ShieldAlert className="w-6 h-6 text-orange-500 shrink-0" />
                  <p className="text-[10px] font-bold text-orange-800 dark:text-orange-200 uppercase tracking-widest leading-relaxed">
                     Zero-Trust Protocol Active. Manual status overrides and financial shifts are forensicially logged. The PAID state can only be triggered via verified settlement nodes.
                  </p>
               </div>
            </div>
          )}

          <DialogFooter className="pt-8 border-t border-border/20">
             <Button variant="ghost" onClick={() => setIsEditing(false)}>Abort</Button>
             <Button onClick={handleUpdate} disabled={isProcessing} className="px-16 shadow-2xl h-14 rounded-2xl font-black uppercase text-xs tracking-widest bg-primary">
                {isProcessing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                Stabilize Registry Node
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
