'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { 
  Lightbulb, 
  Loader2, 
  ShieldCheck,
  ArrowRight
} from 'lucide-react';
import { useQueryMesh } from '@/hooks/use-db-client';
import { where, orderBy } from 'firebase/firestore';
import { GlassCard } from '@/components/shared/glass';
import { PublicLayoutShell } from '@/components/layouts/public-layout-shell';
import type { ManagedContentNode } from '@/types/domain';

/**
 * APN Solutions Directory - Public Discovery Page
 * Forensicially synchronized strategic enterprise solutions.
 */
export default function SolutionsDirectory() {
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
        <section className="text-center space-y-10 animate-fade-in-up">
          <div className="inline-flex items-center rounded-full border border-primary/20 bg-primary/5 px-6 py-2 text-[10px] font-black uppercase tracking-[0.3em] text-primary">
            Strategic Enterprise Architecture
          </div>
          <h1 className="text-6xl md:text-8xl font-black tracking-tighter text-gradient leading-[0.85] font-headline">
            Innovative Solutions.<br/>Measurable Success.
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto font-medium leading-relaxed">
            High-performance strategic solutions designed to solve complex business challenges and drive digital transformation.
          </p>
        </section>

        {loading ? (
          <div className="flex items-center justify-center py-32">
            <Loader2 className="w-12 h-12 text-primary animate-spin" />
          </div>
        ) : solutions.length === 0 ? (
          <div className="py-32 text-center border-2 border-dashed border-border/30 rounded-[3rem] space-y-4">
             <Lightbulb className="w-16 h-16 text-muted-foreground/20 mx-auto" />
             <p className="text-xs font-black uppercase tracking-widest text-muted-foreground">Solutions Directory Offline</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {solutions.map((solution) => (
              <Link key={solution.id} href={`/solutions/${solution.slug}`}>
                <GlassCard className="group p-10 h-full flex flex-col border-primary/5 hover:border-primary/20 hover:-translate-y-2 transition-all duration-500 shadow-2xl">
                  <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-10 bg-primary/5 group-hover:scale-110 transition-transform duration-500 shadow-inner border border-primary/10">
                    <Lightbulb className="w-8 h-8 text-primary" />
                  </div>

                  <h3 className="text-3xl font-black mb-4 tracking-tighter leading-tight group-hover:text-primary transition-colors font-headline uppercase">
                    {solution.title}
                  </h3>
                  
                  <p className="text-muted-foreground text-sm font-medium leading-relaxed mb-10 line-clamp-3 flex-1">
                    {solution.description}
                  </p>

                  <div className="pt-8 border-t border-border/10 flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-widest text-primary group-hover:gap-4 transition-all flex items-center gap-2">
                      View Solution <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                    <ShieldCheck className="w-5 h-5 text-primary/10 group-hover:text-primary transition-colors duration-500" />
                  </div>
                </GlassCard>
              </Link>
            ))}
          </div>
        )}
      </main>
    </PublicLayoutShell>
  );
}
