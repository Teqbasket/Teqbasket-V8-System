import { Navbar } from "@/components/shared/navbar";
import { Hero } from "@/components/home/hero";
import { BentoGrid } from "@/components/home/bento-grid";
import { TechMarquee } from "@/components/home/tech-marquee";
import { ServicesOverview } from "@/components/home/services-overview";
import { SolutionsFlow } from "@/components/home/solutions-flow";
import { AgentFlow } from "@/components/home/agent-flow";
import { DevelopmentCycle } from "@/components/home/development-cycle";
import { MarketplaceHighlight } from "@/components/home/marketplace-highlight";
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
        
        <BentoGrid />

        <ServicesOverview />
        
        <SolutionsFlow />

        <DevelopmentCycle />
        
        <AgentFlow />
        
        <MarketplaceHighlight />
      </main>

      <Footer />
    </div>
  );
}