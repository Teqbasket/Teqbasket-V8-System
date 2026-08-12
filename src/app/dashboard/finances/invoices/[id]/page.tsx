'use client';

import React, { useRef, useState } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { 
  ArrowLeft, 
  Download, 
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
  History,
  Inbox,
  Send,
  FileCheck
} from 'lucide-react';
import { useDocMesh, useQueryMesh } from '@/hooks/use-db-client';
import { where } from 'firebase/firestore';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { initializeInvoicePayment } from '@/app/actions/finance';
import { useToast } from '@/hooks/use-toast';
import type { EmailMessage } from '@/types/domain';

export default function InvoiceDocument() {
  const { id } = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const printRef = useRef<HTMLDivElement>(null);
  const [isPaying, setIsPaying] = useState(false);
  
  const { data: invoice, loading: invoiceLoading } = useDocMesh<any>('invoices', id as string);
  const { data: client, loading: clientLoading } = useDocMesh<any>('clients', invoice?.clientId || '');
  const { data: projects } = useQueryMesh<any>('projects');
  const project = projects.find((p: any) => p.id === invoice?.projectId);
  const { data: emails } = useQueryMesh<EmailMessage>('emails', [where('invoiceId', '==', id)]);

  const handlePrint = () => window.print();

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

  if (invoiceLoading || clientLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Synchronizing Capital Node...</p>
      </div>
    );
  }

  if (!invoice || !client) {
    return (
      <div className="p-24 text-center glass-card border-dashed border-2 border-border/30 rounded-[2.5rem]">
        <p className="text-sm font-black uppercase tracking-widest text-muted-foreground">Invoice Node Not Found</p>
        <Button onClick={() => router.push('/dashboard/finances')} className="mt-8">Return to Ledger</Button>
      </div>
    );
  }

  const isPaid = invoice.status === 'PAID';

  return (
    <div className="space-y-12 pb-32">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 print:hidden">
        <div className="space-y-2">
          <button onClick={() => router.back()} className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground group">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back to Dashboard
          </button>
          <div className="flex items-center gap-4">
            <h1 className="text-4xl font-black tracking-tighter text-gradient leading-none">
              {isPaid ? 'Payment Receipt' : 'Invoice Node'}
            </h1>
            <Badge variant="outline" className="font-mono text-[10px] opacity-60 uppercase">{invoice.displayId}</Badge>
          </div>
        </div>
        <div className="flex gap-4">
          <Button variant="outline" onClick={handlePrint} className="rounded-2xl gap-2 h-12 font-black uppercase text-[10px] tracking-widest">
            <Printer className="w-4 h-4" /> Print Artifact
          </Button>
          {!isPaid && (
            <Button onClick={handlePay} disabled={isPaying} className="rounded-2xl gap-2 h-12 shadow-2xl px-10 font-black uppercase text-[10px] tracking-widest">
              {isPaying ? <Loader2 className="animate-spin w-4 h-4" /> : <CreditCard className="w-4 h-4" />}
              Initialize Payment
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
                    <StatusIndicator status={isPaid ? 'success' : invoice.status === 'OVERDUE' ? 'error' : 'warning'} label={invoice.status} />
                    <div className="text-right">
                       <p className="text-[9px] font-black uppercase opacity-40">Due Date</p>
                       <p className="font-bold text-sm">{format(new Date(invoice.dueDate), 'MMM dd, yyyy')}</p>
                    </div>
                  </div>
                  {isPaid && (
                    <div className="flex items-center gap-3 p-4 bg-primary/5 border border-primary/20 rounded-2xl">
                       <ShieldCheck className="w-5 h-5 text-primary" />
                       <p className="text-[10px] font-black uppercase tracking-widest text-primary">Stripe Verified Handshake</p>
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
                      <div className="col-span-3 text-right font-black text-sm">${item.total.toLocaleString()}</div>
                   </div>
                 ))}
               </div>
            </div>

            <div className="flex flex-col md:flex-row justify-between gap-12 pt-12">
               <div className="flex-1 space-y-4">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-primary">Registry Notes</h4>
                  <p className="text-xs font-medium text-muted-foreground leading-relaxed max-w-md">
                    {invoice.notes || "Standard APN WebWorks service terms applied. Capital stabilization required for production node maintenance."}
                  </p>
               </div>
               <div className="w-full md:w-96 p-10 bg-secondary/10 rounded-[2.5rem] space-y-6 border border-border/50">
                  <div className="space-y-3">
                    <div className="flex justify-between items-center text-xs font-bold opacity-60 uppercase tracking-widest">
                       <span>Subtotal</span>
                       <span>${invoice.amount.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center text-xs font-bold opacity-60 uppercase tracking-widest">
                       <span>Tax ({invoice.taxRate}%)</span>
                       <span>${invoice.tax.toLocaleString()}</span>
                    </div>
                    <div className="h-[1px] w-full bg-border/50" />
                    <div className="flex justify-between items-end">
                       <span className="text-[11px] font-black uppercase tracking-widest text-primary">Net Total</span>
                       <span className="text-4xl font-black tracking-tighter">${invoice.total.toLocaleString()}</span>
                    </div>
                  </div>
                  
                  {isPaid ? (
                    <div className="flex items-center gap-3 pt-6 border-t border-border/20 justify-center">
                       <CheckCircle2 className="w-5 h-5 text-green-500" />
                       <span className="text-[11px] font-black uppercase tracking-widest text-green-600">Balance Settled</span>
                    </div>
                  ) : (
                    <div className="flex justify-between items-center pt-6 border-t border-border/20">
                       <span className="text-[10px] font-black uppercase opacity-60">Outstanding</span>
                       <span className="text-lg font-black text-destructive">${invoice.balance.toLocaleString()}</span>
                    </div>
                  )}
               </div>
            </div>

            {/* Document Footer Registry */}
            <div className="pt-20 text-center space-y-4 opacity-40">
              <p className="text-[8px] font-black uppercase tracking-[0.5em]">
                APN-INV-INST-VERIFIED • REGISTRY NODE 01 • GLOBAL BUSINESS OS
              </p>
              <div className="flex items-center justify-center gap-6">
                <div className="h-[1px] w-20 bg-border" />
                <FileCheck className="w-4 h-4" />
                <div className="h-[1px] w-20 bg-border" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Communication Ledger */}
        {emails.length > 0 && (
          <div className="mt-12 space-y-6 print:hidden animate-fade-in-up">
             <h3 className="text-xl font-black tracking-tight flex items-center gap-3 ml-4">
               <History className="w-5 h-5 text-primary" /> Audit Communication Ledger
             </h3>
             <div className="space-y-3">
                {emails.map(msg => (
                  <Card key={msg.id} className="border-none glass-card p-6 flex items-center justify-between group hover:bg-primary/5 transition-all">
                     <div className="flex items-center gap-6">
                        <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", msg.folder === 'INBOX' ? "bg-accent/10 text-accent" : "bg-primary/10 text-primary")}>
                           {msg.folder === 'INBOX' ? <Inbox className="w-5 h-5" /> : <Send className="w-5 h-5" />}
                        </div>
                        <div>
                           <p className="font-bold text-sm">{msg.subject}</p>
                           <p className="text-[10px] font-black uppercase text-muted-foreground">{format(msg.timestamp?.toDate() || new Date(), 'MMM dd, yyyy HH:mm')}</p>
                        </div>
                     </div>
                     <Badge variant="outline" className="text-[8px] font-mono">{msg.displayId}</Badge>
                  </Card>
                ))}
             </div>
          </div>
        )}
      </div>
    </div>
  );
}
