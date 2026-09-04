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
 * APN Business OS - Home Page Registry
 * Orchestrates the definitive V8 discovery path with optimized section spacing.
 * Recalibrated vertical hierarchy: Hero -> Stats -> Tools -> Innovation.
 */
export default function Home() {
  // Unified Identity Mesh Query - Fetching all public leadership to track presence in real-time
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
        {/* PHASE 1: ORIGIN */}
        <HeroSection data={heroData as any} founders={leadership} loading={loadingLeadership} />
        
        <div className="space-y-12 md:space-y-16 mt-8 md:mt-12">
          {/* PHASE 2: MISSION MILESTONES */}
          <StatsBar />

          {/* PHASE 3: TECHNICAL STACK - ALIGNED TO IMAGE REFERENCE */}
          <div className="z-20 relative">
            <ToolsMarquee />
          </div>

          {/* PHASE 4: INNOVATION HUB */}
          <CoreCapabilities />

          {/* PHASE 5: VERTICALS */}
          <div className="pt-2">
            <IndustriesShowcase />
          </div>

          {/* PHASE 6: READINESS MESH */}
          <RequirementsShowcase />

          {/* PHASE 7: STRATEGIC PARTNERS */}
          <div className="-mt-32 md:-mt-48 z-20">
            <PartnerMarquee />
          </div>

          {/* PHASE 8: INVESTMENT MESH */}
          <PricingShowcase />

          {/* PHASE 9: PRODUCTION SHOWCASE */}
          <div className="-mt-12 md:-mt-20">
            <ProjectsShowcase />
          </div>

          {/* FINAL BOTTOM SPACING */}
          <div className="pb-16" />
        </div>
      </div>
    </PublicLayoutShell>
  );
}
