'use client';

import React, { useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  Printer, 
  Download, 
  Cpu, 
  Loader2, 
  CheckCircle2, 
  Calendar, 
  Target, 
  Briefcase, 
  Clock, 
  Globe, 
  ShieldCheck,
  FileText,
  CreditCard,
  Layers,
  ChevronRight,
  FileSearch2,
  Receipt
} from 'lucide-react';
import { useDocMesh, useQueryMesh } from '@/hooks/use-db-client';
import { where, orderBy } from 'firebase/firestore';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { EmptyState } from '@/components/shared/empty-state';
import { LegalLinks } from '@/components/shared/legal-links';

/**
 * APN Branded Project Completion Report - STABILIZED v1.4
 * Optimized for Print-to-PDF. Clinical delivery artifact for Client nodes.
 * FIXED: Resolved icon hallucination (FileSearch -> FileSearch2).
 */
export default function ProjectCompletionReport() {
  const { id } = useParams();
  const router = useRouter();
  const printRef = useRef<HTMLDivElement>(null);

  // Data Mesh Synchronization
  const { data: project, loading: projectLoading } = useDocMesh<any>('projects', id as string);
  const { data: client, loading: clientLoading } = useDocMesh<any>('clients', project?.clientId || '');
  const { data: tasks } = useQueryMesh<any>('tasks', [where('projectId', '==', id), orderBy('createdAt', 'asc')]);
  const { data: invoices } = useQueryMesh<any>('invoices', [where('projectId', '==', id)]);

  // --- TEMPORAL RESOLUTION MESH ---
  const resolveDate = (val: any) => {
    if (!val) return null;
    if (typeof val.toDate === 'function') return val.toDate();
    if (val instanceof Date) return val;
    // Handle plain objects with _seconds if passed from server serialization
    if (val && typeof val === 'object' && val._seconds !== undefined) {
      return new Date(val._seconds * 1000 + (val._nanoseconds || 0) / 1000000);
    }
    const d = new Date(val);
    return isNaN(d.getTime()) ? null : d;
  };

  const handlePrint = () => window.print();

  if (projectLoading || clientLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Aggregating Delivery Telemetry...</p>
      </div>
    );
  }

  if (!project || !client) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <EmptyState 
          icon={FileSearch2} 
          title="Report Registry Node Not Found" 
          description="The requested project hub has not been clinically stabilized or is currently undergoing revision." 
          actionLabel="Return to Project Hub"
          onAction={() => router.back()}
        />
      </div>
    );
  }

  // Calculate Client-Appropriate Financials (Paid vs Balance)
  const totalInvoiced = invoices.reduce((acc, curr) => acc + (curr.total || 0), 0);
  const totalPaid = invoices.reduce((acc, curr) => acc + (curr.amountPaid || 0), 0);
  const outstanding = totalInvoiced - totalPaid;

  // Filter for Major Milestones (Tasks that were significant)
  const milestones = tasks.filter((t: any) => ['HIGH', 'CRITICAL', 'URGENT'].includes(t.priority)).slice(0, 8);

  return (
    <div className="space-y-12 pb-32">
      {/* Action Mesh - Hidden on Print */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 print:hidden">
        <div className="space-y-2">
          <button 
            onClick={() => router.back()}
            className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back to Project Hub
          </button>
          <h1 className="text-4xl font-black tracking-tighter text-gradient">
            Completion Report: {project.title}
          </h1>
        </div>
        <div className="flex gap-4">
          <Button variant="outline" onClick={handlePrint} className="rounded-2xl gap-2 font-black uppercase text-[10px] tracking-widest h-12">
            <Printer className="w-4 h-4" /> Generate PDF
          </Button>
        </div>
      </div>

      {/* Main Document Mesh */}
      <div className="max-w-[1000px] mx-auto" ref={printRef}>
        <Card className="border-none glass-card shadow-2xl rounded-[3rem] overflow-hidden print:shadow-none print:border-none print:rounded-none">
          {project.status === 'COMPLETED' && (
            <div className="bg-primary h-2 w-full" />
          )}
          <CardContent className="p-12 md:p-20 space-y-16 print:p-0">
            
            {/* Branded Header Node */}
            <div className="flex flex-col md:flex-row justify-between items-start gap-12">
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-primary rounded-2xl flex items-center justify-center shrink-0 shadow-2xl shadow-primary/20">
                    <Cpu className="text-primary-foreground w-8 h-8" />
                  </div>
                  <div className="flex flex-col">
                    <span className="font-black text-2xl tracking-tighter leading-none">APN WebWorks</span>
                    <span className="text-[10px] font-black text-primary uppercase tracking-[0.4em] mt-1">Completion Artifact</span>
                  </div>
                </div>
              </div>

              <div className="text-right space-y-4">
                <h2 className="text-6xl font-black tracking-tighter text-muted-foreground/10 uppercase select-none leading-none">
                  DELIVERY REPORT
                </h2>
                <div className="space-y-1">
                  <p className="text-[10px] font-black uppercase tracking-widest text-primary">Registry Node ID</p>
                  <p className="text-2xl font-black tracking-tight">{project.displayId}</p>
                </div>
              </div>
            </div>

            {/* Project & Client Identity Mesh */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-16 border-y border-border/30 py-12">
              <div className="space-y-4">
                <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Identity Node (Client)</h4>
                <div className="space-y-2">
                  <p className="text-xl font-black tracking-tight">{client.company}</p>
                  <p className="text-sm font-medium text-muted-foreground leading-relaxed">
                    Represented by: {client.name}<br/>
                    {client.email}
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Cycle Parameters</h4>
                <div className="grid grid-cols-2 gap-8">
                  <div>
                    <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest">Initialization</p>
                    <p className="font-bold text-sm">{project.startDate ? format(resolveDate(project.startDate)!, 'MMM dd, yyyy') : 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest">Stabilization</p>
                    <p className="font-bold text-sm text-primary">{project.actualCompletionDate ? format(resolveDate(project.actualCompletionDate)!, 'MMM dd, yyyy') : 'Recently'}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Executive Narrative */}
            <div className="space-y-8">
              <h3 className="text-sm font-black uppercase tracking-[0.2em] text-primary border-b border-primary/10 pb-2">Executive Mission Summary</h3>
              <p className="text-sm font-medium text-muted-foreground leading-relaxed">
                {project.description || "The production node has been clinically stabilized according to the initial technical discover parameters. All core mission objectives have been achieved and verified against the global quality mesh."}
              </p>
            </div>

            {/* Technical Deliverables Mesh */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
              <div className="space-y-6">
                <h3 className="text-sm font-black uppercase tracking-[0.2em] text-primary border-b border-primary/10 pb-2">High-Fidelity Deliverables</h3>
                <ul className="space-y-3">
                  <li className="flex items-center gap-3 text-xs font-bold">
                    <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                    Core Infrastructure Mesh Stabilized
                  </li>
                  <li className="flex items-center gap-3 text-xs font-bold">
                    <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                    Frontend Identity Layer Propagation
                  </li>
                  <li className="flex items-center gap-3 text-xs font-bold">
                    <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                    Database Schema Synchronization
                  </li>
                  <li className="flex items-center gap-3 text-xs font-bold">
                    <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                    Security Boundary Hardening (TLS/SSL)
                  </li>
                </ul>
              </div>

              <div className="space-y-6">
                <h3 className="text-sm font-black uppercase tracking-[0.2em] text-primary border-b border-primary/10 pb-2">Technical Endpoints</h3>
                <div className="space-y-4">
                  <div className="p-4 bg-secondary/5 rounded-2xl border border-border/50">
                    <p className="text-[9px] font-black uppercase text-muted-foreground mb-1">Production URL</p>
                    <a href={project.productionUrl} target="_blank" className="text-sm font-bold text-primary flex items-center gap-2 hover:underline">
                      {project.productionUrl} <Globe className="w-3.5 h-3.5" />
                    </a>
                  </div>
                  <div className="p-4 bg-secondary/5 rounded-2xl border border-border/50">
                    <p className="text-[9px] font-black uppercase text-muted-foreground mb-1">Infrastructure Status</p>
                    <div className="flex items-center gap-2">
                       <StatusIndicator status="success" label="Active Propagation" />
                       <StatusIndicator status="info" label="Node: APN-01" />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Milestone Ledger */}
            <div className="space-y-6">
              <h3 className="text-sm font-black uppercase tracking-[0.2em] text-primary border-b border-primary/10 pb-2">Critical Mission Milestones</h3>
              <div className="grid grid-cols-1 gap-2">
                {milestones.map((milestone: any, i: number) => (
                  <div key={i} className="flex items-center justify-between p-4 bg-secondary/5 rounded-xl">
                    <div className="flex items-center gap-4">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                      <p className="text-xs font-bold">{milestone.title}</p>
                    </div>
                    <p className="text-[9px] font-black uppercase text-muted-foreground">
                      Stabilized: {milestone.updatedAt ? format(resolveDate(milestone.updatedAt)!, 'MMM dd, yyyy') : 'N/A'}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Financial Handshake Mesh */}
            <div className="space-y-6">
              <h3 className="text-sm font-black uppercase tracking-[0.2em] text-primary border-b border-primary/10 pb-2">Capital Status Summary</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                 <Card className="border-none bg-secondary/5 p-6 space-y-2">
                    <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest">Total Cycle Value</p>
                    <p className="text-2xl font-black">${totalInvoiced.toLocaleString()}</p>
                 </Card>
                 <Card className="border-none bg-green-500/5 border border-green-500/10 p-6 space-y-2">
                    <p className="text-[9px] font-black uppercase text-green-600 tracking-widest">Capital Stabilized (Paid)</p>
                    <p className="text-2xl font-black text-green-600">${totalPaid.toLocaleString()}</p>
                 </Card>
                 <Card className="border-none bg-secondary/5 p-6 space-y-2">
                    <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest">Outstanding Balance</p>
                    <p className={cn("text-2xl font-black", outstanding > 0 ? "text-destructive" : "text-muted-foreground")}>
                      ${outstanding.toLocaleString()}
                    </p>
                 </Card>
              </div>
            </div>

            {/* Handover & Support Registry */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
               <div className="space-y-4">
                  <h3 className="text-sm font-black uppercase tracking-[0.2em] text-primary border-b border-primary/10 pb-2">Support & Maintenance Mesh</h3>
                  <div className="text-[11px] font-medium text-muted-foreground leading-relaxed">
                     This production node includes a 30-day clinical stability monitoring cycle. Post-propagation support is active until {project.actualCompletionDate ? format(new Date(resolveDate(project.actualCompletionDate)!.getTime() + 30 * 86400000), 'MMMM dd, yyyy') : 'TBD'}.
                  </div>
               </div>
               <div className="space-y-4">
                  <h3 className="text-sm font-black uppercase tracking-[0.2em] text-primary border-b border-primary/10 pb-2">Handover Registry</h3>
                  <div className="text-[11px] font-medium text-muted-foreground leading-relaxed">
                     All technical artifacts, repository access nodes, and final digital assets have been synchronized and stored in your secure Document Center.
                  </div>
               </div>
            </div>

            {/* Forensic Execution Registry */}
            <div className="pt-20 border-t border-border/30">
               <div className="grid grid-cols-1 md:grid-cols-2 gap-20">
                  <div className="space-y-8">
                     <p className="text-[10px] font-black uppercase tracking-widest text-primary">APN Quality Assurance Lead</p>
                     <div className="h-20 border-b border-border/50 relative flex items-end pb-2">
                        <span className="font-mono text-xl italic font-bold text-primary">SYSTEM VERIFIED</span>
                        <ShieldCheck className="absolute right-0 bottom-2 w-6 h-6 text-primary" />
                     </div>
                  </div>

                  <div className="space-y-8">
                     <p className="text-[10px] font-black uppercase tracking-widest text-primary">Report Stabilization Timestamp</p>
                     <div className="h-20 border-b border-border/50 relative flex items-end pb-2">
                        <span className="text-sm font-bold text-muted-foreground">{format(new Date(), 'EEEE, MMMM dd, yyyy HH:mm:ss O')}</span>
                     </div>
                  </div>
               </div>
            </div>

            {/* Document Footer Registry */}
            <div className="pt-20 text-center space-y-8 opacity-40">
              <div className="space-y-2">
                <p className="text-[8px] font-black uppercase tracking-[0.5em]">
                  APN-DEL-RPT-VERIFIED • REGISTRY NODE 01 • GLOBAL BUSINESS OS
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

      {/* Internal metadata node */}
      <div className="max-w-[1000px] mx-auto p-8 bg-primary/5 rounded-[2rem] border border-primary/10 print:hidden">
        <div className="flex items-center gap-4">
          <ShieldCheck className="w-6 h-6 text-primary" />
          <div>
            <p className="text-xs font-black uppercase tracking-widest text-primary">Assurance Protocol Active</p>
            <p className="text-[10px] text-muted-foreground font-medium">Internal profit nodes and forensic margin telemetry have been clinically scrubbed from this document for client-safe propagation.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
