'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { 
  Cpu, 
  ChevronRight, 
  ArrowRight, 
  Layers, 
  Loader2, 
  Globe, 
  Zap, 
  Target, 
  Settings,
  Database,
  Briefcase,
  Smartphone,
  ShieldCheck
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useQueryMesh } from '@/hooks/use-db-client';
import { where, orderBy } from 'firebase/firestore';
import { GlassCard, GlassNav, GlassSurface, GlassButton } from '@/components/shared/glass';
import type { ManagedContentNode } from '@/types/domain';

export default function SystemsDirectory() {
  const { data: systems, loading } = useQueryMesh<ManagedContentNode>(
    'managed_content',
    [
      where('category', '==', 'SYSTEM'),
      where('status', '==', 'published'),
      orderBy('displayOrder', 'asc')
    ]
  );

  return (
    <div className="flex flex-col min-h-screen bg-background relative selection:bg-primary selection:text-primary-foreground">
      {/* Atmospheric Propagation */}
      <div className="fixed inset-0 -z-10 liquid-mesh opacity-30" />

      {/* Navigation Handshake */}
      <GlassNav className="px-6 h-20 flex items-center justify-between border-t-0 border-x-0">
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 bg-primary rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-500">
              <Cpu className="text-primary-foreground w-6 h-6" />
            </div>
            <div className="flex flex-col">
              <span className="font-black text-xl tracking-tighter leading-none">APN WebWorks</span>
              <span className="text-[10px] font-black text-primary uppercase tracking-[0.3em] mt-1">Systems Registry</span>
            </div>
          </Link>
          
          <div className="flex items-center gap-6">
            <Link href="/dashboard" className="text-xs font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors hidden sm:block">
              Portal Access
            </Link>
            <Link href="/dashboard">
              <GlassButton className="px-8 h-12 bg-primary text-primary-foreground border-primary text-xs">
                Launch Hub
                <ChevronRight className="w-4 h-4 ml-2" />
              </GlassButton>
            </Link>
          </div>
        </div>
      </GlassNav>

      <main className="pt-48 pb-32 px-6 max-w-7xl mx-auto space-y-32">
        {/* Header Mesh */}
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
                <GlassCard className="group p-10 h-full flex flex-col border-primary/5 hover:border-primary/20 hover:-translate-y-2 transition-all duration-500">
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
                      <Badge variant="outline" className="bg-background/80 backdrop-blur-md border-border/50 text-primary">{system.displayId || 'SYS-NODE'}</Badge>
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
                    <ShieldCheck className="w-5 h-5 text-primary/20 group-hover:text-primary transition-colors" />
                  </div>
                </GlassCard>
              </Link>
            ))}
          </div>
        )}

        {/* Global Capabilities Mesh */}
        <section className="py-24 border-t border-border/30 grid grid-cols-1 md:grid-cols-4 gap-12">
          {[
            { icon: Zap, label: 'ERP Mesh', desc: 'Resource orchestration.' },
            { icon: Users, label: 'CRM Mesh', desc: 'Identity relationship hub.' },
            { icon: Database, label: 'Inventory', desc: 'Asset registry nodes.' },
            { icon: CreditCard, label: 'POS/Payment', desc: 'Capital stabilization.' }
          ].map((cap, i) => (
            <div key={i} className="space-y-4">
              <cap.icon className="w-6 h-6 text-primary" />
              <h4 className="text-lg font-black tracking-tight">{cap.label}</h4>
              <p className="text-xs text-muted-foreground leading-relaxed">{cap.desc}</p>
            </div>
          ))}
        </section>
      </main>

      <footer className="py-20 border-t border-border/40 bg-background/50 backdrop-blur-3xl">
        <div className="max-w-7xl mx-auto px-6 text-center space-y-8">
          <div className="flex items-center justify-center gap-3">
            <div className="w-8 h-8 bg-primary rounded-xl flex items-center justify-center">
              <Cpu className="text-primary-foreground w-5 h-5" />
            </div>
            <span className="font-black tracking-tighter text-xl">APN WebWorks</span>
          </div>
          <p className="text-[10px] font-black uppercase tracking-[0.5em] text-muted-foreground/60">
            &copy; 2025 APN GLOBAL • ENTERPRISE SYSTEMS REGISTRY
          </p>
        </div>
      </footer>
    </div>
  );
}

import { Users, CreditCard } from 'lucide-react';
