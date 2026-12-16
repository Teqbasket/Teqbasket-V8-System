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
  ChevronLeft,
  ChevronRight,
  Info
} from 'lucide-react';
import { cn } from '@/lib/utils';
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

const CARD_TONES = [
  { border: 'border-b-cyan-500', icon: 'text-cyan-700 dark:text-cyan-300', iconBg: 'bg-cyan-50 dark:bg-cyan-400/10', iconBorder: 'border-cyan-200 dark:border-cyan-400/20' },
  { border: 'border-b-blue-500', icon: 'text-blue-700 dark:text-blue-300', iconBg: 'bg-blue-50 dark:bg-blue-400/10', iconBorder: 'border-blue-200 dark:border-blue-400/20' },
  { border: 'border-b-violet-500', icon: 'text-violet-700 dark:text-violet-300', iconBg: 'bg-violet-50 dark:bg-violet-400/10', iconBorder: 'border-violet-200 dark:border-violet-400/20' },
  { border: 'border-b-amber-500', icon: 'text-amber-700 dark:text-amber-300', iconBg: 'bg-amber-50 dark:bg-amber-400/10', iconBorder: 'border-amber-200 dark:border-amber-400/20' },
  { border: 'border-b-emerald-500', icon: 'text-emerald-700 dark:text-emerald-300', iconBg: 'bg-emerald-50 dark:bg-emerald-400/10', iconBorder: 'border-emerald-200 dark:border-emerald-400/20' },
];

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
  const [page, setPage] = React.useState(0);
  const [pageSize, setPageSize] = React.useState(4);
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

  // Keep the service grid to two rows across desktop, tablet, and mobile sizes.
  React.useEffect(() => {
    const updatePageSize = () => {
      const width = window.innerWidth;
      setPageSize(width >= 1024 ? 10 : width >= 640 ? 6 : 4);
    };
    updatePageSize();
    window.addEventListener('resize', updatePageSize);
    return () => window.removeEventListener('resize', updatePageSize);
  }, []);

  React.useEffect(() => {
    setPage(0);
  }, [pageSize, services.length]);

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
    <section className="relative overflow-hidden bg-background py-16" id="solutions">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        
        <style jsx>{`
          .apn-capabilities-title {
            background-image: linear-gradient(100deg, #0f9f87 0%, #15966b 48%, #80b943 100%);
            background-size: 220% 100%;
            background-position: 0% 50%;
            -webkit-background-clip: text;
            background-clip: text;
            color: transparent;
            animation: apn-capabilities-gradient 7s ease-in-out infinite alternate;
          }
          @keyframes apn-capabilities-gradient {
            from { background-position: 0% 50%; }
            to { background-position: 100% 50%; }
          }
          @media (prefers-reduced-motion: reduce) {
            .apn-capabilities-title { animation: none; }
          }
        `}</style>

        <div className="mb-10 space-y-3 text-center animate-fade-in-up sm:mb-12">
           <p className="text-[10px] font-black uppercase tracking-[0.28em] text-primary">
              APN WEBWORKS · OUR SERVICES
           </p>
           <h2 className="apn-capabilities-title text-3xl sm:text-4xl md:text-5xl font-black tracking-tighter uppercase leading-tight font-headline">
              APN WebWorks Core Capabilities
           </h2>
           <p className="mx-auto max-w-3xl text-sm font-medium leading-relaxed text-muted-foreground sm:text-base">
              End-to-end digital services to plan, build, and grow what’s next for your business.
           </p>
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
              className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5 lg:gap-5"
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
            >
              {services.slice(page * pageSize, (page + 1) * pageSize).map((item, index) => {
                const IconComp = ICON_MAP[item.icon || 'Zap'] || Zap;
                const tone = CARD_TONES[(page * pageSize + index) % CARD_TONES.length];
                
                // SYNTHESIZE APN ORCHESTRATION NARRATIVE
                const apnUsageDraft = item.metadata?.apnUsage || "We deliver dependable technical solutions focused on your specific operational scale and long-term growth.";

                return (
                  <motion.div
                    key={item.id}
                    variants={cardVariants}
                    className="relative h-full"
                  >
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Link href={`/services/${item.slug}`} className="block h-full group outline-none">
                          <div className={cn(
                            "relative flex h-full min-h-[258px] flex-col items-start gap-3 overflow-hidden rounded-[10px] border border-slate-200 border-b-4 bg-white p-3.5 text-left shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-slate-700 dark:bg-slate-900 dark:shadow-lg dark:shadow-black/20 sm:p-4",
                            tone.border
                          )}>
                            <div className="absolute right-3 top-3 flex flex-col items-center text-slate-500 dark:text-cyan-300" aria-label="APN WebWorks">
                              <span className="text-[11px] font-black leading-none tracking-tight">APN</span>
                              <span className="mt-0.5 text-[5px] font-black uppercase leading-none tracking-[0.08em]">WEBWORKS</span>
                            </div>

                            <div className={cn("flex h-12 w-12 shrink-0 items-center justify-center rounded-[8px] border transition-colors", tone.iconBg, tone.iconBorder)}>
                              <IconComp className={cn("h-6 w-6 stroke-[1.5]", tone.icon)} />
                            </div>

                            <div className="flex w-full flex-1 flex-col gap-2 overflow-hidden">
                              <div className="flex justify-between items-start">
                                <h3 className="line-clamp-2 text-xs font-black uppercase tracking-tight text-slate-900 leading-tight font-headline transition-colors group-hover:text-cyan-700 dark:text-slate-100 dark:group-hover:text-cyan-300 sm:text-sm">
                                  {item.title}
                                </h3>
                                <Info className={cn("mt-0.5 h-3.5 w-3.5 shrink-0 opacity-0 transition-opacity group-hover:opacity-100", tone.icon)} />
                              </div>
                              <p className="line-clamp-2 text-[10px] font-medium leading-relaxed text-slate-600 dark:text-slate-300 sm:text-[11px]">
                                {item.description}
                              </p>
                            </div>

                            <div className="mt-auto w-full border-t border-slate-200 pt-3 dark:border-slate-700">
                              <span className="inline-flex h-8 items-center gap-2 rounded-[6px] bg-primary px-3 text-[8px] font-black uppercase tracking-[0.14em] text-primary-foreground shadow-sm transition-transform group-hover:translate-x-0.5">
                                DISCOVER <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                              </span>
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
            {services.length > pageSize && (
              <div className="mt-5 flex items-center justify-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  aria-label="Previous services"
                  disabled={page === 0}
                  onClick={() => setPage((current) => Math.max(0, current - 1))}
                  className="h-9 w-9 rounded-[8px] border-border p-0 text-foreground transition hover:border-primary/40 hover:text-primary disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="min-w-14 text-center text-[10px] font-bold tracking-wider text-muted-foreground">
                  {page + 1} / {Math.ceil(services.length / pageSize)}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  aria-label="Next services"
                  disabled={(page + 1) * pageSize >= services.length}
                  onClick={() => setPage((current) => Math.min(Math.ceil(services.length / pageSize) - 1, current + 1))}
                  className="h-9 w-9 rounded-[8px] border-border p-0 text-foreground transition hover:border-primary/40 hover:text-primary disabled:opacity-40"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            )}
          </TooltipProvider>
        )}
      </div>
    </section>
  );
}
