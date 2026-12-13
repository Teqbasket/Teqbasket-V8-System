'use client';

import React, { useMemo } from 'react';
import { motion, type Variants } from 'framer-motion';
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
  Loader2,
  AlertCircle,
  Terminal,
  ExternalLink,
  Copy,
  Code,
  Settings2,
  Database,
  ArrowRight,
  Info,
  CheckCircle2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useQueryMesh } from '@/hooks/use-db-client';
import { where, orderBy } from 'firebase/firestore';
import { usePermissions } from '@/hooks/use-permissions';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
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
 * APN Core Capabilities Mesh - RECALIBRATED v8.0
 * 
 * Orchestrates a high-fidelity discovery mesh for service nodes.
 * Implementation: Full-card Tooltip trigger with Portal-stabilized content.
 */

const ICON_MAP: Record<string, any> = {
  Globe, Smartphone, BarChart3, Monitor, LayoutGrid, Cloud, ShoppingCart, 
  Palette, Search, RefreshCcw, ShieldCheck, Megaphone, Cpu, Layers, 
  MessageSquare, FileText, Zap, Target, Code, Settings2, Database
};

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: { duration: 0.6, ease: "easeOut" }
  },
};

export function CoreCapabilities() {
  const { profile, isLoaded: permissionsLoaded } = usePermissions();
  const { toast } = useToast();
  const isStaffMember = permissionsLoaded && profile?.roles?.some((r: string) => r !== 'CLIENT');

  const serviceConstraints = useMemo(() => [
    where('category', '==', 'SERVICE'),
    where('isDeleted', '==', false),
    where('status', '==', 'published'),
    orderBy('displayOrder', 'asc')
  ], []);

  const { data: services, loading, error } = useQueryMesh<ManagedContentNode>(
    'managed_content',
    serviceConstraints,
    10 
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
           <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-2">Technical Narrative</p>
           <p className="text-xs font-mono text-destructive leading-relaxed whitespace-pre-wrap">{msg}</p>
        </div>
        <div className="flex gap-4">
           {indexUrl && (
             <Button onClick={() => window.open(indexUrl, '_blank')} className="bg-destructive hover:bg-destructive/90 text-white font-black uppercase text-[10px] tracking-widest rounded-xl h-11 px-6 gap-2">
                <ExternalLink className="w-4 h-4" /> Create Required Index
             </Button>
           )}
           <Button variant="outline" onClick={() => { navigator.clipboard.writeText(msg); toast({ title: "Diagnostics Copied" }); }} className="rounded-xl border-destructive/20 text-destructive h-11 px-6 gap-2 text-[10px] font-black uppercase tracking-widest">
              <Copy className="w-4 h-4" /> Copy Error
           </Button>
        </div>
      </div>
    );
  };

  return (
    <section className="py-20 relative overflow-hidden bg-background" id="solutions">
      <div className="max-w-7xl mx-auto px-6">
        
        <div className="text-center space-y-4 mb-16 animate-fade-in-up">
           <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tighter uppercase leading-none font-headline text-gradient">
              Our Solutions: What we do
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
              <p className="text-xs font-medium text-muted-foreground">The technical discovery mesh for services could not be established.</p>
            </div>
            {renderDiagnosticPanel(error)}
          </div>
        ) : services.length === 0 ? (
          <div className="py-24 text-center border-2 border-dashed border-border/30 rounded-[2rem] opacity-40">
             <Zap className="w-12 h-12 mx-auto mb-4" />
             <p className="text-xs font-black uppercase tracking-widest text-foreground">No services found in the current registry node.</p>
          </div>
        ) : (
          <TooltipProvider delayDuration={200}>
            <motion.div 
              className="grid grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-6"
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
            >
              {services.map((item, idx) => {
                const IconComp = ICON_MAP[item.icon || 'Zap'] || Zap;
                const borderColorClass = idx % 2 === 0 ? "border-t-[hsl(var(--apn-lime))]" : "border-t-[hsl(var(--apn-yellow))]";
                
                // SYNTHESIZE APN ORCHESTRATION NARRATIVE
                const apnUsageDraft = item.metadata?.apnUsage || "We deliver dependable technical solutions focused on your specific operational scale and long-term growth.";

                return (
                  <motion.div
                    key={item.id}
                    variants={cardVariants}
                    className="h-full relative"
                  >
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Link href={`/services/${item.slug}`} className="block h-full group outline-none">
                          <div className={cn(
                            "relative h-full p-5 bg-card border border-border/40 border-t-4 rounded-[16px] flex flex-col items-start text-left gap-4 transition-all duration-500",
                            borderColorClass,
                            "hover:shadow-2xl hover:-translate-y-1 shadow-lg dark:shadow-none"
                          )}>
                            <div className="p-3 bg-secondary/10 rounded-[12px] group-hover:bg-primary/5 transition-colors shrink-0">
                              <IconComp className="w-7 h-7 text-primary stroke-[1.5]" />
                            </div>

                            <div className="space-y-2 flex-1 overflow-hidden">
                              <div className="flex justify-between items-start">
                                <h3 className="text-xs md:text-sm font-black uppercase tracking-tight text-foreground leading-tight font-headline group-hover:text-primary transition-colors">
                                  {item.title}
                                </h3>
                                <Info className="w-3.5 h-3.5 text-primary opacity-0 group-hover:opacity-100 transition-opacity shrink-0 mt-0.5" />
                              </div>
                              <p className="text-[10px] font-medium text-muted-foreground leading-relaxed line-clamp-2 opacity-80">
                                {item.description}
                              </p>
                            </div>

                            <div className="mt-auto w-full pt-3 border-t border-border/10">
                              <div className="flex items-center gap-2 text-[9px] font-black uppercase tracking-[0.2em] text-primary">
                                DISCOVER <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-1" />
                              </div>
                            </div>
                          </div>
                        </Link>
                      </TooltipTrigger>
                      
                      <TooltipPortal>
                        <TooltipContent 
                          side="top" 
                          sideOffset={15} 
                          className="z-[250] w-72 p-6 bg-popover/95 text-popover-foreground rounded-[2rem] border border-primary/20 shadow-[0_30px_70px_rgba(0,0,0,0.3)] animate-in fade-in zoom-in duration-300 backdrop-blur-xl"
                        >
                           <div className="space-y-5">
                              <div className="flex items-center justify-between border-b border-border/50 pb-3">
                                 <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-lg bg-primary/5 border border-primary/20 flex items-center justify-center">
                                       <IconComp className="w-4 h-4 text-primary" />
                                    </div>
                                    <span className="text-[10px] font-black uppercase tracking-widest text-primary">{item.title}</span>
                                 </div>
                              </div>
                              <div className="space-y-4">
                                 <div className="space-y-2">
                                    <p className="text-[9px] font-black uppercase tracking-widest text-primary/60">Technical Summary</p>
                                    <p className="text-[11px] font-medium leading-relaxed">
                                       {item.description}
                                    </p>
                                 </div>
                                 <div className="space-y-2 bg-primary/5 p-4 rounded-2xl border border-primary/10">
                                    <p className="text-[9px] font-black uppercase tracking-widest text-primary">APN Orchestration</p>
                                    <p className="text-[10px] font-bold leading-relaxed italic opacity-90">
                                       {apnUsageDraft}
                                    </p>
                                 </div>
                              </div>
                              <div className="pt-3 border-t border-border/10 flex items-center justify-between">
                                 <div className="flex items-center gap-2">
                                    <ShieldCheck className="w-3.5 h-3.5 text-primary opacity-40" />
                                    <span className="text-[7px] font-black uppercase text-muted-foreground tracking-widest opacity-60">Verified Node</span>
                                 </div>
                                 <span className="text-[7px] font-black uppercase text-muted-foreground opacity-40">Tap to close</span>
                              </div>
                           </div>
                        </TooltipContent>
                      </TooltipPortal>
                    </Tooltip>
                  </motion.div>
                );
              })}
            </motion.div>
          </TooltipProvider>
        )}
      </div>
    </section>
  );
}