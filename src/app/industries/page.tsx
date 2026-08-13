'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { 
  Cpu, 
  ChevronRight, 
  ArrowRight, 
  Briefcase, 
  Loader2, 
  ShieldCheck,
  Zap,
  Target,
  Building2,
  Stethoscope,
  ShoppingCart,
  GraduationCap,
  Hammer
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useQueryMesh } from '@/hooks/use-db-client';
import { where, orderBy } from 'firebase/firestore';
import { GlassCard, GlassNav, GlassButton } from '@/components/shared/glass';
import { Badge } from '@/components/ui/badge';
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
  const { data: industries, loading } = useQueryMesh<ManagedContentNode>(
    'managed_content',
    [
      where('category', '==', 'INDUSTRY'),
      where('status', '==', 'published'),
      orderBy('displayOrder', 'asc')
    ]
  );

  return (
    <div className="flex flex-col min-h-screen bg-background relative selection:bg-primary selection:text-primary-foreground">
      <div className="fixed inset-0 -z-10 liquid-mesh opacity-30" />

      <GlassNav className="px-6 h-20 flex items-center justify-between border-t-0 border-x-0">
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group" aria-label="APN WebWorks Home">
            <div className="w-10 h-10 bg-primary rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-500 shadow-primary/20">
              <Cpu className="text-primary-foreground w-6 h-6" />
            </div>
            <div className="flex flex-col">
              <span className="font-black text-xl tracking-tighter leading-none">APN WebWorks</span>
              <span className="text-[10px] font-black text-primary uppercase tracking-[0.3em] mt-1">Industry Mesh</span>
            </div>
          </Link>
          
          <div className="hidden lg:flex items-center gap-10">
            <Link href="/systems" className="text-xs font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors">Systems</Link>
            <Link href="/pricing" className="text-xs font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors">Pricing</Link>
            <Link href="/team" className="text-xs font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors">Team</Link>
          </div>

          <div className="flex items-center gap-4">
            <Link href="/dashboard">
              <GlassButton className="px-8 h-12 bg-primary text-primary-foreground border-primary shadow-primary/20 text-xs">
                Command Center
                <ChevronRight className="w-4 h-4 ml-2" />
              </GlassButton>
            </Link>
          </div>
        </div>
      </GlassNav>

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

      <footer className="py-20 border-t border-border/40 bg-background/50 backdrop-blur-3xl">
        <div className="max-w-7xl mx-auto px-6 text-center space-y-8">
          <div className="flex items-center justify-center gap-3">
            <div className="w-8 h-8 bg-primary rounded-xl flex items-center justify-center shadow-lg">
              <Cpu className="text-primary-foreground w-5 h-5" />
            </div>
            <span className="font-black tracking-tighter text-xl">APN WebWorks</span>
          </div>
          <p className="text-[10px] font-black uppercase tracking-[0.5em] text-muted-foreground/60">
            &copy; 2025 APN GLOBAL • INDUSTRY VERTICAL REGISTRY
          </p>
        </div>
      </footer>
    </div>
  );
}
