import { Navbar } from "@/components/shared/navbar";
import { Hero } from "@/components/home/hero";
import { BentoGrid } from "@/components/home/bento-grid";
import { TechMarquee } from "@/components/home/tech-marquee";
import { PortfolioTeaser } from "@/components/home/portfolio-teaser";
import { MarketplaceHighlight } from "@/components/home/marketplace-highlight";
import { Footer } from "@/components/shared/footer";
import { Button } from "@/components/ui/button";
import { Sparkles, ArrowRight } from "lucide-react";
import Link from "next/link";
import { ParticleBackground } from "@/components/home/particle-background";
import { HolographicCard } from "@/components/home/holographic-card";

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
        
        <section className="py-24 bg-secondary/30 relative overflow-hidden">
          <div className="max-w-7xl mx-auto px-6 lg:px-12">
            <HolographicCard className="w-full">
              <div className="flex flex-col lg:flex-row items-center justify-between gap-12 relative z-10 p-12">
                <div className="max-w-xl">
                  <div className="flex items-center gap-2 text-accent mb-4">
                    <Sparkles className="w-5 h-5" />
                    <span className="font-bold uppercase tracking-widest text-sm">GenAI Pipeline Active</span>
                  </div>
                  <h2 className="text-5xl font-editorial mb-6 uppercase leading-none">Not sure where to <span className="text-primary">start?</span></h2>
                  <p className="text-muted-foreground text-lg mb-8">
                    Describe your business challenges, and our AI will architect the most relevant solution path from our ecosystem.
                  </p>
                  <Link href="/ai-assistant">
                    <Button size="lg" className="bg-primary text-white font-bold hover:bg-primary/80 rounded-full px-10 h-14">
                      Try AI Assistant
                      <ArrowRight className="ml-2 w-5 h-5" />
                    </Button>
                  </Link>
                </div>
                <div className="w-full lg:w-1/3 aspect-square relative flex items-center justify-center">
                  <div className="absolute inset-0 bg-gradient-to-tr from-accent/20 to-transparent animate-pulse rounded-full" />
                  <div className="p-12 bg-background border border-accent/30 rounded-full shadow-2xl shadow-accent/20 z-10">
                    <Sparkles className="w-24 h-24 text-accent" />
                  </div>
                </div>
              </div>
            </HolographicCard>
          </div>
        </section>

        <PortfolioTeaser />
        <MarketplaceHighlight />
      </main>

      <Footer />
    </div>
  );
}
