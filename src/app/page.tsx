'use client';

import React, { useMemo } from 'react';
import { useQueryMesh, useDocMesh } from '@/hooks/use-db-client';
import { orderBy, where } from 'firebase/firestore';
import { PublicLayoutShell } from '@/components/layouts/public-layout-shell';
import { HeroSection } from '@/components/sections/hero';
import { CoreCapabilities } from '@/components/sections/core-capabilities';
import { FoundersSection } from '@/components/sections/founders';
import { StatsBar } from '@/components/sections/stats-bar';
import { ToolsMarquee } from '@/components/sections/tools-marquee';
import { SystemsShowcase } from '@/components/sections/systems-showcase';
import { IndustriesShowcase } from '@/components/sections/industries-showcase';
import { RequirementsShowcase } from '@/components/sections/requirements-showcase';
import { PartnerMarquee } from '@/components/sections/partner-marquee';
import { PricingShowcase } from '@/components/sections/pricing-showcase';
import { AssistantOrbit } from '@/components/sections/assistant-orbit';
import { ProjectsShowcase } from '@/components/sections/projects-showcase';
import { ReadyToInnovate } from '@/components/sections/ready-to-innovate';
import { Loader2 } from 'lucide-react';
import type { Project, ManagedContentNode } from '@/types/domain';

export default function Home() {
  const { data: systems, loading: loadingSystems } = useQueryMesh<ManagedContentNode>(
    'managed_content',
    [where('category', '==', 'SYSTEM'), where('status', '==', 'published'), orderBy('displayOrder', 'asc')]
  );

  const { data: services, loading: loadingServices } = useQueryMesh<any>('services', [orderBy('displayOrder', 'asc')]);

  const { data: techStack } = useQueryMesh<ManagedContentNode>(
    'managed_content',
    [where('category', '==', 'TECHNOLOGY'), where('status', '==', 'published'), where('isPublic', '==', true), orderBy('displayOrder', 'asc')]
  );

  const { data: leadership, loading: loadingLeadership } = useQueryMesh<any>(
    'staff_members',
    [where('category', '==', 'leadership'), where('isPublic', '==', true), where('status', '==', 'active'), orderBy('displayOrder', 'asc')]
  );

  const { data: packages, loading: loadingPackages } = useQueryMesh<any>('packages', [where('status', '==', 'published'), orderBy('displayOrder', 'asc')]);

  const { data: heroData } = useDocMesh<any>('managed_content', 'hero-configuration');
  const { data: assistantData } = useDocMesh<any>('managed_content', 'assistant-configuration');

  return (
    <PublicLayoutShell>
      <div className="relative">
        <HeroSection data={heroData as any} />
        
        {/* --- IDENTITY MESH --- */}
        <FoundersSection founders={leadership} loading={loadingLeadership} />

        {/* --- TECHNICAL & TELEMETRY MESH --- */}
        <ToolsMarquee />
        
        {/* --- MISSION-CRITICAL MILESTONES --- */}
        <StatsBar />

        {/* --- INNOVATION HUB --- */}
        <CoreCapabilities />

        {/* --- INDUSTRIES WE EMPOWER --- */}
        <IndustriesShowcase />

        {/* --- READINESS MESH --- */}
        <RequirementsShowcase />

        {/* --- STRATEGIC PARTNER MESH --- */}
        <PartnerMarquee />

        {/* --- PRICING & INVESTMENT MESH --- */}
        <PricingShowcase />

        {/* --- INTELLIGENCE MESH --- */}
        <AssistantOrbit config={assistantData as any} services={services} />

        {/* --- FEATURED PROJECTS MESH --- */}
        <ProjectsShowcase />
      </div>

      <ReadyToInnovate />
    </PublicLayoutShell>
  );
}
