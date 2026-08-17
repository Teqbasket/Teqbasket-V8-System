'use client';

import React, { useState } from 'react';
import { 
  CheckCircle2, 
  ChevronRight, 
  Zap, 
  ShieldCheck, 
  Loader2, 
  CreditCard 
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { GlassCard, GlassButton } from '@/components/shared/glass';
import { BookingModal } from '@/components/modals/booking-modal';
import { PriceDisplay } from '@/components/pricing/price-display';
import type { ManagedStatus, PricingMode } from '@/types/domain';

interface Package {
  id: string;
  name: string;
  price: string; // Legacy field for static fallback
  period: string;
  description: string;
  features: string[];
  isPopular?: boolean;
  ctaText?: string;
  status: ManagedStatus;
  displayOrder: number;
  metadata?: {
    basePrice?: string | number;
    baseCurrency?: string;
    pricingMode?: PricingMode;
    countryPrices?: Record<string, string>;
    period?: string;
    features?: string[];
    ctaText?: string;
    isPopular?: boolean;
  };
}

interface PricingShowcaseProps {
  packages: Package[];
  loading?: boolean;
}

export function PricingShowcase({ packages, loading }: PricingShowcaseProps) {
  const [selectedPackageId, setSelectedPackageId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleGetStarted = (packageId: string) => {
    setSelectedPackageId(packageId);
    setIsModalOpen(true);
  };

  if (loading) {
    return (
      <section className="py-32 flex justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 text-primary animate-spin" />
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">Synchronizing Capital Mesh...</p>
        </div>
      </section>
    );
  }

  if (packages.length === 0) return null;

  return (
    <section className="py-32 relative overflow-hidden" id="pricing-mesh">
      <div className="max-w-7xl mx-auto px-6 space-y-20">
        {/* Header Node */}
        <div className="flex flex-col md:flex-row items-end justify-between gap-8">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/5 border border-primary/10 text-[9px] font-black text-primary uppercase tracking-[0.3em]">
               <CreditCard className="w-3 h-3" /> Investment Tiers
            </div>
            <h2 className="text-5xl md:text-6xl font-black tracking-tighter leading-none">Strategic Scaling</h2>
          </div>
          <p className="text-muted-foreground font-medium max-w-md text-lg leading-relaxed">
            Professional investment nodes designed for planetary operational stabilization and global enterprise propagation.
          </p>
        </div>

        {/* Pricing Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {packages.map((pkg) => {
            const meta = pkg.metadata || {};
            const isPopular = meta.isPopular ?? pkg.isPopular;
            const features = meta.features ?? pkg.features ?? [];
            const period = meta.period ?? pkg.period;
            
            return (
              <GlassCard 
                key={pkg.id} 
                className={cn(
                  "relative p-10 flex flex-col border-primary/5 hover:border-primary/20 transition-all duration-700",
                  isPopular ? "border-primary/30 shadow-primary/20 scale-[1.03] z-10" : ""
                )}
              >
                {isPopular && (
                  <div className="absolute -top-5 left-1/2 -translate-x-1/2 px-6 py-2 bg-primary text-primary-foreground text-[8px] font-black uppercase tracking-[0.3em] rounded-full shadow-2xl">
                    Executive Recommendation
                  </div>
                )}

                <div className="space-y-4 mb-10">
                  <h3 className="text-3xl font-black tracking-tighter">{pkg.name}</h3>
                  <p className="text-muted-foreground text-sm font-medium leading-relaxed line-clamp-3">
                    {pkg.description}
                  </p>
                </div>

                <div className="mb-10">
                  <PriceDisplay 
                    basePrice={parseFloat(meta.basePrice?.toString() || '0')}
                    baseCurrency={meta.baseCurrency || 'USD'}
                    pricingMode={meta.pricingMode || 'AUTO_CONVERSION'}
                    countryPrices={meta.countryPrices}
                  />
                  <span className="text-muted-foreground font-black text-[10px] uppercase tracking-[0.2em] ml-2">{period}</span>
                </div>

                <div className="space-y-5 flex-1 mb-10">
                  <p className="text-[9px] font-black uppercase tracking-[0.2em] text-primary/70 border-b border-primary/10 pb-2 w-fit">Registry Capabilities</p>
                  <ul className="space-y-4">
                    {features.map((feat, i) => (
                      <li key={i} className="flex items-start gap-3 text-xs font-bold leading-tight">
                        <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                        {feat}
                      </li>
                    ))}
                  </ul>
                </div>

                <GlassButton 
                  onClick={() => handleGetStarted(pkg.id)}
                  className={cn(
                    "w-full h-14 rounded-2xl text-[10px] shadow-2xl",
                    isPopular ? "bg-primary text-primary-foreground border-primary" : "bg-white/5"
                  )}
                >
                  {meta.ctaText || pkg.ctaText || 'Initialize Discovery'}
                  <ChevronRight className="w-4 h-4 ml-2" />
                </GlassButton>
              </GlassCard>
            );
          })}
        </div>

        {/* Global Assurance */}
        <div className="pt-10 flex flex-col md:flex-row items-center justify-center gap-12 text-center opacity-40">
           <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-primary" />
              <span className="text-[9px] font-black uppercase tracking-widest">Neural Identity Guard</span>
           </div>
           <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-primary" />
              <span className="text-[9px] font-black uppercase tracking-widest">Edge Velocity Runtime</span>
           </div>
           <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-primary" />
              <span className="text-[9px] font-black uppercase tracking-widest">Planetary Scale Support</span>
           </div>
        </div>
      </div>

      {/* Shared Booking Wizard Modal */}
      <BookingModal 
        isOpen={isModalOpen} 
        onOpenChange={setIsModalOpen} 
        packageId={selectedPackageId || undefined} 
      />
    </section>
  );
}
