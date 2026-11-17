'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { 
  Briefcase, 
  ArrowRight, 
  Code, 
  ShoppingCart, 
  Layout, 
  GraduationCap, 
  Globe, 
  LayoutGrid,
  ChevronRight,
  Loader2,
  Cpu,
  Terminal,
  Zap,
  Box,
  ArrowUpRight
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { GlassCard } from '@/components/shared/glass';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { useQueryMesh } from '@/hooks/use-db-client';
import { where, orderBy, limit } from 'firebase/firestore';

/**
 * APN Featured Projects Showcase - REAL-TIME REGISTRY SYNC v1.0
 * 
 * High-fidelity discovery node synchronized with the 'managed_content' portfolio registry.
 * Implements a compact landscape architecture with automatic sequence numbering.
 */

export function ProjectsShowcase() {
  // --- REGISTRY HANDSHAKE ---
  // Synchronize with the 'managed_content' collection for PORTFOLIO nodes.
  const { data: projects, loading } = useQueryMesh<any>(
    'managed_content',
    [
      where('category', '==', 'PORTFOLIO'),
      where('status', '==', 'published'),
      where('isDeleted', '==', false),
      orderBy('displayOrder', 'asc'),
      limit(4)
    ]
  );

  if (loading && projects.length === 0) {
    return (
      <div className="w-full py-24 flex items-center justify-center opacity-40">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (projects.length === 0) return null;

  return (
    <section className="py-12 relative overflow-hidden" id="projects-mesh">
      <div className="max-w-7xl mx-auto px-6 space-y-12">
        
        {/* Header Node */}
        <div className="text-center space-y-4 animate-fade-in-up">
           <div className="inline-flex items-center gap-3 px-4 py-1.5 bg-primary/5 rounded-full border border-primary/10 text-[9px] font-black text-primary uppercase tracking-[0.4em] mb-2">
              <Briefcase className="w-4 h-4 text-primary" /> Production Showcase
           </div>
           <h2 className="text-4xl md:text-5xl font-black tracking-tighter text-foreground uppercase leading-none font-headline text-gradient">
              Featured Projects
           </h2>
           <p className="text-[10px] md:text-sm font-bold uppercase tracking-[0.25em] text-muted-foreground max-xl mx-auto opacity-70">
              High-fidelity digital ecosystems built for global business scale.
           </p>
        </div>

        {/* 2-Column Mesh - LANDSCAPE COMPACT DESIGN */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-10">
          {projects.map((node: any, idx: number) => {
            const sequenceNumber = (idx + 1).toString().padStart(2, '0');
            const meta = node.metadata || {};
            const displayTitle = node.title;
            const displayDesc = node.description;
            
            return (
              <motion.div
                key={node.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1, duration: 0.8 }}
              >
                <Card className="p-0 overflow-hidden flex flex-col sm:flex-row h-full border-border/40 hover:border-primary/30 transition-all duration-700 rounded-[2.5rem] bg-card/60 shadow-xl group min-h-[220px]">
                  
                  {/* 🖼️ Left Side: Visual Node (Full Cover) */}
                  <div className="relative w-full sm:w-[38%] h-48 sm:h-auto overflow-hidden bg-secondary/10 shrink-0">
                    <div className="relative w-full h-full transition-transform duration-1000 group-hover:scale-105">
                       {node.image ? (
                         <Image 
                           src={node.image} 
                           alt={displayTitle} 
                           fill 
                           className="object-cover"
                           unoptimized
                         />
                       ) : (
                         <div className="w-full h-full flex items-center justify-center opacity-10 bg-primary/5">
                            <Briefcase className="w-12 h-12" />
                         </div>
                       )}
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent pointer-events-none" />
                    
                    {/* Sequence Node */}
                    <div className="absolute bottom-4 left-6 z-20">
                      <span className="text-4xl font-black text-white/20 uppercase font-headline tracking-tighter select-none group-hover:text-primary transition-colors">
                        {sequenceNumber}
                      </span>
                    </div>
                  </div>

                  {/* 📝 Right Side: Information Mesh */}
                  <div className="flex-1 p-6 md:p-8 flex flex-col justify-between bg-card">
                    <div className="space-y-4">
                      <div className="flex justify-between items-start">
                        <Badge variant="outline" className="text-apn-cyan border-apn-cyan/30 bg-apn-cyan/5 text-[8px] font-black uppercase tracking-[0.2em] px-3 py-1 rounded-full h-auto leading-none">
                           {meta.portfolioCategory || 'TECHNICAL PROTOCOL'}
                        </Badge>
                      </div>

                      <h3 className="text-xl font-black tracking-tight group-hover:text-primary transition-colors leading-none font-headline uppercase truncate">
                        {displayTitle}
                      </h3>

                      <p className="text-[11px] font-medium text-muted-foreground leading-relaxed line-clamp-2 opacity-90">
                        {displayDesc}
                      </p>

                      {/* Tool Mesh Ribbon */}
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {meta.customTools?.slice(0, 3).map((tool: string, i: number) => tool && (
                          <Badge 
                            key={`tool-${i}`} 
                            variant="secondary" 
                            className="bg-secondary/40 text-muted-foreground text-[7px] font-black uppercase tracking-widest border-border/30 px-2 py-0.5 rounded-md h-5 flex items-center gap-1.5"
                          >
                            <Terminal className="w-2.5 h-2.5 opacity-40" />
                            {tool}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div className="pt-6 mt-6 border-t border-border/10 flex items-center justify-between">
                       <a 
                         href={meta.liveUrl || '#'} 
                         target="_blank"
                         className="inline-flex items-center gap-2 text-primary text-[9px] font-black uppercase tracking-widest hover:gap-4 transition-all group/btn"
                       >
                          View Mission <ArrowUpRight className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform" />
                       </a>
                    </div>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>

        {/* View All Gateway */}
        <div className="flex justify-center pt-8">
          <Link href="/portfolio">
             <button className="inline-flex items-center gap-4 px-10 py-4 bg-primary text-primary-foreground rounded-full text-[10px] font-black uppercase tracking-[0.4em] shadow-3xl hover:scale-105 active:scale-95 transition-all group">
                <LayoutGrid className="w-4 h-4" />
                FULL PORTFOLIO REGISTRY
                <ArrowRight className="w-4 h-4 group-hover:translate-x-2 transition-transform" />
             </button>
          </Link>
        </div>
      </div>
    </section>
  );
}
