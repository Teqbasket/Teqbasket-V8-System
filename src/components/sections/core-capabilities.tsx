'use client';

import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { 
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
  ShieldCheck, 
  Megaphone,
  Cpu,
  Layers,
  MessageSquare,
  FileText,
  Zap,
  Target,
  Loader2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { GlassCard } from '@/components/shared/glass';
import { useQueryMesh } from '@/hooks/use-db-client';
import { where, orderBy } from 'firebase/firestore';
import type { ManagedContentNode } from '@/types/domain';
import Link from 'next/link';

/**
 * APN Core Capabilities Mesh - REGISTRY SYNCHRONIZED
 * 
 * High-fidelity grid synchronized with the CMS Services registry.
 * Maintains the 12-node grid aesthetic while using real-time data.
 */

const ICON_MAP: Record<string, any> = {
  Globe, Smartphone, BarChart3, Monitor, LayoutGrid, Cloud, ShoppingCart, 
  Palette, Search, RefreshCcw, ShieldCheck, Megaphone, Cpu, Layers, 
  MessageSquare, FileText, Zap, Target
};

export function CoreCapabilities() {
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
    <section className="py-10 relative overflow-hidden" id="solutions">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Header Node */}
        <div className="text-center space-y-4 mb-12 animate-fade-in-up">
           <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/5 rounded-full border border-primary/10 text-[9px] font-black text-primary uppercase tracking-[0.4em]">
              INNOVATION HUB
           </div>
           <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tighter uppercase leading-none font-headline text-gradient">
              CORE CAPABILITIES
           </h2>
        </div>

        {/* Capabilities Grid Mesh */}
        {loading ? (
          <div className="flex justify-center py-24">
            <Loader2 className="w-10 h-10 text-primary animate-spin" />
          </div>
        ) : services.length === 0 ? (
          <div className="py-24 text-center border-2 border-dashed border-border/30 rounded-[3rem] opacity-40">
             <Zap className="w-12 h-12 mx-auto mb-4" />
             <p className="text-xs font-black uppercase tracking-widest">Services Registry Offline</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4 md:gap-6">
            {services.map((item, idx) => {
              const IconComp = ICON_MAP[item.icon || 'Zap'] || Zap;
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05, duration: 0.6 }}
                  viewport={{ once: true }}
                >
                  <Link href={`/services/${item.slug}`}>
                    <GlassCard className="group p-6 h-full flex flex-col items-center text-center gap-6 rounded-[2.5rem] bg-card/60 border-border/40 hover:border-primary/30 transition-all duration-500 shadow-xl cursor-pointer">
                      {/* 🌀 Icon Node */}
                      <div className="w-12 h-12 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center group-hover:scale-110 group-hover:bg-primary transition-all duration-500 shadow-inner">
                        <IconComp className="w-5 h-5 text-primary group-hover:text-white transition-colors" />
                      </div>

                      {/* 📝 Narrative Node */}
                      <div className="space-y-3">
                        <h3 className="text-[10px] font-black uppercase tracking-widest text-foreground leading-tight">
                          {item.title}
                        </h3>
                        <p className="text-[9px] font-medium text-muted-foreground leading-relaxed max-w-[140px] mx-auto line-clamp-2">
                          {item.description}
                        </p>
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
