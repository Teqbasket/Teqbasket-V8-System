'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { 
  Cpu, 
  ArrowRight, 
  Layers, 
  Loader2, 
  ShieldCheck,
  AlertCircle,
  Terminal,
  ExternalLink,
  Copy,
  RotateCcw,
  RefreshCcw,
  Info
} from 'lucide-react';
import { useQueryMesh, useDocMesh } from '@/hooks/use-db-client';
import { where, orderBy } from 'firebase/firestore';
import { GlassCard } from '@/components/shared/glass';
import { PublicLayoutShell } from '@/components/layouts/public-layout-shell';
import type { ManagedContentNode } from '@/types/domain';
import { Badge } from '@/components/ui/badge';
import { usePermissions } from '@/hooks/use-permissions';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/shared/empty-state';
import { PageBackground } from '@/components/shared/page-background';
import { normalizeStorageUrl } from '@/lib/media-utils';

/**
 * APN Systems Registry - Public Discovery Page - STABILIZED v1.6
 * 
 * Forensicially synchronized ERP, CRM, LMS, and custom management nodes.
 * FIXED: Injected missing motion import from framer-motion to resolve ReferenceError.
 * HARDENED: Decoupled sorting from Firestore query to ensure all nodes appear even if displayOrder is missing.
 */
export default function SystemsDirectory() {
  const { profile, isLoaded: permissionsLoaded } = usePermissions();
  const { toast } = useToast();
  const isStaffMember = permissionsLoaded && profile?.roles?.some((r: string) => r !== 'CLIENT');

  // --- REGISTRY HANDSHAKE MESH ---
  // STABILIZATION: Using a more relaxed query for the public mesh to ensure high visibility.
  // We filter by category and status, but sort client-side to prevent missing field exclusions.
  const systemConstraints = useMemo(() => [
    where('category', '==', 'SYSTEM'),
    where('status', '==', 'published'),
    where('isDeleted', '==', false)
  ], []);

  const { data: rawSystems, loading, error } = useQueryMesh<ManagedContentNode>(
    'managed_content',
    systemConstraints,
    100
  );

  const { data: config } = useDocMesh<any>('managed_content', 'systems-configuration');

  // CLIENT-SIDE STABILIZATION: Sort the nodes locally to ensure resilient display
  const systems = useMemo(() => {
    return [...rawSystems].sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
  }, [rawSystems]);

  const renderDiagnosticPanel = (err: any) => {
    if (!err || !isStaffMember) return null;
    
    const msg = err.message || '';
    const indexUrl = msg.match(/https?:\/\/console\.firebase\.google\.com[^\s]+/)?.[0];
    const errorCode = (err as any).code || 'FIRESTORE_EXCEPTION';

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
              <p className="text-xs font-mono text-destructive leading-relaxed whitespace-pre-wrap">{msg}</p>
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
              navigator.clipboard.writeText(msg);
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

  return (
    <PublicLayoutShell>
      <main className="min-h-screen bg-background relative overflow-hidden">
        <PageBackground config={config?.backgroundConfig} />

        <div className="pt-48 pb-32 px-6 max-w-7xl mx-auto space-y-32 relative z-10">
          <section className="text-center space-y-10 animate-fade-in-up">
            <div className="inline-flex items-center rounded-full border border-primary/20 bg-primary/5 px-6 py-2 text-[10px] font-black uppercase tracking-[0.3em] text-primary backdrop-blur-md">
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
            <div className="flex flex-col items-center justify-center py-32 space-y-4">
              <Loader2 className="w-12 h-12 text-primary animate-spin" />
              <p className="text-[10px] font-black uppercase tracking-widest opacity-40">Syncing Registry Nodes...</p>
            </div>
          ) : error ? (
            <div className="py-12 text-center space-y-6">
              <AlertCircle className="w-12 h-12 text-destructive mx-auto" />
              <div className="space-y-2">
                <p className="text-sm font-black uppercase tracking-widest text-destructive">Registry Synchronization Failure</p>
                <p className="text-xs font-medium text-muted-foreground">The technical discover mesh for systems could not be established.</p>
              </div>
              {renderDiagnosticPanel(error)}
              <Button 
                variant="outline" 
                className="mt-6 rounded-2xl h-12 px-10 gap-2 font-black uppercase text-xs border-destructive/20 text-destructive shadow-xl"
                onClick={() => window.location.reload()}
              >
                <RotateCcw className="w-4 h-4" /> Retry Handshake
              </Button>
            </div>
          ) : systems.length === 0 ? (
            <div className="space-y-10 flex flex-col items-center">
              <EmptyState 
                icon={Layers} 
                title="Systems Mesh Quiescent" 
                description="No technical system nodes have been clinically stabilized in the current registry cycle. Ensure nodes are marked as PUBLISHED in the admin portal." 
              />
              <Button 
                variant="ghost" 
                onClick={() => window.location.reload()}
                className="gap-2 text-[10px] font-black uppercase tracking-widest opacity-40 hover:opacity-100 transition-opacity"
              >
                <RefreshCcw className="w-4 h-4" /> Manual Re-Sync
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
              {systems.map((system, idx) => {
                const displayImage = normalizeStorageUrl(system.image);
                
                return (
                  <motion.div
                    key={system.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    viewport={{ once: true }}
                    className="h-full"
                  >
                    <Link href={`/systems/${system.slug}`} className="block h-full group">
                      <GlassCard className="h-full flex flex-col border-primary/5 hover:border-primary/20 hover:-translate-y-2 transition-all duration-500 shadow-2xl bg-card/60 backdrop-blur-3xl">
                        <div className="relative h-48 mb-10 rounded-2xl overflow-hidden bg-secondary/10 border border-border/30 shadow-inner">
                          {displayImage ? (
                            <Image 
                              src={displayImage} 
                              alt={system.title} 
                              fill 
                              className="object-cover grayscale group-hover:grayscale-0 transition-all duration-700 group-hover:scale-110" 
                              unoptimized
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center opacity-20">
                              <Cpu className="w-12 h-12" />
                            </div>
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent pointer-events-none" />
                          <div className="absolute bottom-4 left-6 z-20">
                            <Badge variant="outline" className="bg-background/80 backdrop-blur-md border-border/50 text-primary font-mono text-[8px] uppercase tracking-widest">
                               {system.displayId || `SYS-${idx.toString().padStart(3, '0')}`}
                            </Badge>
                          </div>
                        </div>

                        <h3 className="text-3xl font-black mb-4 tracking-tighter leading-tight group-hover:text-primary transition-colors font-headline uppercase">
                          {system.title}
                        </h3>
                        
                        <p className="text-muted-foreground text-sm font-medium leading-relaxed mb-10 line-clamp-3 flex-1">
                          {system.description}
                        </p>

                        <div className="pt-8 border-t border-border/10 flex items-center justify-between">
                          <div className="text-[10px] font-black uppercase tracking-widest text-primary group-hover:gap-4 transition-all flex items-center gap-2">
                            Initialize Interface <ArrowRight className="w-3.5 h-3.5" />
                          </div>
                          <ShieldCheck className="w-5 h-5 transition-all duration-500 text-primary/10 group-hover:text-primary" />
                        </div>
                      </GlassCard>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>

        <div className="py-24 text-center opacity-30 select-none border-t border-border/10">
           <ShieldCheck className="w-6 h-6 text-primary mx-auto mb-4" />
           <p className="text-[9px] font-black uppercase tracking-[0.6em] text-foreground">APN-SYSTEMS-STABILIZED • REAL-TIME REGISTRY SYNCHRONIZED</p>
        </div>
      </main>
    </PublicLayoutShell>
  );
}
