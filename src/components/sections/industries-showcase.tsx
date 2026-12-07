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
  Loader2,
  AlertCircle,
  Terminal,
  ExternalLink,
  Copy,
  Info,
  ShieldCheck,
  CheckCircle2,
  X
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { GlassCard } from '@/components/shared/glass';
import { useQueryMesh } from '@/hooks/use-db-client';
import { where, orderBy } from 'firebase/firestore';
import { usePermissions } from '@/hooks/use-permissions';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
  TooltipPortal,
} from "@/components/ui/tooltip";
import type { ManagedContentNode } from '@/types/domain';
import Link from 'next/link';

/**
 * APN Industries Mesh - REAL-TIME REGISTRY SYNCHRONIZED v3.2
 * 
 * High-fidelity grid derived from the CMS Industries registry.
 * FIXED: Tooltip now triggers on entire card hover and tap.
 */

const ICON_MAP: Record<string, any> = {
  HeartPulse, Scale, Home, ShoppingCart, HardHat, Factory, Truck, Utensils, 
  GraduationCap, Flower2, Landmark, Droplets, Zap, Briefcase, Building2, 
  Stethoscope, Hammer
};

export function IndustriesShowcase() {
  const { profile, isLoaded: permissionsLoaded } = usePermissions();
  const { toast } = useToast();
  const isStaffMember = permissionsLoaded && profile?.roles?.some((r: string) => r !== 'CLIENT');

  const { data: industries, loading, error } = useQueryMesh<ManagedContentNode>(
    'managed_content',
    [
      where('category', '==', 'INDUSTRY'),
      where('isDeleted', '==', false),
      where('status', '==', 'published'),
      orderBy('displayOrder', 'asc')
    ]
  );

  const renderDiagnosticPanel = (err: any) => {
    if (!err || !isStaffMember) return null;
    const msg = err.message || '';
    const indexUrl = msg.match(/https?:\/\/console\.firebase\.google\.com[^\s]+/)?.[0];

    return (
      <div className="mt-8 p-8 bg-destructive/5 rounded-[2.5rem] border border-destructive/20 space-y-6 text-left max-w-2xl mx-auto">
        <div className="flex items-center gap-4 border-b border-destructive/10 pb-4">
           <Terminal className="w-6 h-6 text-destructive" />
           <h4 className="text-sm font-black uppercase tracking-widest text-destructive">Admin Diagnostic Node</h4>
        </div>
        <div className="p-4 bg-background/5 rounded-xl border border-destructive/10">
           <p className="text-xs font-mono text-destructive leading-relaxed whitespace-pre-wrap">{msg}</p>
        </div>
        <div className="flex gap-4">
           {indexUrl && <Button onClick={() => window.open(indexUrl, '_blank')} className="bg-destructive hover:bg-destructive/90 text-white font-black uppercase text-[10px] tracking-widest rounded-xl h-11 px-6">Create Index</Button>}
           <Button variant="outline" onClick={() => { navigator.clipboard.writeText(msg); toast({ title: "Diagnostics Copied" }); }} className="rounded-xl border-destructive/20 text-destructive h-11 px-6 gap-2 text-[10px] font-black uppercase tracking-widest">
              <Copy className="w-4 h-4" /> Copy Error
           </Button>
        </div>
      </div>
    );
  };

  return (
    <section className="py-12 relative overflow-hidden" id="industries">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Header Node */}
        <div className="text-center space-y-4 mb-16 animate-fade-in-up">
           <div className="inline-flex items-center gap-3 px-4 py-1.5 bg-primary/5 rounded-full border border-primary/10 text-[9px] font-black text-primary uppercase tracking-[0.5em]">
              INDUSTRIES WE EMPOWER
           </div>
           <h2 className="text-3xl md:text-5xl font-black tracking-tighter text-foreground dark:text-white uppercase leading-none font-headline text-gradient">
              POWERING GROWTH FOR BUSINESSES
           </h2>
        </div>

        {loading ? (
          <div className="flex justify-center py-24">
            <Loader2 className="w-10 h-10 text-primary animate-spin" />
          </div>
        ) : error ? (
          <div className="py-12 text-center space-y-6">
            <AlertCircle className="w-12 h-12 text-destructive mx-auto" />
            <div className="space-y-2">
              <p className="text-sm font-black uppercase tracking-widest text-destructive">Registry Synchronization Failure</p>
              <p className="text-xs font-medium text-muted-foreground">The technical discover mesh for industries could not be established.</p>
            </div>
            {renderDiagnosticPanel(error)}
          </div>
        ) : industries.length === 0 ? (
          <div className="py-24 text-center border-2 border-dashed border-border/30 rounded-[3rem] opacity-40">
             <Briefcase className="w-12 h-12 mx-auto mb-4" />
             <p className="text-xs font-black uppercase tracking-widest">Verticals Registry Quiescent</p>
          </div>
        ) : (
          <TooltipProvider delayDuration={200}>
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
                    className="relative"
                  >
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <div className="relative group">
                          {/* Card Linkage Mesh */}
                          <Link href={`/industries/${item.slug}`}>
                            <GlassCard className="group p-6 h-full flex flex-col items-center text-center gap-6 rounded-[2.5rem] bg-card/40 border-border/40 hover:border-primary/30 transition-all duration-500 shadow-xl cursor-pointer">
                              <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-primary/5 border border-primary/10 group-hover:scale-110 transition-all duration-500 shadow-inner">
                                <IconComp className="w-5 h-5 text-primary" />
                              </div>
                              <div className="space-y-2 flex-1">
                                <h3 className="text-[10px] font-black uppercase tracking-widest text-foreground leading-tight">
                                  {item.title}
                                </h3>
                                <p className="text-[9px] font-medium text-muted-foreground leading-relaxed max-w-[140px] mx-auto line-clamp-2">
                                  {item.description}
                                </p>
                              </div>
                              <div className="w-10 h-10 rounded-full bg-secondary/30 border border-border/50 flex items-center justify-center group-hover:bg-primary group-hover:border-primary transition-all duration-500 shadow-lg">
                                <ArrowUpRight className="w-4 h-4 text-muted-foreground group-hover:text-primary-foreground transition-colors" />
                              </div>
                            </GlassCard>
                          </Link>

                          {/* Discovery Identity Node (Mobile Cue) */}
                          <div className="absolute top-4 right-4 z-40 pointer-events-none">
                            <div className="w-7 h-7 rounded-lg bg-background/80 backdrop-blur-md border border-border/50 flex items-center justify-center text-primary shadow-lg opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-all duration-500">
                               <Info className="w-3.5 h-3.5" />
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
                                 <p className="text-[11px] font-black uppercase text-foreground leading-tight">{item.title}</p>
                                 <p className="text-[11px] font-medium leading-relaxed text-muted-foreground">
                                    {item.description}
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
    </section>
  );
}
