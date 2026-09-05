'use client';

import React, { useMemo, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  Loader2, 
  ShieldCheck, 
  ChevronRight,
  Zap,
  Briefcase,
  Lock,
  Globe,
  Share2,
  Clock
} from 'lucide-react';
import { useQueryMesh } from '@/hooks/use-db-client';
import { where, limit } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PublicLayoutShell } from '@/components/layouts/public-layout-shell';
import { GlassButton } from '@/components/shared/glass';
import type { ManagedContentNode } from '@/types/domain';
import { format } from 'date-fns';
import Link from 'next/link';

/**
 * APN Service Detail Node - SLUG RESOLUTION STABILIZED
 * 
 * Orchestrates the clinical discovery of a specific technical service.
 * Projects the high-fidelity HTML/CSS payload defined in the CMS Architect.
 */
export default function ServiceDetailPage() {
  const params = useParams();
  const slug = params?.slug as string;
  const router = useRouter();

  // --- REGISTRY HANDSHAKE MESH ---
  const { data: nodes, loading, error } = useQueryMesh<ManagedContentNode>(
    'managed_content',
    [
      where('slug', '==', slug),
      where('status', '==', 'published'),
      where('category', '==', 'SERVICE'),
      limit(1)
    ]
  );

  const service = nodes[0];

  const previewContent = useMemo(() => {
    if (!service?.body) return '';
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1">
          <style>
            body { 
              margin: 0; 
              padding: 60px 40px; 
              font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; 
              color: #1a1a1a; 
              background: transparent; 
              line-height: 1.8;
              font-size: 18px;
            }
            h1, h2, h3 { color: #082A52; margin-top: 2em; letter-spacing: -0.02em; }
            p { margin-bottom: 1.5em; color: #444; }
            ul, ol { margin-bottom: 1.5em; }
            li { margin-bottom: 0.5em; }
            img { max-width: 100%; border-radius: 2rem; box-shadow: 0 20px 50px rgba(0,0,0,0.1); margin: 2em 0; }
            .accent { color: #0C92A1; font-weight: 800; }
            ${service.body.css || ''}
          </style>
        </head>
        <body>
          ${service.body.html || ''}
        </body>
      </html>
    `;
  }, [service]);

  if (loading) {
    return (
      <PublicLayoutShell>
        <div className="min-h-screen flex flex-col items-center justify-center bg-background space-y-6">
          <div className="relative">
            <Loader2 className="w-16 h-16 text-primary animate-spin" />
            <Zap className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 text-primary" />
          </div>
          <div className="text-center space-y-1">
            <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary">Discovery Synchronizing</p>
            <p className="text-xs font-bold text-muted-foreground opacity-60 uppercase tracking-widest">Resolving Technical Payload...</p>
          </div>
        </div>
      </PublicLayoutShell>
    );
  }

  if (!service || error) {
    return (
      <PublicLayoutShell>
        <div className="min-h-screen flex flex-col items-center justify-center bg-background p-12 text-center space-y-10 animate-fade-in-up">
          <div className="w-24 h-24 bg-destructive/10 rounded-[2.5rem] flex items-center justify-center mx-auto border border-destructive/20">
            <Zap className="w-12 h-12 text-destructive" />
          </div>
          <div className="space-y-4">
            <h1 className="text-4xl md:text-5xl font-black tracking-tight uppercase">Service Not Resolved</h1>
            <p className="text-muted-foreground font-medium text-lg max-w-md mx-auto leading-relaxed">
              The requested service node has not been clinically stabilized or is currently undergoing technical maintenance.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button onClick={() => router.push('/services')} variant="outline" className="rounded-2xl px-10 h-14 font-black uppercase text-[10px] tracking-widest">
              Browse Service Directory
            </Button>
            <Button onClick={() => router.push('/')} className="rounded-2xl px-10 h-14 font-black uppercase text-[10px] tracking-widest bg-primary">
              Return to Origin
            </Button>
          </div>
        </div>
      </PublicLayoutShell>
    );
  }

  return (
    <PublicLayoutShell>
      <div className="min-h-screen flex flex-col pt-12">
        
        {/* PHASE 1: NARRATIVE HEADER */}
        <section className="pt-24 pb-12 px-6 max-w-7xl mx-auto w-full space-y-8 text-center md:text-left">
           <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 mb-4">
              <button 
                onClick={() => router.back()}
                className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.25em] text-muted-foreground hover:text-primary transition-all group w-fit"
              >
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> 
                Registry Return
              </button>
              
              <div className="flex flex-wrap items-center gap-4 justify-center md:justify-end">
                <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20 font-mono text-[9px] px-4 h-9 flex items-center uppercase tracking-widest">
                  SERVICE-ID: {service.displayId}
                </Badge>
                <div className="hidden sm:flex gap-2">
                   <Button variant="ghost" size="icon" className="rounded-xl border border-border/50 h-9 w-9"><Share2 className="w-4 h-4" /></Button>
                </div>
                <Link href="/bookings/new">
                  <GlassButton className="px-10 h-12 bg-primary text-primary-foreground border-primary text-[10px] font-black uppercase tracking-[0.15em] shadow-2xl">
                    Request Deployment
                    <ChevronRight className="w-4 h-4 ml-2" />
                  </GlassButton>
                </Link>
              </div>
           </div>

           <div className="space-y-6 animate-fade-in-up">
              <div className="inline-flex items-center gap-3 px-5 py-2 bg-primary/5 rounded-full border border-primary/10 text-[10px] font-black text-primary uppercase tracking-[0.4em]">
                 <Zap className="w-4 h-4 fill-current" /> Technical Delivery Mesh
              </div>
              
              <h1 className="text-5xl md:text-8xl font-black tracking-tighter text-gradient leading-[0.85] font-headline uppercase">
                {service.title}
              </h1>
              
              <p className="text-lg md:text-2xl text-muted-foreground max-w-4xl font-medium leading-relaxed tracking-tight">
                {service.description}
              </p>

              <div className="flex flex-wrap items-center justify-center md:justify-start gap-8 pt-4 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/60">
                 <span className="flex items-center gap-2.5"><Globe className="w-4 h-4 text-primary" /> Global Propagation Active</span>
                 <span className="flex items-center gap-2.5"><Clock className="w-4 h-4 text-primary" /> Discovery Stabilized</span>
                 <span className="flex items-center gap-2.5"><ShieldCheck className="w-4 h-4 text-primary" /> Quality Mesh Verified</span>
              </div>
           </div>
        </section>

        {/* PHASE 2: TECHNICAL PAYLOAD PROJECTION */}
        <main className="flex-1 w-full max-w-7xl mx-auto px-6 pb-32">
          <div className="bg-white/60 dark:bg-black/20 backdrop-blur-3xl rounded-[3.5rem] border border-border/40 shadow-[0_50px_100px_-20px_rgba(0,0,0,0.1)] overflow-hidden min-h-[800px] relative transition-all duration-700 hover:shadow-primary/5">
            <iframe 
              className="w-full h-full min-h-[1000px] border-none"
              title={`${service.title} Technical Specification`}
              srcDoc={previewContent}
              sandbox="allow-scripts"
            />
            
            {/* Security Overlay Node */}
            <div className="absolute bottom-10 right-10 flex items-center gap-3 px-6 py-3 bg-background/90 dark:bg-black/80 backdrop-blur-2xl rounded-2xl border border-border/50 shadow-2xl opacity-60 hover:opacity-100 transition-opacity">
               <Lock className="w-4 h-4 text-primary" />
               <span className="text-[9px] font-black uppercase tracking-[0.3em] text-foreground">Authoritative Registry Projection</span>
            </div>
          </div>

          {/* PHASE 3: TERMINUS FOOTER */}
          <div className="mt-20 text-center space-y-8">
            <div className="flex items-center justify-center gap-8 opacity-20">
               <div className="h-px w-24 bg-foreground" />
               <Cpu className="w-6 h-6" />
               <div className="h-px w-24 bg-foreground" />
            </div>
            <p className="text-[10px] font-black uppercase tracking-[0.5em] text-muted-foreground/40 max-w-lg mx-auto leading-loose">
              APN-SERVICE-ID: {service.displayId} • ENCRYPTED PROJECTION • ZERO-TRUST ARCHITECTURE • STABILIZED IN REGISTRY NODE 01
            </p>
          </div>
        </main>
      </div>
    </PublicLayoutShell>
  );
}

