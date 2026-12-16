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
      <div className="flex w-full items-center justify-center py-20 opacity-40">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (projects.length === 0) return null;

  return (
    <TooltipProvider delayDuration={200}>
      <section className="relative overflow-hidden bg-slate-50 py-14 text-slate-900 dark:bg-slate-950 dark:text-white sm:py-16" id="projects-mesh">
        <div className="mx-auto max-w-[1500px] space-y-8 px-4 sm:space-y-10 sm:px-6 lg:px-8">
          
          {/* Header Node */}
          <div className="animate-fade-in-up space-y-4 text-center">
             <div className="mb-1 inline-flex items-center gap-3 rounded-lg border border-slate-300 bg-white/80 px-5 py-2 text-[10px] font-black uppercase tracking-[0.28em] text-slate-800 shadow-sm dark:border-white/15 dark:bg-slate-900 dark:text-slate-100">
                <Briefcase className="h-4 w-4 text-teal-700 dark:text-teal-300" /> Our Projects
             </div>
             <h2 className="bg-gradient-to-r from-teal-600 via-emerald-600 to-green-600 bg-clip-text text-3xl font-black uppercase leading-none tracking-tight text-transparent sm:text-4xl md:text-5xl">
                Our Featured Projects
             </h2>
          </div>

          {/* Single horizontal row: two cards show on desktop; swipe/scroll for more. */}
          <div className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 sm:mx-0 sm:gap-5 sm:px-0 lg:gap-6 [scrollbar-width:thin] [scrollbar-color:#94a3b8_transparent]">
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
                  className="relative w-[88vw] flex-none snap-start sm:w-[min(80vw,680px)] lg:w-[calc((100%-1.5rem)/2)]"
                >
                  {/* Discovery Trigger Mesh */}
                  <div className="absolute top-4 right-4 z-40">
                    <Tooltip>
                      <TooltipTrigger asChild>
                         <button 
                           className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white/90 text-slate-700 shadow-md backdrop-blur transition hover:scale-105 active:scale-95 focus:opacity-100 dark:border-white/15 dark:bg-slate-900/90 dark:text-white"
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
                          className="w-64 rounded-[3px] border border-slate-200 bg-white/95 p-4 text-slate-900 shadow-xl animate-in fade-in zoom-in duration-200 backdrop-blur-xl dark:border-white/15 dark:bg-slate-900/95 dark:text-white"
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

                  <Card className="group flex h-full min-h-[250px] flex-col overflow-hidden rounded-[10px] border border-slate-200 bg-white shadow-[0_8px_24px_rgba(15,23,42,0.08)] transition duration-300 hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-[0_14px_32px_rgba(15,23,42,0.12)] dark:border-slate-700 dark:bg-slate-900 dark:hover:border-teal-700 sm:min-h-[280px] sm:flex-row">
                    
                    {/* Visual Node */}
                    <div className="relative h-48 w-full shrink-0 overflow-hidden bg-slate-100 dark:bg-slate-800 sm:h-auto sm:w-[40%]">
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
                      <div className="absolute bottom-3 left-3 z-20">
                        <span className="select-none text-2xl font-black uppercase tracking-tighter text-white/80 transition-colors">
                          {sequenceNumber}
                        </span>
                      </div>
                    </div>

                    {/* Information Mesh */}
                    <div className="flex min-w-0 flex-1 flex-col justify-between bg-white p-4 dark:bg-slate-900 sm:p-5 lg:p-6">
                      <div className="space-y-3">
                        <div className="flex justify-start">
                          <Badge variant="outline" className="h-auto rounded-[3px] border border-teal-200 bg-teal-50 px-2.5 py-1 text-[8px] font-black uppercase leading-none tracking-[0.14em] text-teal-800 dark:border-teal-800 dark:bg-teal-950/60 dark:text-teal-200">
                            {meta.portfolioCategory || 'TECHNICAL PROTOCOL'}
                          </Badge>
                        </div>

                        <div className="space-y-1">
                          <h3 className="truncate text-lg font-black uppercase leading-tight tracking-tight text-slate-900 transition-colors group-hover:text-teal-700 dark:text-white dark:group-hover:text-teal-300 sm:text-xl">
                            {node.title}
                          </h3>
                          <p className="line-clamp-2 text-xs font-medium leading-relaxed text-slate-600 dark:text-slate-300">
                            {node.description}
                          </p>
                        </div>

                        <div className="space-y-2.5 border-t border-slate-200 pt-2.5 dark:border-slate-700">
                          <div className="space-y-1">
                            {meta.projectType && (
                              <div className="flex min-w-0 items-center gap-3">
                                  <span className="w-12 shrink-0 text-[11px] font-bold text-slate-800 dark:text-slate-100">Type:</span>
                                  <span className="truncate text-[11px] font-semibold text-slate-700 dark:text-slate-200">{meta.projectType}</span>
                              </div>
                            )}
                            {meta.projectFocus && (
                              <div className="flex min-w-0 items-center gap-3">
                                  <span className="w-12 shrink-0 text-[11px] font-bold text-slate-800 dark:text-slate-100">Focus:</span>
                                  <span className="truncate text-[11px] font-semibold text-slate-700 dark:text-slate-200">{meta.projectFocus}</span>
                              </div>
                            )}
                          </div>

                          <div className="border-t border-slate-200 pt-2 dark:border-slate-700">
                            <p className="mb-1.5 text-[9px] font-black uppercase tracking-[0.12em] text-slate-700 dark:text-slate-200">Technical Stack</p>
                            <div className="flex flex-wrap gap-1.5">
                              {[...(meta.tools || []), ...(meta.customTools || [])].slice(0, 3).map((tag: string) => (
                                <div key={tag} className="flex items-center gap-1 rounded-[3px] border border-slate-200 bg-white px-2 py-1 transition-colors group-hover:border-teal-200 dark:border-slate-700 dark:bg-slate-800">
                                    <Zap className="h-3 w-3 shrink-0 fill-teal-600 text-teal-600 dark:fill-teal-300 dark:text-teal-300" />
                                    <span className="text-[8px] font-bold text-slate-700 dark:text-slate-200">{tag}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-3 dark:border-slate-700">
                        <Link 
                          href={`/portfolio/${node.slug}`}
                          className="inline-flex items-center gap-2 rounded-[3px] bg-[#0b2d53] px-4 py-2.5 text-[9px] font-black uppercase tracking-[0.12em] text-white transition hover:gap-3 hover:bg-[#123d6d] group/btn"
                        >
                            View Project <ArrowUpRight className="w-3 h-3 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform" />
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
        <div className="flex justify-center pt-5">
          <Link href="/portfolio">
             <button className="group inline-flex items-center gap-4 rounded-lg bg-[#0b2d53] px-8 py-3.5 text-[10px] font-black uppercase tracking-[0.24em] text-white shadow-lg transition hover:scale-[1.02] hover:bg-[#123d6d] active:scale-95 sm:px-10">
                <LayoutGrid className="w-4 h-4" />
                OUR PROJECTS
                <ArrowRight className="w-4 h-4 group-hover:translate-x-2 transition-transform" />
             </button>
          </Link>
        </div>
      </section>
    </TooltipProvider>
  );
}