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
import { AssistantOrbit } from '@/components/sections/assistant-orbit';
import { PricingMode } from '@/types/domain';
import { ProjectsShowcase } from '@/components/sections/projects-showcase';
import { ReadyToInnovate } from '@/components/sections/ready-to-innovate';

/**
 * APN Business OS - Home Page Registry
 * Orchestrates the definitive V8 discovery path with optimized section spacing.
 * Recalibrated vertical hierarchy to achieve high-density flow and fill spatial gaps.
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
  const { data: assistantData } = useDocMesh<any>('managed_content', 'assistant-configuration');

  return (
    <PublicLayoutShell>
      <div className="relative flex flex-col">
        {/* PHASE 1: ORIGIN */}
        <HeroSection data={heroData as any} founders={leadership} loading={loadingLeadership} />
        
        {/* PHASE 2: TECHNICAL STACK - PULLED UP TO FILL SPACE */}
        <div className="-mt-4 md:-mt-6 z-20 relative">
          <ToolsMarquee />
        </div>

        <div className="space-y-12 md:space-y-16 mt-12 md:mt-16">
          {/* PHASE 3: MISSION MILESTONES */}
          <StatsBar />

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

          {/* PHASE 9: INTELLIGENCE */}
          <AssistantOrbit config={assistantData as any} services={services} />

          {/* PHASE 10: PRODUCTION SHOWCASE - PULLED UP TO FILL VACANT SPACE */}
          <div className="-mt-12 md:-mt-20">
            <ProjectsShowcase />
          </div>

          {/* TERMINUS PHASE - ADJUSTED VERTICAL POSITIONING */}
          <div className="mt-4 md:mt-8">
            <ReadyToInnovate />
          </div>

          {/* FINAL BOTTOM SPACING */}
          <div className="pb-4" />
        </div>
      </div>
    </PublicLayoutShell>
  );
}
