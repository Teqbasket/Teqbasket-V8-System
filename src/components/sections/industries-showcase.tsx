'use client';

import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { 
  HeartPulse, 
  Scale, 
  Home, 
  ShoppingCart, 
  HardHat, 
  Factory, 
  Truck, 
  Utensils, 
  GraduationCap, 
  Flower2, 
  Landmark, 
  Droplets,
  ArrowUpRight,
  Zap,
  Briefcase,
  Building2,
  Stethoscope,
  Hammer,
  Loader2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { GlassCard } from '@/components/shared/glass';
import { useQueryMesh } from '@/hooks/use-db-client';
import { where, orderBy } from 'firebase/firestore';
import type { ManagedContentNode } from '@/types/domain';
import Link from 'next/link';

/**
 * APN Industries Mesh - REAL-TIME REGISTRY SYNCHRONIZED
 * 
 * High-fidelity grid derived from the CMS Industries registry.
 * Maintains the premium grid aesthetic while ensuring data integrity.
 */

const ICON_MAP: Record<string, any> = {
  HeartPulse, Scale, Home, ShoppingCart, HardHat, Factory, Truck, Utensils, 
  GraduationCap, Flower2, Landmark, Droplets, Zap, Briefcase, Building2, 
  Stethoscope, Hammer
};

export function IndustriesShowcase() {
  const { data: industries, loading } = useQueryMesh<ManagedContentNode>(
    'managed_content',
    [
      where('category', '==', 'INDUSTRY'),
      where('status', '==', 'published'),
      orderBy('displayOrder', 'asc')
    ]
  );

  return (
    <section className="py-12 relative overflow-hidden" id="industries">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Header Node */}
        <div className="text-center space-y-4 mb-12 animate-fade-in-up">
           <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/5 rounded-full border border-primary/10 text-[9px] font-black text-primary uppercase tracking-[0.5em]">
              INDUSTRIES WE EMPOWER
           </div>
           <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tighter text-foreground uppercase leading-tight max-w-4xl mx-auto font-headline text-gradient">
              POWERING GROWTH AND SUCCESS FOR BUSINESSES IN EVERY INDUSTRY.
           </h2>
        </div>

        {/* Industry Grid Mesh */}
        {loading ? (
          <div className="flex justify-center py-24">
            <Loader2 className="w-10 h-10 text-primary animate-spin" />
          </div>
        ) : industries.length === 0 ? (
          <div className="py-24 text-center border-2 border-dashed border-border/30 rounded-[3rem] opacity-40">
             <Briefcase className="w-12 h-12 mx-auto mb-4" />
             <p className="text-xs font-black uppercase tracking-widest">Verticals Registry Quiescent</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4 md:gap-6">
            {industries.map((item, idx) => {
              const IconComp = ICON_MAP[item.icon || 'Briefcase'] || Briefcase;
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05, duration: 0.6 }}
                  viewport={{ once: true }}
                >
                  <Link href={`/industries/${item.slug}`}>
                    <GlassCard className="group p-6 h-full flex flex-col items-center text-center gap-6 rounded-[2.5rem] bg-card/40 border-border/40 hover:border-primary/30 transition-all duration-500 shadow-xl cursor-pointer">
                      {/* 🌀 Icon Node */}
                      <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-primary/5 border border-primary/10 group-hover:scale-110 transition-all duration-500 shadow-inner">
                        <IconComp className="w-5 h-5 text-primary" />
                      </div>

                      {/* 📝 Narrative Node */}
                      <div className="space-y-2 flex-1">
                        <h3 className="text-[10px] font-black uppercase tracking-widest text-foreground leading-tight">
                          {item.title}
                        </h3>
                        <p className="text-[9px] font-medium text-muted-foreground leading-relaxed max-w-[140px] mx-auto line-clamp-2">
                          {item.description}
                        </p>
                      </div>

                      {/* 🔘 Interactive Gateway Node */}
                      <div className="w-10 h-10 rounded-full bg-secondary/30 border border-border/50 flex items-center justify-center group-hover:bg-primary group-hover:border-primary transition-all duration-500 shadow-lg">
                        <ArrowUpRight className="w-4 h-4 text-muted-foreground group-hover:text-primary-foreground transition-colors" />
                      </div>
                    </GlassCard>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        )}

      </div>
    </section>
  );
}
