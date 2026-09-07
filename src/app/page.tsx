'use client';

import React, { useMemo } from 'react';
import { useQueryMesh, useDocMesh } from '@/hooks/use-db-client';
import { orderBy, where } from 'firebase/firestore';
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

/**
 * APN Home Page - Simple Language recalibration
 */
export default function Home() {
  const leadershipConstraints = useMemo(() => [
    where('category', '==', 'leadership'), 
    where('isPublic', '==', true), 
    orderBy('displayOrder', 'asc')
  ], []);

  const { data: leadership, loading: loadingLeadership } = useQueryMesh<any>(
    'staff_members',
    leadershipConstraints
  );

  const { data: heroData } = useDocMesh<any>('managed_content', 'hero-configuration');

  return (
    <PublicLayoutShell>
      <div className="relative flex flex-col">
        {/* PHASE 1: HERO */}
        <HeroSection data={heroData as any} founders={leadership} loading={loadingLeadership} />
        
        <div className="space-y-12 md:space-y-16 mt-8 md:mt-12">
          {/* PHASE 2: STATS */}
          <StatsBar />

          {/* PHASE 3: TOOLS WE USE */}
          <div className="z-20 relative">
            <ToolsMarquee />
          </div>

          {/* PHASE 4: SERVICES */}
          <div className="text-center space-y-4 mb-12 animate-fade-in-up">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/5 rounded-full border border-primary/10 text-[9px] font-black text-primary uppercase tracking-[0.4em]">
              Solutions Center
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tighter uppercase leading-none font-headline text-gradient">
              What we do
            </h2>
          </div>
          <CoreCapabilities />

          {/* PHASE 5: INDUSTRIES */}
          <div className="pt-2">
            <div className="text-center space-y-4 mb-12 animate-fade-in-up">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/5 rounded-full border border-primary/10 text-[9px] font-black text-primary uppercase tracking-[0.5em]">
                Industries we work with
              </div>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tighter text-foreground uppercase leading-tight max-w-4xl mx-auto font-headline text-gradient">
                POWERING GROWTH FOR BUSINESSES.
              </h2>
            </div>
            <IndustriesShowcase />
          </div>

          {/* PHASE 6: PROJECT SETUP */}
          <div className="text-center space-y-2 mb-10 animate-fade-in-up">
            <h2 className="text-3xl md:text-5xl font-black tracking-tighter text-foreground uppercase leading-none font-headline text-gradient">
              Getting Started
            </h2>
            <p className="text-[9px] md:text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground opacity-80">
              COMPLETE THESE <span className="text-primary font-black">9 STEPS</span> TO START YOUR PROJECT.
            </p>
          </div>
          <RequirementsShowcase />

          {/* PHASE 7: PARTNERS */}
          <div className="-mt-32 md:-mt-48 z-20">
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
