'use client';

import React, { useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  Loader2, 
  ShieldCheck, 
  ChevronRight,
  Lightbulb
} from 'lucide-react';
import { useQueryMesh } from '@/hooks/use-db-client';
import { where, limit } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PublicLayoutShell } from '@/components/layouts/public-layout-shell';
import { GlassButton } from '@/components/shared/glass';
import type { ManagedContentNode } from '@/types/domain';
import Link from 'next/link';

/**
 * APN Solution Detail Node
 * 
 * Projects high-fidelity strategic solutions from the CMS registry.
 * Purged of internal placeholder language for professional public propagation.
 */
export default function SolutionDetailPage() {
  const { slug } = useParams();
  const router = useRouter();

  const { data: nodes, loading } = useQueryMesh<ManagedContentNode>(
    'managed_content',
    [
      where('slug', '==', slug),
      where('status', '==', 'published'),
      where('category', '==', 'SOLUTION'),
      limit(1)
    ]
  );

  const solution = nodes[0];

  const previewContent = useMemo(() => {
    if (!solution?.body) return '';
    return `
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
            ${solution.body.css || ''}
          </style>
        </head>
        <body>
          ${solution.body.html || ''}
        </body>
      </html>
    `;
  }, [solution]);

  if (loading) {
    return (
      <PublicLayoutShell>
        <div className="min-h-screen flex flex-col items-center justify-center bg-background space-y-4">
          <Loader2 className="w-12 h-12 text-primary animate-spin" />
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">Loading Solution Details...</p>
        </div>
      </PublicLayoutShell>
    );
  }

  if (!solution) {
    return (
      <PublicLayoutShell>
        <div className="min-h-screen flex flex-col items-center justify-center bg-background p-12 text-center space-y-8 animate-fade-in-up">
          <div className="w-20 h-20 bg-destructive/10 rounded-[2rem] flex items-center justify-center mx-auto border border-destructive/20">
            <Lightbulb className="w-10 h-10 text-destructive" />
          </div>
          <div className="space-y-2">
            <h1 className="text-4xl font-black tracking-tight">Solution Not Found</h1>
            <p className="text-muted-foreground font-medium text-lg max-w-md mx-auto">
              The requested enterprise solution is currently unavailable or has been moved to a new discovery node.
            </p>
          </div>
          <Button onClick={() => router.push('/solutions')} variant="outline" className="rounded-2xl px-10 h-12 font-black uppercase text-[10px] tracking-widest">
            Browse All Solutions
          </Button>
        </div>
      </PublicLayoutShell>
    );
  }

  return (
    <PublicLayoutShell>
      <div className="min-h-screen flex flex-col pt-12">
        <section className="pt-24 pb-12 px-6 max-w-7xl mx-auto w-full space-y-8 text-center sm:text-left">
           <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-8 mb-4">
              <button 
                onClick={() => router.back()}
                className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.25em] text-muted-foreground hover:text-primary transition-all group w-fit"
              >
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> 
                Registry Return
              </button>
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
            <p className="text-[9px] font-black uppercase tracking-[0.5em] text-muted-foreground/40 max-w-lg mx-auto leading-loose">
              Registry ID: {solution.displayId} • APN WebWorks Global Solutions • Zero-Trust Mesh
            </p>
          </div>
        </main>
      </div>
    </PublicLayoutShell>
  );
}
