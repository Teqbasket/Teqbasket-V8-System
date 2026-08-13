'use client';

import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ClipboardList, 
  ChevronRight, 
  ShieldCheck, 
  Zap,
  Building2,
  Target,
  Users,
  Globe,
  Layers,
  FileText,
  ImageIcon,
  Lock,
  ArrowRight
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { GlassCard, GlassSurface } from '@/components/shared/glass';
import { Badge } from '@/components/ui/badge';
import type { ManagedContentNode } from '@/types/domain';

const ICON_MAP: Record<string, any> = {
  Building2, Target, Users, Globe, Layers, FileText, ImageIcon, Lock, ShieldCheck, Zap
};

interface RequirementsShowcaseProps {
  requirements: ManagedContentNode[];
}

export function RequirementsShowcase({ requirements }: RequirementsShowcaseProps) {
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

  if (requirements.length === 0) return null;

  return (
    <section className="py-32 relative overflow-hidden" id="onboarding-mesh">
      <div className="max-w-7xl mx-auto px-6 space-y-20">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row items-end justify-between gap-8">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/5 border border-primary/10 text-[9px] font-black text-primary uppercase tracking-[0.3em]">
               <ClipboardList className="w-3 h-3" /> Readiness Mesh
            </div>
            <h2 className="text-5xl md:text-6xl font-black tracking-tighter leading-none">What We Need to Get Started</h2>
          </div>
          <p className="text-muted-foreground font-medium max-w-md text-lg leading-relaxed">
            Clinical technical discovery requires a baseline synchronization of these nine mission parameters.
          </p>
        </div>

        {/* Grid Mesh */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {requirements.map((item, index) => {
            const IconComp = ICON_MAP[item.icon || 'ClipboardList'] || ClipboardList;
            const isHovered = hoveredId === item.id;
            const isActive = activeId === item.id;
            const explanation = item.metadata?.explanation || item.description;

            return (
              <div 
                key={item.id} 
                className="relative perspective-1000"
                onMouseEnter={() => handleMouseEnter(item.id)}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleTouch(item.id)}
              >
                <GlassCard className={cn(
                  "p-10 h-full flex flex-col border-primary/5 hover:border-primary/20 transition-all duration-700 cursor-pointer",
                  (isHovered || isActive) ? "shadow-primary/10 -translate-y-2" : ""
                )}>
                  <div className="flex justify-between items-start mb-8">
                    <div className="w-14 h-14 rounded-2xl flex items-center justify-center bg-primary/5 shadow-inner border border-primary/10">
                      <IconComp className="w-7 h-7 text-primary" />
                    </div>
                    <span className="text-5xl font-black text-primary/10 select-none group-hover:text-primary/20 transition-colors">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                  </div>

                  <div className="space-y-4 flex-1">
                    <h3 className="text-2xl font-black tracking-tight">{item.title}</h3>
                    <p className="text-muted-foreground text-sm font-medium leading-relaxed line-clamp-2">
                      {item.description}
                    </p>
                  </div>

                  <div className="pt-8 mt-8 border-t border-border/10 flex items-center justify-between">
                    <span className="text-[9px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
                       Protocol Details <ChevronRight className="w-3 h-3" />
                    </span>
                    <ShieldCheck className={cn("w-5 h-5 transition-all duration-500", (isHovered || isActive) ? "text-primary opacity-100" : "text-primary/10")} />
                  </div>

                  {/* Detail Popover */}
                  <AnimatePresence>
                    {(isHovered || isActive) && (
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        className="absolute z-[60] top-0 left-0 w-full h-full p-8 pointer-events-none"
                      >
                         <GlassSurface intensity="high" className="w-full h-full p-10 flex flex-col justify-between border-primary/30 shadow-2xl bg-background/95">
                            <div className="space-y-6">
                               <div className="space-y-2">
                                  <Badge variant="outline" className="text-[8px] font-black tracking-[0.2em] text-primary border-primary/30 uppercase">Requirement narrative</Badge>
                                  <h4 className="text-xl font-black tracking-tight leading-none">{item.title}</h4>
                               </div>
                               <p className="text-xs font-medium text-muted-foreground leading-relaxed">
                                  {explanation}
                               </p>
                            </div>
                            <div className="flex items-center gap-3 text-[8px] font-black uppercase tracking-widest text-primary/60">
                               <Zap className="w-3 h-3" /> Readiness Stabilization Node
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
      </div>
    </section>
  );
}
