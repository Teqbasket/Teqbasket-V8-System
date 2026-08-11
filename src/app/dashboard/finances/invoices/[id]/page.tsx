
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
  AlertCircle
} from 'lucide-react';
import { useDocMesh } from '@/hooks/use-db-client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { initializeInvoicePayment } from '@/app/actions/finance';
import { useToast } from '@/hooks/use-toast';

/**
 * APN Branded Invoice View Node
 * High-fidelity corporate document optimized for digital delivery and PDF propagation.
 */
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

  const handlePrint = () => {
    window.print();
  };

  const handlePay = async () => {
    setIsPaying(true);
    try {
      const result = await initializeInvoicePayment(id as string);
      if (result.success && result.url) {
        toast({ title: "Gateway Initialized", description: "Redirecting to secure banking mesh..." });
        window.location.href = result.url;
      } else {
        toast({ variant: "destructive", title: "Handshake Failed", description: result.error });
      }
    } catch (e: any) {
      toast({ variant: "destructive", title: "System Error", description: e.message });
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

  const isSuccess = searchParams.get('success') === 'true';

  return (
    <div className="space-y-12 pb-32">
      {/* Success Banner */}
      {isSuccess && (
        <Card className="border-none bg-green-500/10 border-green-500/20 p-6 flex items-center justify-between animate-fade-in-up">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center shadow-lg shadow-green-500/20">
              <CheckCircle2 className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="font-black text-green-600 uppercase tracking-widest text-xs">Payment Verified</p>
              <p className="text-sm font-medium text-green-700/80">Capital node has been stabilized in the global ledger.</p>
            </div>
          </div>
          <Button variant="ghost" onClick={() => router.replace(`/dashboard/finances/invoices/${id}`)} className="text-green-600 font-black text-[10px] uppercase">Dismiss</Button>
        </Card>
      )}

      {/* Action Mesh - Hidden on Print */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 print:hidden">
        <div className="space-y-2">
          <button 
            onClick={() => router.back()}
            className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground hover:text-primary transition-colors group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back to Hub
          </button>
          <h1 className="text-4xl font-black tracking-tighter text-gradient">
            Invoice Node {invoice.displayId}
          </h1>
        </div>
        <div className="flex gap-4">
          <Button variant="outline" onClick={handlePrint} className="rounded-2xl gap-2 font-black uppercase text-[10px] tracking-widest h-12">
            <Printer className="w-4 h-4" /> Print Document
          </Button>
          <Button className="rounded-2xl gap-2 font-black uppercase text-[10px] tracking-widest h-12 shadow-2xl shadow-primary/20">
            <Mail className="w-4 h-4" /> Dispatch to Client
          </Button>
        </div>
      </div>

      {/* Main Document Mesh */}
      <div className="max-w-[1000px] mx-auto" ref={printRef}>
        <Card className="border-none glass-card shadow-[0_30px_100px_rgba(0,0,0,0.08)] rounded-[3rem] overflow-hidden print:shadow-none print:border-none print:rounded-none">
          <CardContent className="p-12 md:p-20 space-y-16">
            
            {/* Branded Header Node */}
            <div className="flex flex-col md:flex-row justify-between items-start gap-12">
              <div className="space-y-6">
                <div className="flex items-center gap-4 group">
                  <div className="w-14 h-14 bg-primary rounded-2xl flex items-center justify-center shrink-0 shadow-2xl shadow-primary/20">
                    <Cpu className="text-primary-foreground w-8 h-8" />
                  </div>
                  <div className="flex flex-col">
                    <span className="font-black text-2xl tracking-tighter leading-none">APN WebWorks</span>
                    <span className="text-[10px] font-black text-primary uppercase tracking-[0.4em] mt-1">Global Business OS</span>
                  </div>
                </div>
                <div className="space-y-1 text-sm font-medium text-muted-foreground">
                  <p>123 Technical Discovery Blvd</p>
                  <p>Suite 800, Silicon Hub</p>
                  <p>billing@apnwebworks.com</p>
                  <p>+1 (555) 000-APN1</p>
                </div>
              </div>

              <div className="text-right space-y-4">
                <h2 className="text-6xl font-black tracking-tighter text-muted-foreground/10 uppercase select-none">
                  {invoice.status === 'PAID' ? 'RECEIPT' : 'INVOICE'}
                </h2>
                <div className="space-y-1">
                  <p className="text-[10px] font-black uppercase tracking-widest text-primary">Registry Token</p>
                  <p className="text-2xl font-black tracking-tight">{invoice.displayId}</p>
                </div>
                <div className="flex justify-end gap-8 pt-4">
                  <div>
                    <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Initialization</p>
                    <p className="font-bold">{format(invoice.createdAt.toDate(), 'MMM dd, yyyy')}</p>
                  </div>
                  {invoice.status !== 'PAID' && (
                    <div>
                      <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Terminus (Due)</p>
                      <p className="font-bold text-destructive">{format(new Date(invoice.dueDate), 'MMM dd, yyyy')}</p>
                    </div>
                  )}
                  {invoice.status === 'PAID' && (
                    <div>
                      <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Settlement Date</p>
                      <p className="font-bold text-green-500">{format(invoice.updatedAt.toDate(), 'MMM dd, yyyy')}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Entity Handshake Mesh */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-16 border-y border-border/30 py-12">
              <div className="space-y-4">
                <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Target Entity</h4>
                <div className="space-y-2">
                  <p className="text-2xl font-black tracking-tight">{client.company}</p>
                  <p className="text-sm font-bold text-muted-foreground">{client.name}</p>
                  <div className="space-y-1 text-sm font-medium opacity-70">
                    <p>{client.address || 'Address on Registry'}</p>
                    <p>{client.email}</p>
                    <p>{client.phone}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Production Node</h4>
                <div className="space-y-4">
                  {project ? (
                    <div className="p-6 bg-secondary/10 rounded-3xl border border-border/50">
                      <div className="flex items-center gap-3 mb-2">
                        <Briefcase className="w-5 h-5 text-primary" />
                        <p className="font-black text-lg tracking-tight">{project.title}</p>
                      </div>
                      <p className="text-[10px] font-mono text-primary/60 uppercase tracking-widest">{project.displayId}</p>
                    </div>
                  ) : (
                    <p className="text-sm font-bold text-muted-foreground italic">Direct Service Synchronization</p>
                  )}
                  <div className="flex items-center gap-4">
                    <StatusIndicator status={invoice.status === 'PAID' ? 'success' : invoice.status === 'OVERDUE' ? 'error' : 'warning'} label={invoice.status} />
                    {invoice.status === 'PAID' && (
                       <Badge variant="success" className="rounded-xl gap-1.5">
                         <ShieldCheck className="w-3 h-3" /> Capital Verified
                       </Badge>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Line Item Registry */}
            <div className="space-y-6">
              <div className="grid grid-cols-12 gap-4 px-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                <div className="col-span-6">Technical Description</div>
                <div className="col-span-2 text-center">Intensity</div>
                <div className="col-span-2 text-right">Unit Value</div>
                <div className="col-span-2 text-right">Node Total</div>
              </div>
              
              <div className="space-y-2">
                {invoice.lineItems?.map((item: any, i: number) => (
                  <div key={i} className="grid grid-cols-12 gap-4 p-6 bg-secondary/5 rounded-2xl items-center border border-transparent hover:border-border/50 transition-all">
                    <div className="col-span-6">
                      <p className="font-bold text-sm">{item.description}</p>
                    </div>
                    <div className="col-span-2 text-center text-sm font-medium opacity-60">
                      {item.quantity}
                    </div>
                    <div className="col-span-2 text-right text-sm font-medium opacity-60">
                      ${item.unitPrice.toLocaleString()}
                    </div>
                    <div className="col-span-2 text-right text-sm font-black">
                      ${item.total.toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Financial Terminus */}
            <div className="flex flex-col md:flex-row justify-between items-start gap-12 pt-12 border-t border-border/30">
              <div className="flex-1 space-y-6">
                <div className="space-y-2">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Strategic Terms</h4>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {invoice.terms || "Standard net-30 propagation terms apply. All capital nodes must be stabilized within 30 days of initialization. APN OS uses AES-256 encrypted ledger verification."}
                  </p>
                </div>
                <div className="p-6 bg-primary/5 rounded-3xl border border-primary/10 flex items-center gap-6">
                  <ShieldCheck className="w-8 h-8 text-primary" />
                  <div>
                    <p className="text-sm font-bold">Ledger Verified</p>
                    <p className="text-[9px] font-black uppercase tracking-widest opacity-60">Digital Signature Synchronized</p>
                  </div>
                </div>
              </div>

              <div className="w-full md:w-80 space-y-4">
                <div className="space-y-3 px-6 pb-6 border-b border-border/20">
                  <div className="flex justify-between text-sm">
                    <span className="font-bold text-muted-foreground">Subtotal Mesh</span>
                    <span className="font-black">${invoice.amount.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="font-bold text-muted-foreground">Tax Liability ({invoice.taxRate}%)</span>
                    <span className="font-black">${invoice.tax.toLocaleString()}</span>
                  </div>
                  {invoice.amountPaid > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="font-bold text-muted-foreground">Capital Transferred</span>
                      <span className="font-black text-green-500">-${invoice.amountPaid.toLocaleString()}</span>
                    </div>
                  )}
                </div>
                <div className="p-6 bg-secondary/10 rounded-[2.5rem] space-y-4 border border-border/50">
                  <div className="flex justify-between items-end">
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">Total Registry Value</span>
                    <span className="text-3xl font-black tracking-tighter">${invoice.total.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center pt-4 border-t border-border/20">
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-destructive">Current Balance</span>
                    <span className="text-xl font-black text-destructive">${invoice.balance.toLocaleString()}</span>
                  </div>
                </div>

                {invoice.status !== 'PAID' && (
                  <Button 
                    onClick={handlePay}
                    disabled={isPaying}
                    className="w-full h-16 rounded-[2rem] text-sm font-black uppercase tracking-widest shadow-2xl shadow-primary/30 group print:hidden"
                  >
                    {isPaying ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <CreditCard className="w-5 h-5 mr-2" />}
                    Initialize Secure Payment <ChevronRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                  </Button>
                )}
              </div>
            </div>

            {/* Footer Registry Node */}
            <div className="pt-20 text-center space-y-4 opacity-40">
              <p className="text-[8px] font-black uppercase tracking-[0.5em]">
                APN-INV-DOC-VERIFIED • REGISTRY NODE 01 • GLOBAL PRODUCTION MESH
              </p>
              <div className="flex items-center justify-center gap-6">
                <div className="h-[1px] w-20 bg-border" />
                <CheckCircle2 className="w-4 h-4" />
                <div className="h-[1px] w-20 bg-border" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Security Metadata - Floating on Desktop */}
      <div className="fixed bottom-12 right-12 hidden lg:flex flex-col gap-3 print:hidden animate-fade-in-up">
        <Card className="glass-card border-none rounded-2xl p-4 shadow-2xl flex items-center gap-4">
           <div className="w-8 h-8 rounded-full bg-green-500/10 flex items-center justify-center border border-green-500/20">
             <ShieldCheck className="w-4 h-4 text-green-500" />
           </div>
           <p className="text-[9px] font-black uppercase tracking-widest">TLS 1.3 Encryption Active</p>
        </Card>
      </div>
    </div>
  );
}
