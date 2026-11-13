'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { 
  Lightbulb, 
  Loader2, 
  ShieldCheck,
  ArrowRight,
  ChevronRight,
  Zap,
  Target,
  Rocket,
  AlertCircle,
  Terminal,
  ExternalLink,
  Copy
} from 'lucide-react';
import { useQueryMesh } from '@/hooks/use-db-client';
import { where, orderBy } from 'firebase/firestore';
import { GlassCard, GlassButton } from '@/components/shared/glass';
import { PublicLayoutShell } from '@/components/layouts/public-layout-shell';
import { usePermissions } from '@/hooks/use-permissions';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { ManagedContentNode } from '@/types/domain';

/**
 * APN Solutions Directory - Public Discovery Page
 * Forensicially synchronized strategic enterprise solutions.
 * Hardened with diagnostic reporting for Administrators.
 */
export default function SolutionsDirectory() {
  const { profile, isLoaded: permissionsLoaded } = usePermissions();
  const { toast } = useToast();
  const isStaffMember = permissionsLoaded && profile?.roles?.some((r: string) => r !== 'CLIENT');

  const solutionConstraints = useMemo(() => [
    where('category', '==', 'SOLUTION'),
    where('isDeleted', '==', false),
    where('status', '==', 'published'),
    orderBy('displayOrder', 'asc')
  ], []);

  const { data: solutions, loading, error } = useQueryMesh<ManagedContentNode>(
    'managed_content',
    solutionConstraints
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
        <div className="p-4 bg-background/50 rounded-xl border border-destructive/10">
           <p className="text-xs font-mono text-destructive leading-relaxed whitespace-pre-wrap">{msg}</p>
        </div>
        <div className="flex gap-4">
           {indexUrl && <Button onClick={() => window.open(indexUrl, '_blank')} className="bg-destructive text-white text-[10px] uppercase font-black tracking-widest rounded-xl h-11 px-6">Create Index</Button>}
           <Button variant="outline" onClick={() => { navigator.clipboard.writeText(msg); toast({ title: "Copied" }); }} className="rounded-xl border-destructive/20 text-destructive h-11 px-6 text-[10px] font-black uppercase">Copy Error</Button>
        </div>
      </div>
    );
  };

  return (
    <PublicLayoutShell>
      <main className="pt-48 pb-32 px-6 max-w-7xl mx-auto space-y-32">
        <section className="text-center space-y-10 animate-fade-in-up">
          <div className="inline-flex items-center rounded-full border border-primary/20 bg-primary/5 px-6 py-2 text-[10px] font-black uppercase tracking-[0.3em] text-primary">
            Planetary Enterprise Infrastructure
          </div>
          <h1 className="text-6xl md:text-8xl font-black tracking-tighter text-gradient leading-[0.85] font-headline uppercase">
            Unified Business<br/>OS Ecosystem.
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto font-medium leading-relaxed">
            Forensicially synchronized ERP, CRM, LMS, and custom management nodes architected for zero-latency operational scale.
          </p>
        </section>

        {loading ? (
          <div className="flex items-center justify-center py-32">
            <Loader2 className="w-12 h-12 text-primary animate-spin" />
          </div>
        ) : error ? (
          <div className="py-12 text-center space-y-6">
            <AlertCircle className="w-12 h-12 text-destructive mx-auto" />
            <p className="text-sm font-black uppercase tracking-widest text-destructive">Registry Synchronization Failure</p>
            {renderDiagnosticPanel(error)}
          </div>
        ) : solutions.length === 0 ? (
          <div className="py-32 text-center border-2 border-dashed border-border/30 rounded-[3rem] space-y-4">
             <Layers className="w-16 h-16 text-muted-foreground/20 mx-auto" />
             <p className="text-xs font-black uppercase tracking-widest text-muted-foreground">Solutions Mesh Quiescent</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {solutions.map((solution) => (
              <Link key={solution.id} href={`/solutions/${solution.slug}`}>
                <GlassCard className="group p-10 h-full flex flex-col border-primary/5 hover:border-primary/20 hover:-translate-y-2 transition-all duration-500 shadow-2xl">
                  <div className="w-16 h-16 rounded-[1.2rem] bg-primary/5 flex items-center justify-center mb-10 group-hover:scale-110 group-hover:bg-primary transition-all duration-500 shadow-inner border border-primary/10">
                    <Lightbulb className="w-8 h-8 text-primary group-hover:text-white transition-colors" />
                  </div>
                  <h3 className="text-3xl font-black mb-4 tracking-tighter leading-tight group-hover:text-primary transition-colors font-headline uppercase">
                    {solution.title}
                  </h3>
                  <p className="text-muted-foreground text-sm font-medium leading-relaxed mb-10 line-clamp-4 flex-1">
                    {solution.description}
                  </p>
                  <div className="pt-8 border-t border-border/10 flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-widest text-primary group-hover:gap-4 transition-all flex items-center gap-2">
                      Initialize Node <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                    <ShieldCheck className="w-5 h-5 transition-all duration-500 text-primary/10 group-hover:text-primary" />
                  </div>
                </GlassCard>
              </Link>
            ))}
          </div>
        )}

        <section className="pt-24 border-t border-border/20">
           <GlassCard className="p-16 text-center space-y-10 bg-primary/5 border-primary/10 shadow-3xl">
              <div className="space-y-4">
                 <h2 className="text-4xl md:text-6xl font-black tracking-tighter uppercase font-headline">Bespoke Protocol?</h2>
                 <p className="text-lg font-medium text-muted-foreground max-w-2xl mx-auto">
                    If our standard registry nodes do not satisfy your specific operational complexity, our elite orchestrators are ready to engineer a custom mission path.
                 </p>
              </div>
              <div className="flex justify-center">
                 <Link href="/bookings/new">
                    <GlassButton className="px-12 h-16 bg-primary text-primary-foreground border-primary font-black uppercase text-xs tracking-widest shadow-2xl">
                       Request Custom Architecture
                       <ChevronRight className="w-4 h-4 ml-4" />
                    </GlassButton>
                 </Link>
              </div>
           </GlassCard>
        </section>
      </main>
    </PublicLayoutShell>
  );
}
