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
  FileText,
  ChevronRight,
  Settings2,
  Mail
} from 'lucide-react';
import { useQueryMesh } from '@/hooks/use-db-client';
import { where, limit } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PublicLayoutShell } from '@/components/layouts/public-layout-shell';
import type { ManagedContentNode } from '@/types/domain';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { PageBackground } from '@/components/shared/page-background';

/**
 * APN Legal Discovery Node - PRODUCTION STABILIZED v17.0
 * 
 * Clinical public viewport for strategic instruments.
 * ENFORCEMENT: Enforces natural height (no internal scrolls) and safe HTML rendering.
 * DESIGN: Synchronized wide-layout architecture across all policy nodes.
 * RECALIBRATED: Integrated specialized action nodes for Privacy and Cookie policies.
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

  const handleOpenCookieSettings = () => {
    window.dispatchEvent(new Event('apn_open_cookie_settings'));
  };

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

  const isCookiePolicy = slug === 'cookie-policy';
  const isPrivacyPolicy = slug === 'privacy-policy';

  return (
    <PublicLayoutShell>
      <div className="min-h-screen flex flex-col relative">
        
        {/* PHASE 1: DYNAMIC HERO - BRAND SYNCHRONIZED */}
        <section className="relative h-[300px] md:h-[400px] flex items-center overflow-hidden bg-[#051426]">
          <PageBackground config={policyNode.metadata?.backgroundConfig} />
          
          <div className="max-w-7xl mx-auto w-full px-6 relative z-10 flex flex-col justify-center h-full pt-16">
             <div className="space-y-6 md:space-y-8 animate-fade-in-up">
                <button 
                  onClick={() => router.back()} 
                  className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-white/40 hover:text-white transition-all group w-fit"
                >
                   <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> 
                   Back
                </button>
                
                <div className="space-y-4 md:space-y-6">
                   <div className="inline-flex items-center gap-3 px-4 py-1.5 bg-primary/5 rounded-full border border-primary/10 text-[10px] font-black text-apn-cyan uppercase tracking-[0.4em] backdrop-blur-md">
                      <ShieldCheck className="w-4 h-4" /> Strategic Instrument
                   </div>
                   <h1 className="text-4xl md:text-6xl lg:text-7xl font-black tracking-tighter text-white uppercase leading-[1.1] md:leading-none font-headline">
                     {policyNode.title}
                   </h1>
                </div>

                <div className="flex flex-wrap items-center gap-6 md:gap-8 pt-4 text-[10px] font-black uppercase tracking-[0.2em] text-white/40">
                   <span className="flex items-center gap-2.5">
                     <Clock className="w-4 h-4 text-apn-cyan" /> 
                     Updated: {policyNode.updatedAt ? format(policyNode.updatedAt.toDate(), 'MMM dd, yyyy') : 'Recently'}
                   </span>
                   <span className="flex items-center gap-2.5">
                     <Badge variant="outline" className="bg-white/5 text-white border-white/20 font-mono text-[9px] px-3 h-7 flex items-center uppercase tracking-widest">
                       ID: {policyNode.displayId}
                     </Badge>
                   </span>
                </div>
             </div>
          </div>
        </section>

        {/* BREADCRUMBS MESH */}
        <div className="bg-background border-b border-border/40 sticky top-20 z-40">
           <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
              <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground overflow-hidden">
                 <Link href="/" className="hover:text-primary transition-colors shrink-0">Home</Link>
                 <ChevronRight className="w-3 h-3 opacity-40 shrink-0" />
                 <span className="text-primary truncate">Legal</span>
                 <ChevronRight className="w-3 h-3 opacity-40 shrink-0" />
                 <span className="text-primary truncate">{policyNode.title}</span>
              </div>

              {/* Specialized Action Nodes */}
              <div className="flex items-center gap-4">
                 {isCookiePolicy && (
                   <Button 
                    onClick={handleOpenCookieSettings}
                    variant="ghost" 
                    className="h-8 px-4 rounded-xl text-[9px] font-black uppercase tracking-widest gap-2 bg-primary/5 text-primary border border-primary/20"
                   >
                     <Settings2 className="w-3 h-3" /> Manage Preferences
                   </Button>
                 )}
                 {isPrivacyPolicy && (
                   <a href="mailto:privacy@apnwebworks.ca">
                    <Button 
                      variant="ghost" 
                      className="h-8 px-4 rounded-xl text-[9px] font-black uppercase tracking-widest gap-2 bg-accent/5 text-accent border border-accent/20"
                    >
                      <Mail className="w-3 h-3" /> Contact Privacy Office
                    </Button>
                   </a>
                 )}
              </div>
           </div>
        </div>

        {/* PHASE 2: DOCUMENT CORE - NATURAL HEIGHT MESH */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-6 py-16 lg:py-24">
          <div className="animate-fade-in-up">
            
            {/* Scoped Architectural Styling */}
            <style dangerouslySetInnerHTML={{ __html: `
              .apn-policy-mesh {
                color: hsl(var(--foreground));
                font-size: 1rem;
                line-height: 1.8;
                font-weight: 500;
                overflow-wrap: break-word;
                word-wrap: break-word;
                word-break: break-word;
              }
              @media (min-width: 768px) {
                .apn-policy-mesh { font-size: 1.1rem; }
              }
              .apn-policy-mesh h1, .apn-policy-mesh h2, .apn-policy-mesh h3 {
                color: hsl(var(--primary));
                margin-top: 2.5em;
                margin-bottom: 0.75em;
                font-weight: 800;
                line-height: 1.2;
                text-transform: uppercase;
                letter-spacing: -0.02em;
                font-family: var(--font-headline);
              }
              .dark .apn-policy-mesh h1, .dark .apn-policy-mesh h2, .dark .apn-policy-mesh h3 {
                color: #ffffff;
              }
              .apn-policy-mesh h1 { font-size: 2rem; }
              @media (min-width: 768px) { .apn-policy-mesh h1 { font-size: 2.5rem; } }
              .apn-policy-mesh h2 { font-size: 1.5rem; border-left: 4px solid hsl(var(--primary)); padding-left: 1rem; }
              @media (min-width: 768px) { .apn-policy-mesh h2 { font-size: 1.8rem; padding-left: 1.5rem; } }
              .apn-policy-mesh h3 { font-size: 1.2rem; }
              .apn-policy-mesh p { margin-bottom: 1.5em; opacity: 0.85; }
              .apn-policy-mesh ul, .apn-policy-mesh ol { margin-bottom: 2em; padding-left: 1.25rem; list-style-type: square; }
              .apn-policy-mesh li { margin-bottom: 1em; opacity: 0.85; }
              .apn-policy-mesh strong { color: hsl(var(--primary)); font-weight: 900; }
              .dark .apn-policy-mesh strong { color: #ffffff; }
              .apn-policy-mesh a { color: #0dafbe; text-decoration: underline; font-weight: 700; transition: opacity 0.3s; }
              .apn-policy-mesh a:hover { opacity: 0.7; }
              .apn-policy-mesh table { width: 100%; border-collapse: collapse; margin: 3em 0; background: hsl(var(--secondary) / 0.1); border-radius: 1rem; display: block; overflow-x: auto; }
              .apn-policy-mesh th, .apn-policy-mesh td { border: 1px solid hsl(var(--border) / 0.5); padding: 15px; text-align: left; min-width: 150px; }
              @media (min-width: 768px) { .apn-policy-mesh th, .apn-policy-mesh td { padding: 20px; } }
              .apn-policy-mesh th { background: hsl(var(--secondary) / 0.3); font-weight: 800; text-transform: uppercase; font-size: 10px; tracking-widest: 0.1em; }
              ${policyNode.body.css || ''}
            `}} />

            <div 
              className="apn-policy-mesh"
              dangerouslySetInnerHTML={{ __html: sanitizedHtml }} 
            />

            {/* Compliance Identity Footer */}
            <div className="mt-24 md:mt-32 pt-12 md:pt-16 border-t border-border/20 flex flex-col md:flex-row items-center justify-between gap-8 opacity-40 select-none">
               <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-primary/5 rounded-2xl flex items-center justify-center border border-primary/10">
                     <Lock className="w-6 h-6 text-primary" />
                  </div>
                  <div className="space-y-0.5">
                     <p className="text-[10px] font-black uppercase tracking-[0.3em]">Identity Protected Mesh</p>
                     <p className="text-[8px] font-black uppercase tracking-[0.1em]">Verification Node: APN-SEC-V8</p>
                  </div>
               </div>
               <div className="text-center md:text-right space-y-1">
                  <p className="text-[9px] font-black uppercase tracking-[0.5em] text-foreground">APN-LEGAL-REGISTRY • {policyNode.displayId}</p>
                  <p className="text-[7px] font-bold uppercase opacity-60">Handshake Time: {policyNode.updatedAt ? format(policyNode.updatedAt.toDate(), 'PPPpp') : 'Syncing...'}</p>
               </div>
            </div>
          </div>
        </main>

        {/* PHASE 3: REPUTATION TERMINUS */}
        <section className="py-16 bg-secondary/5 border-t border-border/10">
           <div className="max-w-7xl mx-auto px-6 text-center space-y-8 opacity-30 select-none">
              <div className="flex items-center justify-center gap-6">
                 <div className="h-px w-16 md:w-24 bg-foreground" />
                 <Cpu className="w-6 h-6" />
                 <div className="h-px w-16 md:w-24 bg-foreground" />
              </div>
              <p className="text-[9px] font-black uppercase tracking-[0.5em] text-muted-foreground max-w-xl mx-auto leading-loose text-center">
                ZERO-TRUST ARCHITECTURE • STABILIZED IN REGISTRY NODE 01 • GLOBAL BUSINESS OS MESH
              </p>
           </div>
        </section>
      </div>
    </PublicLayoutShell>
  );
}
