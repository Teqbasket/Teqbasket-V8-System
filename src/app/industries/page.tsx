'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { 
  Search, 
  LayoutGrid, 
  List, 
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
  ArrowRight, 
  ShieldCheck, 
  Zap, 
  Target, 
  Loader2,
  HeartPulse,
  Filter,
  RotateCcw,
  Briefcase,
  AlertCircle,
  Terminal,
  ExternalLink,
  Copy,
  Box,
  ArrowUpRight,
  Scale,
  Building2,
  Stethoscope,
  Hammer,
  ChevronRight,
  Info,
  CheckCircle2,
  X
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useQueryMesh, useDocMesh } from '@/hooks/use-db-client';
import { where, orderBy } from 'firebase/firestore';
import { PublicLayoutShell } from '@/components/layouts/public-layout-shell';
import { GlassCard } from '@/components/shared/glass';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
  TooltipPortal,
} from "@/components/ui/tooltip";
import { usePermissions } from '@/hooks/use-permissions';
import { useToast } from '@/hooks/use-toast';
import type { ManagedContentNode } from '@/types/domain';
import { PageBackground } from '@/components/shared/page-background';

/**
 * APN Industries Directory - REGISTRY SYNCHRONIZED v27.6
 * 
 * High-fidelity viewport for sector-specific solutions. 
 * FIXED: Integrated card-level tooltip triggers for enhanced discovery.
 */

const ICON_MAP: Record<string, any> = {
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
  Zap, 
  Briefcase, 
  Building2, 
  Stethoscope, 
  Hammer, 
  'Healthcare': Stethoscope, 
  'Medical': HeartPulse
};

