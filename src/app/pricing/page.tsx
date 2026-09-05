'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { 
  CheckCircle2, 
  ArrowRight, 
  Shield, 
  Zap, 
  Target, 
  Loader2, 
  Star 
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useQueryMesh } from '@/hooks/use-db-client';
import { where, orderBy } from 'firebase/firestore';
import { GlassCard, GlassButton } from '@/components/shared/glass';
import { PriceDisplay } from '@/components/pricing/price-display';
import { PublicLayoutShell } from '@/components/layouts/public-layout-shell';
import type { ManagedContentNode } from '@/types/domain';
import { Badge } from '@/components/ui/badge';

/**
 * APN Pricing Node - REGISTRY SYNCHRONIZED v12.1
 * Support for custom package imagery and clinical discovery propagation.
 */
export default function PricingPage() {
  // --- REGISTRY HANDSHAKE MESH ---
  const packageConstraints = useMemo(() => [
    where('category', '==', 'PACKAGES'),
    where('status', '==', 'published'),
    orderBy('displayOrder', 'asc')
  ], []);

  const { data: packages, loading } = useQueryMesh<ManagedContentNode>(
    'managed_content',
    packageConstraints
  );

  return (
    <PublicLayoutShell>
      <main className="pt-48 pb-32 px-6 max-w-7xl mx-auto space-y-32">
        <section className="text-center space-y-10 animate-fade-in-up">
          <div className="inline-flex items-center rounded-full border border-primary/20 bg-primary/5 px-6 py-2 text-[10px] font-black uppercase tracking-[0.3em] text-primary">
            Capital Investment Mesh
          </div>
          <h1 className="text-6xl md:text-8xl font-black tracking-tighter text-gradient leading-[0.85] font-headline">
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
        ) : packages.length === 0 ? (
          <div className="py-32 text-center border-2 border-dashed border-border/30 rounded-[3rem] space-y-6 opacity-40">
             <Target className="w-16 h-16 text-muted-foreground/20 mx-auto" />
             <div className="space-y-2">
                <p className="text-sm font-black uppercase tracking-widest">Pricing Mesh Quiescent</p>
                <p className="text-xs font-medium max-w-xs mx-auto">Investment tiers are currently being recalibrated in the registry.</p>
             </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 items-stretch">
            {packages.map((pkg) => {
              const meta = pkg.metadata || {};
              const isPopular = meta.isPopular;
              
              return (
                <GlassCard key={pkg.id} className={cn(
                  "relative p-12 flex flex-col transition-all duration-700 border-primary/10 shadow-2xl",
                  isPopular ? "border-primary shadow-primary/10 scale-[1.05] z-10" : "hover:-translate-y-2 hover:border-primary/30"
                )}>
                  {isPopular && (
                    <div className="absolute -top-6 left-1/2 -translate-x-1/2 px-8 py-3 bg-primary text-primary-foreground text-[10px] font-black uppercase tracking-[0.3em] rounded-full shadow-2xl flex items-center gap-2">
                      <Star className="w-3 h-3 fill-current" /> Executive Recommendation
                    </div>
                  )}

                  {/* Identity Node - Image Support */}
                  <div className="mb-10 flex items-center justify-between">
                     <div className="w-16 h-16 rounded-2xl bg-primary/5 border border-primary/10 flex items-center justify-center overflow-hidden relative shadow-inner">
                        {pkg.image ? (
                          <Image src={pkg.image} alt="" fill className="object-contain p-2" />
                        ) : (
                          <Zap className="w-8 h-8 text-primary" />
                        )}
                     </div>
                     <Badge variant="outline" className="font-mono text-[8px] opacity-40 uppercase tracking-widest">{pkg.displayId}</Badge>
                  </div>

                  <div className="mb-12">
                    <h3 className="text-4xl font-black tracking-tighter mb-4 font-headline uppercase leading-none">{pkg.title}</h3>
                    <p className="text-muted-foreground text-sm font-medium leading-relaxed line-clamp-3">{pkg.description}</p>
                  </div>

                  <div className="mb-12 flex items-baseline gap-2 pb-12 border-b border-border/20">
                    <PriceDisplay 
                      basePrice={parseFloat(meta.basePrice?.toString() || '0')}
                      baseCurrency={meta.baseCurrency || 'USD'}
                      pricingMode={meta.pricingMode || 'AUTO_CONVERSION'}
                      countryPrices={meta.countryPrices}
                      className="text-foreground"
                    />
                  </div>

                  <div className="space-y-6 flex-1 mb-12">
                    <p className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Technical Deliverables</p>
                    <ul className="space-y-4">
                      {(meta.features || [])?.map((feat: string, i: number) => (
                        <li key={i} className="flex items-start gap-4 text-xs font-bold leading-tight text-foreground/90">
                          <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                          {feat}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Link href="/dashboard" className="w-full mt-auto">
                    <GlassButton className={cn(
                      "w-full py-6 text-[10px] font-black uppercase tracking-[0.2em] shadow-2xl rounded-2xl group/cta",
                      isPopular ? "bg-primary text-primary-foreground border-primary" : "bg-white/5 hover:bg-primary/10"
                    )}>
                      {meta.ctaText || 'Initialize Discovery'}
                      <ArrowRight className="w-4 h-4 ml-3 group-hover/cta:translate-x-2 transition-transform" />
                    </GlassButton>
                  </Link>
                </GlassCard>
              );
            })}
          </div>
        )}
      </main>
    </PublicLayoutShell>
  );
}
