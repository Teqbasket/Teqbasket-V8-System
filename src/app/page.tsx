'use client';

import { Navbar } from "@/components/shared/navbar";
import { Hero } from "@/components/home/hero";
import { BentoGrid } from "@/components/home/bento-grid";
import { ModernToolsCycle } from "@/components/home/modern-tools-cycle";
import { TechMarquee } from "@/components/home/tech-marquee";
import { ServicesOverview } from "@/components/home/services-overview";
import { SolutionsFlow } from "@/components/home/solutions-flow";
import { AgentFlow } from "@/components/home/agent-flow";
import { ToolchainFlow } from "@/components/home/toolchain-flow";
import { DevelopmentCycle } from "@/components/home/development-cycle";
import { CollaborativeMesh } from "@/components/home/collaborative-mesh";
import { NeuralInfrastructure } from "@/components/home/neural-infrastructure";
import { PlanetaryInfrastructure } from "@/components/home/planetary-infrastructure";
import { MarketplaceHighlight } from "@/components/home/marketplace-highlight";
import { IndustrySolutions } from "@/components/home/industry-solutions";
import { ErpCycle } from "@/components/home/erp-cycle";
import { NewsletterSubscription } from "@/components/home/newsletter-subscription";
import { Footer } from "@/components/shared/footer";
import { ParticleBackground } from "@/components/home/particle-background";

export default function Home() {
  return (
    <div className="min-h-screen">
      <Navbar />
      
      <section className="relative">
        <ParticleBackground />
        <Hero />
      </section>
      
      <main>
        <TechMarquee />
        
        <IndustrySolutions />

        <BentoGrid />

        <ModernToolsCycle />

        <ServicesOverview />
        
        <SolutionsFlow />

        <PlanetaryInfrastructure />

        <NeuralInfrastructure />

        <ErpCycle />

        <CollaborativeMesh />

        <DevelopmentCycle />
        
        <ToolchainFlow />
        
        <AgentFlow />
        
        <MarketplaceHighlight />

        <NewsletterSubscription />
      </main>

      <Footer />
    </div>
  );
}
