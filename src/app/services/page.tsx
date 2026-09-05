'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { 
  Zap, 
  Loader2, 
  ShieldCheck,
  ArrowRight,
  Globe,
  Smartphone,
  BarChart3,
  Monitor,
  LayoutGrid,
  Cloud,
  ShoppingCart,
  Palette,
  Search,
  RefreshCcw,
  Megaphone,
  Cpu,
  Layers,
  MessageSquare,
  FileText,
  Target
} from 'lucide-react';
import { useQueryMesh } from '@/hooks/use-db-client';
import { where, orderBy } from 'firebase/firestore';
import { GlassCard } from '@/components/shared/glass';
import { PublicLayoutShell } from '@/components/layouts/public-layout-shell';
import type { ManagedContentNode } from '@/types/domain';

const ICON_MAP: Record<string, any> = {
  Globe, Smartphone, BarChart3, Monitor, LayoutGrid, Cloud, ShoppingCart, 
  Palette, Search, RefreshCcw, ShieldCheck, Megaphone, Cpu, Layers, 
  MessageSquare, FileText, Zap, Target
};

/**
 * APN Services Directory - Public Discovery Page
 * Forensicially synchronized service delivery nodes.
 */
export default function ServicesDirectory() {
  const serviceConstraints = useMemo(() => [
    where('category', '==', 'SERVICE'),
    where('status', '==', 'published'),
    orderBy('displayOrder', 'asc')
  ], []);

  const { data: services, loading } = useQueryMesh<ManagedContentNode>(
    'managed_content',
    serviceConstraints
  );

  return (
    <PublicLayoutShell>
      <main className="pt-48 pb-32 px-6 max-w-7xl mx-auto space-y-32">
        <section className="text-center space-y-10 animate-fade-in-up">
          <div className="inline-flex items-center rounded-full border border-primary/20 bg-primary/5 px-6 py-2 text-[10px] font-black uppercase tracking-[0.3em] text-primary">
            High-Fidelity Delivery Mesh
          </div>
          <h1 className="text-6xl md:text-8xl font-black tracking-tighter text-gradient leading-[0.85] font-headline">
            Technical Discovery.<br/>Professional Scale.
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto font-medium leading-relaxed">
            Scalable technical modules designed to stabilize and propagate your digital identity with clinical precision.
          </p>
        </section>

        {loading ? (
          <div className="flex items-center justify-center py-32">
            <Loader2 className="w-12 h-12 text-primary animate-spin" />
          </div>
        ) : services.length === 0 ? (
          <div className="py-32 text-center border-2 border-dashed border-border/30 rounded-[3rem] space-y-4">
             <Zap className="w-16 h-16 text-muted-foreground/20 mx-auto" />
             <p className="text-xs font-black uppercase tracking-widest text-muted-foreground">Services Mesh Quiescent</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {services.map((service) => {
              const IconComp = ICON_MAP[service.icon || 'Zap'] || Zap;
              return (
                <Link key={service.id} href={`/services/${service.slug}`}>
                  <GlassCard className="group p-10 h-full flex flex-col border-primary/5 hover:border-primary/20 hover:-translate-y-2 transition-all duration-500 shadow-2xl">
                    <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-10 bg-primary/5 group-hover:scale-110 transition-transform duration-500 shadow-inner border border-primary/10">
                      <IconComp className="w-8 h-8 text-primary" />
                    </div>

                    <h3 className="text-3xl font-black mb-4 tracking-tighter leading-tight group-hover:text-primary transition-colors uppercase font-headline">
                      {service.title}
                    </h3>
                    
                    <p className="text-muted-foreground text-sm font-medium leading-relaxed mb-10 line-clamp-3 flex-1">
                      {service.description}
                    </p>

                    <div className="pt-8 border-t border-border/10 flex items-center justify-between">
                      <span className="text-[10px] font-black uppercase tracking-widest text-primary group-hover:gap-4 transition-all flex items-center gap-2">
                        Initialize Discovery <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                      <ShieldCheck className="w-5 h-5 text-primary/10 group-hover:text-primary transition-colors duration-500" />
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
