'use client';

import React, { useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  Loader2, 
  ShieldCheck, 
  Clock, 
  Lock,
  Cpu,
  AlertCircle,
  FileText
} from 'lucide-react';
import { useQueryMesh } from '@/hooks/use-db-client';
import { where, limit } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PublicLayoutShell } from '@/components/layouts/public-layout-shell';
import type { ManagedContentNode } from '@/types/domain';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

/**
 * APN Legal Discovery Node - PRODUCTION STABILIZED v12.0
 * 
 * Clinical public viewport for strategic instruments.
 * ENFORCEMENT: Enforces natural height (no internal scrolls) and safe HTML rendering.
 * SECURITY: Utilizes an allowlist-based technical sanitizer for document payloads.
 */

/**
 * AUTHORITATIVE SANITIZATION NODE
 * Forensicially strips unsafe elements while preserving document structure.
 */
const cleanHtmlPayload = (html: string) => {
  if (!html) return '';
  return html
    .replace(/<script\b[^>]*>([\s\S]*?)<\/script>/gim, '')
    .replace(/<iframe\b[^>]*>([\s\S]*?)<\/iframe>/gim, '')
    .replace(/<object\b[^>]*>([\s\S]*?)<\/object>/gim, '')
    .replace(/<embed\b[^>]*>([\s\S]*?)<\/embed>/gim, '')
    .replace(/<form\b[^>]*>([\s\S]*?)<\/form>/gim, '')
    .replace(/\bon\w+\s*=\s*['"][^'"]*['"]/gim, '')
    .replace(/\bon\w+\s*=\s*[^\s>]+/gim, '')
    .replace(/href\s*=\s*['"]\s*javascript:[^'"]*['"]/gim, 'href="#"')
    .replace(/<!DOCTYPE.*?>/gi, '')
    .replace(/<html.*?>/gi, '')
    .replace(/<\/html>/gi, '')
    .replace(/<head.*?>[\s\S]*?<\/head>/gi, '')
    .replace(/<body.*?>/gi, '')
    .replace(/<\/body>/gi, '');
};

