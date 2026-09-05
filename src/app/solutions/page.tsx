'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { 
  Lightbulb, 
  Loader2, 
  ShieldCheck,
  ArrowRight,
  ChevronRight,
  Zap,
  Target,
  Rocket
} from 'lucide-react';
import { useQueryMesh } from '@/hooks/use-db-client';
import { where, orderBy } from 'firebase/firestore';
import { GlassCard, GlassButton } from '@/components/shared/glass';
import { PublicLayoutShell } from '@/components/layouts/public-layout-shell';
import type { ManagedContentNode } from '@/types/domain';

/**
 * APN Solutions Directory - Public Discovery Page
 * Forensicially synchronized strategic enterprise solutions.
 * 
 * Recalibrated for absolute real-time synchronization with the CMS Architect.
 */
export default function SolutionsDirectory() {
  // --- REGISTRY HANDSHAKE MESH ---
  const solutionConstraints = useMemo(() => [
    where('category', '==', 'SOLUTION'),
    where('status', '==', 'published'),
    orderBy('displayOrder', 'asc')
  ], []);

  const { data: solutions, loading } = useQueryMesh<ManagedContentNode>(
    'managed_content',
    solutionConstraints
  );

  return (
    <PublicLayoutShell>
      <main className="pt-48 pb-32 px-6 max-w-7xl mx-auto space-y-32">
        
        {/* PHASE 1: STRATEGIC OVERVIEW */}
        <section className="text-center space-y-10 animate-fade-in-up">
          <div className="inline-flex items-center gap-3 px-4 py-2 bg-primary/5 rounded-full border border-primary/10 text-[10px] font-black text-primary uppercase tracking-[0.4em]">
            <Target className="w-4 h-4" /> Enterprise Solution Mesh
          </div>
          <h1 className="text-6xl md:text-8xl font-black tracking-tighter text-gradient leading-[0.85] font-headline uppercase">
            Innovative Systems.<br/>Clinical Success.
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto font-medium leading-relaxed tracking-tight">
            High-performance strategic solutions architected to solve complex business challenges and drive zero-latency digital transformation.
          </p>
        </section>

        {/* PHASE 2: SOLUTION REGISTRY GRID */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-32 space-y-6">
            <Loader2 className="w-12 h-12 text-primary animate-spin" />
            <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary/60">Syncing Solutions...</p>
          </div>
        ) : solutions.length === 0 ? (
          <div className="py-32 text-center border-2 border-dashed border-border/30 rounded-[3rem] space-y-6 opacity-40">
             <Rocket className="w-16 h-16 text-muted-foreground/20 mx-auto" />
             <div className="space-y-2">
                <p className="text-sm font-black uppercase tracking-widest">Solutions Mesh Quiescent</p>
                <p className="text-xs font-medium max-w-xs mx-auto">New enterprise protocols are currently being engineered in the lab.</p>
             </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {solutions.map((solution, idx) => (
              <Link key={solution.id} href={`/solutions/${solution.slug}`}>
                <GlassCard className="group p-12 h-full flex flex-col border-primary/5 hover:border-primary/20 hover:-translate-y-2 transition-all duration-700 shadow-2xl relative overflow-hidden">
                  
                  {/* Atmospheric Glow Node */}
                  <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary/5 blur-[80px] rounded-full group-hover:bg-primary/10 transition-colors" />

                  <div className="w-16 h-16 rounded-[1.2rem] bg-primary/5 flex items-center justify-center mb-10 group-hover:scale-110 group-hover:bg-primary transition-all duration-500 shadow-inner border border-primary/10">
                    <Lightbulb className="w-8 h-8 text-primary group-hover:text-white transition-colors" />
                  </div>

                  <div className="space-y-4 flex-1 relative z-10">
                    <h3 className="text-3xl font-black mb-4 tracking-tighter leading-tight group-hover:text-primary transition-colors font-headline uppercase">
                      {solution.title}
                    </h3>
                    
                    <p className="text-muted-foreground text-sm font-medium leading-relaxed mb-10 line-clamp-4">
                      {solution.description}
                    </p>
                  </div>

                  <div className="pt-8 border-t border-border/10 flex items-center justify-between relative z-10">
                    <span className="text-[10px] font-black uppercase tracking-[0.25em] text-primary group-hover:gap-4 transition-all flex items-center gap-2">
                      Initialize Node <ArrowRight className="w-4 h-4" />
                    </span>
                    <ShieldCheck className="w-5 h-5 text-primary/10 group-hover:text-primary transition-colors duration-500" />
                  </div>
                </GlassCard>
              </Link>
            ))}
          </div>
        )}

        {/* PHASE 3: CUSTOM ENGINEERING CTA */}
        <section className="pt-24 border-t border-border/20">
           <GlassCard className="p-16 text-center space-y-10 bg-primary/5 border-primary/10 shadow-3xl">
              <div className="space-y-4">
                 <h2 className="text-4xl md:text-6xl font-black tracking-tighter uppercase font-headline">Bespoke Protocol?</h2>
                 <p className="text-lg font-medium text-muted-foreground max-w-2xl mx-auto">
                    If our standard registry nodes do not satisfy your specific operational complexity, our elite orchestrators are ready to engineer a custom mission path.
                 </p>
              </div>
              <div className="flex justify-center">
                 <Link href="/bookings/new">
                    <GlassButton className="px-12 h-16 bg-primary text-primary-foreground border-primary font-black uppercase text-xs tracking-widest shadow-2xl">
                       Request Custom Architecture
                       <ChevronRight className="w-4 h-4 ml-4" />
                    </GlassButton>
                 </Link>
              </div>
           </GlassCard>
        </section>
      </main>
    </PublicLayoutShell>
  );
}
