
import React from 'react';
import { notFound } from 'next/navigation';
import { 
  ArrowLeft, 
  Cpu, 
  Loader2, 
  ShieldCheck, 
  ChevronRight,
  Zap,
  Briefcase
} from 'lucide-react';
import { adminDb } from '@/core/firebase/admin';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PublicLayoutShell } from '@/components/layouts/public-layout-shell';
import { GlassButton } from '@/components/shared/glass';
import type { ManagedContentNode } from '@/types/domain';
import Link from 'next/link';

/**
 * APN System Detail Node - STABILIZED v17.0
 * 
 * HARDENED: Refined Firestore discovery query to prevent cross-category slug collisions.
 */

interface PageProps {
  params: Promise<{ slug: string }>;
}

async function getSystemData(slug: string): Promise<ManagedContentNode | null> {
  if (!adminDb) return null;
  
  const decodedSlug = decodeURIComponent(slug);

  const snap = await adminDb.collection('managed_content')
    .where('slug', '==', decodedSlug)
    .where('category', '==', 'SYSTEM')
    .where('status', '==', 'published')
    .where('isDeleted', '==', false)
    .limit(1)
    .get();

  if (snap.empty) return null;
  
  return { id: snap.docs[0].id, ...(snap.docs[0].data() as ManagedContentNode) };
}

export default async function SystemDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const system = await getSystemData(slug);

  if (!system) {
    notFound();
  }

  const previewContent = `
    <html>
      <head>
        <style>
          body { margin: 0; padding: 40px; font-family: sans-serif; color: #111; background: transparent; line-height: 1.8; font-size: 16px; }
          h1, h2, h3 { color: #082A52; }
          @media (prefers-color-scheme: dark) {
            body { color: #e2e8f0; }
            h1, h2, h3 { color: #38bdf8; }
          }
          ${system.body.css || ''}
        </style>
      </head>
      <body>
        ${system.body.html || ''}
      </body>
    </html>
  `;

  return (
    <PublicLayoutShell>
      <div className="min-h-screen flex flex-col pt-12">
        <section className="pt-24 pb-12 px-6 max-w-7xl mx-auto w-full space-y-6 text-center sm:text-left">
           <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-4">
              <Link 
                href="/systems"
                className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors group w-fit"
              >
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> 
                Back to Registry
              </Link>
              <div className="flex items-center gap-4 justify-center sm:justify-end">
                <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20 font-mono text-[9px] px-3 h-8 hidden md:flex items-center">{system.displayId}</Badge>
                <Link href="/bookings/new">
                  <GlassButton className="px-8 h-12 bg-primary text-primary-foreground border-primary text-xs">
                    Request Deployment
                    <ChevronRight className="w-4 h-4 ml-2" />
                  </GlassButton>
                </Link>
              </div>
           </div>
           <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-primary/5 rounded-full border border-primary/10 text-[10px] font-black text-primary uppercase tracking-widest">
              <Zap className="w-3 h-3" /> System Architecture Mesh
           </div>
           <h1 className="text-5xl md:text-7xl font-black tracking-tighter text-gradient leading-none font-headline uppercase">
             {system.title}
           </h1>
           <p className="text-lg md:text-xl text-muted-foreground max-w-3xl font-medium leading-relaxed">
             {system.description}
           </p>
        </section>

        <main className="flex-1 w-full max-w-7xl mx-auto px-6 pb-32">
          <div className="bg-background/40 backdrop-blur-3xl rounded-[3rem] border border-border/40 shadow-2xl overflow-hidden min-h-[800px] relative">
            <iframe 
              className="w-full h-full min-h-[800px] border-none"
              title={`${system.title} Projection`}
              srcDoc={previewContent}
              sandbox="allow-scripts"
            />
            <div className="absolute bottom-8 right-8 flex items-center gap-2 px-4 py-2 bg-background/80 backdrop-blur-xl rounded-2xl border border-border/50 opacity-40 hover:opacity-100 transition-opacity">
               <ShieldCheck className="w-4 h-4 text-primary" />
               <span className="text-[8px] font-black uppercase tracking-widest">Secure UI Propagation Verified</span>
            </div>
          </div>
          <div className="mt-12 text-center">
            <p className="text-[9px] font-black uppercase tracking-[0.5em] text-muted-foreground/60">
              APN-SYSTEM-ID: {system.displayId} • ENCRYPTED PROJECTION • ZERO-TRUST MESH
            </p>
          </div>
        </main>
      </div>
    </PublicLayoutShell>
  );
}
