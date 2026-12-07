'use client';

import React, { useState, useMemo } from 'react';
import { 
  Briefcase as LucideBriefcase, 
  MapPin as LucideMapPin, 
  Clock as LucideClock, 
  Search as LucideSearch, 
  Globe as LucideGlobe, 
  ChevronRight as LucideChevronRight, 
  Loader2 as LucideLoader2, 
  AlertCircle as LucideAlertCircle, 
  ShieldCheck as LucideShieldCheck,
  Zap as LucideZap,
  Target as LucideTarget,
  ArrowRight as LucideArrowRight,
  Filter as LucideFilter,
  RotateCcw as LucideRotateCcw,
  Terminal as LucideTerminal,
  ExternalLink as LucideExternalLink,
  Copy as LucideCopy
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { PublicLayoutShell } from '@/components/layouts/public-layout-shell';
import { useQueryMesh } from '@/hooks/use-db-client';
import { where, orderBy } from 'firebase/firestore';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { EmptyState } from '@/components/shared/empty-state';
import { cn } from '@/lib/utils';
import { PageBackground } from '@/components/shared/page-background';
import type { ManagedContentNode } from '@/types/domain';
import Link from 'next/link';
import { usePermissions } from '@/hooks/use-permissions';
import { useToast } from '@/hooks/use-toast';

/**
 * APN Careers Discovery Hub - STABILIZED v1.3
 * 
 * Orchestrates technical vacancy discovery with real-time registry sync.
 * FIXED: Resolved ReferenceError by removing undefined filter variables.
 */

const WORK_MODES = [
  { id: 'all', label: 'All Modes' },
  { id: 'REMOTE', label: 'Remote' },
  { id: 'HYBRID', label: 'Hybrid' },
  { id: 'IN_PERSON', label: 'In-Person' }
];

export default function CareersPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeMode, setActiveMode] = useState('all');
  const { profile, isLoaded: permissionsLoaded } = usePermissions();
  const { toast } = useToast();

  const isStaffMember = permissionsLoaded && profile?.roles?.some((r: string) => r !== 'CLIENT');

  // --- REGISTRY HANDSHAKE MESH ---
  const { data: vacancies, loading, error } = useQueryMesh<ManagedContentNode>(
    'managed_content',
    [
      where('category', '==', 'VACANCY'),
      where('isDeleted', '==', false),
      where('status', '==', 'published'),
      orderBy('displayOrder', 'asc')
    ]
  );

  const filteredVacancies = useMemo(() => {
    return vacancies.filter(v => {
      const meta = v.metadata || {};
      const matchesSearch = v.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          v.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          meta.team?.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesMode = activeMode === 'all' || meta.workMode === activeMode;

      return matchesSearch && matchesMode;
    });
  }, [vacancies, searchQuery, activeMode]);

  const stats = useMemo(() => ({
    total: vacancies.length,
    remote: vacancies.filter(v => v.metadata?.workMode === 'REMOTE').length,
    engineering: vacancies.filter(v => v.metadata?.team?.toUpperCase() === 'ENGINEERING').length,
    open: vacancies.filter(v => v.status === 'published').length,
  }), [vacancies]);

  const renderDiagnosticPanel = (err: any) => {
    if (!err || !isStaffMember) return null;
    const msg = err.message || '';
    const indexUrl = msg.match(/https?:\/\/console\.firebase\.google\.com[^\s]+/)?.[0];
    const errorCode = (err as any).code || 'FIRESTORE_EXCEPTION';

    return (
      <div className="mt-8 p-8 bg-destructive/5 rounded-[2.5rem] border border-destructive/20 space-y-6 animate-fade-in-up text-left max-w-2xl mx-auto">
        <div className="flex items-center gap-4 border-b border-destructive/10 pb-4">
           <LucideTerminal className="w-6 h-6 text-destructive" />
           <h4 className="text-sm font-black uppercase tracking-widest text-destructive">Admin Diagnostic Node</h4>
        </div>
        <div className="space-y-4">
           <div className="flex justify-between items-center bg-background/50 p-4 rounded-xl border border-destructive/10">
              <span className="text-[10px] font-black uppercase tracking-widest opacity-60">Status Code</span>
              <Badge variant="destructive" className="font-mono text-[10px] uppercase">{errorCode}</Badge>
           </div>
           <div className="p-4 bg-background/5 rounded-xl border border-border/10">
              <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-2">Technical Narrative</p>
              <p className="text-xs font-mono text-destructive leading-relaxed whitespace-pre-wrap">{msg}</p>
           </div>
        </div>
        <div className="flex flex-wrap gap-4 pt-2">
           {indexUrl && (
             <Button onClick={() => window.open(indexUrl, '_blank')} className="bg-destructive hover:bg-destructive/90 text-white font-black uppercase text-[10px] tracking-widest rounded-xl h-11 px-6 gap-2">
                <LucideExternalLink className="w-4 h-4" /> Create Index
             </Button>
           )}
           <Button variant="outline" onClick={() => { navigator.clipboard.writeText(msg); toast({ title: "Diagnostics Copied" }); }} className="rounded-xl border-destructive/20 text-destructive h-11 px-6 gap-2 text-[10px] font-black uppercase tracking-widest">
              <LucideCopy className="w-4 h-4" /> Copy Error
           </Button>
        </div>
      </div>
    );
  };

  return (
    <PublicLayoutShell>
      <div className="min-h-screen flex flex-col bg-background relative overflow-hidden">
        
        {/* PHASE 1: ATMOSPHERIC HERO */}
        <section className="relative pt-40 pb-20 px-6 border-b border-border/20 bg-secondary/5">
           <PageBackground config={{ type: 'gradient', showDots: true, overlayOpacity: 0.1 }} />
           <div className="max-w-7xl mx-auto w-full space-y-8 text-center lg:text-left">
              <div className="space-y-6 max-w-4xl animate-fade-in-up">
                 <Badge variant="outline" className="text-primary border-primary/20 bg-primary/5 px-4 py-1.5 font-black tracking-widest text-[10px] uppercase">
                   JOIN OUR MISSION
                 </Badge>
                 <h1 className="text-5xl md:text-8xl font-black tracking-tighter text-gradient leading-[0.85] uppercase font-headline">
                    Architect Your <br /> Future with APN.
                 </h1>
                 <p className="text-lg md:text-xl text-muted-foreground font-medium max-w-2xl leading-relaxed">
                   We are looking for passionate orchestrators, developers, and strategists to build the next generation of business ecosystems.
                 </p>
              </div>
           </div>
        </section>

        {/* PHASE 2: DISCOVERY COMMAND BAR */}
        <nav className="sticky top-20 z-50 bg-background/80 backdrop-blur-2xl border-b border-border/10 py-6 px-6">
           <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-8">
              <div className="relative w-full lg:max-w-md group">
                 <LucideSearch className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/40 group-focus-within:text-primary transition-colors" />
                 <Input 
                   placeholder="Query roles or teams..." 
                   className="pl-14 h-14 rounded-full bg-secondary/10 border-border focus:border-primary/60 transition-all text-sm font-bold shadow-inner"
                   value={searchQuery}
                   onChange={e => setSearchQuery(e.target.value)}
                 />
              </div>

              <div className="flex overflow-x-auto no-scrollbar gap-2 p-1.5 bg-secondary/30 rounded-[2rem] border border-border/40 shrink-0">
                 {WORK_MODES.map(mode => (
                    <button
                      key={mode.id}
                      onClick={() => setActiveMode(mode.id)}
                      className={cn(
                        "px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all gap-2 flex items-center shrink-0 border-2",
                        activeMode === mode.id ? "bg-primary text-white border-primary shadow-xl" : "bg-transparent border-transparent text-muted-foreground hover:bg-secondary/50"
                      )}
                    >
                      {mode.label}
                    </button>
                 ))}
              </div>
           </div>
        </nav>

        {/* PHASE 3: VACANCY REGISTRY */}
        <main className="flex-1 w-full max-w-7xl mx-auto px-6 py-20">
           {loading ? (
             <div className="flex flex-col items-center justify-center py-24 gap-4 opacity-40">
                <LucideLoader2 className="w-12 h-12 animate-spin text-primary" />
                <p className="text-[10px] font-black uppercase tracking-widest">Synchronizing Openings...</p>
             </div>
           ) : error ? (
             <div className="py-24 text-center space-y-8 animate-fade-in-up">
                <div className="w-20 h-20 bg-destructive/10 rounded-[2.5rem] flex items-center justify-center mx-auto border border-destructive/20 shadow-xl">
                  <LucideAlertCircle className="w-10 h-10 text-destructive" />
                </div>
                <div className="space-y-2">
                  <h2 className="text-2xl font-black uppercase tracking-tight">Registry Handshake Failed</h2>
                  <p className="text-muted-foreground font-medium max-w-md mx-auto leading-relaxed">
                    The vacancy discovery mesh could not be established. Please retry the handshake.
                  </p>
                </div>
                {renderDiagnosticPanel(error)}
                <Button 
                  variant="outline" 
                  onClick={() => window.location.reload()} 
                  className="rounded-full px-12 h-14 gap-3 font-black uppercase text-xs tracking-widest border-border shadow-2xl"
                >
                  <LucideRotateCcw className="w-4 h-4" /> Retry Sync
                </Button>
             </div>
           ) : filteredVacancies.length === 0 ? (
             <EmptyState icon={LucideBriefcase} title="No Vacancies Resolved" description="Our team is currently fully optimized. Check back soon for new mission opportunities." />
           ) : (
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredVacancies.map((node, idx) => {
                   const meta = node.metadata || {};
                   return (
                     <motion.div
                       key={node.id}
                       initial={{ opacity: 0, y: 20 }}
                       whileInView={{ opacity: 1, y: 0 }}
                       viewport={{ once: true }}
                       transition={{ delay: idx * 0.1, duration: 0.6 }}
                     >
                       <Card className="border-none glass-card hover:scale-[1.02] transition-all duration-500 group overflow-hidden h-full flex flex-col border-border/40 hover:border-primary/30 shadow-xl relative">
                          <CardContent className="p-8 md:p-10 space-y-8 flex-1 flex flex-col">
                             <div className="flex justify-between items-start">
                                <div className="p-3 rounded-2xl bg-primary/5 border border-primary/10 text-primary group-hover:bg-primary group-hover:text-white transition-all duration-500 shadow-inner">
                                   <LucideZap className="w-6 h-6" />
                                </div>
                                <Badge variant="outline" className="bg-background/50 text-primary border-primary/20 font-mono text-[8px] uppercase tracking-widest">
                                   {node.displayId}
                                </Badge>
                             </div>

                             <div className="space-y-4 flex-1">
                                <div className="space-y-2">
                                   <Link href={`/careers/${node.slug}`}>
                                      <h3 className="text-2xl font-black tracking-tight leading-tight hover:text-primary transition-colors uppercase font-headline">
                                        {node.title}
                                      </h3>
                                   </Link>
                                   <p className="text-[10px] font-black uppercase text-primary tracking-[0.2em] opacity-60">
                                      {meta.team || 'General Operations'}
                                   </p>
                                </div>
                                
                                <p className="text-sm font-medium text-muted-foreground leading-relaxed line-clamp-3">
                                   {meta.shortIntro || node.description}
                                </p>
                             </div>

                             <div className="space-y-4 pt-8 border-t border-border/10">
                                <div className="grid grid-cols-2 gap-4">
                                   <div className="flex items-center gap-2 text-[9px] font-black uppercase text-muted-foreground">
                                      <LucideGlobe className="w-3.5 h-3.5 text-primary/40" />
                                      {meta.workMode || 'REMOTE'}
                                   </div>
                                   <div className="flex items-center gap-2 text-[9px] font-black uppercase text-muted-foreground">
                                      <LucideMapPin className="w-3.5 h-3.5 text-primary/40" />
                                      {meta.location || 'Global Mesh'}
                                   </div>
                                   <div className="flex items-center gap-2 text-[9px] font-black uppercase text-muted-foreground">
                                      <LucideClock className="w-3.5 h-3.5 text-primary/40" />
                                      {meta.employmentType?.replace('_', ' ') || 'FULL TIME'}
                                   </div>
                                </div>

                                <div className="grid grid-cols-1 gap-2 pt-2">
                                  <Link href={`/careers/${node.slug}`} className="block">
                                     <button className="w-full h-11 bg-primary text-white border border-primary transition-all rounded-xl font-black uppercase text-[9px] tracking-widest flex items-center justify-center gap-2 group/btn shadow-lg shadow-primary/10">
                                        View Details <LucideChevronRight className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform" />
                                     </button>
                                  </Link>
                                  <Link href={`/careers/${node.slug}/apply`} className="block">
                                     <button className="w-full h-11 bg-secondary/30 hover:bg-secondary/50 border border-border/50 transition-all rounded-xl font-black uppercase text-[9px] tracking-widest flex items-center justify-center gap-2 group/btn">
                                        Apply Now <LucideArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform opacity-40" />
                                     </button>
                                  </Link>
                                </div>
                             </div>
                          </CardContent>
                       </Card>
                     </motion.div>
                   );
                })}
             </div>
           )}
        </main>

        {/* PHASE 4: TERMINUS HUB */}
        <section className="py-20 bg-secondary/5 border-t border-border/10">
           <div className="max-w-7xl mx-auto px-6 text-center space-y-10 opacity-30 select-none">
              <div className="flex items-center justify-center gap-8">
                 <div className="h-px w-24 bg-foreground" />
                 <LucideShieldCheck className="w-8 h-8 text-primary" />
                 <div className="h-px w-24 bg-foreground" />
              </div>
              <p className="text-[10px] font-black uppercase tracking-[0.5em] text-muted-foreground max-lg mx-auto leading-loose">
                APN-CAREERS-HUB • IDENTITY MESH ENABLED • REGISTRY NODE SECURE
              </p>
           </div>
        </section>
      </div>
      
      <style jsx global>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </PublicLayoutShell>
  );
}
