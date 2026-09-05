'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { 
  Cpu, 
  ArrowRight, 
  Layers, 
  Loader2, 
  ShieldCheck
} from 'lucide-react';
import { useQueryMesh } from '@/hooks/use-db-client';
import { where, orderBy } from 'firebase/firestore';
import { GlassCard } from '@/components/shared/glass';
import { PublicLayoutShell } from '@/components/layouts/public-layout-shell';
import type { ManagedContentNode } from '@/types/domain';
import { Badge } from '@/components/ui/badge';

/**
 * APN Systems Registry - Public Discovery Page
 * Forensicially synchronized ERP, CRM, LMS, and custom management nodes.
 */
export default function SystemsDirectory() {
  const systemConstraints = useMemo(() => [
    where('category', '==', 'SYSTEM'),
    where('status', '==', 'published'),
    orderBy('displayOrder', 'asc')
  ], []);

  const { data: systems, loading } = useQueryMesh<ManagedContentNode>(
    'managed_content',
    systemConstraints
  );

  return (
    <PublicLayoutShell>
      <main className="pt-48 pb-32 px-6 max-w-7xl mx-auto space-y-32">
        <section className="text-center space-y-10 animate-fade-in-up">
          <div className="inline-flex items-center rounded-full border border-primary/20 bg-primary/5 px-6 py-2 text-[10px] font-black uppercase tracking-[0.3em] text-primary">
            Planetary Enterprise Infrastructure
          </div>
          <h1 className="text-6xl md:text-8xl font-black tracking-tighter text-gradient leading-[0.85]">
            Unified Business<br/>OS Ecosystem.
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto font-medium leading-relaxed">
            Forensicially synchronized ERP, CRM, LMS, and custom management nodes architected for zero-latency operational scale.
          </p>
        </section>

        {loading ? (
          <div className="flex items-center justify-center py-32">
            <Loader2 className="w-12 h-12 text-primary animate-spin" />
          </div>
        ) : systems.length === 0 ? (
          <div className="py-32 text-center border-2 border-dashed border-border/30 rounded-[3rem] space-y-4">
             <Layers className="w-16 h-16 text-muted-foreground/20 mx-auto" />
             <p className="text-xs font-black uppercase tracking-widest text-muted-foreground">Systems Mesh Quiescent</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {systems.map((system) => (
              <Link key={system.id} href={`/systems/${system.slug}`}>
                <GlassCard className="group p-10 h-full flex flex-col border-primary/5 hover:border-primary/20 hover:-translate-y-2 transition-all duration-500 shadow-2xl">
                  <div className="relative h-48 mb-10 rounded-2xl overflow-hidden bg-secondary/10 border border-border/30 shadow-inner">
                    {system.image ? (
                      <Image 
                        src={system.image} 
                        alt={system.title} 
                        fill 
                        className="object-cover grayscale group-hover:grayscale-0 transition-all duration-700 group-hover:scale-110" 
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center opacity-20">
                        <Cpu className="w-12 h-12" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent" />
                    <div className="absolute bottom-4 left-6">
                      <Badge variant="outline" className="bg-background/80 backdrop-blur-md border-border/50 text-primary">{system.displayId || 'ID-PENDING'}</Badge>
                    </div>
                  </div>

                  <h3 className="text-3xl font-black mb-4 tracking-tighter leading-tight group-hover:text-primary transition-colors">
                    {system.title}
                  </h3>
                  
                  <p className="text-muted-foreground text-sm font-medium leading-relaxed mb-10 line-clamp-3 flex-1">
                    {system.description}
                  </p>

                  <div className="pt-8 border-t border-border/10 flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-widest text-primary group-hover:gap-4 transition-all flex items-center gap-2">
                      Initialize Interface <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                    <ShieldCheck className="w-5 h-5 transition-all duration-500 text-primary/10 group-hover:text-primary" />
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
