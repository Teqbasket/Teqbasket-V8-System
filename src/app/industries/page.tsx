'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { 
  Search, 
  LayoutGrid, 
  List, 
  Building2, 
  Stethoscope, 
  Home, 
  ShoppingCart, 
  Factory, 
  GraduationCap, 
  Bed, 
  Utensils, 
  Truck, 
  Cpu, 
  ChevronRight, 
  ArrowRight, 
  ShieldCheck, 
  Zap, 
  Target, 
  Loader2,
  HeartPulse,
  HardHat,
  Filter,
  RotateCcw
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useQueryMesh } from '@/hooks/use-db-client';
import { where, orderBy } from 'firebase/firestore';
import { PublicLayoutShell } from '@/components/layouts/public-layout-shell';
import { GlassCard, GlassButton } from '@/components/shared/glass';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import type { ManagedContentNode } from '@/types/domain';

/**
 * APN Industries Directory - HIGH-FIDELITY RECONSTRUCTION v14.2
 * 
 * Precisely matches the provided reference design with a high-density vertical mesh.
 * Features a tactical sidebar, 3x3 industry grid, and atmospheric hero.
 */

const ICON_MAP: Record<string, any> = {
  Healthcare: HeartPulse,
  'Real Estate': Home,
  'Retail & E-Commerce': ShoppingCart,
  Manufacturing: Factory,
  Education: GraduationCap,
  'Hospitality & Tourism': Bed,
  'Food & Beverage': Utensils,
  'Logistics & Transportation': Truck,
  'Technology & SaaS': Cpu
};

const POPULAR_INDUSTRIES = [
  { label: 'Healthcare', count: 6 },
  { label: 'Real Estate', count: 5 },
  { label: 'E-Commerce', count: 5 },
  { label: 'Education', count: 4 },
  { label: 'Manufacturing', count: 4 },
  { label: 'Hospitality', count: 4 },
  { label: 'Food & Beverage', count: 4 },
  { label: 'Logistics', count: 4 },
  { label: 'Professional Services', count: 4 },
  { label: 'Technology', count: 4 },
];

const SOLUTION_TYPES = [
  { label: 'Web Development', count: 8 },
  { label: 'Mobile Apps', count: 6 },
  { label: 'ERP Systems', count: 5 },
  { label: 'CRM Solutions', count: 5 },
  { label: 'E-Commerce', count: 5 },
  { label: 'Custom Solutions', count: 6 },
];

