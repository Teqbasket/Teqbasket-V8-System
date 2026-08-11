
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
  Send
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
  const { data: project } = useDocMesh<any>('projects', invoice?.projectId || '');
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

  return (
    <div className="space-y-12 pb-32">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 print:hidden">
        <div className="space-y-2">
          <button onClick={() => router.back()} className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground"><ArrowLeft className="w-4 h-4" /> Back</button>
          <h1 className="text-4xl font-black tracking-tighter text-gradient">Invoice Node {invoice.displayId}</h1>
        </div>
        <div className="flex gap-4">
          <Button variant="outline" onClick={handlePrint} className="rounded-2xl gap-2 h-12">
            <Printer className="w-4 h-4" /> Print Document
          </Button>
          <Button className="rounded-2xl gap-2 h-12 shadow-2xl">
            <Mail className="w-4 h-4" /> Dispatch to Client
          </Button>
        </div>
      </div>

      <div className="max-w-[1000px] mx-auto" ref={printRef}>
        <Card className="border-none glass-card rounded-[3rem] overflow-hidden">
          <CardContent className="p-12 md:p-20 space-y-16">
            <div className="flex flex-col md:flex-row justify-between items-start gap-12">
               <div className="space-y-6">
                 <div className="flex items-center gap-4">
                   <div className="w-14 h-14 bg-primary rounded-2xl flex items-center justify-center shadow-2xl">
                     <Cpu className="text-primary-foreground w-8 h-8" />
                   </div>
                   <div className="flex flex-col">
                     <span className="font-black text-2xl tracking-tighter">APN WebWorks</span>
                     <span className="text-[10px] font-black text-primary uppercase tracking-[0.4em]">Global Business OS</span>
                   </div>
                 </div>
               </div>
               <div className="text-right">
                 <h2 className="text-6xl font-black tracking-tighter text-muted-foreground/10 uppercase">{invoice.status === 'PAID' ? 'RECEIPT' : 'INVOICE'}</h2>
                 <p className="text-2xl font-black mt-4">{invoice.displayId}</p>
               </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-16 border-y border-border/30 py-12">
               <div className="space-y-4">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-primary">Target Entity</h4>
                  <p className="text-2xl font-black">{client.company}</p>
                  <p className="text-sm font-medium text-muted-foreground">{client.email}</p>
               </div>
               <div className="space-y-4">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-primary">Status Mesh</h4>
                  <StatusIndicator status={invoice.status === 'PAID' ? 'success' : 'warning'} label={invoice.status} />
                  {invoice.status !== 'PAID' && (
                    <Button onClick={handlePay} disabled={isPaying} className="w-full h-14 rounded-2xl mt-4 shadow-xl">
                       {isPaying ? <Loader2 className="animate-spin" /> : <CreditCard className="w-5 h-5 mr-2" />}
                       Initialize Secure Payment
                    </Button>
                  )}
               </div>
            </div>

            <div className="space-y-6">
               <div className="grid grid-cols-12 px-6 text-[10px] font-black uppercase text-muted-foreground">
                  <div className="col-span-8">Description</div>
                  <div className="col-span-4 text-right">Total</div>
               </div>
               {invoice.lineItems?.map((item: any, i: number) => (
                 <div key={i} className="grid grid-cols-12 p-6 bg-secondary/5 rounded-2xl">
                    <div className="col-span-8 font-bold text-sm">{item.description}</div>
                    <div className="col-span-4 text-right font-black">${item.total.toLocaleString()}</div>
                 </div>
               ))}
            </div>

            <div className="flex justify-end pt-12">
               <div className="w-full md:w-80 p-8 bg-secondary/10 rounded-[2.5rem] space-y-4">
                  <div className="flex justify-between items-end">
                     <span className="text-[10px] font-black uppercase text-primary">Total Value</span>
                     <span className="text-3xl font-black">${invoice.total.toLocaleString()}</span>
                  </div>
               </div>
            </div>
          </CardContent>
        </Card>

        {/* Communication Ledger */}
        {emails.length > 0 && (
          <div className="mt-12 space-y-6 print:hidden">
             <h3 className="text-xl font-black tracking-tight flex items-center gap-3 ml-4">
               <History className="w-5 h-5 text-primary" /> Capital Communication Ledger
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
                     <Badge variant="outline" className="text-[8px]">{msg.displayId}</Badge>
                  </Card>
                ))}
             </div>
          </div>
        )}
      </div>
    </div>
  );
}
