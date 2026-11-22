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
  Loader2,
  AlertCircle,
  Terminal,
  ExternalLink,
  Copy,
  Code,
  Settings2,
  Database,
  ArrowRight
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useQueryMesh } from '@/hooks/use-db-client';
import { where, orderBy } from 'firebase/firestore';
import { usePermissions } from '@/hooks/use-permissions';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { ManagedContentNode } from '@/types/domain';
import Link from 'next/link';

/**
 * APN Core Capabilities Mesh - THEME ADAPTIVE v4.5
 * 
 * Recalibrated to support high-fidelity Light Mode while maintaining
 * the dark navy "Brand Hub" aesthetic in Dark Mode.
 * UPDATED: Enforced 2-column mobile grid for high-density mission discovery.
 * FIXED: Optimized internal card padding for smaller column widths.
 */

const ICON_MAP: Record<string, any> = {
  Globe, Smartphone, BarChart3, Monitor, LayoutGrid, Cloud, ShoppingCart, 
  Palette, Search, RefreshCcw, ShieldCheck, Megaphone, Cpu, Layers, 
  MessageSquare, FileText, Zap, Target, Code, Settings2, Database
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
    serviceConstraints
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
        <div className="p-4 bg-background/5 rounded-xl border border-border/10">
           <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-2">Technical Narrative</p>
           <p className="text-xs font-mono text-destructive leading-relaxed whitespace-pre-wrap">{msg}</p>
        </div>
        <div className="flex flex-wrap gap-4 pt-2">
           {indexUrl && (
             <Button onClick={() => window.open(indexUrl, '_blank')} className="bg-destructive hover:bg-destructive/90 text-white font-black uppercase text-[10px] tracking-widest rounded-xl h-11 px-6 gap-2">
                <ExternalLink className="w-4 h-4" /> Create Required Index
             </Button>
           )}
           <Button variant="outline" onClick={() => { navigator.clipboard.writeText(msg); toast({ title: "Copied" }); }} className="rounded-xl border-destructive/20 text-destructive h-11 px-6 gap-2 text-[10px] font-black uppercase tracking-widest">
              <Copy className="w-4 h-4" /> Copy Error
           </Button>
        </div>
      </div>
    );
  };

  return (
    <section className="py-20 relative overflow-hidden bg-background dark:bg-[#050b16]" id="solutions">
      <div className="max-w-7xl mx-auto px-6">
        
        <div className="text-center md:text-left space-y-4 mb-16 animate-fade-in-up">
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
          <div className="py-24 text-center border-2 border-dashed border-border/30 rounded-[3rem] opacity-40">
             <Zap className="w-12 h-12 mx-auto mb-4" />
             <p className="text-xs font-black uppercase tracking-widest text-foreground dark:text-white">No services found in the current registry node.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3 md:gap-4">
            {services.slice(0, 6).map((item, idx) => {
              const IconComp = ICON_MAP[item.icon || 'Zap'] || Zap;
              const isCyan = idx % 2 === 0;
              
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05, duration: 0.6 }}
                  viewport={{ once: true }}
                >
                  <Link href={`/services/${item.slug}`}>
                    <div className={cn(
                      "relative h-full p-4 md:p-6 rounded-2xl flex flex-col items-start text-left gap-4 transition-all duration-500",
                      "bg-card dark:bg-[#0b121d] border border-border dark:border-white/5 hover:border-primary/20 dark:hover:border-white/10 group shadow-lg dark:shadow-2xl overflow-hidden",
                      "hover:-translate-y-1",
                      // Top Glow Effect
                      "before:absolute before:top-0 before:left-0 before:right-0 before:h-[2px] before:transition-opacity",
                      isCyan 
                        ? "before:bg-[#0dafbe] before:shadow-[0_0_15px_#0C92A1]" 
                        : "before:bg-[#A5BE12] before:shadow-[0_0_15px_#A5BE12]"
                    )}>
                      {/* Icon Node */}
                      <div className="mb-2 shrink-0">
                        <IconComp 
                          className={cn(
                            "w-8 h-8 md:w-10 md:h-10 stroke-[1.5]", 
                            isCyan ? "text-[#0dafbe]" : "text-[#A5BE12]"
                          )} 
                        />
                      </div>

                      <div className="space-y-2 flex-1">
                        <h3 className="text-[12px] sm:text-[13px] md:text-sm font-black uppercase tracking-tight text-foreground dark:text-white leading-tight font-headline">
                          {item.title}
                        </h3>
                        <p className="text-[9px] md:text-[10px] font-medium text-muted-foreground dark:text-white/50 leading-relaxed line-clamp-3">
                          {item.description}
                        </p>
                      </div>

                      {/* Bottom Right Arrow Node */}
                      <div className="mt-auto w-full flex justify-end pt-2">
                        <div className={cn(
                          "w-7 h-7 rounded-full border border-border dark:border-white/5 flex items-center justify-center transition-all",
                          isCyan ? "group-hover:border-[#0dafbe]/30" : "group-hover:border-[#A5BE12]/30"
                        )}>
                           <ArrowRight 
                             className={cn(
                               "w-3.5 h-3.5 transition-transform group-hover:translate-x-1", 
                               isCyan ? "text-[#0dafbe]" : "text-[#A5BE12]"
                             )} 
                           />
                        </div>
                      </div>
                    </div>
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