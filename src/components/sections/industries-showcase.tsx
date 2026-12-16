'use client';

import React from 'react';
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
  ChevronLeft,
  ChevronRight,
  Zap,
  Briefcase,
  Building2,
  Stethoscope,
  Hammer,
  Loader2,
  AlertCircle,
  Terminal,
  Copy,
  Info,
  ShieldCheck,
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
 * Design refresh only: keeps the existing registry query, permissions,
 * diagnostic panel, links, and tooltip behavior intact.
 */

const ICON_MAP: Record<string, any> = {
  HeartPulse, Scale, Home, ShoppingCart, HardHat, Factory, Truck, Utensils,
  GraduationCap, Flower2, Landmark, Droplets, Zap, Briefcase, Building2,
  Stethoscope, Hammer
};

// Presentation-only palette, cycled through the existing industry records.
const INDUSTRY_THEMES = [
  { panel: 'bg-teal-50 border-teal-100 dark:bg-teal-950/35 dark:border-teal-900/60', icon: 'text-teal-600 dark:text-teal-300', edge: 'border-l-teal-500 dark:border-l-teal-400' },
  { panel: 'bg-blue-50 border-blue-100 dark:bg-blue-950/35 dark:border-blue-900/60', icon: 'text-blue-600 dark:text-blue-300', edge: 'border-l-blue-500 dark:border-l-blue-400' },
  { panel: 'bg-violet-50 border-violet-100 dark:bg-violet-950/35 dark:border-violet-900/60', icon: 'text-violet-600 dark:text-violet-300', edge: 'border-l-violet-500 dark:border-l-violet-400' },
  { panel: 'bg-amber-50 border-amber-100 dark:bg-amber-950/35 dark:border-amber-900/60', icon: 'text-amber-600 dark:text-amber-300', edge: 'border-l-amber-500 dark:border-l-amber-400' },
  { panel: 'bg-lime-50 border-lime-100 dark:bg-lime-950/35 dark:border-lime-900/60', icon: 'text-lime-700 dark:text-lime-300', edge: 'border-l-lime-600 dark:border-l-lime-400' },
  { panel: 'bg-sky-50 border-sky-100 dark:bg-sky-950/35 dark:border-sky-900/60', icon: 'text-sky-600 dark:text-sky-300', edge: 'border-l-sky-500 dark:border-l-sky-400' },
];

