'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { 
  Briefcase, 
  Loader2, 
  ShieldCheck,
  ArrowRight,
  Building2,
  Stethoscope,
  ShoppingCart,
  GraduationCap,
  Hammer
} from 'lucide-react';
import { useQueryMesh } from '@/hooks/use-db-client';
import { where, orderBy } from 'firebase/firestore';
import { GlassCard } from '@/components/shared/glass';
import { PublicLayoutShell } from '@/components/layouts/public-layout-shell';
import type { ManagedContentNode } from '@/types/domain';

const ICON_MAP: Record<string, any> = {
  Building2,
  Stethoscope,
  ShoppingCart,
  GraduationCap,
  Hammer,
  Briefcase
};

export default function IndustriesDirectory() {
  const industryConstraints = useMemo(() => [
    where('category', '==', 'INDUSTRY'),
    where('status', '==', 'published'),
    orderBy('displayOrder', 'asc')
  ], []);

  const { data: industries, loading } = useQueryMesh<ManagedContentNode>(
    'managed_content',
    industryConstraints
  );

  return (
    <PublicLayoutShell>
      <main className="pt-48 pb-32 px-6 max-w-7xl mx-auto space-y-32">
        <section className="text-center space-y-10 animate-fade-in-up">
          <div className="inline-flex items-center rounded-full border border-primary/20 bg-primary/5 px-6 py-2 text-[10px] font-black uppercase tracking-[0.3em] text-primary">
            Strategic Vertical Solutions
          </div>
          <h1 className="text-6xl md:text-8xl font-black tracking-tighter text-gradient leading-[0.85]">
            Engineered for Your<br/>Specific Sector.
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto font-medium leading-relaxed">
            High-fidelity operational meshes designed for the unique technical discovery and scale requirements of global market verticals.
          </p>
        </section>

        {loading ? (
          <div className="flex items-center justify-center py-32">
            <Loader2 className="w-12 h-12 text-primary animate-spin" />
          </div>
        ) : industries.length === 0 ? (
          <div className="py-32 text-center border-2 border-dashed border-border/30 rounded-[3rem] space-y-4">
             <Briefcase className="w-16 h-16 text-muted-foreground/20 mx-auto" />
             <p className="text-xs font-black uppercase tracking-widest text-muted-foreground">Verticals Mesh Quiescent</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {industries.map((industry) => {
              const IconComp = ICON_MAP[industry.icon || 'Briefcase'] || Briefcase;
              return (
                <Link key={industry.id} href={`/industries/${industry.slug}`}>
                  <GlassCard className="group p-10 h-full flex flex-col border-primary/5 hover:border-primary/20 hover:-translate-y-2 transition-all duration-500 shadow-2xl">
                    <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-10 bg-primary/5 group-hover:scale-110 transition-transform duration-500 shadow-inner border border-primary/10">
                      <IconComp className="w-8 h-8 text-primary" />
                    </div>

                    <h3 className="text-3xl font-black mb-4 tracking-tighter leading-tight group-hover:text-primary transition-colors">
                      {industry.title}
                    </h3>
                    
                    <p className="text-muted-foreground text-sm font-medium leading-relaxed mb-10 line-clamp-3 flex-1">
                      {industry.description}
                    </p>

                    <div className="pt-8 border-t border-border/10 flex items-center justify-between">
                      <span className="text-[10px] font-black uppercase tracking-widest text-primary group-hover:gap-4 transition-all flex items-center gap-2">
                        Initialize Sector <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                      <ShieldCheck className="w-5 h-5 text-primary/20 group-hover:text-primary transition-colors" />
                    </div>
                  </GlassCard>
                </Link>
              );
            })}
          </div>
        )}
      </main>
    </PublicLayoutShell>
  );
}
