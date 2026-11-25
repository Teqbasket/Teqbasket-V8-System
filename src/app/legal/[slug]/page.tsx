import React from 'react';
import { notFound } from 'next/navigation';
import { 
  ShieldCheck, 
  Clock, 
  Lock,
  Cpu,
  ChevronRight
} from 'lucide-react';
import { adminDb } from '@/core/firebase/admin';
import { Badge } from '@/components/ui/badge';
import { PublicLayoutShell } from '@/components/layouts/public-layout-shell';
import type { Metadata } from 'next';
import type { ManagedContentNode } from '@/types/domain';
import { format } from 'date-fns';
import { cleanHtmlPayload } from '@/lib/html-utils';
import Link from 'next/link';
import { PageBackground } from '@/components/shared/page-background';
import { LegalActions, LegalBackButton } from '@/components/legal/legal-actions';

/**
 * APN Legal Discovery Node - SERVER AUTHORITATIVE v20.0
 * 
 * Clinical public viewport for strategic instruments.
 * Synchronized with the global registry node 01.
 * ENFORCEMENT: Natural height rendering with secure server-side sanitization.
 */

interface PageProps {
  params: Promise<{ slug: string }>;
}

async function getPolicyData(slug: string): Promise<ManagedContentNode | null> {
  if (!adminDb) return null;
  
  try {
    const snap = await adminDb.collection('managed_content')
      .where('slug', '==', slug)
      .where('status', '==', 'published') 
      .where('category', '==', 'LEGAL')
      .where('isDeleted', '==', false)
      .limit(1)
      .get();

    if (snap.empty) return null;
    
    const doc = snap.docs[0];
    return { id: doc.id, ...doc.data() } as ManagedContentNode;
  } catch (e) {
    console.error('[LEGAL REGISTRY] Node resolution failure:', e);
    return null;
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const policy = await getPolicyData(slug);

  if (!policy) return { title: 'Instrument Not Found' };

  return {
    title: policy.seo?.title || policy.title,
    description: policy.seo?.description || policy.description,
    openGraph: {
      title: policy.seo?.title || policy.title,
      description: policy.seo?.description || policy.description,
      type: 'article',
    },
    alternates: {
      canonical: `/legal/${slug}`,
    }
  };
}

export default async function LegalPolicyPage({ params }: PageProps) {
  const { slug } = await params;
  const policy = await getPolicyData(slug);

  if (!policy) {
    notFound();
  }

  const sanitizedHtml = cleanHtmlPayload(policy.body?.html || '');
  const scopedCss = policy.body?.css ? `.apn-policy-mesh { ${policy.body.css} }` : '';
  const dateLabel = policy.updatedAt ? format(policy.updatedAt.toDate(), 'MMM dd, yyyy') : 'Recently';

  return (
    <PublicLayoutShell>
      <div className="min-h-screen flex flex-col relative">
        
        {/* PHASE 1: DYNAMIC HERO - BRAND SYNCHRONIZED */}
        <section className="relative h-[300px] md:h-[400px] flex items-center overflow-hidden bg-[#051426]">
          <PageBackground config={policy.metadata?.backgroundConfig} />
          
          <div className="max-w-7xl mx-auto w-full px-6 relative z-10 flex flex-col justify-center h-full pt-16">
             <div className="space-y-6 md:space-y-8">
                <LegalBackButton />
                
                <div className="space-y-4 md:space-y-6">
                   <div className="inline-flex items-center gap-3 px-4 py-1.5 bg-primary/5 rounded-full border border-primary/10 text-[10px] font-black text-apn-cyan uppercase tracking-[0.4em] backdrop-blur-md">
                      <ShieldCheck className="w-4 h-4" /> Strategic Instrument
                   </div>
                   <h1 className="text-4xl md:text-6xl lg:text-7xl font-black tracking-tighter text-white uppercase leading-[1.1] md:leading-none font-headline">
                     {policy.title}
                   </h1>
                </div>

                <div className="flex flex-wrap items-center gap-6 md:gap-8 pt-4 text-[10px] font-black uppercase tracking-[0.2em] text-white/40">
                   <span className="flex items-center gap-2.5">
                     <Clock className="w-4 h-4 text-apn-cyan" /> 
                     Updated: {dateLabel}
                   </span>
                   <span className="flex items-center gap-2.5">
                     <Badge variant="outline" className="bg-white/5 text-white border-white/20 font-mono text-[9px] px-3 h-7 flex items-center uppercase tracking-widest">
                       ID: {policy.displayId}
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
                 <span className="text-primary truncate">{policy.title}</span>
              </div>

              {/* Specialized Action Nodes */}
              <LegalActions slug={slug} />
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
              ${scopedCss}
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
                  <p className="text-[9px] font-black uppercase tracking-[0.5em] text-foreground">APN-LEGAL-REGISTRY • {policy.displayId}</p>
                  <p className="text-[7px] font-bold uppercase opacity-60">Handshake Time: {policy.updatedAt ? format(policy.updatedAt.toDate(), 'PPPpp') : 'Syncing...'}</p>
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
              <p className="text-[9px] font-black uppercase tracking-[0.5em] text-muted-foreground max-xl mx-auto leading-loose text-center">
                ZERO-TRUST ARCHITECTURE • STABILIZED IN REGISTRY NODE 01 • GLOBAL BUSINESS OS MESH
              </p>
           </div>
        </section>
      </div>
    </PublicLayoutShell>
  );
}
