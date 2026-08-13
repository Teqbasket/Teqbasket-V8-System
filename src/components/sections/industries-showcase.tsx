'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Briefcase, 
  ChevronRight, 
  ArrowRight, 
  ShieldCheck, 
  Info,
  Zap,
  Target,
  Building2,
  Stethoscope,
  ShoppingCart,
  GraduationCap,
  Hammer
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { GlassCard, GlassSurface } from '@/components/shared/glass';
import { Badge } from '@/components/ui/badge';
import type { ManagedContentNode } from '@/types/domain';

const ICON_MAP: Record<string, any> = {
  Building2, Stethoscope, ShoppingCart, GraduationCap, Hammer, Briefcase, Zap, Target
};

interface IndustriesShowcaseProps {
  industries: ManagedContentNode[];
}

export function IndustriesShowcase({ industries }: IndustriesShowcaseProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const hoverTimeout = useRef<NodeJS.Timeout | null>(null);

  const handleMouseEnter = (id: string) => {
    if (hoverTimeout.current) clearTimeout(hoverTimeout.current);
    hoverTimeout.current = setTimeout(() => {
      setHoveredId(id);
    }, 300);
  };

  const handleMouseLeave = () => {
    if (hoverTimeout.current) clearTimeout(hoverTimeout.current);
    setHoveredId(null);
  };

  const handleTouch = (id: string) => {
    setActiveId(activeId === id ? null : id);
  };

  if (industries.length === 0) return null;

  return (
    <section className="py-32 relative overflow-hidden" id="industries-mesh">
      <div className="max-w-7xl mx-auto px-6 space-y-20">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row items-end justify-between gap-8">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/5 border border-primary/10 text-[9px] font-black text-primary uppercase tracking-[0.3em]">
               <Briefcase className="w-3 h-3" /> Strategic Verticals
            </div>
            <h2 className="text-5xl md:text-6xl font-black tracking-tighter leading-none">Industries We Improve</h2>
          </div>
          <p className="text-muted-foreground font-medium max-w-md text-lg leading-relaxed">
            High-fidelity technical discovery and operational stabilization for global market sectors.
          </p>
        </div>

        {/* Industry Grid Mesh */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {industries.map((industry) => {
            const IconComp = ICON_MAP[industry.icon || 'Briefcase'] || Briefcase;
            const isHovered = hoveredId === industry.id;
            const isActive = activeId === industry.id;
            const capabilities = (industry.metadata?.capabilities as string[]) || [];

            return (
              <div 
                key={industry.id} 
                className="relative perspective-1000"
                onMouseEnter={() => handleMouseEnter(industry.id)}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleTouch(industry.id)}
              >
                <GlassCard className={cn(
                  "p-10 h-full flex flex-col border-primary/5 hover:border-primary/20 transition-all duration-700 cursor-pointer",
                  (isHovered || isActive) ? "shadow-primary/10 -translate-y-2" : ""
                )}>
                  <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-8 bg-primary/5 shadow-inner border border-primary/10">
                    <IconComp className="w-7 h-7 text-primary" />
                  </div>

                  <div className="space-y-4 flex-1">
                    <h3 className="text-2xl font-black tracking-tight">{industry.title}</h3>
                    <p className="text-muted-foreground text-sm font-medium leading-relaxed line-clamp-3">
                      {industry.description}
                    </p>
                  </div>

                  <div className="pt-8 mt-8 border-t border-border/10 flex items-center justify-between">
                    <Link href={`/industries/${industry.slug}`} className="text-[9px] font-black uppercase tracking-[0.2em] text-primary hover:gap-3 transition-all flex items-center gap-2">
                       Explore Vertical <ArrowRight className="w-3 h-3" />
                    </Link>
                    <ShieldCheck className={cn("w-5 h-5 transition-all duration-500", (isHovered || isActive) ? "text-primary opacity-100" : "text-primary/10")} />
                  </div>

                  {/* Desktop Hover Detail Popover */}
                  <AnimatePresence>
                    {(isHovered || isActive) && (
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        className="absolute z-[60] top-0 left-0 w-full h-full p-8 pointer-events-none"
                      >
                         <GlassSurface intensity="high" className="w-full h-full p-8 flex flex-col justify-between border-primary/30 shadow-2xl bg-background/95">
                            <div className="space-y-6">
                               <div className="space-y-2">
                                  <Badge variant="outline" className="text-[8px] font-black tracking-[0.2em] text-primary border-primary/30">SECTOR CAPABILITIES</Badge>
                                  <h4 className="text-lg font-black tracking-tight leading-none">{industry.title} Node</h4>
                               </div>
                               <div className="space-y-3">
                                  {capabilities.length > 0 ? capabilities.map((cap, i) => (
                                    <div key={i} className="flex items-center gap-3">
                                       <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                                       <span className="text-[10px] font-bold text-foreground/80 uppercase tracking-wide">{cap}</span>
                                    </div>
                                  )) : (
                                    <p className="text-[10px] font-medium text-muted-foreground italic">Technical discovery in progress...</p>
                                  )}
                               </div>
                            </div>
                            <div className="flex items-center gap-3 text-[8px] font-black uppercase tracking-widest text-primary/60">
                               <Zap className="w-3 h-3" /> Operational Stabilization Mesh
                            </div>
                         </GlassSurface>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </GlassCard>
              </div>
            );
          })}
        </div>

        {/* Global Catalog Link */}
        <div className="flex justify-center pt-10">
          <Link href="/industries">
             <button className="inline-flex items-center gap-4 px-10 py-4 bg-secondary/10 hover:bg-secondary/20 border border-border/50 rounded-2xl text-[10px] font-black uppercase tracking-[0.4em] transition-all group">
                Browse Full Industry Registry
                <ChevronRight className="w-4 h-4 group-hover:translate-x-2 transition-transform" />
             </button>
          </Link>
        </div>
      </div>
    </section>
  );
}
