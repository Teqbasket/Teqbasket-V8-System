'use client';

import React from 'react';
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
import { ReadyToInnovate } from '@/components/sections/ready-to-innovate';

/**
 * APN Business OS - Home Page Registry
 * Orchestrates the definitive V8 discovery path with optimized section spacing.
 * Recalibrated vertical hierarchy to achieve high-density flow and fill spatial gaps.
 * PHASE 2: Promoted ReadyToInnovate to a high-impact 3D bar near the top.
 */
export default function Home() {
  const { data: services } = useQueryMesh<any>('services', [orderBy('displayOrder', 'asc')]);

  // Unified Identity Mesh Query - Fetching all public leadership to track presence in real-time
  const { data: leadership, loading: loadingLeadership } = useQueryMesh<any>(
    'staff_members',
    [
      where('category', '==', 'leadership'), 
      where('isPublic', '==', true), 
      orderBy('displayOrder', 'asc')
    ]
  );

  const { data: heroData } = useDocMesh<any>('managed_content', 'hero-configuration');

  return (
    <PublicLayoutShell>
      <div className="relative flex flex-col">
        {/* PHASE 1: ORIGIN */}
        <HeroSection data={heroData as any} founders={leadership} loading={loadingLeadership} />
        
        {/* PHASE 2: 3D COMMAND BAR - RELOCATED TO TOP */}
        <div className="-mt-8 md:-mt-12 z-30 relative">
          <ReadyToInnovate />
        </div>

        {/* PHASE 3: TECHNICAL STACK - ADJUSTED SPACING */}
        <div className="mt-8 md:mt-12 z-20 relative">
          <ToolsMarquee />
        </div>

        <div className="space-y-12 md:space-y-16 mt-12 md:mt-16">
          {/* PHASE 4: MISSION MILESTONES */}
          <StatsBar />

          {/* PHASE 5: INNOVATION HUB */}
          <CoreCapabilities />

          {/* PHASE 6: VERTICALS */}
          <div className="pt-2">
            <IndustriesShowcase />
          </div>

          {/* PHASE 7: READINESS MESH */}
          <RequirementsShowcase />

          {/* PHASE 8: STRATEGIC PARTNERS */}
          <div className="-mt-32 md:-mt-48 z-20">
            <PartnerMarquee />
          </div>

          {/* PHASE 9: INVESTMENT MESH */}
          <PricingShowcase />

          {/* PHASE 10: PRODUCTION SHOWCASE */}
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
