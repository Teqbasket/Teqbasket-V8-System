
'use client';

import React from 'react';
import Link from 'next/link';
import { 
  Cpu, 
  ChevronRight,
  CheckCircle2,
  Zap,
  Shield,
  CreditCard,
  Loader2,
  Target
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useQueryMesh } from '@/hooks/use-db-client';
import { where, orderBy } from 'firebase/firestore';

/**
 * APN WebWorks Public Pricing Node
 * Dynamically synchronized with the Business OS Package Registry.
 */
export default function PricingPage() {
  const { data: packages, loading } = useQueryMesh<any>(
    'packages',
    [
      where('status', '==', 'published'),
      orderBy('displayOrder', 'asc')
    ]
  );

  return (
    <div className="min-h-screen bg-background selection:bg-primary selection:text-primary-foreground">
      {/* Liquid Navigation */}
      <nav className="fixed top-0 w-full z-[100] bg-background/60 backdrop-blur-xl border-b border-border/50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 bg-primary rounded-2xl flex items-center justify-center shadow-lg shadow-primary/20 group-hover:scale-110 transition-transform duration-500">
              <Cpu className="text-primary-foreground w-6 h-6" />
            </div>
            <div className="flex flex-col">
              <span className="font-black text-xl tracking-tighter leading-none">APN WebWorks</span>
              <span className="text-[10px] font-black text-primary uppercase tracking-[0.3em] mt-1">Business OS</span>
            </div>
          </Link>
          
          <div className="flex items-center gap-4">
            <Link 
              href="/dashboard" 
              className="inline-flex items-center justify-center rounded-2xl bg-primary px-6 py-2.5 text-sm font-bold text-primary-foreground shadow-xl shadow-primary/20 hover:scale-[1.05] active:scale-[0.95] transition-all gap-2"
            >
              Command Center
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </nav>

      <main className="pt-40 pb-32 px-6 max-w-7xl mx-auto space-y-32">
        {/* Hero Section */}
        <section className="text-center space-y-8 animate-fade-in-up">
          <div className="inline-flex items-center rounded-full border border-primary/20 bg-primary/5 px-6 py-2 text-xs font-black uppercase tracking-[0.2em] text-primary">
            Investment Mesh
          </div>
          <h1 className="text-6xl md:text-8xl font-black tracking-tighter text-gradient leading-[0.85]">
            Strategic Scaling.
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto font-medium leading-relaxed">
            Clinical pricing nodes designed for enterprise-grade operational stabilization and global propagation.
          </p>
        </section>

        {loading ? (
          <div className="flex items-center justify-center py-32">
            <Loader2 className="w-12 h-12 text-primary animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
            {packages.map((pkg: any) => (
              <div key={pkg.id} className={cn(
                "relative p-12 rounded-[3rem] glass-card border flex flex-col transition-all duration-700 hover:shadow-2xl hover:-translate-y-2",
                pkg.isPopular ? "border-primary shadow-2xl shadow-primary/20 scale-[1.05]" : "border-border/50"
              )}>
                {pkg.isPopular && (
                  <div className="absolute -top-6 left-1/2 -translate-x-1/2 px-8 py-3 bg-primary text-primary-foreground text-xs font-black uppercase tracking-[0.3em] rounded-full shadow-2xl">
                    Executive Recommendation
                  </div>
                )}

                <div className="mb-12">
                  <h3 className="text-4xl font-black tracking-tighter mb-4">{pkg.name}</h3>
                  <p className="text-muted-foreground font-medium leading-relaxed">{pkg.description}</p>
                </div>

                <div className="mb-12 flex items-baseline gap-2">
                  <span className="text-6xl font-black tracking-tighter text-gradient">{pkg.price}</span>
                  <span className="text-muted-foreground font-black text-sm uppercase tracking-[0.2em]">{pkg.period}</span>
                </div>

                <div className="space-y-6 flex-1 mb-12">
                  <p className="text-[11px] font-black uppercase tracking-[0.3em] text-primary">Node Capabilities</p>
                  <ul className="space-y-4">
                    {pkg.features?.map((feat: string, i: number) => (
                      <li key={i} className="flex items-start gap-4 text-sm font-bold leading-tight">
                        <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                        {feat}
                      </li>
                    ))}
                  </ul>
                </div>

                {pkg.addOns?.length > 0 && (
                  <div className="mb-12 p-8 bg-secondary/20 rounded-[2rem] border border-border/50 space-y-4">
                    <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">Expansion Nodes</p>
                    <div className="space-y-3">
                      {pkg.addOns.map((addon: any, i: number) => (
                        <div key={i} className="flex justify-between items-center text-xs font-bold">
                          <span className="opacity-80">{addon.name}</span>
                          <span className="text-primary">{addon.price}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <Link 
                  href="/dashboard"
                  className={cn(
                    "w-full py-6 rounded-3xl text-center font-black uppercase tracking-[0.2em] text-[11px] transition-all shadow-2xl",
                    pkg.isPopular 
                      ? "bg-primary text-primary-foreground hover:bg-primary/90 shadow-primary/30" 
                      : "bg-secondary hover:bg-secondary/80 text-foreground"
                  )}
                >
                  {pkg.ctaText}
                </Link>
              </div>
            ))}
          </div>
        )}

        {/* Comparison Section */}
        <section className="py-20 text-center space-y-16">
          <div className="space-y-4">
            <h2 className="text-4xl font-black tracking-tighter">Ecosystem Assurance</h2>
            <p className="text-muted-foreground font-medium uppercase tracking-[0.2em] text-[10px]">
              Advanced Security & Infrastructure for all Identity Nodes
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {[
              { icon: Shield, title: 'Identity Guard', desc: 'Enterprise-grade neural MFA and session hardening active on all nodes.' },
              { icon: Zap, title: 'Edge Velocity', desc: 'Ultra-low latency propagation via global V8 runtime mesh.' },
              { icon: Target, title: 'Strategic Scale', desc: 'Dynamic resource allocation to maintain peak operational throughput.' }
            ].map((item, i) => (
              <div key={i} className="space-y-6 group">
                <div className="w-16 h-16 bg-primary/5 rounded-[1.5rem] border border-primary/10 flex items-center justify-center mx-auto group-hover:scale-110 transition-transform duration-500 shadow-inner">
                  <item.icon className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-black tracking-tight">{item.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="py-20 border-t border-border/50 bg-background/50 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 text-center space-y-8">
          <div className="flex items-center justify-center gap-3">
            <div className="w-8 h-8 bg-primary rounded-xl flex items-center justify-center shadow-lg">
              <Cpu className="text-primary-foreground w-5 h-5" />
            </div>
            <span className="font-black tracking-tighter text-xl">APN WebWorks</span>
          </div>
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground/60">
            &copy; 2025 APN WebWorks Global • Mission Critical Investment
          </p>
        </div>
      </footer>
    </div>
  );
}
