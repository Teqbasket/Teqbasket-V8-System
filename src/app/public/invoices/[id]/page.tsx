import React from 'react';
import { notFound } from 'next/navigation';
import { adminDb } from '@/core/firebase/admin';
import { 
  Printer, 
  Cpu, 
  ShieldCheck,
  CheckCircle2,
  FileCheck,
  CreditCard,
  Download,
  AlertCircle
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { LegalLinks } from '@/components/shared/legal-links';
import type { Invoice, InvoiceStatus } from '@/types/domain';

/**
 * APN Public Invoice Viewport - TOKEN SECURED v1.0
 * 
 * Clinical read-only viewport for client identity nodes.
 * Validates the high-entropy viewToken against the registry for secure discovery.
 */

interface PageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ token?: string }>;
}

async function getInvoiceData(id: string, token: string | undefined) {
  if (!id || !token || !adminDb) return null;

  try {
    const invoiceDoc = await adminDb.collection('invoices').doc(id).get();
    if (!invoiceDoc.exists) return null;

    const invoice = invoiceDoc.data() as Invoice;
    
    // SECURITY HANDSHAKE: Verify Token
    if (invoice.viewToken !== token || invoice.isDeleted) {
      console.warn(`[PUBLIC INVOICE] Token mismatch for node ${id}`);
      return null;
    }

    const clientDoc = await adminDb.collection('clients').doc(invoice.clientId).get();
    const client = clientDoc.exists ? clientDoc.data() : { company: 'Valued Partner', name: 'Identity Resolved', email: '' };

    return { invoice: { id, ...invoice }, client };
  } catch (error) {
    console.error('[PUBLIC INVOICE] Registry Resolution Error:', error);
    return null;
  }
}

export default async function PublicInvoicePage({ params, searchParams }: PageProps) {
  const { id } = await params;
  const { token } = await searchParams;

  const data = await getInvoiceData(id, token);

  if (!data) {
    notFound();
  }

  const { invoice, client } = data;
  const isPaid = invoice.status === 'PAID';
  const isPartial = invoice.status === 'PARTIALLY_PAID';

  const statusTypeMap: Record<InvoiceStatus, any> = {
    PENDING: 'pending', PROCESSING: 'info', PAID: 'success', PARTIALLY_PAID: 'warning',
    FAILED: 'error', REFUNDED: 'warning', CANCELLED: 'error', DRAFT: 'secondary',
    SENT: 'info', VIEWED: 'info', OVERDUE: 'error', VOID: 'secondary'
  };

  return (
    <div className="min-h-screen bg-background p-6 md:p-12 lg:p-24 relative overflow-hidden flex flex-col items-center">
      <div className="absolute inset-0 -z-10 liquid-mesh opacity-30" />
      
      <div className="max-w-[1000px] w-full space-y-12">
        {/* Public Command Bar */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-6 print:hidden">
           <div className="space-y-1 text-center md:text-left">
              <h1 className="text-3xl md:text-5xl font-black tracking-tighter text-gradient uppercase leading-none">
                {isPaid ? 'Payment Receipt' : 'Invoice Node'}
              </h1>
              <p className="text-muted-foreground font-black uppercase text-[10px] tracking-[0.3em]">Official Corporate Document</p>
           </div>
           <div className="flex gap-4">
              <Button variant="outline" className="rounded-2xl gap-2 font-black uppercase text-[10px] tracking-widest h-12" onClick={() => typeof window !== 'undefined' && window.print()}>
                 <Printer className="w-4 h-4" /> Print / Save PDF
              </Button>
              {!isPaid && (
                <Button className="rounded-2xl gap-2 h-12 shadow-2xl px-10 font-black uppercase text-[10px] tracking-widest bg-primary text-white">
                   <CreditCard className="w-4 h-4" /> Secure Payment
                </Button>
              )}
           </div>
        </div>

        <Card className="border-none glass-card shadow-2xl rounded-[3rem] overflow-hidden print:shadow-none print:border-none print:rounded-none">
          {isPaid && <div className="bg-primary h-2 w-full" />}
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
                   Silicon Hub Discovery Node<br/>
                   Toronto, Canada<br/>
                   support@apnwebworks.ca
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
               </div>
            </div>

            <div className="space-y-6">
               <div className="grid grid-cols-12 px-6 text-[10px] font-black uppercase text-muted-foreground tracking-widest">
                  <div className="col-span-8">Description</div>
                  <div className="col-span-1 text-center">Qty</div>
                  <div className="col-span-3 text-right">Value</div>
               </div>
               <div className="space-y-3">
                 {invoice.lineItems?.map((item: any, i: number) => (
                   <div key={i} className="grid grid-cols-12 p-6 bg-secondary/5 rounded-2xl items-center border border-transparent">
                      <div className="col-span-8">
                        <p className="font-bold text-sm">{item.description}</p>
                      </div>
                      <div className="col-span-1 text-center font-bold text-xs opacity-60">{item.quantity}</div>
                      <div className="col-span-3 text-right font-black text-sm">{invoice.currency} {item.total?.toLocaleString()}</div>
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
                       <span>{invoice.currency} {invoice.amount?.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center text-xs font-bold opacity-60 uppercase tracking-widest">
                       <span>Tax ({invoice.taxRate}%)</span>
                       <span>{invoice.currency} {invoice.tax?.toLocaleString()}</span>
                    </div>
                    <div className="h-[1px] w-full bg-border/50" />
                    <div className="flex justify-between items-end">
                       <span className="text-[11px] font-black uppercase tracking-widest text-primary">Net Total</span>
                       <span className="text-4xl font-black tracking-tighter">{invoice.currency} {invoice.total.toLocaleString()}</span>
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
                          <span className="text-[10px] font-black uppercase opacity-60">Balance Due</span>
                          <span className="text-lg font-black text-destructive">{invoice.currency} {invoice.balance.toLocaleString()}</span>
                       </div>
                    </div>
                  )}
               </div>
            </div>

            <div className="pt-20 text-center space-y-8 opacity-40">
              <div className="space-y-2">
                <p className="text-[8px] font-black uppercase tracking-[0.5em]">
                  APN-INV-PUBLIC-VERIFIED • SECURE TOKEN MESH • GLOBAL BUSINESS OS
                </p>
                <div className="flex items-center justify-center gap-6">
                  <div className="h-[1px] w-20 bg-border" />
                  <FileCheck className="w-4 h-4" />
                  <div className="h-[1px] w-20 bg-border" />
                </div>
              </div>
              
              <div className="flex justify-center pt-4 border-t border-border/10">
                <LegalLinks variant="horizontal" />
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="text-center space-y-4 opacity-40 select-none print:hidden">
           <p className="text-[10px] font-black uppercase tracking-[0.3em]">End of Secure Document Node</p>
        </div>
      </div>
    </div>
  );
}