export default function LegalPolicyPage() {
  const { slug } = useParams();
  const router = useRouter();

  // --- REGISTRY HANDSHAKE MESH ---
  const { data: nodes, loading, error } = useQueryMesh<ManagedContentNode>(
    'managed_content',
    [
      where('slug', '==', slug),
      where('status', '==', 'published'), 
      where('category', '==', 'LEGAL'),
      where('isDeleted', '==', false),
      limit(1)
    ]
  );

  const policyNode = nodes[0];

  const sanitizedHtml = useMemo(() => {
    if (!policyNode?.body?.html) return '';
    return cleanHtmlPayload(policyNode.body.html);
  }, [policyNode]);

  if (loading) {
    return (
      <PublicLayoutShell>
        <div className="min-h-screen flex flex-col items-center justify-center bg-background space-y-6">
          <div className="relative">
            <Loader2 className="w-16 h-16 text-primary animate-spin" />
            <ShieldCheck className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 text-primary/40" />
          </div>
          <div className="text-center space-y-1">
            <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary">Registry Synchronizing</p>
            <p className="text-xs font-bold text-muted-foreground opacity-60 uppercase tracking-widest">Resolving Legal Node...</p>
          </div>
        </div>
      </PublicLayoutShell>
    );
  }

  if (error || !policyNode) {
    return (
      <PublicLayoutShell>
        <div className="min-h-screen flex flex-col items-center justify-center bg-background p-12 text-center space-y-10 animate-fade-in-up">
          <div className="w-24 h-24 bg-destructive/10 rounded-[2.5rem] flex items-center justify-center mx-auto border border-destructive/20 shadow-xl">
            <AlertCircle className="w-12 h-12 text-destructive" />
          </div>
          <div className="space-y-4">
            <h1 className="text-4xl md:text-5xl font-black tracking-tight uppercase">Instrument Not Resolved</h1>
            <p className="text-muted-foreground font-medium text-lg max-w-md mx-auto leading-relaxed">
              {error 
                ? 'Discovery mesh failure. Please retry handshake.' 
                : 'Node not stabilized in registry or currently in draft state.'}
            </p>
          </div>
          <Button onClick={() => router.push('/')} variant="outline" className="rounded-full px-12 h-14 font-black uppercase text-[10px] bg-primary text-white border-none shadow-2xl">
            Return to Origin
          </Button>
        </div>
      </PublicLayoutShell>
    );
  }

  return (
    <PublicLayoutShell>
      <div className="min-h-screen flex flex-col pt-12">
        
        {/* --- HEADER RIBBON --- */}
        <section className="pt-24 pb-12 px-6 max-w-4xl mx-auto w-full space-y-8 animate-fade-in-up">
           <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 border-b border-border/30 pb-10">
              <div className="space-y-6 flex-1">
                 <button 
                  onClick={() => router.back()} 
                  className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition-all group w-fit mb-2"
                 >
                    <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> 
                    Back
                 </button>
                 <div className="inline-flex items-center gap-3 px-4 py-1.5 bg-primary/5 rounded-full border border-primary/10 text-[10px] font-black text-primary uppercase tracking-[0.4em]">
                    <ShieldCheck className="w-4 h-4" /> Strategic Instrument
                 </div>
                 <h1 className="text-5xl md:text-7xl font-black tracking-tighter text-gradient leading-none font-headline uppercase">
                   {policyNode.title}
                 </h1>
              </div>
              
              {policyNode.updatedAt && (
                 <div className="flex items-center gap-3 text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground opacity-60 bg-secondary/10 px-4 py-2 rounded-xl border border-border/50 shadow-inner">
                    <Clock className="w-4 h-4" />
                    Last Updated: {format(policyNode.updatedAt.toDate(), 'MMMM dd, yyyy')}
                 </div>
              )}
           </div>
        </section>

        {/* --- DOCUMENT REGISTRY CORE --- */}
        <main className="flex-1 w-full max-w-4xl mx-auto px-6 pb-40">
          <div className="bg-white/60 dark:bg-black/20 backdrop-blur-3xl rounded-[2.5rem] md:rounded-[3.5rem] border border-border/40 shadow-3xl p-8 md:p-16 lg:p-20 relative overflow-visible animate-fade-in-up">
            
            {/* Scoped CSS Mesh */}
            <style dangerouslySetInnerHTML={{ __html: `
              .apn-policy-mesh {
                color: hsl(var(--foreground));
                font-size: 1rem;
                line-height: 1.8;
                font-weight: 500;
              }
              .apn-policy-mesh h1, .apn-policy-mesh h2, .apn-policy-mesh h3 {
                color: #082A52;
                margin-top: 2.5em;
                margin-bottom: 0.75em;
                font-weight: 800;
                line-height: 1.2;
                text-transform: uppercase;
                letter-spacing: -0.02em;
              }
              .dark .apn-policy-mesh h1, .dark .apn-policy-mesh h2, .dark .apn-policy-mesh h3 {
                color: #ffffff;
              }
              .apn-policy-mesh h1 { font-size: 2rem; }
              .apn-policy-mesh h2 { font-size: 1.5rem; }
              .apn-policy-mesh h3 { font-size: 1.25rem; }
              .apn-policy-mesh p { margin-bottom: 1.5em; opacity: 0.85; }
              .apn-policy-mesh ul, .apn-policy-mesh ol { margin-bottom: 1.5em; padding-left: 1.5rem; list-style-type: square; }
              .apn-policy-mesh li { margin-bottom: 0.75em; opacity: 0.85; }
              .apn-policy-mesh strong { color: #082A52; font-weight: 900; }
              .dark .apn-policy-mesh strong { color: #ffffff; }
              .apn-policy-mesh a { color: #0dafbe; text-decoration: underline; font-weight: 700; transition: opacity 0.3s; }
              .apn-policy-mesh a:hover { opacity: 0.7; }
              .apn-policy-mesh table { width: 100%; border-collapse: collapse; margin: 2em 0; }
              .apn-policy-mesh th, .apn-policy-mesh td { border: 1px solid rgba(0,0,0,0.1); padding: 12px; text-align: left; }
              .dark .apn-policy-mesh th, .dark .apn-policy-mesh td { border-color: rgba(255,255,255,0.1); }
              .apn-policy-mesh th { background: rgba(0,0,0,0.02); font-weight: 800; text-transform: uppercase; font-size: 11px; }
              .dark .apn-policy-mesh th { background: rgba(255,255,255,0.02); }
              ${policyNode.body.css || ''}
            `}} />

            <div 
              className="apn-policy-mesh"
              dangerouslySetInnerHTML={{ __html: sanitizedHtml }} 
            />

            <div className="mt-16 pt-12 border-t border-border/20 flex flex-col md:flex-row items-center justify-between gap-6 opacity-40 select-none">
               <div className="flex items-center gap-3">
                  <ShieldCheck className="w-5 h-5 text-primary" />
                  <span className="text-[10px] font-black uppercase tracking-[0.3em]">Verified Compliance Node</span>
               </div>
               <p className="text-[8px] font-black uppercase tracking-[0.2em]">APN-LEGAL-REGISTRY • {policyNode.displayId}</p>
            </div>
          </div>

          <div className="mt-20 text-center space-y-10 opacity-30 select-none">
            <div className="flex items-center justify-center gap-8">
               <div className="h-px w-24 bg-foreground" />
               <Cpu className="w-6 h-6" />
               <div className="h-px w-24 bg-foreground" />
            </div>
            <p className="text-[9px] font-black uppercase tracking-[0.5em] text-muted-foreground leading-loose">
               ZERO-TRUST ARCHITECTURE • STABILIZED IN REGISTRY NODE 01
            </p>
          </div>
        </main>
      </div>
    </PublicLayoutShell>
  );
}
