'use client';

import React, { useRef, useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  Printer, 
  Mail, 
  Cpu, 
  Loader2, 
  ShieldCheck,
  CheckCircle2,
  FileSignature,
  Download,
  Info,
  ChevronRight,
  FileText,
  X,
  AlertCircle,
  AlertTriangle,
  History,
  Lock,
  Globe,
  PenTool
} from 'lucide-react';
import { useDocMesh, useQueryMesh } from '@/hooks/use-db-client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { useToast } from '@/hooks/use-toast';
import { useUser } from '@/hooks/use-user';
import { recordAgreementView, executeAgreementSignature, declineAgreementNode } from '@/app/actions/agreement-management';
import { LegalLinks } from '@/components/shared/legal-links';

export default function AgreementDocument() {
  const { id } = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const { user } = useUser();
  const printRef = useRef<HTMLDivElement>(null);

  const [isSignDialogOpen, setIsSignDialogOpen] = useState(false);
  const [isDeclineDialogOpen, setIsDeclineDialogOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  
  const [signatureForm, setSignaturePayload] = useState({
    name: '',
    consent: false
  });
  const [declineReason, setDeclineReason] = useState('');
  
  const { data: agreement, loading: agreementLoading } = useDocMesh<any>('agreements', id as string);
  const { data: client, loading: clientLoading } = useDocMesh<any>('clients', agreement?.clientId || '');
  const { data: project } = useDocMesh<any>('projects', agreement?.projectId || '');

  // Track View node
  useEffect(() => {
    if (agreement && user && agreement.clientId === user.uid) {
      recordAgreementView(agreement.id, user.uid);
    }
  }, [agreement, user]);

  const handlePrint = () => window.print();

  const handleSign = async () => {
    if (!user || !signatureForm.consent || !signatureForm.name) return;
    setIsProcessing(true);
    try {
      const result = await executeAgreementSignature(
        agreement.id, 
        user.uid, 
        signatureForm.name, 
        user.email!
      );
      if (result.success) {
        toast({ title: "Strategic Instrument Signed", description: "Your digital signature has been forensicially recorded." });
        setIsSignDialogOpen(false);
      } else {
        toast({ variant: "destructive", title: "Execution Failed", description: result.error });
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDecline = async () => {
    if (!user || !declineReason) return;
    setIsProcessing(true);
    try {
      const result = await declineAgreementNode(agreement.id, user.uid, declineReason);
      if (result.success) {
        toast({ title: "Instrument Declined", description: "Feedback node propagated to command mesh." });
        setIsDeclineDialogOpen(false);
      }
    } finally {
      setIsProcessing(false);
    }
  };

  if (agreementLoading || clientLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Synchronizing Instrument Node...</p>
      </div>
    );
  }

  if (!agreement || !client) {
    return (
      <div className="p-24 text-center glass-card border-dashed border-2 border-border/30 rounded-[2.5rem]">
        <p className="text-sm font-black uppercase tracking-widest text-muted-foreground">Agreement Node Not Found</p>
        <Button onClick={() => router.push('/dashboard/agreements')} className="mt-8">Return to Registry</Button>
      </div>
    );
  }

  const sections = [
    { id: 'scope', label: '1. Project Scope & Architecture', content: agreement.sections.scope },
    { id: 'deliverables', label: '2. High-Fidelity Deliverables', content: agreement.sections.deliverables },
    { id: 'timeline', label: '3. Propagation Timeline', content: agreement.sections.timeline },
    { id: 'paymentTerms', label: '4. Capital & Payment Structure', content: agreement.sections.paymentTerms },
    { id: 'revisions', label: '5. Iteration & Revision Mesh', content: agreement.sections.revisions },
    { id: 'maintenance', label: '6. Operational Maintenance', content: agreement.sections.maintenance },
    { id: 'confidentiality', label: '7. Data Secrecy & Confidentiality', content: agreement.sections.confidentiality },
    { id: 'ipOwnership', label: '8. IP Ownership & Global Rights', content: agreement.sections.ipOwnership },
    { id: 'termination', label: '9. Operational Terminus (Termination)', content: agreement.sections.termination },
    { id: 'serviceTerms', label: '10. Master Service Conditions', content: agreement.sections.serviceTerms },
  ];

  const isClient = user?.uid === agreement.clientId;
  const canSign = isClient && ['SENT', 'VIEWED'].includes(agreement.status);
  const isCompleted = agreement.status === 'COMPLETED';

  return (
    <div className="space-y-12 pb-32">
      {/* Action Mesh - Hidden on Print */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 print:hidden">
        <div className="space-y-2">
          <button 
            onClick={() => router.back()}
            className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground hover:text-primary transition-colors group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back to Hub
          </button>
          <div className="flex items-center gap-4">
             <h1 className="text-4xl font-black tracking-tighter text-gradient">
              Agreement Node {agreement.displayId}
            </h1>
            <StatusIndicator status={isCompleted ? 'success' : agreement.status === 'DECLINED' ? 'error' : 'pending'} label={agreement.status} />
          </div>
        </div>
        <div className="flex gap-4">
          {canSign && (
             <div className="flex gap-4">
               <Button variant="destructive" onClick={() => setIsDeclineDialogOpen(true)} className="rounded-2xl gap-2 font-black uppercase text-[10px] tracking-widest h-12">
                 Decline Instrument
               </Button>
               <Button onClick={() => setIsSignDialogOpen(true)} className="rounded-2xl gap-2 font-black uppercase text-[10px] tracking-widest h-12 shadow-2xl bg-primary text-primary-foreground">
                 <FileSignature className="w-4 h-4" /> Sign Strategic Instrument
               </Button>
             </div>
          )}
          <Button variant="outline" onClick={handlePrint} className="rounded-2xl gap-2 font-black uppercase text-[10px] tracking-widest h-12">
            <Printer className="w-4 h-4" /> Print Instrument
          </Button>
        </div>
      </div>

      {/* Main Document Mesh */}
      <div className="max-w-[1000px] mx-auto" ref={printRef}>
        <Card className="border-none glass-card shadow-2xl rounded-[3rem] overflow-hidden print:shadow-none print:border-none print:rounded-none">
          <CardContent className="p-12 md:p-20 space-y-16">
            
            {/* Branded Header Node */}
            <div className="flex flex-col md:flex-row justify-between items-start gap-12">
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-primary rounded-2xl flex items-center justify-center shrink-0 shadow-2xl shadow-primary/20">
                    <Cpu className="text-primary-foreground w-8 h-8" />
                  </div>
                  <div className="flex flex-col">
                    <span className="font-black text-2xl tracking-tighter leading-none">APN WebWorks</span>
                    <span className="text-[10px] font-black text-primary uppercase tracking-[0.4em] mt-1">Legal Registry Node</span>
                  </div>
                </div>
              </div>

              <div className="text-right space-y-4">
                <h2 className="text-5xl font-black tracking-tighter text-muted-foreground/10 uppercase select-none leading-none">
                  MASTER AGREEMENT
                </h2>
                <div className="space-y-1">
                  <p className="text-[10px] font-black uppercase tracking-widest text-primary">Instrument ID</p>
                  <p className="text-2xl font-black tracking-tight">{agreement.displayId}</p>
                </div>
              </div>
            </div>

            {/* Entity Handshake Mesh */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-16 border-y border-border/30 py-12">
              <div className="space-y-4">
                <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Service Provider</h4>
                <div className="space-y-2">
                  <p className="text-xl font-black tracking-tight">APN WebWorks Global</p>
                  <p className="text-xs font-medium text-muted-foreground leading-relaxed">
                    123 Technical Discovery Blvd, Silicon Hub<br/>
                    Toronto, Canada • billing@apnwebworks.com
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Engaged Entity</h4>
                <div className="space-y-2">
                  <p className="text-xl font-black tracking-tight">{client.company}</p>
                  <p className="text-xs font-medium text-muted-foreground leading-relaxed">
                    Represented by: {client.name}<br/>
                    {client.email}
                  </p>
                </div>
              </div>
            </div>

            {/* Document Content Hierarchy */}
            <div className="space-y-16">
               {sections.map((section) => (
                 <div key={section.id} className="space-y-4">
                    <h3 className="text-sm font-black uppercase tracking-[0.2em] text-primary border-b border-primary/10 pb-2">{section.label}</h3>
                    <div className="text-sm font-medium text-muted-foreground leading-relaxed whitespace-pre-wrap">
                       {section.content || `The parameters for ${section.id} have not yet been stabilized in this draft.`}
                    </div>
                 </div>
               ))}
            </div>

            {/* Signature Mesh */}
            <div className="pt-20 border-t border-border/30">
               <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-center mb-16 opacity-40">Forensic Execution Registry</h4>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-20">
                  <div className="space-y-8">
                     <p className="text-[10px] font-black uppercase tracking-widest text-primary">APN Authorized Signatory</p>
                     <div className="h-20 border-b border-border/50 relative flex items-end pb-2">
                        {agreement.signatures?.apn ? (
                          <div className="space-y-1">
                            <span className="font-mono text-xl italic font-bold text-primary">{agreement.signatures.apn.name}</span>
                          </div>
                        ) : (
                          <span className="text-[10px] font-bold text-muted-foreground opacity-30 italic">Registry Node Awaiting Initialization</span>
                        )}
                        <CheckCircle2 className={cn("absolute right-0 bottom-2 w-6 h-6", agreement.signatures?.apn ? "text-primary" : "text-muted-foreground/20")} />
                     </div>
                     {agreement.signatures?.apn && (
                        <div className="space-y-1 text-[8px] font-black uppercase tracking-widest text-muted-foreground/60">
                           <p>Timestamp: {format(agreement.signatures.apn.timestamp.toDate(), 'yyyy-MM-dd HH:mm:ss O')}</p>
                           <p>Signature Token: {agreement.signatures.apn.signatureToken?.slice(0, 12)}...</p>
                        </div>
                     )}
                  </div>

                  <div className="space-y-8">
                     <p className="text-[10px] font-black uppercase tracking-widest text-primary">Client Authorized Signatory</p>
                     <div className="h-20 border-b border-border/50 relative flex items-end pb-2">
                        {agreement.signatures?.client ? (
                          <div className="space-y-1">
                            <span className="font-mono text-xl italic font-bold text-primary">{agreement.signatures.client.name}</span>
                          </div>
                        ) : (
                          <span className="text-[10px] font-bold text-muted-foreground opacity-30 italic">Client Node Awaiting Execution</span>
                        )}
                        <CheckCircle2 className={cn("absolute right-0 bottom-2 w-6 h-6", agreement.signatures?.client ? "text-primary" : "text-muted-foreground/20")} />
                     </div>
                     {agreement.signatures?.client && (
                        <div className="space-y-1 text-[8px] font-black uppercase tracking-widest text-muted-foreground/60">
                           <p>Timestamp: {format(agreement.signatures.client.timestamp.toDate(), 'yyyy-MM-dd HH:mm:ss O')}</p>
                           <p>Signature Token: {agreement.signatures.client.signatureToken?.slice(0, 12)}...</p>
                           <p>IP Address: {agreement.signatures.client.ip}</p>
                        </div>
                     )}
                  </div>
               </div>
            </div>

            {/* Document Footer Registry */}
            <div className="pt-20 text-center space-y-8 opacity-40">
              <div className="space-y-2">
                <p className="text-[8px] font-black uppercase tracking-[0.5em]">
                  APN-AGR-INST-VERIFIED • REGISTRY NODE 01 • GLOBAL BUSINESS OS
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
      </div>

      {/* Signature Dialog */}
      <Dialog open={isSignDialogOpen} onOpenChange={setIsSignDialogOpen}>
        <DialogContent className="glass-card border-none max-w-xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4 text-center">
            <div className="w-20 h-20 bg-primary/10 rounded-[2rem] flex items-center justify-center mx-auto border border-primary/20">
               <PenTool className="w-10 h-10 text-primary" />
            </div>
            <DialogTitle className="text-3xl font-black tracking-tight">Execute Strategic Instrument</DialogTitle>
            <DialogDescription className="text-lg font-medium">Capture your digital signature for agreement {agreement.displayId}.</DialogDescription>
          </DialogHeader>

          <div className="py-8 space-y-8">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Full Legal Signatory Name</label>
              <Input 
                placeholder="Type your name to sign..." 
                className="h-14 text-xl font-black rounded-2xl text-primary"
                value={signatureForm.name}
                onChange={e => setSignaturePayload({...signatureForm, name: e.target.value})}
              />
            </div>

            <div className="flex items-start space-x-3 p-6 bg-secondary/5 rounded-3xl border border-border/50">
              <Checkbox 
                id="sign-consent" 
                checked={signatureForm.consent} 
                onCheckedChange={(c) => setSignaturePayload({...signatureForm, consent: c === true})} 
              />
              <div className="space-y-1">
                <label htmlFor="sign-consent" className="text-xs font-bold leading-tight cursor-pointer">
                  I consent to the use of electronic signatures and records.
                </label>
                <p className="text-[10px] text-muted-foreground leading-relaxed uppercase tracking-widest">
                  By signing, I confirm intention to execute this instrument legally under APN Business OS propagation protocols.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
               <div className="p-4 bg-secondary/5 rounded-2xl border border-border/30 flex items-center gap-3">
                  <Lock className="w-4 h-4 text-muted-foreground" />
                  <div>
                    <p className="text-[9px] font-black uppercase tracking-widest opacity-60">Identity Mesh</p>
                    <p className="text-[10px] font-bold">{user?.email}</p>
                  </div>
               </div>
               <div className="p-4 bg-secondary/5 rounded-2xl border border-border/30 flex items-center gap-3">
                  <Globe className="w-4 h-4 text-muted-foreground" />
                  <div>
                    <p className="text-[9px] font-black uppercase tracking-widest opacity-60">Telemetry IP</p>
                    <p className="text-[10px] font-bold">Authenticated Node</p>
                  </div>
               </div>
            </div>
          </div>

          <DialogFooter className="pt-8 border-t border-border/20">
             <Button variant="ghost" onClick={() => setIsSignDialogOpen(false)} disabled={isProcessing}>Abort Execution</Button>
             <Button 
              onClick={handleSign} 
              disabled={isProcessing || !signatureForm.name || !signatureForm.consent}
              className="px-12 shadow-2xl bg-primary text-primary-foreground h-14 rounded-2xl font-black uppercase tracking-widest text-xs"
             >
               {isProcessing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <FileSignature className="w-4 h-4 mr-2" />}
               Execute Signature
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Decline Dialog */}
      <Dialog open={isDeclineDialogOpen} onOpenChange={setIsDeclineDialogOpen}>
        <DialogContent className="glass-card border-none max-w-lg rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4">
             <DialogTitle className="text-3xl font-black tracking-tight">Refuse Instrument</DialogTitle>
             <DialogDescription className="text-lg font-medium text-destructive">Decline signature execution and provide technical feedback.</DialogDescription>
          </DialogHeader>
          <div className="py-8 space-y-6">
             <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Refusal Narrative</label>
                <textarea 
                  className="w-full min-h-[150px] p-6 rounded-3xl bg-secondary/10 border-border/50 focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm font-medium"
                  placeholder="Provide clinical reasons for refusal..."
                  value={declineReason}
                  onChange={e => setDeclineReason(e.target.value)}
                />
             </div>
          </div>
          <DialogFooter>
             <Button variant="ghost" onClick={() => setIsDeclineDialogOpen(false)}>Abort</Button>
             <Button variant="destructive" onClick={handleDecline} disabled={isProcessing || !declineReason} className="px-12 shadow-2xl">
                {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : "Confirm Refusal"}
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