export default function IndustriesPage() {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');

  const { data: industries, loading } = useQueryMesh<ManagedContentNode>(
    'managed_content',
    [
      where('category', '==', 'INDUSTRY'),
      where('status', '==', 'published'),
      orderBy('displayOrder', 'asc')
    ]
  );

  return (
    <PublicLayoutShell>
      <main className="flex flex-col bg-background">
        
        {/* 🚀 PHASE 1: ATMOSPHERIC HERO - COMPACT VERTICAL */}
        <section className="relative h-[380px] md:h-[450px] flex items-center overflow-hidden">
          <div className="absolute inset-0">
            <Image 
              src="https://picsum.photos/seed/cityscape/1920/1080" 
              alt="" 
              fill 
              className="object-cover brightness-[0.4] dark:brightness-[0.25]"
              priority
              unoptimized
            />
            {/* Visual Mesh: Left Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#051426] via-[#051426]/60 to-transparent" />
          </div>
          
          <div className="max-w-7xl mx-auto w-full px-6 relative z-10 flex flex-col md:flex-row justify-between items-center gap-12">
            <div className="space-y-6 max-w-2xl animate-fade-in-up text-center lg:text-left">
              <p className="text-apn-cyan text-[10px] font-black uppercase tracking-[0.4em]">INDUSTRIES</p>
              <h1 className="text-4xl md:text-6xl font-black tracking-tighter text-white uppercase leading-[0.95]">
                Industry-Focused <br />
                <span className="text-apn-cyan">Digital Solutions</span>
              </h1>
              <p className="text-sm md:text-base text-white/70 font-medium leading-relaxed max-w-xl mx-auto lg:mx-0">
                Every industry has unique challenges. We deliver tailored web, app and ERP solutions to help you grow, operate efficiently and stay ahead.
              </p>

              {/* Technical Sub-bar */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-8 pt-6 border-t border-white/10">
                 <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center">
                       <Zap className="w-4 h-4 text-apn-cyan" />
                    </div>
                    <span className="text-[9px] font-black uppercase text-white/80 tracking-widest">Tailored Solutions</span>
                 </div>
                 <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center">
                       <Target className="w-4 h-4 text-apn-cyan" />
                    </div>
                    <span className="text-[9px] font-black uppercase text-white/80 tracking-widest">Industry Expertise</span>
                 </div>
                 <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center">
                       <ShieldCheck className="w-4 h-4 text-apn-cyan" />
                    </div>
                    <span className="text-[9px] font-black uppercase text-white/80 tracking-widest">Real Business Impact</span>
                 </div>
              </div>
            </div>

            <div className="hidden lg:flex flex-col items-end gap-12 relative h-full">
               <div className="transform rotate-[-12deg] mb-12">
                  <p className="font-headline italic text-4xl text-white/40 leading-none whitespace-nowrap" style={{ fontFamily: "'Brush Script MT', cursive" }}>
                    Different Industries<br/>Stronger Together
                  </p>
               </div>
               <div className="flex flex-col items-end gap-2 text-[9px] font-black uppercase tracking-[0.6em] text-white/20 select-none">
                  <p>PEOPLE</p>
                  <p>TECHNOLOGY</p>
                  <p>SOLUTIONS</p>
                  <p>GROWTH</p>
               </div>
            </div>
          </div>
        </section>

        {/* 🧭 PHASE 2: BREADCRUMBS & TELEMETRY */}
        <div className="bg-background border-b border-border/40 sticky top-20 z-40">
           <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
              <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                 <Link href="/" className="hover:text-primary transition-colors">Home</Link>
                 <ChevronRight className="w-3 h-3 opacity-40" />
                 <span className="text-primary">Industries</span>
              </div>
              <div className="hidden sm:flex items-center gap-8 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/60">
                 <span>10+ Industries</span>
                 <div className="w-1 h-1 rounded-full bg-border" />
                 <span>500+ Happy Clients</span>
                 <div className="w-1 h-1 rounded-full bg-border" />
                 <span>Global Reach</span>
              </div>
           </div>
        </div>

        {/* 🏗️ PHASE 3: MAIN REGISTRY VIEWPORT */}
        <section className="py-12 px-6 max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-10">
           
           {/* 🏷️ TACTICAL SIDEBAR */}
           <aside className="lg:col-span-3 space-y-8">
              <GlassCard className="p-8 space-y-8 rounded-[2rem] border-border/50 sticky top-40">
                 <div className="flex items-center justify-between">
                    <h3 className="text-sm font-black uppercase tracking-widest">Filter Industries</h3>
                    <button className="text-[9px] font-black text-primary hover:underline uppercase tracking-tighter flex items-center gap-1">
                       <RotateCcw className="w-3 h-3" /> Reset All
                    </button>
                 </div>

                 <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/40" />
                    <Input 
                      placeholder="Search industries..." 
                      className="pl-12 h-11 rounded-xl bg-secondary/5 border-border/40 text-xs font-bold"
                      value={searchQuery}
                      onChange={e => setSearchQuery(e.target.value)}
                    />
                 </div>

                 <div className="space-y-6">
                    <div className="space-y-4">
                       <h4 className="text-[10px] font-black uppercase tracking-widest text-primary/60">Popular Industries</h4>
                       <div className="space-y-2">
                          <div className="flex items-center justify-between p-2.5 bg-primary/5 rounded-xl border border-primary/20">
                             <div className="flex items-center gap-3">
                                <Checkbox id="all" checked />
                                <Label htmlFor="all" className="text-xs font-black cursor-pointer">All Industries</Label>
                             </div>
                             <span className="text-[10px] font-black opacity-40">10</span>
                          </div>
                          {POPULAR_INDUSTRIES.slice(0, 10).map((ind) => (
                             <div key={ind.label} className="flex items-center justify-between px-2.5 py-1.5 group cursor-pointer hover:bg-secondary/5 rounded-lg transition-all">
                                <div className="flex items-center gap-3">
                                   <Checkbox id={ind.label} className="opacity-40 group-hover:opacity-100" />
                                   <Label htmlFor={ind.label} className="text-[11px] font-medium text-muted-foreground group-hover:text-foreground cursor-pointer">{ind.label}</Label>
                                </div>
                                <span className="text-[9px] font-bold opacity-30 group-hover:opacity-60">{ind.count}</span>
                             </div>
                          ))}
                       </div>
                    </div>

                    <div className="space-y-4 pt-4 border-t border-border/20">
                       <h4 className="text-[10px] font-black uppercase tracking-widest text-primary/60">Solution Type</h4>
                       <div className="space-y-2">
                          {SOLUTION_TYPES.map((sol) => (
                             <div key={sol.label} className="flex items-center justify-between px-2.5 py-1.5 group cursor-pointer hover:bg-secondary/5 rounded-lg transition-all">
                                <div className="flex items-center gap-3">
                                   <Checkbox id={sol.label} className="opacity-40 group-hover:opacity-100" />
                                   <Label htmlFor={sol.label} className="text-[11px] font-medium text-muted-foreground group-hover:text-foreground cursor-pointer">{sol.label}</Label>
                                </div>
                                <span className="text-[9px] font-bold opacity-30">{sol.count}</span>
                             </div>
                          ))}
                       </div>
                    </div>
                 </div>

                 <button className="w-full h-12 bg-gradient-to-r from-apn-navy to-apn-cyan text-white text-[10px] font-black uppercase tracking-widest rounded-xl flex items-center justify-center gap-3 shadow-xl hover:-translate-y-0.5 transition-all group">
                    Apply Filters
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1" />
                 </button>
              </GlassCard>
           </aside>

           {/* 🏗️ MAIN CONTENT MESH */}
           <div className="lg:col-span-9 space-y-10">
              
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                 <div className="space-y-1">
                    <h2 className="text-3xl font-black tracking-tight uppercase">Explore Our Industries</h2>
                    <p className="text-sm font-medium text-muted-foreground">Select an industry to see how we can help your business succeed.</p>
                 </div>
                 <div className="flex bg-secondary/20 p-1 rounded-xl border border-border/50 h-fit self-start">
                    <button 
                      onClick={() => setViewMode('grid')}
                      className={cn("px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest flex items-center gap-2 transition-all", viewMode === 'grid' ? "bg-primary text-white shadow-lg" : "text-muted-foreground hover:bg-secondary/50")}
                    >
                       <LayoutGrid className="w-3.5 h-3.5" /> Grid View
                    </button>
                    <button 
                      onClick={() => setViewMode('list')}
                      className={cn("px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest flex items-center gap-2 transition-all", viewMode === 'list' ? "bg-primary text-white shadow-lg" : "text-muted-foreground hover:bg-secondary/50")}
                    >
                       <List className="w-3.5 h-3.5" /> List View
                    </button>
                 </div>
              </div>

              {loading ? (
                <div className="py-24 flex flex-col items-center justify-center gap-4">
                  <Loader2 className="w-12 h-12 text-primary animate-spin" />
                  <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Synchronizing Verticals...</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                   {industries.map((node: any, idx: number) => {
                     const IconComp = ICON_MAP[node.title] || Briefcase;
                     const clientsCount = [120, 90, 150, 80, 70, 60, 50, 65, 75][idx] || 10;

                     return (
                       <motion.div
                        key={node.id}
                        initial={{ opacity: 0, y: 15 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.05, duration: 0.6 }}
                        viewport={{ once: true }}
                       >
                          <Link href={`/industries/${node.slug}`}>
                            <GlassCard className="p-0 overflow-hidden group h-full flex flex-col bg-card/60 border-border/40 hover:border-primary/30 hover:-translate-y-1.5 transition-all duration-500 rounded-[2.5rem] shadow-xl relative">
                               
                               {/* Image Context */}
                               <div className="relative aspect-[16/10] w-full overflow-hidden bg-secondary/50">
                                  {node.image ? (
                                    <Image 
                                      src={node.image} 
                                      alt={node.title} 
                                      fill 
                                      className="object-cover transition-transform duration-1000 group-hover:scale-110" 
                                      unoptimized
                                    />
                                  ) : (
                                    <div className="w-full h-full flex items-center justify-center opacity-10 bg-primary/5">
                                       <IconComp className="w-16 h-16" />
                                    </div>
                                  )}
                                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                               </div>

                               {/* Floating Icon Node */}
                               <div className="absolute top-[40%] left-6 z-20">
                                  <div className="w-12 h-12 rounded-full bg-background border-4 border-background shadow-2xl flex items-center justify-center text-primary group-hover:scale-110 transition-transform duration-500">
                                     <IconComp className="w-5 h-5" />
                                  </div>
                               </div>

                               {/* Narrative Content */}
                               <div className="p-8 pt-10 flex-1 flex flex-col gap-4">
                                  <div className="space-y-1">
                                     <h3 className="text-xl font-black tracking-tight uppercase group-hover:text-primary transition-colors leading-none">{node.title}</h3>
                                  </div>
                                  <p className="text-xs font-medium text-muted-foreground leading-relaxed line-clamp-2">
                                     {node.description}
                                  </p>

                                  <div className="pt-6 mt-auto border-t border-border/10 flex items-center justify-between">
                                     <div className="flex items-center gap-2">
                                        <Users className="w-3.5 h-3.5 text-primary opacity-40" />
                                        <span className="text-[10px] font-black uppercase text-muted-foreground">{clientsCount}+ Clients</span>
                                     </div>
                                     <span className="text-[10px] font-black uppercase tracking-widest text-primary flex items-center gap-2 hover:gap-3 transition-all">
                                        Explore <ArrowRight className="w-3.5 h-3.5" />
                                     </span>
                                  </div>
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

        {/* 🔐 PHASE 4: SECURITY TERMINUS */}
        <div className="py-12 text-center opacity-30 select-none border-t border-border/20">
           <ShieldCheck className="w-6 h-6 text-primary mx-auto mb-4" />
           <p className="text-[10px] font-black uppercase tracking-[0.6em] text-foreground">
             APN-INDUSTRIAL-REGISTRY • GLOBAL VERTICALS MESH
           </p>
        </div>
      </main>
    </PublicLayoutShell>
  );
}
