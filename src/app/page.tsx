'use client';

import React from 'react';
import { useQueryMesh, useDocMesh } from '@/hooks/use-db-client';
import { orderBy, where } from 'firebase/firestore';
import { PublicLayoutShell } from '@/components/layouts/public-layout-shell';
import { HeroSection } from '@/components/sections/hero';
import { CoreCapabilities } from '@/components/sections/core-capabilities';
import { FoundersSection } from '@/components/sections/founders';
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
 * Orchestrates the definitive V8 discovery path.
 */
export default function Home() {
  const { data: services } = useQueryMesh<any>('services', [orderBy('displayOrder', 'asc')]);

  const { data: leadership, loading: loadingLeadership } = useQueryMesh<any>(
    'staff_members',
    [where('category', '==', 'leadership'), where('isPublic', '==', true), where('status', '==', 'active'), orderBy('displayOrder', 'asc')]
  );

  const { data: heroData } = useDocMesh<any>('managed_content', 'hero-configuration');
  const { data: assistantData } = useDocMesh<any>('managed_content', 'assistant-configuration');

  return (
    <PublicLayoutShell>
      <div className="relative">
        {/* PHASE 1: ORIGIN */}
        <HeroSection data={heroData as any} />
        
        {/* PHASE 2: IDENTITY MESH (Founders) */}
        <FoundersSection founders={leadership} loading={loadingLeadership} />

        {/* PHASE 3: TECHNICAL STACK */}
        <ToolsMarquee />
        
        {/* PHASE 4: MISSION MILESTONES (Stats) */}
        <StatsBar />

        {/* PHASE 5: INNOVATION HUB (Capabilities) */}
        <CoreCapabilities />

        {/* PHASE 6: VERTICALS (Industries) */}
        <IndustriesShowcase />

        {/* PHASE 7: READINESS MESH (What We Need) */}
        <RequirementsShowcase />

        {/* PHASE 8: STRATEGIC PARTNERS */}
        <PartnerMarquee />

        {/* PHASE 9: INVESTMENT MESH (Packages) */}
        <PricingShowcase />

        {/* PHASE 10: INTELLIGENCE (Assistant) */}
        <AssistantOrbit config={assistantData as any} services={services} />

        {/* PHASE 11: PRODUCTION SHOWCASE (Projects) */}
        <ProjectsShowcase />
      </div>

      <ReadyToInnovate />
    </PublicLayoutShell>
  );
}
