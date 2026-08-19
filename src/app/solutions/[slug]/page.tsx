'use client';

import React, { useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  Loader2, 
  ShieldCheck, 
  ChevronRight,
  Lightbulb,
  Briefcase
} from 'lucide-react';
import { useQueryMesh } from '@/hooks/use-db-client';
import { where, limit } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PublicLayoutShell } from '@/components/layouts/public-layout-shell';
import { GlassButton } from '@/components/shared/glass';
import type { ManagedContentNode } from '@/types/domain';
import Link from 'next/link';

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
      <html>
        <head>
          <style>
            body { margin: 0; padding: 0; font-family: sans-serif; color: #111; background: transparent; }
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
      <div className="min-h-screen flex flex-col items-center justify-center bg-background space-y-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">Synchronizing Solution Node...</p>
      </div>
    );
  }

  if (!solution) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background p-12 text-center space-y-8">
        <div className="w-20 h-20 bg-destructive/10 rounded-[2rem] flex items-center justify-center mx-auto">
          <Lightbulb className="w-10 h-10 text-destructive" />
        </div>
        <div className="space-y-2">
          <h1 className="text-4xl font-black tracking-tight">Solution Node Not Resolved</h1>
          <p className="text-muted-foreground font-medium">The requested enterprise solution has not been clinically stabilized in our registry.</p>
        </div>
        <Button onClick={() => router.push('/')} variant="outline" className="rounded-2xl px-10">Return to Origin</Button>
      </div>
    );
  }

  return (
    <PublicLayoutShell>
      <div className="min-h-screen flex flex-col pt-12">
        <section className="pt-24 pb-12 px-6 max-w-7xl mx-auto w-full space-y-6 text-center sm:text-left">
           <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-4">
              <button 
                onClick={() => router.back()}
                className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors group w-fit"
              >
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1" /> Back
              </button>
              <div className="flex items-center gap-4 justify-center sm:justify-end">
                <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20 font-mono text-[9px] px-3 h-8 hidden md:flex items-center">{solution.displayId}</Badge>
                <Link href="/bookings/new">
                  <GlassButton className="px-8 h-12 bg-primary text-primary-foreground border-primary text-xs">
                    Initialize Discovery
                    <ChevronRight className="w-4 h-4 ml-2" />
                  </GlassButton>
                </Link>
              </div>
           </div>
           <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-primary/5 rounded-full border border-primary/10 text-[10px] font-black text-primary uppercase tracking-widest">
              <Lightbulb className="w-3 h-3" /> Strategic Architecture Mesh
           </div>
           <h1 className="text-5xl md:text-7xl font-black tracking-tighter text-gradient leading-none">
             {solution.title}
           </h1>
           <p className="text-lg md:text-xl text-muted-foreground max-w-3xl font-medium leading-relaxed">
             {solution.description}
           </p>
        </section>

        <main className="flex-1 w-full max-w-7xl mx-auto px-6 pb-32">
          <div className="bg-background/40 backdrop-blur-3xl rounded-[3rem] border border-border/40 shadow-2xl overflow-hidden min-h-[600px] relative">
            <iframe 
              className="w-full h-full min-h-[800px] border-none"
              title={`${solution.title} Projection`}
              srcDoc={previewContent}
              sandbox="allow-scripts"
            />
            <div className="absolute bottom-8 right-8 flex items-center gap-2 px-4 py-2 bg-background/80 backdrop-blur-xl rounded-2xl border border-border/50 opacity-40 hover:opacity-100 transition-opacity">
               <ShieldCheck className="w-4 h-4 text-primary" />
               <span className="text-[8px] font-black uppercase tracking-widest">Secure Solution Propagation Verified</span>
            </div>
          </div>
          <div className="mt-12 text-center">
            <p className="text-[9px] font-black uppercase tracking-[0.5em] text-muted-foreground/60">
              APN-SOLUTION-ID: {solution.displayId} • ENCRYPTED PROJECTION • ZERO-TRUST MESH
            </p>
          </div>
        </main>
      </div>
    </PublicLayoutShell>
  );
}