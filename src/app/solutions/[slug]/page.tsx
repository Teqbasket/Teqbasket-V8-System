
import React from 'react';
import { notFound } from 'next/navigation';
import { 
  ArrowLeft, 
  Loader2, 
  ShieldCheck, 
  ChevronRight,
  Lightbulb,
  Cpu
} from 'lucide-react';
import { adminDb } from '@/core/firebase/admin';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PublicLayoutShell } from '@/components/layouts/public-layout-shell';
import { GlassButton } from '@/components/shared/glass';
import Link from 'next/link';
import type { Metadata } from 'next';
import type { ManagedContentNode } from '@/types/domain';

/**
 * APN Solution Detail Node - STABILIZED v17.0
 * 
 * HARDENED: Refined Firestore discovery query to prevent cross-category slug collisions.
 */

interface PageProps {
  params: Promise<{ slug: string }>;
}

async function getSolutionData(slug: string): Promise<ManagedContentNode | null> {
  if (!adminDb) return null;
  
  const decodedSlug = decodeURIComponent(slug);

  const snap = await adminDb.collection('managed_content')
    .where('slug', '==', decodedSlug)
    .where('category', '==', 'SOLUTION')
    .where('status', '==', 'published')
    .where('isDeleted', '==', false)
    .limit(1)
    .get();

  if (snap.empty) return null;
  
  return { id: snap.docs[0].id, ...(snap.docs[0].data() as ManagedContentNode) };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const solution = await getSolutionData(slug);

  if (!solution) return { title: 'Solution Not Found' };

  return {
    title: solution.seo?.title || solution.title,
    description: solution.seo?.description || solution.description,
  };
}

export default async function SolutionDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const solution = await getSolutionData(slug);

  if (!solution) {
    notFound();
  }

  const previewContent = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { 
            margin: 0; 
            padding: 40px; 
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; 
            color: #1a1a1a; 
            background: transparent; 
            line-height: 1.8;
            font-size: 18px;
          }
          h1, h2, h3 { color: #082A52; margin-top: 2em; letter-spacing: -0.02em; }
          @media (prefers-color-scheme: dark) {
            body { color: #e2e8f0; }
            h1, h2, h3 { color: #38bdf8; }
          }
          ${solution.body.css || ''}
        </style>
      </head>
      <body>
        <div id="solution-payload">
          ${solution.body.html || ''}
        </div>
      </body>
    </html>
  `;

  return (
    <PublicLayoutShell>
      <div className="min-h-screen flex flex-col pt-12">
        <section className="pt-24 pb-12 px-6 max-w-7xl mx-auto w-full space-y-8 text-center sm:text-left">
           <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-8 mb-4">
              <Link 
                href="/solutions"
                className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.25em] text-muted-foreground hover:text-primary transition-all group w-fit"
              >
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> 
                Registry Return
              </Link>
              <div className="flex items-center gap-4 justify-center sm:justify-end">
                <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20 font-mono text-[9px] px-4 h-9 flex items-center uppercase tracking-widest">
                  REGISTRY ID: {solution.displayId}
                </Badge>
                <Link href="/bookings/new">
                  <GlassButton className="px-10 h-12 bg-primary text-primary-foreground border-primary text-[10px] font-black uppercase tracking-[0.15em] shadow-2xl">
                    Get a Quote
                    <ChevronRight className="w-4 h-4 ml-2" />
                  </GlassButton>
                </Link>
              </div>
           </div>

           <div className="space-y-6 animate-fade-in-up">
              <div className="inline-flex items-center gap-2 px-5 py-2 bg-primary/5 rounded-full border border-primary/10 text-[10px] font-black text-primary uppercase tracking-[0.4em]">
                 <Lightbulb className="w-4 h-4" /> Professional Solution
              </div>
              <h1 className="text-5xl md:text-8xl font-black tracking-tighter text-gradient leading-[0.85] font-headline uppercase">
                {solution.title}
              </h1>
              <p className="text-lg md:text-2xl text-muted-foreground max-w-4xl font-medium leading-relaxed tracking-tight">
                {solution.description}
              </p>
           </div>
        </section>

        <main className="flex-1 w-full max-w-7xl mx-auto px-6 pb-32">
          <div className="bg-background/40 backdrop-blur-3xl rounded-[3.5rem] border border-border/40 shadow-2xl overflow-hidden min-h-[600px] relative">
            <iframe 
              className="w-full h-full min-h-[1000px] border-none"
              title={`${solution.title} Details`}
              srcDoc={previewContent}
              sandbox="allow-scripts"
            />
            <div className="absolute bottom-10 right-10 flex items-center gap-2 px-6 py-3 bg-background/90 backdrop-blur-2xl rounded-2xl border border-border/50 shadow-2xl opacity-60 hover:opacity-100 transition-opacity">
               <ShieldCheck className="w-4 h-4 text-primary" />
               <span className="text-[9px] font-black uppercase tracking-[0.3em]">Verified Solution</span>
            </div>
          </div>
          <div className="mt-16 text-center">
            <div className="flex items-center justify-center gap-8 opacity-20">
               <div className="h-px w-24 bg-foreground" />
               <Cpu className="w-6 h-6" />
               <div className="h-px w-24 bg-foreground" />
            </div>
            <p className="text-[9px] font-black uppercase tracking-[0.5em] text-muted-foreground/40 max-w-lg mx-auto leading-loose">
              Registry ID: {solution.displayId} • APN WebWorks Global Solutions • Zero-Trust Mesh
            </p>
          </div>
        </main>
      </div>
    </PublicLayoutShell>
  );
}
