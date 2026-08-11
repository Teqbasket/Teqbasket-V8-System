
'use client';

import React, { useRef } from 'react';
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
  FileText
} from 'lucide-react';
import { useDocMesh } from '@/hooks/use-db-client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { useToast } from '@/hooks/use-toast';

export default function AgreementDocument() {
  const { id } = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const printRef = useRef<HTMLDivElement>(null);
  
  const { data: agreement, loading: agreementLoading } = useDocMesh<any>('agreements', id as string);
  const { data: client, loading: clientLoading } = useDocMesh<any>('clients', agreement?.clientId || '');
  const { data: project } = useDocMesh<any>('projects', agreement?.projectId || '');

  const handlePrint = () => window.print();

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
          <h1 className="text-4xl font-black tracking-tighter text-gradient">
            Agreement Node {agreement.displayId}
          </h1>
        </div>
        <div className="flex gap-4">
          <Button variant="outline" onClick={handlePrint} className="rounded-2xl gap-2 font-black uppercase text-[10px] tracking-widest h-12">
            <Printer className="w-4 h-4" /> Print Instrument
          </Button>
          <Button className="rounded-2xl gap-2 font-black uppercase text-[10px] tracking-widest h-12 shadow-2xl shadow-primary/20">
            <Mail className="w-4 h-4" /> Propagate to Client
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
                          <span className="font-mono text-xl italic font-bold">{agreement.signatures.apn.name}</span>
                        ) : (
                          <span className="text-[10px] font-bold text-muted-foreground opacity-30 italic">Registry Node Awaiting Initialization</span>
                        )}
                        <FileSignature className="absolute right-0 bottom-2 w-6 h-6 text-muted-foreground/20" />
                     </div>
                     <div className="grid grid-cols-2 gap-4 text-[9px] font-black uppercase tracking-widest text-muted-foreground">
                        <div>Date: {agreement.signatures?.apn ? format(agreement.signatures.apn.timestamp.toDate(), 'yyyy-MM-dd') : '---'}</div>
                        <div>ID: {agreement.signatures?.apn?.uid || '---'}</div>
                     </div>
                  </div>

                  <div className="space-y-8">
                     <p className="text-[10px] font-black uppercase tracking-widest text-primary">Client Authorized Signatory</p>
                     <div className="h-20 border-b border-border/50 relative flex items-end pb-2">
                        {agreement.signatures?.client ? (
                          <span className="font-mono text-xl italic font-bold">{agreement.signatures.client.name}</span>
                        ) : (
                          <span className="text-[10px] font-bold text-muted-foreground opacity-30 italic">Client Node Awaiting Execution</span>
                        )}
                        <FileSignature className="absolute right-0 bottom-2 w-6 h-6 text-muted-foreground/20" />
                     </div>
                     <div className="grid grid-cols-2 gap-4 text-[9px] font-black uppercase tracking-widest text-muted-foreground">
                        <div>Date: {agreement.signatures?.client ? format(agreement.signatures.client.timestamp.toDate(), 'yyyy-MM-dd') : '---'}</div>
                        <div>IP: {agreement.signatures?.client?.ip || '---'}</div>
                     </div>
                  </div>
               </div>
            </div>

            {/* Document Footer Registry */}
            <div className="pt-20 text-center space-y-4 opacity-40">
              <p className="text-[8px] font-black uppercase tracking-[0.5em]">
                APN-AGR-INST-VERIFIED • REGISTRY NODE 01 • GLOBAL BUSINESS OS
              </p>
              <div className="flex items-center justify-center gap-6">
                <div className="h-[1px] w-20 bg-border" />
                <ShieldCheck className="w-4 h-4" />
                <div className="h-[1px] w-20 bg-border" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
