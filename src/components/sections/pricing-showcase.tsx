'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { 
  Check, 
  ChevronRight, 
  Zap, 
  ShieldCheck, 
  Loader2, 
  CreditCard,
  Target,
  ShoppingCart,
  Briefcase,
  Monitor,
  Smartphone,
  Globe,
  Settings,
  Cpu,
  Layers,
  Search,
  MessageSquare,
  Star
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { BookingModal } from '@/components/modals/booking-modal';
import { Badge } from '@/components/ui/badge';
import { useQueryMesh } from '@/hooks/use-db-client';
import { where, orderBy } from 'firebase/firestore';
import type { ManagedContentNode } from '@/types/domain';

/**
 * APN Pricing & Investment Mesh - REGISTRY SYNCHRONIZED v11.5
 * 
 * Forensicially fetches and renders service tiers from the CMS registry.
 * Support for custom-propagated visual assets (images) with icon fallback.
 */

export function PricingShowcase() {
  const [selectedPackageId, setSelectedPackageId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // --- REGISTRY HANDSHAKE ---
  const { data: packages, loading } = useQueryMesh<ManagedContentNode>(
    'managed_content',
    [
      where('category', '==', 'PACKAGES'),
      where('status', '==', 'published'),
      orderBy('displayOrder', 'asc')
    ]
  );

  const handleSelect = (id: string) => {
    setSelectedPackageId(id);
    setIsModalOpen(true);
  };

  const getPackageColor = (index: number) => {
    const colors = [
      { bg: 'bg-blue-600', text: 'text-blue-600', icon: Zap },
      { bg: 'bg-apn-cyan', text: 'text-apn-cyan', icon: ShoppingCart },
      { bg: 'bg-primary', text: 'text-primary', icon: Briefcase },
      { bg: 'bg-indigo-600', text: 'text-indigo-600', icon: Globe }
    ];
    return colors[index % colors.length];
  };

  return (
    <section className="py-16 relative overflow-hidden bg-secondary/5" id="pricing-mesh">
      <div className="max-w-7xl mx-auto px-6 space-y-12">
        
        {/* Header Node */}
        <div className="text-center space-y-4 animate-fade-in-up">
           <div className="inline-flex items-center gap-3 px-4 py-1.5 bg-primary/5 rounded-full border border-primary/10 text-[9px] font-black text-primary uppercase tracking-[0.35em] mb-2">
              <CreditCard className="w-4 h-4 text-primary" /> Capital Mesh Protocol
           </div>
           <h2 className="text-4xl md:text-5xl font-black tracking-tighter text-foreground uppercase leading-none font-headline text-gradient">
              WEBSITE PACKAGES
           </h2>
           <p className="text-[10px] md:text-sm font-bold uppercase tracking-[0.25em] text-muted-foreground max-w-xl mx-auto opacity-70">
              Select the technical engineering tier for your specific operational objectives.
           </p>
        </div>

        {/* Pricing Grid Mesh */}
        {loading ? (
          <div className="flex justify-center py-24">
            <Loader2 className="w-12 h-12 text-primary animate-spin" />
          </div>
        ) : packages.length === 0 ? (
          <div className="py-24 text-center border-2 border-dashed border-border/30 rounded-[3rem] opacity-40">
             <Briefcase className="w-12 h-12 mx-auto mb-4" />
             <p className="text-sm font-black uppercase tracking-widest">Pricing Mesh Quiescent</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-10">
            {packages.map((pkg, idx) => {
              const meta = pkg.metadata || {};
              const config = getPackageColor(idx);
              const Icon = config.icon;
              const isPopular = meta.isPopular;

              return (
                <div 
                  key={pkg.id}
                  onClick={() => handleSelect(pkg.id)}
                  className={cn(
                    "group flex flex-col bg-card rounded-[3rem] border transition-all duration-700 cursor-pointer overflow-hidden",
                    isPopular 
                      ? "border-primary shadow-[0_40px_100px_-20px_rgba(var(--primary),0.2)] scale-[1.05] z-10" 
                      : "border-border/40 shadow-xl hover:shadow-2xl hover:-translate-y-2 hover:border-primary/20"
                  )}
                >
                  {/* Colored Header Node */}
                  <div className={cn("p-6 flex items-center justify-between text-white", config.bg)}>
                     <div className="flex items-center gap-4">
                       <div className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center font-black text-xs shadow-lg">
                          {idx + 1}
                       </div>
                       <h3 className="font-black text-[10px] uppercase tracking-widest truncate leading-none">{pkg.title}</h3>
                     </div>
                     {isPopular && <Star className="w-4 h-4 fill-white animate-pulse" />}
                  </div>

                  {/* Price Content Node */}
                  <div className="p-8 md:p-10 flex flex-col flex-1 bg-card">
                     <div className="text-center mb-8">
                        <p className="text-[8px] font-black uppercase tracking-[0.4em] text-muted-foreground mb-2 opacity-60">STARTING FROM</p>
                        <div className="flex items-center justify-center gap-1">
                           <span className="text-3xl font-black text-primary">$</span>
                           <span className="text-6xl font-black tracking-tighter text-foreground font-headline leading-none">{meta.basePrice || '---'}</span>
                           <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mt-4 ml-1 opacity-80">CAD</span>
                        </div>
                     </div>

                     {/* Feature Ledger */}
                     <div className="space-y-4 flex-1">
                        {(meta.features || []).map((feat: string, i: number) => (
                          <div key={i} className="flex items-start gap-3">
                             <div className={cn("mt-1 rounded-sm p-0.5 shrink-0", config.text, "bg-current bg-opacity-10")}>
                                <Check className="w-2.5 h-2.5" strokeWidth={5} />
                             </div>
                             <span className="text-[10px] font-bold text-foreground/90 uppercase tracking-widest leading-snug">{feat}</span>
                          </div>
                        ))}
                     </div>

                     {/* Action Node */}
                     <div className="pt-10 flex flex-col items-center gap-6">
                        <div className={cn(
                          "w-14 h-14 rounded-[1.2rem] flex items-center justify-center shadow-xl transition-all duration-700 group-hover:scale-110 overflow-hidden relative",
                          config.bg, "text-white shadow-current/20"
                        )}>
                           {pkg.image ? (
                             <Image src={pkg.image} alt="" fill className="object-contain p-2" />
                           ) : (
                             <Icon className="w-6 h-6" />
                           )}
                        </div>
                        <button className={cn(
                          "text-[10px] font-black uppercase tracking-[0.4em] py-2 border-b-2 transition-all",
                          isPopular ? "text-primary border-primary" : "text-muted-foreground border-transparent group-hover:text-primary group-hover:border-primary"
                        )}>
                          {meta.ctaText || 'Initialize Discovery'}
                        </button>
                     </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Global Catalog Link */}
        <div className="text-center pt-8">
           <Link href="/pricing" className="inline-flex items-center gap-4 text-[10px] font-black uppercase tracking-[0.5em] text-muted-foreground hover:text-primary transition-all group">
              View Detailed Tier Mesh
              <ChevronRight className="w-5 h-5 group-hover:translate-x-2 transition-transform" />
           </Link>
        </div>
      </div>

      <BookingModal 
        isOpen={isModalOpen} 
        onOpenChange={setIsModalOpen} 
        packageId={selectedPackageId || undefined} 
      />
    </section>
  );
}
