'use client';

import React, { useMemo } from 'react';
import { useDocMesh } from '@/hooks/use-db-client';
import { PublicLayoutShell } from '@/components/layouts/public-layout-shell';
import { HeroSection } from '@/components/sections/hero';
import { CoreCapabilities } from '@/components/sections/core-capabilities';
import { StatsBar } from '@/components/sections/stats-bar';
import { ToolsMarquee } from '@/components/sections/tools-marquee';
import { ToolsSection } from '@/components/sections/tools-section';
import { IndustriesShowcase } from '@/components/sections/industries-showcase';
import { RequirementsShowcase } from '@/components/sections/requirements-showcase';
import { PartnerMarquee } from '@/components/sections/partner-marquee';
import { PricingShowcase } from '@/components/sections/pricing-showcase';
import { ProjectsShowcase } from '@/components/sections/projects-showcase';
import { ClientsOrbitSection } from '@/components/sections/clients-orbit-section';
import { BlockRegistryMesh } from '@/components/cms/block-registry-mesh';
import { BlogShowcase } from '@/components/sections/blog-showcase';

/**
 * APN Home Page - High-Fidelity Entry Node
 * Orchestrates technical discovery sections in a unified production mesh.
 * RECALIBRATED: Injected "Insights & Updates" section following Featured Projects.
 */
export default function Home() {
  const { data: heroData } = useDocMesh<any>('managed_content', 'hero-configuration');

  return (
    <PublicLayoutShell>
      <div className="relative flex flex-col">
        {/* PHASE 1: HERO */}
        <HeroSection data={heroData as any} />
        
        <div className="space-y-12 md:space-y-16 mt-8 md:mt-12">
          {/* PHASE 2: STATS */}
          <StatsBar />

          {/* PHASE 3: SERVICES (Our Solutions) */}
          <CoreCapabilities />

          {/* PHASE 4: TOOLS WE USE */}
          <ToolsSection />

          {/* DYNAMIC REGISTRY PROJECTION: HOME MESH */}
          <BlockRegistryMesh page="HOME" className="py-4" />

          {/* PHASE 5: INDUSTRIES */}
          <div className="pt-2">
            <div className="max-w-7xl mx-auto px-6 mb-8">
              <IndustriesShowcase />
            </div>
          </div>

          {/* PHASE 6: PROJECT SETUP (WHAT WE NEED TO GET STARTED) */}
          <RequirementsShowcase />

          {/* PHASE 7: PARTNERS */}
          <div className="-mt-16 md:-mt-24 z-20">
            <PartnerMarquee />
          </div>

          {/* PHASE 8: PRICING */}
          <PricingShowcase />

          {/* PHASE 9: OUR CLIENTS (DYNAMIC ORBIT MESH) */}
          <div className="-mt-12 md:-mt-20">
            <ClientsOrbitSection />
          </div>

          {/* PHASE 10: OUR WORK */}
          <div className="-mt-12 md:-mt-20">
            <ProjectsShowcase />
          </div>

          {/* PHASE 11: BLOG INSIGHTS */}
          <BlogShowcase />

          <div className="pb-16" />
        </div>
      </div>
    </PublicLayoutShell>
  );
}
