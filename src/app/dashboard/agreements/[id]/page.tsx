'use client';

import React, { useRef, useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  Printer, 
  Cpu, 
  Loader2, 
  ShieldCheck,
  CheckCircle2,
  FileSignature,
  Download,
  FileText,
  AlertTriangle,
  PenTool,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import Image from 'next/image';
import { useDocMesh } from '@/hooks/use-db-client';
import { Card } from '@/components/ui/card';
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
import { usePermissions } from '@/hooks/use-permissions';
import { recordAgreementView, executeAgreementSignature, declineAgreementNode, verifyAgreementReadiness } from '@/app/actions/agreement-management';
import { LegalLinks } from '@/components/shared/legal-links';
import { useTheme } from 'next-themes';
import { normalizeStorageUrl } from '@/lib/media-utils';
import { Label } from '@/components/ui/label';

/**
 * APN Agreement Document Viewport - STABILIZED v10.1
 * Engineered for clean multi-page A4 portrait PDF generation and digital signature.
 * FIXED: Corrected invalid icon references.
 */
export default function AgreementDocument() {
  const { id } = useParams();
  const router = useRouter();
  const { theme } = useTheme();
  const { toast } = useToast();
  const { user } = useUser();
  const { profile } = usePermissions();
  const printRef = useRef<HTMLDivElement>(null);

  const [isSignDialogOpen, setIsSignDialogOpen] = useState(false);
  const [isDeclineDialogOpen, setIsDeclineDialogOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [readiness, setReadiness] = useState<{ ready: boolean; missing: string[] } | null>(null);
  const [zoomLevel, setZoomLevel] = useState(100);
  
  const [signatureForm, setSignaturePayload] = useState({
    name: '',
    consent: false
  });
  const [declineReason, setDeclineReason] = useState('');
  
  const { data: agreement, loading: agreementLoading } = useDocMesh<any>('agreements', id as string);
  const { data: client, loading: clientLoading } = useDocMesh<any>('clients', agreement?.clientId || '');
  const { data: project } = useDocMesh<any>('projects', agreement?.projectId || '');
  const { data: branding } = useDocMesh<any>('managed_content', 'branding-configuration');

  const logoUrl = normalizeStorageUrl((theme === 'dark' && branding?.logoDark) ? branding.logoDark : (branding?.logoPrimary || null));

  useEffect(() => {
    if (agreement) {
      verifyAgreementReadiness(agreement).then(setReadiness);
    }
  }, [agreement]);

  useEffect(() => {
    if (agreement && user && agreement.clientId === user.uid) {
      recordAgreementView(agreement.id, user.uid);
    }
  }, [agreement, user]);

  const handlePrint = () => window.print();
  const changeZoom = (amount: number) => {
    setZoomLevel((current) => Math.min(140, Math.max(55, current + amount)));
  };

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
        toast({ title: "Instrument Executed", description: "Your digital signature has been stabilized." });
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
        toast({ title: "Instrument Declined", description: "Feedback propagated to admin hub." });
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
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Syncing Instrument Node...</p>
      </div>
    );
  }

  if (!agreement || !client) {
    return (
      <div className="p-24 text-center glass-card border-dashed border-2 border-border/30 rounded-[2.5rem]">
        <p className="text-sm font-black uppercase tracking-widest text-muted-foreground">Agreement Node Not Resolved</p>
        <Button onClick={() => router.push('/dashboard/agreements')} className="mt-8">Return to Hub</Button>
      </div>
    );
  }

  const sections = [
    { id: 'scope', label: '1. Project Scope & Architecture', content: agreement.sections?.scope },
    { id: 'deliverables', label: '2. High-Fidelity Deliverables', content: agreement.sections?.deliverables },
    { id: 'timeline', label: '3. Propagation Timeline & Milestones', content: agreement.sections?.timeline },
    { id: 'paymentTerms', label: '4. Capital & Payment Structure', content: agreement.sections?.paymentTerms },
    { id: 'revisions', label: '5. Iteration & Revision Mesh', content: agreement.sections?.revisions },
    { id: 'maintenance', label: '6. Operational Maintenance & Support', content: agreement.sections?.maintenance },
    { id: 'confidentiality', label: '7. Data Secrecy & Confidentiality', content: agreement.sections?.confidentiality },
    { id: 'ipOwnership', label: '8. IP Ownership & Global Rights', content: agreement.sections?.ipOwnership },
    { id: 'termination', label: '9. Operational Terminus (Termination)', content: agreement.sections?.termination },
    { id: 'serviceTerms', label: '10. Master Service Conditions', content: agreement.sections?.serviceTerms },
  ];

  const isClient = user?.uid === agreement.clientId;
  const isAdmin = profile?.roles?.some((r: string) => ['OWNER', 'SUPER_ADMIN', 'ADMIN'].includes(r));
  const canSign = isClient && ['SENT', 'VIEWED'].includes(agreement.status);
  const isCompleted = agreement.status === 'COMPLETED';

  return (
    <div className="min-h-screen space-y-8 bg-slate-100 pb-16 text-slate-900 dark:bg-slate-950 dark:text-slate-100 print:min-h-0 print:space-y-0 print:bg-white print:p-0 print:text-black">
      <style jsx global>{`
        @page { size: A4 portrait; margin: 0; }
        @media print {
          html, body { width: 210mm !important; min-width: 0 !important; background: #fff !important; }
          body * { visibility: hidden !important; }
          #agreement-print-root, #agreement-print-root * { visibility: visible !important; }
          #agreement-print-root {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 210mm !important;
            max-width: none !important;
            margin: 0 !important;
            padding: 0 !important;
            overflow: visible !important;
            zoom: 1 !important;
          }
          #agreement-print-root .agreement-paper {
            width: 210mm !important;
            min-height: 297mm !important;
            margin: 0 !important;
            border: 0 !important;
            border-radius: 0 !important;
            box-shadow: none !important;
            background: #fff !important;
            color: #111827 !important;
          }
          #agreement-print-root .agreement-paper * { color-adjust: exact; -webkit-print-color-adjust: exact; }
          .agreement-no-break { break-inside: avoid; page-break-inside: avoid; }
        }
      `}</style>
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 print:hidden">
        <div className="space-y-2">
          <button 
            onClick={() => router.back()}
            className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground hover:text-primary transition-colors group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back
          </button>
          <div className="flex items-center gap-4">
             <h1 className="text-4xl font-black tracking-tighter text-gradient uppercase">
               {agreement.title}
            </h1>
            <StatusIndicator status={isCompleted ? 'success' : agreement.status === 'DECLINED' ? 'error' : 'pending'} label={agreement.status} />
          </div>
        </div>
        <div className="flex gap-4">
          {canSign && (
             <div className="flex gap-4">
               <Button variant="destructive" onClick={() => setIsDeclineDialogOpen(true)} className="rounded-2xl gap-2 font-black uppercase text-[10px] tracking-widest h-12">
                 Decline
               </Button>
               <Button onClick={() => setIsSignDialogOpen(true)} className="rounded-2xl gap-2 font-black uppercase text-[10px] tracking-widest h-12 shadow-2xl bg-primary text-white">
                 <FileSignature className="w-4 h-4" /> Sign Instrument
               </Button>
             </div>
          )}
          <Button variant="outline" onClick={handlePrint} className="rounded-2xl gap-2 h-12 font-black uppercase text-[10px] tracking-widest border-border/50">
            <Printer className="w-4 h-4" /> Print PDF
          </Button>
        </div>
      </div>

      {readiness && !readiness.ready && isAdmin && (
        <Card className="border-none bg-orange-500/5 border-2 border-orange-500/20 p-8 rounded-[2rem] flex flex-col md:flex-row items-center justify-between gap-8 animate-fade-in-up print:hidden">
           <div className="flex items-center gap-6">
              <div className="w-14 h-14 bg-orange-500/10 rounded-2xl flex items-center justify-center border border-orange-500/20 shadow-inner shrink-0">
                 <AlertTriangle className="w-8 h-8 text-orange-600" />
              </div>
              <div className="space-y-1">
                 <h4 className="text-lg font-black uppercase tracking-tight text-orange-800">Draft Status: Missing Parameters</h4>
                 <p className="text-sm font-medium text-orange-700/80 leading-relaxed">
                    This instrument cannot be propagated to the client until the following fields are stabilized: <span className="font-bold underline">{readiness.missing.join(', ')}</span>.
                 </p>
              </div>
           </div>
           <Button variant="outline" className="rounded-xl border-orange-500/30 text-orange-800 hover:bg-orange-500/10" onClick={() => router.push('/dashboard/agreements')}>
              Modify Registry
           </Button>
        </Card>
      )}

      {/* PDF-reader style toolbar */}
      <div className="mx-auto w-full max-w-[1100px] overflow-hidden rounded-xl border border-slate-700 bg-[#202124] text-white shadow-xl print:hidden">
        <div className="flex min-h-16 flex-wrap items-center justify-between gap-3 px-4 py-3 md:px-5">
          <div className="flex min-w-0 items-center gap-3">
            <FileText className="h-5 w-5 shrink-0 text-cyan-300" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{agreement.displayId || agreement.title}.pdf</p>
              <p className="text-[10px] uppercase tracking-wider text-slate-400">Agreement document · A4 portrait</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2">
            <div className="flex items-center rounded-lg bg-black/25 p-1">
              <Button type="button" variant="ghost" size="icon" aria-label="Zoom out" onClick={() => changeZoom(-10)} disabled={zoomLevel <= 55} className="h-8 w-8 text-white hover:bg-white/10 hover:text-white">
                <ZoomOut className="h-4 w-4" />
              </Button>
              <button type="button" onClick={() => setZoomLevel(100)} className="min-w-14 px-2 text-xs font-semibold tabular-nums" aria-label="Reset zoom">
                {zoomLevel}%
              </button>
              <Button type="button" variant="ghost" size="icon" aria-label="Zoom in" onClick={() => changeZoom(10)} disabled={zoomLevel >= 140} className="h-8 w-8 text-white hover:bg-white/10 hover:text-white">
                <ZoomIn className="h-4 w-4" />
              </Button>
            </div>

            <Button type="button" variant="outline" onClick={handlePrint} className="h-9 gap-2 border-slate-600 bg-transparent px-3 text-xs text-white hover:bg-white/10 hover:text-white">
              <Download className="h-4 w-4" /> <span className="hidden sm:inline">Save as PDF</span><span className="sm:hidden">PDF</span>
            </Button>
            <Button type="button" onClick={handlePrint} className="h-9 gap-2 bg-cyan-600 px-3 text-xs text-white hover:bg-cyan-500">
              <Printer className="h-4 w-4" /> Print
            </Button>
          </div>
        </div>
      </div>

      {/* A4 paper in the reader canvas. The browser print dialog can save this as a real PDF. */}
      <div className="mx-auto w-full max-w-[1100px] overflow-x-auto rounded-xl bg-slate-300/70 p-3 shadow-inner dark:bg-slate-900 md:p-8 print:overflow-visible print:bg-white print:p-0 print:shadow-none">
       <div id="agreement-print-root" className="mx-auto w-fit print:!w-[210mm]" style={{ zoom: `${zoomLevel}%` }}>
        <div ref={printRef} className="agreement-paper min-h-[297mm] w-[210mm] border border-slate-200 bg-white text-slate-900 shadow-2xl print:min-h-[297mm] print:w-[210mm]">
          <div className="space-y-12 p-[14mm] md:space-y-14 print:space-y-10 print:p-[14mm]">
            
            {/* Branded Header */}
            <div className="flex flex-row justify-between items-start">
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  {logoUrl ? (
                    <div className="relative h-14 w-60">
                       <Image src={logoUrl} alt="APN WebWorks" fill className="object-contain object-left" unoptimized />
                    </div>
                  ) : (
                    <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center">
                       <Cpu className="text-white w-7 h-7" />
                    </div>
                  )}
                </div>
                <div className="text-[10px] font-black uppercase tracking-widest text-primary leading-relaxed print:text-black opacity-80">
                  APN WebWorks Global Architecture<br/>
                  Technical Delivery Protocol v8.0<br/>
                  billing@apnwebworks.ca
                </div>
              </div>

              <div className="text-right space-y-3">
                <h2 className="text-4xl font-black tracking-tighter text-muted-foreground/10 uppercase select-none leading-none print:opacity-20">
                  MASTER SERVICE AGREEMENT
                </h2>
                <div className="space-y-1">
                  <p className="text-[9px] font-black uppercase tracking-widest text-primary print:text-black">Instrument Registry ID</p>
                  <p className="text-xl font-mono font-bold tracking-tight">{agreement.displayId}</p>
                </div>
              </div>
            </div>

            {/* Entity Mesh */}
            <div className="grid grid-cols-2 gap-16 border-y border-border/30 py-10 print:border-black/10">
              <div className="space-y-4">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-primary print:text-black">Service Provider</h4>
                <div className="space-y-1">
                  <p className="text-lg font-black tracking-tight">APN WebWorks</p>
                  <p className="text-xs font-medium opacity-60">123 Silicon Hub, Toronto, ON</p>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-primary print:text-black">Client Entity</h4>
                <div className="space-y-1">
                  <p className="text-lg font-black tracking-tight">{client.company}</p>
                  <p className="text-xs font-medium opacity-60">Attn: {client.name} • {client.email}</p>
                </div>
              </div>
            </div>

            {/* Document Content Hierarchy - Multi-page optimized */}
            <div className="space-y-12">
               {sections.map((section) => (
                 <div key={section.id} className="space-y-3 break-inside-avoid">
                    <h3 className="text-xs font-black uppercase tracking-[0.2em] text-primary border-b border-primary/10 pb-1.5 print:text-black print:border-black/10">{section.label}</h3>
                    <div className="text-[13px] leading-relaxed text-muted-foreground font-medium print:text-black">
                       {section.content || `The parameters for ${section.id} have not yet been stabilized.`}
                    </div>
                 </div>
               ))}
            </div>

            {/* Execution Node */}
            <div className="pt-16 border-t border-border/30 print:border-black/10">
               <div className="grid grid-cols-2 gap-16">
                  <div className="space-y-6">
                     <p className="text-[10px] font-black uppercase tracking-widest text-primary print:text-black">APN Authorized Authorization</p>
                     <div className="h-16 border-b border-border/50 relative flex items-end pb-2 print:border-black/30">
                        {agreement.signatures?.apn ? (
                          <span className="font-mono text-xl italic font-bold text-primary print:text-black">{agreement.signatures.apn.name}</span>
                        ) : <span className="text-[10px] font-bold opacity-20 italic uppercase">Registry Node Idle</span>}
                        <ShieldCheck className={cn("absolute right-0 bottom-2 w-5 h-5", agreement.signatures?.apn ? "text-primary print:text-black" : "opacity-10")} />
                     </div>
                  </div>

                  <div className="space-y-6">
                     <p className="text-[10px] font-black uppercase tracking-widest text-primary print:text-black">Client Authorized Authorization</p>
                     <div className="h-16 border-b border-border/50 relative flex items-end pb-2 print:border-black/30">
                        {agreement.signatures?.client ? (
                          <span className="font-mono text-xl italic font-bold text-primary print:text-black">{agreement.signatures.client.name}</span>
                        ) : <span className="text-[10px] font-bold opacity-20 italic uppercase">Client Identity Pending</span>}
                        <CheckCircle2 className={cn("absolute right-0 bottom-2 w-5 h-5", agreement.signatures?.client ? "text-primary print:text-black" : "opacity-10")} />
                     </div>
                  </div>
               </div>
               
               {agreement.status === 'COMPLETED' && (
                  <div className="mt-8 flex justify-center">
                     <Badge variant="success" className="px-6 py-2 rounded-xl gap-2 font-black uppercase text-[10px] tracking-widest shadow-xl border-white/20">
                        <CheckCircle2 className="w-4 h-4" /> COMPLIANCE STABILIZED: INSTRUMENT FULLY EXECUTED
                     </Badge>
                  </div>
               )}
            </div>

            {/* Footer Registry */}
            <div className="pt-16 text-center space-y-6 opacity-30 select-none print:opacity-60">
              <div className="space-y-1">
                <p className="text-[8px] font-black uppercase tracking-[0.5em]">
                  APN-AGR-INST-VERIFIED • {agreement.displayId} • PAGE MESH 01
                </p>
                <div className="flex items-center justify-center gap-6">
                  <div className="h-[1px] w-20 bg-border print:bg-black/20" />
                  <ShieldCheck className="w-4 h-4" />
                  <div className="h-[1px] w-20 bg-border print:bg-black/20" />
                </div>
              </div>
              <div className="flex justify-center print:hidden">
                <LegalLinks variant="horizontal" />
              </div>
            </div>
          </div>
        </div>
       </div>
      </div>

      {/* Decline Dialog */}
      <Dialog open={isDeclineDialogOpen} onOpenChange={setIsDeclineDialogOpen}>
        <DialogContent className="max-w-lg rounded-2xl p-6 sm:p-8">
          <DialogHeader>
            <DialogTitle className="text-xl font-black">Decline this agreement?</DialogTitle>
            <DialogDescription>
              Add a short reason so the team can review and update the agreement.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-3">
            <Label htmlFor="decline-reason">Reason</Label>
            <Input
              id="decline-reason"
              value={declineReason}
              onChange={(event) => setDeclineReason(event.target.value)}
              placeholder="Enter the reason for declining"
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => setIsDeclineDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleDecline}
              disabled={isProcessing || !declineReason.trim()}
            >
              {isProcessing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Confirm decline
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Signature Dialog */}
      <Dialog open={isSignDialogOpen} onOpenChange={setIsSignDialogOpen}>
        <DialogContent className="glass-card border-none max-w-xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4 text-center">
            <div className="w-20 h-20 bg-primary/10 rounded-[2rem] flex items-center justify-center mx-auto border border-primary/20">
               <PenTool className="w-10 h-10 text-primary" />
            </div>
            <DialogTitle className="text-3xl font-black tracking-tight uppercase">Strategic Execution</DialogTitle>
            <DialogDescription className="text-lg font-medium">Stabilize your identity handshake for agreement {agreement.displayId}.</DialogDescription>
          </DialogHeader>

          <div className="py-8 space-y-8">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Legal Signatory Name</Label>
              <Input 
                placeholder="Type your name to execute..." 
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
                  Consent to Digital Verification mesh.
                </label>
                <p className="text-[10px] text-muted-foreground leading-relaxed uppercase tracking-widest">
                  Execution recorded via secure registry token and biometric metadata (IP/UA).
                </p>
              </div>
            </div>
          </div>

          <DialogFooter className="pt-8 border-t border-border/20">
             <Button variant="ghost" onClick={() => setIsSignDialogOpen(false)}>Abort</Button>
             <Button 
              onClick={handleSign} 
              disabled={isProcessing || !signatureForm.name || !signatureForm.consent}
              className="px-12 shadow-2xl bg-primary text-white h-14 rounded-2xl font-black uppercase text-xs tracking-widest"
             >
               {isProcessing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <FileSignature className="w-4 h-4 mr-2" />}
               Execute Signature
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