export default function IndustriesPage() {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const { profile, isLoaded: permissionsLoaded } = usePermissions();
  const { toast } = useToast();

  const isStaffMember = permissionsLoaded && profile?.roles?.some((r: string) => r !== 'CLIENT');

  const { data: config, loading: loadingConfig } = useDocMesh<any>('managed_content', 'industries-configuration');

  const { data: industries, loading: loadingIndustries, error: queryError } = useQueryMesh<ManagedContentNode>(
    'managed_content',
    [
      where('category', '==', 'INDUSTRY'),
      where('isDeleted', '==', false),
      where('status', '==', 'published'),
      orderBy('displayOrder', 'asc')
    ]
  );

  const hero = config?.industriesHero || {
    badge: "INDUSTRIES",
    title: "Industry-Focused \nDigital Solutions",
    subtitle: "Every industry has unique challenges. We deliver tailored web, app and ERP solutions to help you grow, operate efficiently and stay ahead.",
    handwritten: "Different Industries Stronger Together",
    bgImage: ""
  };

  const subBar = config?.industriesSubBar || [
    { label: 'Tailored Solutions', icon: 'Zap' },
    { label: 'Industry Expertise', icon: 'Target' },
    { label: 'Real Business Impact', icon: 'ShieldCheck' }
  ];

  const filteredIndustries = useMemo(() => {
    return industries.filter(n => 
      n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.description.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [industries, searchQuery]);

  const renderDiagnosticPanel = (error: any) => {
    if (!error || !isStaffMember) return null;
    
    const msg = error.message || '';
    const indexUrl = msg.match(/https?:\/\/console\.firebase\.google\.com[^\s]+/)?.[0];
    const errorCode = (error as any).code || 'FIRESTORE_EXCEPTION';

    return (
      <div className="mt-8 p-8 bg-destructive/5 rounded-[2.5rem] border border-destructive/20 space-y-6 animate-fade-in-up text-left max-w-2xl mx-auto">
        <div className="flex items-center gap-4 border-b border-destructive/10 pb-4">
           <Terminal className="w-6 h-6 text-destructive" />
           <h4 className="text-sm font-black uppercase tracking-widest text-destructive">Admin Diagnostic Node</h4>
        </div>
        
        <div className="space-y-4">
           <div className="flex justify-between items-center bg-background/50 p-4 rounded-xl border border-destructive/10">
              <span className="text-[10px] font-black uppercase tracking-widest opacity-60">Status Code</span>
              <Badge variant="destructive" className="font-mono text-[10px] uppercase">{errorCode}</Badge>
           </div>
           
           <div className="p-4 bg-background/5 rounded-xl border border-border/10">
              <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-2">Technical Narrative</p>
              <p className="text-xs font-medium text-destructive leading-relaxed font-mono whitespace-pre-wrap">{error.message}</p>
           </div>
        </div>

        <div className="flex flex-wrap gap-4 pt-2">
           {indexUrl && (
             <Button 
              onClick={() => window.open(indexUrl, '_blank')}
              className="bg-destructive hover:bg-destructive/90 text-white font-black uppercase text-[10px] tracking-widest rounded-xl h-11 px-6 gap-2"
             >
                <ExternalLink className="w-4 h-4" /> Create Required Index
             </Button>
           )}
           <Button 
            variant="outline" 
            onClick={() => {
              const payload = JSON.parse(JSON.stringify({ code: errorCode, message: msg }));
              navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
              toast({ title: "Diagnostics Copied" });
            }}
            className="rounded-xl border-destructive/20 text-destructive h-11 px-6 gap-2 text-[10px] font-black uppercase tracking-widest"
           >
              <Copy className="w-4 h-4" /> Copy Error Details
           </Button>
        </div>
      </div>
    );
  };

  const isLoading = loadingConfig || loadingIndustries;

  if (isLoading && industries.length === 0) {
    return (
      <PublicLayoutShell>
        <div className="min-h-screen flex flex-col items-center justify-center space-y-4">
           <Loader2 className="w-12 h-12 text-primary animate-spin" />
           <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Syncing Industry Registry...</p>
        </div>
      </PublicLayoutShell>
    );
  }

  return (
    <PublicLayoutShell>
      <main className="flex flex-col bg-background">
        
        <section className="relative h-[380px] md:h-[450px] flex items-center overflow-hidden">
          <PageBackground config={config?.backgroundConfig} />
          
          <div className="max-w-7xl mx-auto w-full px-6 relative z-10 flex flex-col md:flex-row justify-between items-center gap-12">
            <div className="space-y-6 max-w-2xl animate-fade-in-up text-center lg:text-left">
              <p className="text-apn-cyan text-[10px] font-black uppercase tracking-[0.4em]">{hero.badge}</p>
              <h1 className="text-4xl md:text-6xl font-black tracking-tighter text-foreground dark:text-white uppercase leading-[0.95] whitespace-pre-wrap font-headline">
                {hero.title?.split('\n').map((line: string, i: number, arr: any[]) => (
                  <React.Fragment key={i}>
                    {i === 0 ? line : <span className="text-apn-cyan">{line}</span>}
                    {i < (hero.title.split('\n').length - 1) && <br />}
                  </React.Fragment>
                ))}
              </h1>
              <p className="text-sm font-medium text-muted-foreground dark:text-white/70 font-medium leading-relaxed max-xl leading-relaxed opacity-90 px-2 md:px-0">
                {hero.subtitle}
              </p>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-6 pt-6 border-t border-border dark:border-white/10">
                 {subBar.map((item: any, i: number) => {
                   const Icon = ICON_MAP[item.icon] || Zap;
                   return (
                    <div key={i} className="flex items-center gap-2.5">
                       <div className="w-8 h-8 rounded-lg bg-primary/5 dark:bg-white/5 border border-primary/10 dark:border-white/10 flex items-center justify-center">
                          <Icon className="w-4 h-4 text-apn-cyan" />
                       </div>
                       <span className="text-[9px] font-black uppercase text-muted-foreground dark:text-white/80 tracking-widest">{item.label}</span>
                    </div>
                   );
                 })}
              </div>
            </div>

            <div className="hidden lg:flex flex-col items-end gap-12 relative h-full">
               <div className="transform rotate-[-12deg] mb-12">
                  <p className="font-headline italic text-4xl text-foreground/40 dark:text-white/40 leading-none whitespace-nowrap" style={{ fontFamily: "'Brush Script MT', cursive" }}>
                    {hero.handwritten}
                  </p>
               </div>
               <div className="flex flex-col items-end gap-2 text-[9px] font-black uppercase tracking-[0.6em] text-foreground/20 dark:text-white/20 select-none">
                  <p>IDEAS</p><p>TECHNOLOGY</p><p>SOLUTIONS</p><p>GROWTH</p>
               </div>
            </div>
          </div>
        </section>

        <div className="bg-background border-b border-border/40 sticky top-20 z-40">
           <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
              <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                 <Link href="/" className="hover:text-primary transition-colors">Home</Link>
                 <ChevronRight className="w-3 h-3 opacity-40" />
                 <span className="text-primary">Industries</span>
              </div>
              <div className="hidden sm:flex items-center gap-8 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/60">
                 <span>Dynamic Verticals</span>
                 <div className="w-1 h-1 rounded-full bg-border" />
                 <span>High-Fidelity Engineering</span>
                 <div className="w-1 h-1 rounded-full bg-border" />
                 <span>Registry Synchronized</span>
              </div>
           </div>
        </div>

        <section className="py-12 px-6 max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-10">
           <aside className="lg:col-span-3 space-y-8">
              <GlassCard className="p-8 space-y-8 rounded-[2rem] border-border/50 sticky top-40">
                 <div className="flex items-center justify-between">
                    <h3 className="text-sm font-black uppercase tracking-widest">Filter Verticals</h3>
                    <button onClick={() => setSearchQuery('')} className="text-[9px] font-black text-primary hover:underline uppercase tracking-tighter flex items-center gap-1">
                       <RotateCcw className="w-3 h-3" /> Reset
                    </button>
                 </div>

                 <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/40" />
                    <Input 
                      placeholder="Search registry..." 
                      className="pl-12 h-11 rounded-xl bg-secondary/5 border-border/40 text-xs font-bold"
                      value={searchQuery}
                      onChange={e => setSearchQuery(e.target.value)}
                    />
                 </div>

                 <div className="space-y-6">
                    <div className="p-6 bg-primary/5 rounded-2xl border border-primary/10">
                       <p className="text-[9px] font-black uppercase tracking-widest text-primary mb-2">Registry Pulse</p>
                       <p className="text-xs font-medium text-muted-foreground leading-relaxed">
                         Discover tailored technical solutions clinically optimized for your sector.
                       </p>
                    </div>
                 </div>

                 <Link href="/bookings/new">
                   <button className="w-full h-12 bg-gradient-to-r from-apn-navy to-apn-cyan text-white text-[10px] font-black uppercase tracking-widest rounded-xl flex items-center justify-center gap-3 shadow-xl hover:-translate-y-0.5 transition-all group">
                      Consult an Expert <ArrowRight className="w-4 h-4 group-hover:translate-x-1" />
                   </button>
                 </Link>
              </GlassCard>
           </aside>

           <div className="lg:col-span-9 space-y-10">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                 <div className="space-y-1">
                    <h2 className="text-3xl font-black tracking-tight uppercase font-headline">Explore Our Industries</h2>
                    <p className="text-sm font-medium text-muted-foreground">Select a vertical to see specialized technical protocols.</p>
                 </div>
                 <div className="flex bg-secondary/20 p-1 rounded-xl border border-border/50 h-fit self-start">
                    <button onClick={() => setViewMode('grid')} className={cn("px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest flex items-center gap-2 transition-all", viewMode === 'grid' ? "bg-primary text-white shadow-lg" : "text-muted-foreground hover:bg-secondary/50")}><LayoutGrid className="w-3.5 h-3.5" /> Grid</button>
                    <button onClick={() => setViewMode('list')} className={cn("px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest flex items-center gap-2 transition-all", viewMode === 'list' ? "bg-primary text-white shadow-lg" : "text-muted-foreground hover:bg-secondary/50")}><List className="w-3.5 h-3.5" /> List</button>
                 </div>
              </div>

              <div className="min-h-[400px]">
                {queryError ? (
                   <div className="py-12 text-center space-y-6">
                      <AlertCircle className="w-12 h-12 text-destructive mx-auto" />
                      <div className="space-y-2">
                        <p className="text-sm font-black uppercase tracking-widest text-destructive">Registry Synchronization Failure</p>
                        <p className="text-xs font-medium text-muted-foreground">The technical discovery mesh for industries could not be established.</p>
                      </div>
                      {renderDiagnosticPanel(queryError)}
                      <Button variant="outline" className="mt-6 rounded-2xl h-12 px-10 gap-2 font-black uppercase text-xs border-destructive/20 text-destructive" onClick={() => window.location.reload()}>
                        <RotateCcw className="w-4 h-4" /> Retry Handshake
                      </Button>
                   </div>
                ) : filteredIndustries.length === 0 ? (
                    <div className="py-24 text-center border-2 border-dashed border-border/30 rounded-[3rem] opacity-40">
                       <Briefcase className="w-12 h-12 mx-auto mb-4" />
                       <p className="text-sm font-black uppercase tracking-widest">No verticals resolved</p>
                    </div>
                 ) : (
                    <TooltipProvider delayDuration={200}>
                      <div className={cn(
                        "grid gap-6 md:gap-8 items-start",
                        viewMode === 'grid' ? "grid-cols-2 lg:grid-cols-3" : "grid-cols-1 lg:grid-cols-2"
                      )}>
                        {filteredIndustries.map((node: any, idx: number) => {
                          const sequenceNumber = (idx + 1).toString().padStart(2, '0');
                          const IconComp = ICON_MAP[node.title] || ICON_MAP[node.icon] || Briefcase;
                          
                          return (
                            <motion.div 
                              key={node.id} 
                              initial={{ opacity: 0, y: 15 }} 
                              whileInView={{ opacity: 1, y: 0 }} 
                              transition={{ delay: idx * 0.05, duration: 0.6 }} 
                              viewport={{ once: true }}
                              className="w-full relative"
                            >
                              <Tooltip>
                                <TooltipTrigger asChild>
                                   <div className="relative group outline-none">
                                      <Link href={`/industries/${node.slug}`} className="block">
                                        <GlassCard className="p-0 md:p-0 overflow-hidden group h-auto flex flex-col items-stretch bg-card/60 border-border/40 hover:border-primary/30 transition-all duration-700 rounded-[1.5rem] md:rounded-[2.5rem] shadow-xl w-full">
                                          <div className="relative aspect-[16/9] w-full overflow-hidden bg-secondary/10 shrink-0 border-r border-border/10">
                                              {node.image ? (
                                                <Image 
                                                  src={node.image} 
                                                  alt={node.title} 
                                                  fill 
                                                  className="object-cover transition-transform duration-1000 group-hover:scale-105" 
                                                  unoptimized 
                                                />
                                              ) : (
                                                <div className="w-full h-full flex items-center justify-center opacity-10 bg-primary/5">
                                                   <IconComp className="w-10 h-10" />
                                                </div>
                                              )}
                                              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent pointer-events-none" />
                                              <div className="absolute top-3 left-4 md:top-4 md:left-6 z-20">
                                                 <span className="text-2xl md:text-3xl font-black text-white/40 uppercase font-headline tracking-tighter select-none group-hover:text-primary transition-colors leading-none">
                                                    {sequenceNumber}
                                                 </span>
                                              </div>
                                          </div>
                                          <div className="p-4 md:p-6 flex flex-col flex-1 space-y-4 md:space-y-6 items-stretch text-left">
                                              <div className="flex items-start gap-3 md:gap-4">
                                                 <div className="w-9 h-9 md:w-11 md:h-11 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0 shadow-inner group-hover:bg-primary/20 transition-all">
                                                    <IconComp className="w-4 h-4 md:w-5 md:h-5 text-primary" />
                                                 </div>
                                                 <h3 className="text-sm md:text-base font-black uppercase tracking-tight leading-tight font-headline group-hover:text-primary transition-colors pt-1">
                                                   {node.title}
                                                 </h3>
                                              </div>
                                              <p className="text-[10px] md:text-xs font-medium text-muted-foreground leading-relaxed line-clamp-2">
                                                {node.description}
                                              </p>
                                              <div className="h-px w-full bg-border/20" />
                                              <div className="flex items-center justify-between gap-2 md:gap-4 mt-auto">
                                                <Badge variant="outline" className="text-[6px] font-black uppercase tracking-widest border-primary/20 bg-primary/5 text-primary py-0.5 px-2 rounded-full shrink-0">
                                                  {node.displayId}
                                                </Badge>
                                                <div className="flex items-center justify-center gap-1 px-3 py-1.5 bg-primary text-primary-foreground rounded-lg text-[8px] font-black uppercase tracking-widest shadow-lg group-hover:bg-apn-cyan transition-all whitespace-nowrap shrink-0">
                                                  EXPLORE <ArrowRight className="w-2.5 h-2.5 group-hover:translate-x-0.5 transition-transform" />
                                                </div>
                                              </div>
                                          </div>
                                        </GlassCard>
                                      </Link>

                                      {/* Visual Discovery Node */}
                                      <div className="absolute top-4 right-4 z-40 pointer-events-none">
                                         <div className="w-8 h-8 rounded-lg bg-background/80 backdrop-blur-md border border-border/50 flex items-center justify-center text-primary shadow-xl opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-all duration-500">
                                            <Info className="w-4 h-4" />
                                         </div>
                                      </div>
                                   </div>
                                </TooltipTrigger>
                                
                                <TooltipPortal>
                                  <TooltipContent 
                                    side="top" 
                                    sideOffset={15} 
                                    className="z-[250] w-72 p-6 bg-popover/95 text-popover-foreground rounded-[2.5rem] border border-primary/20 shadow-[0_30px_70px_rgba(0,0,0,0.3)] animate-in fade-in zoom-in duration-300 backdrop-blur-xl"
                                  >
                                     <div className="space-y-5">
                                        <div className="flex items-center justify-between border-b border-border/50 pb-3">
                                           <div className="flex items-center gap-3">
                                              <div className="w-8 h-8 rounded-lg bg-primary/5 border border-primary/20 flex items-center justify-center">
                                                 <IconComp className="w-4 h-4 text-primary" />
                                              </div>
                                              <span className="text-[9px] font-black uppercase tracking-[0.2em] text-primary">Sector Node</span>
                                           </div>
                                        </div>
                                        <div className="space-y-2">
                                           <p className="text-[11px] font-black uppercase text-foreground leading-tight">{node.title}</p>
                                           <p className="text-[11px] font-medium leading-relaxed text-muted-foreground">
                                              {node.description}
                                           </p>
                                        </div>
                                        <div className="pt-3 border-t border-border/10 flex items-center justify-between">
                                           <div className="flex items-center gap-2">
                                              <ShieldCheck className="w-3.5 h-3.5 text-primary opacity-40" />
                                              <span className="text-[7px] font-black uppercase text-muted-foreground tracking-widest opacity-60">Registry Verified</span>
                                           </div>
                                           <div className="lg:hidden">
                                              <X className="w-3 h-3 opacity-40" />
                                           </div>
                                        </div>
                                     </div>
                                  </TooltipContent>
                                </TooltipPortal>
                              </Tooltip>
                            </motion.div>
                          );
                        })}
                      </div>
                    </TooltipProvider>
                 )}
              </div>
           </div>
        </section>

        <div className="py-12 text-center opacity-30 select-none border-t border-border/20">
           <ShieldCheck className="w-6 h-6 text-primary mx-auto mb-4" />
           <p className="text-[9px] font-black uppercase tracking-[0.6em] text-foreground">APN-INDUSTRIAL-REGISTRY • GLOBAL VERTICALS MESH</p>
        </div>
      </main>
      
      <style jsx global>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </PublicLayoutShell>
  );
}
