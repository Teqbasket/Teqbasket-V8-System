'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { 
  Briefcase, 
  ArrowRight, 
  Loader2, 
  Zap, 
  ArrowUpRight,
  Layers,
  LayoutGrid,
  Settings,
  ShieldCheck,
  Cpu,
  Terminal,
  Info,
  Target,
  CheckCircle2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { useQueryMesh } from '@/hooks/use-db-client';
import { normalizeStorageUrl } from '@/lib/media-utils';
import { where, orderBy, limit } from 'firebase/firestore';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
  TooltipPortal,
} from "@/components/ui/tooltip";

/**
 * APN Featured Projects Showcase - SMALL LENGTH COMPACT MESH v2.7
 * 
 * UPDATED: Injected portal-based discovery popovers for technical production nodes.
 * FIXED: Info trigger now accessible on mobile.
 */

const ICON_MAP: Record<string, any> = {
  Web: Layers,
  Dashboard: LayoutGrid,
  Management: Settings,
  Technical: Zap,
  Security: ShieldCheck,
  Data: Cpu,
  Development: Terminal
};

export function ProjectsShowcase() {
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
    <TooltipProvider delayDuration={200}>
      <section className="py-12 relative overflow-hidden" id="projects-mesh">
        <div className="max-w-7xl mx-auto px-6 space-y-10">
          
          {/* Header Node */}
          <div className="text-center space-y-3 animate-fade-in-up">
             <div className="inline-flex items-center gap-3 px-4 py-1.5 bg-primary/5 rounded-full border border-primary/10 text-[9px] font-black text-primary uppercase tracking-[0.4em] mb-1">
                <Briefcase className="w-4 h-4 text-primary" /> Production Showcase
             </div>
             <h2 className="text-4xl md:text-5xl font-black tracking-tighter text-foreground uppercase leading-none font-headline text-gradient">
                Featured Projects
             </h2>
          </div>

          {/* 2-Column Mesh - SMALL LENGTH LANDSCAPE DESIGN */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
            {projects.map((node: any, idx: number) => {
              const sequenceNumber = (idx + 1).toString().padStart(2, '0');
              const meta = node.metadata || {};
              const displayImage = normalizeStorageUrl(node.image);

              return (
                <motion.div
                  key={node.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1, duration: 0.8 }}
                  className="relative"
                >
                  {/* Discovery Trigger Mesh */}
                  <div className="absolute top-4 right-4 z-40">
                    <Tooltip>
                      <TooltipTrigger asChild>
                         <button 
                           className="w-9 h-9 rounded-xl bg-background/80 backdrop-blur-md border border-border/50 flex items-center justify-center text-primary shadow-xl opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-all hover:scale-110 active:scale-95 outline-none focus:opacity-100"
                           onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
                           aria-label="View mission details"
                         >
                           <Info className="w-4 h-4" />
                         </button>
                      </TooltipTrigger>
                      <TooltipPortal>
                        <TooltipContent 
                          side="top" 
                          sideOffset={15} 
                          className="w-64 p-5 bg-popover/95 text-popover-foreground rounded-[2rem] border border-border/50 shadow-[0_30px_70px_rgba(0,0,0,0.3)] animate-in fade-in zoom-in duration-300 backdrop-blur-xl"
                        >
                           <div className="space-y-4">
                              <div className="flex items-center justify-between border-b border-border/50 pb-3">
                                 <div className="flex items-center gap-3">
                                    <Target className="w-3.5 h-3.5 text-primary" />
                                    <span className="text-[9px] font-black uppercase tracking-widest text-primary">Mission Node</span>
                                 </div>
                              </div>
                              <div className="space-y-2">
                                 <p className="text-[10px] font-black uppercase text-foreground">{node.title}</p>
                                 <p className="text-[11px] font-medium leading-relaxed text-muted-foreground">
                                    {node.description}
                                  </p>
                              </div>
                              <div className="pt-3 border-t border-border/10 flex items-center justify-between">
                                 <div className="flex items-center gap-2">
                                    <CheckCircle2 className="w-3 h-3 text-primary opacity-40" />
                                    <span className="text-[7px] font-black uppercase text-muted-foreground tracking-widest opacity-60">Delivery Verified</span>
                                 </div>
                              </div>
                           </div>
                        </TooltipContent>
                      </TooltipPortal>
                    </Tooltip>
                  </div>

                  <Card className="p-0 overflow-hidden flex flex-col sm:flex-row h-full border-border/40 hover:border-primary/30 transition-all duration-700 rounded-[2.5rem] bg-card/60 shadow-xl group min-h-[220px]">
                    
                    {/* Visual Node */}
                    <div className="relative w-full sm:w-[35%] h-44 sm:h-auto overflow-hidden bg-secondary/10 shrink-0">
                      <div className="relative w-full h-full transition-transform duration-1000 group-hover:scale-105">
                        {displayImage ? (
                          <Image 
                            src={displayImage} 
                            alt={node.title} 
                            fill 
                            className="object-cover"
                            unoptimized
                          />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center gap-2 opacity-20 bg-primary/5">
                              <Briefcase className="w-10 h-10" />
                              <span className="text-[7px] font-black uppercase tracking-widest">Visual Node Pending</span>
                          </div>
                        )}
                      </div>
                      <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent pointer-events-none" />
                      
                      {/* Sequence Node */}
                      <div className="absolute bottom-3 left-5 z-20">
                        <span className="text-3xl font-black text-white/30 uppercase font-headline tracking-tighter select-none group-hover:text-primary transition-colors">
                          {sequenceNumber}
                        </span>
                      </div>
                    </div>

                    {/* Information Mesh */}
                    <div className="flex-1 p-5 md:p-6 flex flex-col justify-between bg-card">
                      <div className="space-y-4">
                        <div className="flex justify-start">
                          <Badge variant="outline" className="text-apn-cyan border-apn-cyan/30 bg-apn-cyan/5 text-[7px] font-black uppercase tracking-[0.2em] px-3 py-1 rounded-full h-auto leading-none">
                            {meta.portfolioCategory || 'TECHNICAL PROTOCOL'}
                          </Badge>
                        </div>

                        <div className="space-y-1">
                          <h3 className="text-xl font-black tracking-tight group-hover:text-primary transition-colors leading-none font-headline uppercase truncate">
                            {node.title}
                          </h3>
                          <p className="text-[10px] font-medium text-muted-foreground leading-relaxed line-clamp-1 opacity-80">
                            {node.description}
                          </p>
                        </div>

                        <div className="space-y-2 pt-2 border-t border-border/10">
                          <div className="space-y-1">
                            {meta.projectType && (
                              <div className="flex items-center gap-4">
                                  <span className="bg-secondary/40 text-[7px] font-black uppercase px-2 py-0.5 rounded-full w-14 text-center text-muted-foreground shrink-0">Type</span>
                                  <span className="text-[10px] font-bold text-foreground/80 truncate">{meta.projectType}</span>
                              </div>
                            )}
                            {meta.projectFocus && (
                              <div className="flex items-center gap-4">
                                  <span className="bg-secondary/40 text-[7px] font-black uppercase px-2 py-0.5 rounded-full w-14 text-center text-muted-foreground shrink-0">Focus</span>
                                  <span className="text-[10px] font-bold text-foreground/80 truncate">{meta.projectFocus}</span>
                              </div>
                            )}
                          </div>

                          <div className="flex flex-wrap gap-2 pt-2">
                            {[...(meta.tools || []), ...(meta.customTools || [])].slice(0, 3).map((tag: string) => (
                              <div key={tag} className="flex items-center gap-2.5 px-3 py-1 bg-secondary/30 rounded-full border border-transparent group-hover:border-primary/20 transition-all">
                                  <Zap className="w-3 h-3 text-[#0dafbe] fill-[#0dafbe]" />
                                  <span className="text-[9px] font-black uppercase tracking-widest text-foreground">{tag}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="pt-4 border-t border-border/10 flex items-center justify-between">
                        <Link 
                          href={`/portfolio/${node.slug}`}
                          className="inline-flex items-center gap-1.5 text-primary text-[8px] font-black uppercase tracking-widest hover:gap-2 transition-all group/btn"
                        >
                            View Mission <ArrowUpRight className="w-3 h-3 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform" />
                        </Link>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* View All Gateway */}
        <div className="flex justify-center pt-6">
          <Link href="/portfolio">
             <button className="inline-flex items-center gap-4 px-10 py-3.5 bg-primary text-primary-foreground rounded-full text-[10px] font-black uppercase tracking-[0.4em] shadow-3xl hover:scale-105 active:scale-95 transition-all group">
                <LayoutGrid className="w-4 h-4" />
                FULL PORTFOLIO REGISTRY
                <ArrowRight className="w-4 h-4 group-hover:translate-x-2 transition-transform" />
             </button>
          </Link>
        </div>
      </section>
    </TooltipProvider>
  );
}