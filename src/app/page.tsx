'use client';

import React, { useMemo } from 'react';
import { useQueryMesh, useDocMesh } from '@/hooks/use-db-client';
import { where } from 'firebase/firestore';
import { PublicLayoutShell } from '@/components/layouts/public-layout-shell';
import { HeroSection } from '@/components/sections/hero';
import { CoreCapabilities } from '@/components/sections/core-capabilities';
import { StatsBar } from '@/components/sections/stats-bar';
import { ToolsMarquee } from '@/components/sections/tools-marquee';
import { IndustriesShowcase } from '@/components/sections/industries-showcase';
import { RequirementsShowcase } from '@/components/sections/requirements-showcase';
import { PartnerMarquee } from '@/components/sections/partner-marquee';
import { PricingShowcase } from '@/components/sections/pricing-showcase';
import { ProjectsShowcase } from '@/components/sections/projects-showcase';
import { BlockRegistryMesh } from '@/components/cms/block-registry-mesh';
import { AlertCircle, Terminal, RefreshCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { usePermissions } from '@/hooks/use-permissions';

/**
 * APN Home Page - High-Fidelity Entry Node
 * Orchestrates technical discovery sections in a unified production mesh.
 */
export default function Home() {
  const { profile, isLoaded: permissionsLoaded } = usePermissions();
  const isStaffMember = permissionsLoaded && profile?.roles?.some((r: string) => r !== 'CLIENT');

  // RESILIENT QUERY: Remove orderBy to bypass index dependencies and missing field filtering
  const leadershipConstraints = useMemo(() => [
    where('category', '==', 'leadership'), 
    where('isPublic', '==', true), 
    where('isDeleted', '==', false)
  ], []);

  const { data: rawLeadership, loading: loadingLeadership, error: queryError } = useQueryMesh<any>(
    'staff_members',
    leadershipConstraints
  );

  // Client-side sort for absolute stability
  const leadership = useMemo(() => {
    return [...rawLeadership].sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
  }, [rawLeadership]);

  const { data: heroData } = useDocMesh<any>('managed_content', 'hero-configuration');

  const renderDiagnosticPanel = (error: any) => {
    if (!error || !isStaffMember) return null;
    const msg = error.message || '';
    const indexUrl = msg.match(/https?:\/\/console\.firebase\.google\.com[^\s]+/)?.[0];

    return (
      <div className="max-w-7xl mx-auto px-6 pt-10">
        <div className="p-8 bg-destructive/5 rounded-[2.5rem] border border-destructive/20 space-y-6 animate-fade-in-up text-left">
          <div className="flex items-center gap-4 border-b border-destructive/10 pb-4">
             <Terminal className="w-6 h-6 text-destructive" />
             <h4 className="text-sm font-black uppercase tracking-widest text-destructive">Admin Diagnostic Node (Leadership Mesh)</h4>
          </div>
          <div className="p-4 bg-background/5 rounded-xl border border-border/50">
             <p className="text-xs font-mono text-destructive leading-relaxed whitespace-pre-wrap">{msg}</p>
          </div>
          <div className="flex flex-wrap gap-4">
             {indexUrl && <Button onClick={() => window.open(indexUrl, '_blank')} className="bg-destructive text-white text-[10px] font-black uppercase rounded-xl h-11 px-6">Create Required Index</Button>}
             <Button variant="outline" className="rounded-xl border-destructive/20 text-destructive h-11 px-10 gap-2 font-black uppercase text-xs" onClick={() => window.location.reload()}>
                <RefreshCcw className="w-4 h-4" /> Retry Handshake
             </Button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <PublicLayoutShell>
      <div className="relative flex flex-col">
        {/* PHASE 1: HERO */}
        <HeroSection data={heroData as any} founders={leadership} loading={loadingLeadership} />
        
        {/* DIAGNOSTIC PORTAL (STAFF ONLY) */}
        {renderDiagnosticPanel(queryError)}

        <div className="space-y-12 md:space-y-16 mt-8 md:mt-12">
          {/* PHASE 2: STATS */}
          <StatsBar />

          {/* PHASE 3: TOOLS WE USE */}
          <div className="z-20 relative">
            <ToolsMarquee />
          </div>

          {/* PHASE 4: SERVICES */}
          <CoreCapabilities />

          {/* DYNAMIC REGISTRY PROJECTION: HOME MESH */}
          <BlockRegistryMesh page="HOME" className="py-4" />

          {/* PHASE 5: INDUSTRIES */}
          <div className="pt-2">
            <div className="max-w-7xl mx-auto px-6 mb-8">
              <IndustriesShowcase />
            </div>
          </div>

          {/* PHASE 6: PROJECT SETUP */}
          <RequirementsShowcase />

          {/* PHASE 7: PARTNERS */}
          <div className="-mt-16 md:-mt-24 z-20">
            <PartnerMarquee />
          </div>

          {/* PHASE 8: PRICING */}
          <PricingShowcase />

          {/* PHASE 9: OUR WORK */}
          <div className="-mt-12 md:-mt-20">
            <ProjectsShowcase />
          </div>

          <div className="pb-16" />
        </div>
      </div>
    </PublicLayoutShell>
  );
}
