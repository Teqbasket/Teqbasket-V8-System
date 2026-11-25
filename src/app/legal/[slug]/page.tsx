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
  AlertCircle
} from 'lucide-react';
import { useQueryMesh } from '@/hooks/use-db-client';
import { where, limit } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PublicLayoutShell } from '@/components/layouts/public-layout-shell';
import type { ManagedContentNode } from '@/types/domain';
import { format } from 'date-fns';

/**
 * APN Legal Discovery Node - SECURITY HARDENED v11.1
 * 
 * Clinical public viewport for strategic instruments.
 */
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

  /**
   * AUTHORITATIVE SANITIZATION NODE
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

  const previewContent = useMemo(() => {
    if (!policyNode?.body) return '';
    
    const sanitizedHtml = cleanHtmlPayload(policyNode.body.html);
    
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1">
          <style>
            body { 
              margin: 0; 
              padding: 40px; 
              font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; 
              color: #1a1a1a; 
              background: transparent; 
              line-height: 1.8;
              font-size: 16px;
            }
            h1, h2, h3 { color: #082A52; margin-top: 2em; letter-spacing: -0.02em; text-transform: uppercase; font-weight: 800; }
            p { margin-bottom: 1.5em; color: #444; }
            ul, ol { margin-bottom: 1.5em; padding-left: 1.5rem; }
            li { margin-bottom: 0.5em; }
            table { width: 100%; border-collapse: collapse; margin: 2em 0; font-size: 14px; }
            th, td { border: 1px solid #e2e8f0; padding: 12px; text-align: left; }
            th { background: #f8fafc; font-weight: 800; text-transform: uppercase; font-size: 11px; color: #082A52; }
            @media (prefers-color-scheme: dark) {
              body { color: #e2e8f0; }
              h1, h2, h3 { color: #38bdf8; }
              p { color: #94a3b8; }
              th { background: #1e293b; color: #f8fafc; }
              th, td { border-color: #334155; }
            }
            ${policyNode.body.css || ''}
          </style>
        </head>
        <body>
          <div id="apn-legal-mesh">
            ${sanitizedHtml}
          </div>
        </body>
      </html>
    `;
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
            {error ? <AlertCircle className="w-12 h-12 text-destructive" /> : <ShieldCheck className="w-12 h-12 text-destructive" />}
          </div>
          <div className="space-y-4">
            <h1 className="text-4xl md:text-5xl font-black tracking-tight uppercase">Instrument Not Resolved</h1>
            <p className="text-muted-foreground font-medium text-lg max-w-md mx-auto leading-relaxed">
              {error 
                ? 'Discovery mesh failure. Please retry handshake.' 
                : 'Node not stabilized in registry.'}
            </p>
          </div>
          <Button onClick={() => router.push('/')} variant="outline" className="rounded-full px-12 h-14 font-black uppercase text-[10px] bg-primary text-white border-none">
            Return to Origin
          </Button>
        </div>
      </PublicLayoutShell>
    );
  }

  return (
    <PublicLayoutShell>
      <div className="min-h-screen flex flex-col pt-12">
        <section className="pt-24 pb-12 px-6 max-w-4xl mx-auto w-full space-y-8">
           <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 border-b border-border/30 pb-10">
              <div className="space-y-6">
                 <button onClick={() => router.back()} className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition-all group w-fit mb-2">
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
                 <div className="flex items-center gap-3 text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground opacity-60 bg-secondary/10 px-4 py-2 rounded-xl border border-border/50">
                    <Clock className="w-4 h-4" />
                    Last Updated: {format(policyNode.updatedAt.toDate(), 'MMMM dd, yyyy')}
                 </div>
              )}
           </div>
        </section>

        <main className="flex-1 w-full max-w-4xl mx-auto px-6 pb-32">
          <div className="bg-white/60 dark:bg-black/20 backdrop-blur-3xl rounded-[3.5rem] border border-border/40 shadow-2xl overflow-hidden min-h-[800px] relative">
            <iframe className="w-full h-full min-h-[1000px] border-none" title={`${policyNode.title} Propagation`} srcDoc={previewContent} sandbox="allow-same-origin" />
            <div className="absolute bottom-10 right-10 flex items-center gap-3 px-6 py-3 bg-background/90 dark:bg-black/80 backdrop-blur-2xl rounded-2xl border border-border/50 shadow-2xl opacity-60 hover:opacity-100 transition-opacity">
               <Lock className="w-4 h-4 text-primary" />
               <span className="text-[9px] font-black uppercase tracking-[0.3em] text-foreground">Encrypted Registry Node</span>
            </div>
          </div>
        </main>
      </div>
    </PublicLayoutShell>
  );
}
