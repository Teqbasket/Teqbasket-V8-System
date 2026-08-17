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
import { ProjectsShowcase } from '@/components/sections/projects-showcase';
import { ReadyToInnovate } from '@/components/sections/ready-to-innovate';

/**
 * APN Business OS - Home Page Registry
 * Orchestrates the definitive V8 discovery path with optimized section spacing.
 */
export default function Home() {
  const { data: services } = useQueryMesh<any>('services', [orderBy('displayOrder', 'asc')]);

  const { data: leadership, loading: loadingLeadership } = useQueryMesh<any>(
    'staff_members',
    [
      where('category', '==', 'leadership'), 
      where('isPublic', '==', true), 
      where('status', '==', 'active'), 
      orderBy('displayOrder', 'asc')
    ]
  );

  const { data: heroData } = useDocMesh<any>('managed_content', 'hero-configuration');
  const { data: assistantData } = useDocMesh<any>('managed_content', 'assistant-configuration');

  return (
    <PublicLayoutShell>
      <div className="relative flex flex-col space-y-24 md:space-y-32">
        {/* PHASE 1: ORIGIN */}
        <HeroSection data={heroData as any} founders={leadership} loading={loadingLeadership} />
        
        <div className="space-y-24 md:space-y-32">
          {/* PHASE 2: TECHNICAL STACK */}
          <ToolsMarquee />
          
          {/* PHASE 3: MISSION MILESTONES */}
          <StatsBar />

          {/* PHASE 4: INNOVATION HUB */}
          <CoreCapabilities />

          {/* PHASE 5: VERTICALS */}
          <IndustriesShowcase />

          {/* PHASE 6: READINESS MESH */}
          <RequirementsShowcase />

          {/* PHASE 7: STRATEGIC PARTNERS */}
          <PartnerMarquee />

          {/* PHASE 8: INVESTMENT MESH */}
          <PricingShowcase />

          {/* PHASE 9: INTELLIGENCE */}
          <AssistantOrbit config={assistantData as any} services={services} />

          {/* PHASE 10: PRODUCTION SHOWCASE */}
          <ProjectsShowcase />
        </div>

        {/* TERMINUS PHASE */}
        <div className="pb-24">
          <ReadyToInnovate />
        </div>
      </div>
    </PublicLayoutShell>
  );
}
