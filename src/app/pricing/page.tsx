'use client';

import React from 'react';
import Link from 'next/link';
import { 
  Cpu, 
  ChevronRight,
  CheckCircle2,
  Zap,
  Shield,
  Loader2,
  Target,
  CreditCard
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useQueryMesh } from '@/hooks/use-db-client';
import { where, orderBy } from 'firebase/firestore';
import { GlassCard, GlassNav, GlassButton, GlassSurface } from '@/components/shared/glass';
import { PriceDisplay } from '@/components/pricing/price-display';
import type { ManagedContentNode } from '@/types/domain';

export default function PricingPage() {
  // Synchronize with the unified managed_content registry for clinical pricing nodes
  const { data: packages, loading } = useQueryMesh<ManagedContentNode>(
    'managed_content',
    [
      where('category', '==', 'PACKAGES'),
      where('status', '==', 'published'),
      orderBy('displayOrder', 'asc')
    ]
  );

  return (
    <div className="min-h-screen bg-background selection:bg-primary selection:text-primary-foreground relative">
      {/* Background Mesh Propagation */}
      <div className="fixed inset-0 -z-10 liquid-mesh opacity-30" />

      {/* Liquid Navigation */}
      <GlassNav className="px-6 h-20 flex items-center justify-between border-t-0 border-x-0">
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group" aria-label="APN WebWorks Home">
            <div className="w-10 h-10 bg-primary rounded-2xl flex items-center justify-center shadow-lg shadow-primary/20 group-hover:scale-110 transition-transform duration-500">
              <Cpu className="text-primary-foreground w-6 h-6" />
            </div>
            <div className="flex flex-col">
              <span className="font-black text-xl tracking-tighter leading-none">APN WebWorks</span>
              <span className="text-[10px] font-black text-primary uppercase tracking-[0.3em] mt-1">Business OS</span>
            </div>
          </Link>
          
          <div className="hidden lg:flex items-center gap-10">
            <Link href="/industries" className="text-xs font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors">Industries</Link>
            <Link href="/systems" className="text-xs font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors">Systems</Link>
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
        {/* Hero Section */}
        <section className="text-center space-y-10 animate-fade-in-up">
          <div className="inline-flex items-center rounded-full border border-primary/20 bg-primary/5 px-6 py-2 text-[10px] font-black uppercase tracking-[0.3em] text-primary">
            Capital Investment Mesh
          </div>
          <h1 className="text-6xl md:text-8xl font-black tracking-tighter text-gradient leading-[0.85]">
            Strategic Scaling.<br/>Clinical Tiers.
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto font-medium leading-relaxed">
            Professional investment nodes designed for planetary operational stabilization and global enterprise propagation.
          </p>
        </section>

        {loading ? (
          <div className="flex items-center justify-center py-32">
            <Loader2 className="w-12 h-12 text-primary animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {packages.map((pkg) => {
              const meta = pkg.metadata || {};
              
              return (
                <GlassCard key={pkg.id} className={cn(
                  "relative p-12 flex flex-col transition-all duration-700 hover:-translate-y-2 border-primary/5",
                  meta.isPopular ? "border-primary/30 shadow-primary/20 scale-[1.05]" : ""
                )}>
                  {meta.isPopular && (
                    <div className="absolute -top-6 left-1/2 -translate-x-1/2 px-8 py-3 bg-primary text-primary-foreground text-[10px] font-black uppercase tracking-[0.3em] rounded-full shadow-2xl">
                      Executive Recommendation
                    </div>
                  )}

                  <div className="mb-12">
                    <h3 className="text-4xl font-black tracking-tighter mb-4">{pkg.title}</h3>
                    <p className="text-muted-foreground text-sm font-medium leading-relaxed line-clamp-3">{pkg.description}</p>
                  </div>

                  <div className="mb-12 flex items-baseline gap-2">
                    <PriceDisplay 
                      basePrice={parseFloat(meta.basePrice?.toString() || '0')}
                      baseCurrency={meta.baseCurrency || 'USD'}
                      pricingMode={meta.pricingMode || 'AUTO_CONVERSION'}
                      countryPrices={meta.countryPrices}
                    />
                    {meta.period && <span className="text-muted-foreground font-black text-xs uppercase tracking-[0.3em]">{meta.period}</span>}
                  </div>

                  <div className="space-y-6 flex-1 mb-12">
                    <p className="text-[10px] font-black uppercase tracking-[0.3em] text-primary/70">Node Capabilities</p>
                    <ul className="space-y-4">
                      {(meta.features || [])?.map((feat: string, i: number) => (
                        <li key={i} className="flex items-start gap-4 text-xs font-bold leading-tight">
                          <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                          {feat}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {meta.addOns?.length > 0 && (
                    <GlassSurface className="mb-12 p-8 bg-secondary/10 rounded-[2rem] space-y-4 border-border/40">
                      <p className="text-[9px] font-black uppercase tracking-[0.3em] text-muted-foreground">Expansion Mesh</p>
                      <div className="space-y-3">
                        {meta.addOns.map((addon: any, i: number) => (
                          <div key={i} className="flex justify-between items-center text-[10px] font-bold">
                            <span className="opacity-70">{addon.name}</span>
                            <span className="text-primary font-black">{addon.price}</span>
                          </div>
                        ))}
                      </div>
                    </GlassSurface>
                  )}

                  <Link href="/dashboard" className="w-full">
                    <GlassButton className={cn(
                      "w-full py-6 text-[10px] shadow-2xl",
                      meta.isPopular ? "bg-primary text-primary-foreground border-primary" : "bg-white/5"
                    )}>
                      {meta.ctaText || 'Initialize Discovery'}
                    </GlassButton>
                  </Link>
                </GlassCard>
              );
            })}
          </div>
        )}

        <section className="py-24 text-center space-y-20 border-t border-border/30">
          <div className="space-y-6">
            <h2 className="text-4xl font-black tracking-tighter">Ecosystem Assurance</h2>
            <p className="text-muted-foreground font-black uppercase tracking-[0.4em] text-[10px]">
              High-Fidelity Security & Infrastructure for all Nodes
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-16">
            {[
              { icon: Shield, title: 'Identity Guard', desc: 'Enterprise-grade neural MFA and session hardening active on every identity handshake.' },
              { icon: Zap, title: 'Edge Velocity', desc: 'Ultra-low latency propagation via global V8 runtime and liquid cache mesh.' },
              { icon: Target, title: 'Strategic Scale', desc: 'Dynamic resource allocation ensuring peak operational throughput under load.' }
            ].map((item, i) => (
              <div key={i} className="space-y-6 group">
                <div className="w-20 h-20 bg-primary/5 rounded-[2rem] border border-primary/10 flex items-center justify-center mx-auto group-hover:scale-110 transition-transform duration-500 shadow-inner">
                  <item.icon className="w-10 h-10 text-primary" />
                </div>
                <h3 className="text-2xl font-black tracking-tight">{item.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed font-medium">{item.desc}</p>
              </div>
            ))}
          </div>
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
            &copy; 2025 APN GLOBAL • MISSION CRITICAL REGISTRY
          </p>
        </div>
      </footer>
    </div>
  );
}