export function IndustriesShowcase() {
  const [page, setPage] = React.useState(0);
  const [pageSize, setPageSize] = React.useState(4);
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

  // Keep exactly two card rows at each responsive breakpoint.
  React.useEffect(() => {
    const updatePageSize = () => {
      const width = window.innerWidth;
      setPageSize(width >= 1280 ? 10 : width >= 768 ? 6 : 4);
    };
    updatePageSize();
    window.addEventListener('resize', updatePageSize);
    return () => window.removeEventListener('resize', updatePageSize);
  }, []);

  React.useEffect(() => {
    setPage(0);
  }, [pageSize, industries.length]);

  const renderDiagnosticPanel = (err: any) => {
    if (!err || !isStaffMember) return null;
    const msg = err.message || '';
    const indexUrl = msg.match(/https?:\/\/console\.firebase\.google\.com[^\s]+/)?.[0];

    return (
      <div className="mx-auto mt-8 max-w-2xl space-y-5 rounded-[10px] border border-destructive/20 bg-destructive/5 p-5 text-left sm:p-7">
        <div className="flex items-center gap-3 border-b border-destructive/10 pb-4">
           <Terminal className="h-5 w-5 text-destructive" />
           <h4 className="text-xs font-black uppercase tracking-[0.16em] text-destructive">Admin Diagnostic Node</h4>
        </div>
        <div className="rounded-[8px] border border-destructive/10 bg-background/5 p-4">
           <p className="whitespace-pre-wrap font-mono text-xs leading-relaxed text-destructive">{msg}</p>
        </div>
        <div className="flex flex-wrap gap-3">
           {indexUrl && <Button onClick={() => window.open(indexUrl, '_blank')} className="h-10 rounded-[8px] bg-destructive px-5 text-[10px] font-black uppercase tracking-widest text-white hover:bg-destructive/90">Create Index</Button>}
           <Button variant="outline" onClick={() => { navigator.clipboard.writeText(msg); toast({ title: "Diagnostics Copied" }); }} className="h-10 gap-2 rounded-[8px] border-destructive/20 px-5 text-[10px] font-black uppercase tracking-widest text-destructive">
              <Copy className="h-4 w-4" /> Copy Error
           </Button>
        </div>
      </div>
    );
  };

  return (
    <section className="relative overflow-hidden bg-slate-50 py-14 text-slate-900 dark:bg-background dark:text-foreground sm:py-16" id="industries">
      <div className="pointer-events-none absolute -left-32 top-10 h-72 w-72 rounded-full bg-teal-300/10 blur-3xl dark:bg-teal-500/5" />
      <div className="pointer-events-none absolute -right-28 top-20 h-80 w-80 rounded-full bg-blue-300/10 blur-3xl dark:bg-blue-500/5" />

      <div className="relative mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-8">
        {/* Existing header content, restyled */}
        <div className="mb-10 space-y-4 text-center sm:mb-12">
           <div className="inline-flex items-center gap-2.5 rounded-[8px] border border-slate-200 bg-white px-4 py-2 text-[9px] font-black uppercase tracking-[0.24em] text-[#12395d] shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
              <Briefcase className="h-4 w-4" />
              INDUSTRIES WE EMPOWER
           </div>
           <h2 className="bg-gradient-to-r from-teal-600 via-emerald-600 to-green-600 bg-clip-text text-3xl font-black uppercase leading-tight tracking-tight text-transparent sm:text-4xl lg:text-[42px]">
              POWERING GROWTH FOR BUSINESSES
           </h2>
        </div>

        {loading ? (
          <div className="flex justify-center py-24">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
          </div>
        ) : error ? (
          <div className="space-y-5 py-12 text-center">
            <AlertCircle className="mx-auto h-12 w-12 text-destructive" />
            <div className="space-y-2">
              <p className="text-sm font-black uppercase tracking-widest text-destructive">Registry Synchronization Failure</p>
              <p className="text-xs font-medium text-muted-foreground">The technical discover mesh for industries could not be established.</p>
            </div>
            {renderDiagnosticPanel(error)}
          </div>
        ) : industries.length === 0 ? (
          <div className="rounded-[10px] border border-dashed border-border/50 py-20 text-center opacity-60">
             <Briefcase className="mx-auto mb-4 h-10 w-10" />
             <p className="text-xs font-black uppercase tracking-widest">Verticals Registry Quiescent</p>
          </div>
        ) : (
          <TooltipProvider delayDuration={200}>
            <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-5">
              {industries.slice(page * pageSize, (page + 1) * pageSize).map((item, visibleIdx) => {
                const idx = page * pageSize + visibleIdx;
                const IconComp = ICON_MAP[item.icon || 'Briefcase'] || Briefcase;
                const theme = INDUSTRY_THEMES[idx % INDUSTRY_THEMES.length];
                const sequenceNumber = String(idx + 1).padStart(2, '0');

                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.04, duration: 0.45 }}
                    viewport={{ once: true }}
                    className="relative h-full"
                  >
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <div className="group relative h-full">
                          {/* Card click target and destination are unchanged */}
                          <Link href={`/industries/${item.slug}`} className="block h-full rounded-[10px] outline-none focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-2">
                            <GlassCard className={cn('group relative flex h-full min-h-[258px] w-full flex-col overflow-hidden rounded-[10px] border border-slate-200/90 border-l-4 bg-white p-3 text-left shadow-[0_7px_18px_rgba(15,35,55,0.07)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_14px_28px_rgba(15,35,55,0.12)] dark:border-slate-700 dark:bg-slate-900 sm:p-4', theme.edge)}>
                              {/* Industry-specific visual panel; all mapped icons remain visible */}
                              <div className={cn('relative mb-3 flex h-[94px] shrink-0 items-center justify-center overflow-hidden rounded-[8px] border', theme.panel)}>
                                <span className="absolute left-2.5 top-2.5 rounded-[5px] bg-white/90 px-2 py-1 text-[8px] font-black tracking-wider text-slate-600 dark:bg-slate-900/80 dark:text-slate-300">
                                  {sequenceNumber}
                                </span>
                                <span className="absolute left-1/2 top-3 -translate-x-1/2 text-[7px] font-black uppercase tracking-[0.16em] text-slate-400 dark:text-slate-500">
                                  Sector
                                </span>
                                <div className="pointer-events-none absolute -right-3 -top-8 h-24 w-24 rounded-full border border-current opacity-[0.07]" />
                                <div className="pointer-events-none absolute -bottom-12 -left-2 h-24 w-24 rounded-full border border-current opacity-[0.07]" />
                                <div className={cn('relative flex h-14 w-14 items-center justify-center rounded-[10px] border border-white/80 bg-white/85 shadow-sm dark:border-white/10 dark:bg-slate-900/60', theme.icon)}>
                                  <IconComp className="h-7 w-7" strokeWidth={1.8} />
                                </div>
                              </div>

                              <div className="flex flex-1 flex-col">
                                <h3 className="text-[13px] font-black uppercase leading-5 tracking-[0.035em] text-slate-900 dark:text-white sm:text-sm">
                                  {item.title}
                                </h3>
                                <p className="mt-2 line-clamp-4 text-xs font-medium leading-[1.2rem] text-slate-600 dark:text-slate-300">
                                  {item.description}
                                </p>
                              </div>

                              <div className="mt-3 flex items-center justify-end border-t border-slate-100 pt-2.5 dark:border-slate-700">
                                <span className="flex h-8 w-8 items-center justify-center rounded-[8px] bg-[#0b2d53] text-white shadow-sm transition duration-200 group-hover:translate-x-0.5 group-hover:bg-[#164675]">
                                  <ArrowUpRight className="h-4 w-4" />
                                </span>
                              </div>
                            </GlassCard>
                          </Link>

                          {/* Info icon remains visible on every card; tooltip still works on hover and tap */}
                          <div className="pointer-events-none absolute right-3 top-3 z-10 flex h-7 w-7 items-center justify-center rounded-[7px] border border-slate-200 bg-white/95 text-slate-600 shadow-sm dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200">
                            <Info className="h-3.5 w-3.5" />
                          </div>
                        </div>
                      </TooltipTrigger>

                      <TooltipPortal>
                        <TooltipContent
                          side="top"
                          sideOffset={12}
                          className="z-[250] w-72 rounded-[10px] border border-slate-200 bg-white/95 p-5 text-slate-900 shadow-[0_20px_50px_rgba(0,0,0,0.2)] animate-in fade-in zoom-in duration-200 backdrop-blur-xl dark:border-slate-700 dark:bg-slate-900/95 dark:text-white"
                        >
                           <div className="space-y-4">
                              <div className="flex items-center gap-3 border-b border-slate-200 pb-3 dark:border-slate-700">
                                 <div className={cn('flex h-9 w-9 items-center justify-center rounded-[8px] border bg-white dark:bg-slate-800', theme.panel, theme.icon)}>
                                    <IconComp className="h-4 w-4" />
                                 </div>
                                 <span className="text-[9px] font-black uppercase tracking-[0.2em] text-teal-700 dark:text-teal-300">Sector Node</span>
                              </div>
                              <div className="space-y-2">
                                 <p className="text-[11px] font-black uppercase leading-tight text-slate-900 dark:text-white">{item.title}</p>
                                 <p className="text-[11px] font-medium leading-relaxed text-slate-600 dark:text-slate-300">
                                    {item.description}
                                 </p>
                              </div>
                              <div className="flex items-center gap-2 border-t border-slate-100 pt-3 dark:border-slate-700">
                                 <ShieldCheck className="h-3.5 w-3.5 text-teal-600 dark:text-teal-300" />
                                 <span className="text-[7px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">Registry Verified</span>
                              </div>
                           </div>
                        </TooltipContent>
                      </TooltipPortal>
                    </Tooltip>
                  </motion.div>
                );
              })}
            </div>
            {industries.length > pageSize && (
              <div className="mt-5 flex items-center justify-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  aria-label="Previous industries"
                  disabled={page === 0}
                  onClick={() => setPage((current) => Math.max(0, current - 1))}
                  className="h-9 w-9 rounded-[8px] border-slate-300 p-0 text-[#0b2d53] disabled:opacity-40 dark:border-slate-700 dark:text-white"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="min-w-16 text-center text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {page + 1} / {Math.ceil(industries.length / pageSize)}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  aria-label="Next industries"
                  disabled={(page + 1) * pageSize >= industries.length}
                  onClick={() => setPage((current) => Math.min(Math.ceil(industries.length / pageSize) - 1, current + 1))}
                  className="h-9 w-9 rounded-[8px] border-slate-300 p-0 text-[#0b2d53] disabled:opacity-40 dark:border-slate-700 dark:text-white"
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
