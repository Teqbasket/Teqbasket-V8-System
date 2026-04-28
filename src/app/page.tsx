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
        
        <section className="py-24 relative overflow-hidden">
          <div className="max-w-7xl mx-auto px-6 lg:px-12">
            <HolographicCard className="w-full">
              <div className="relative z-10 p-8 lg:p-16 flex flex-col lg:flex-row items-center justify-between gap-12 overflow-hidden">
                {/* Background Glow */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-primary/5 blur-[120px] rounded-full pointer-events-none" />
                
                <div className="max-w-2xl relative z-20">
                  <div className="flex items-center gap-2 text-accent mb-6">
                    <div className="p-2 bg-accent/10 rounded-lg">
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <span className="font-bold uppercase tracking-[0.2em] text-[10px]">Neural Assistant Active</span>
                  </div>
                  
                  <h2 className="text-5xl lg:text-6xl font-editorial mb-6 uppercase leading-tight tracking-tighter">
                    Need a <span className="text-primary">Tailored</span> <br />
                    Strategy?
                  </h2>
                  
                  <p className="text-muted-foreground text-lg mb-10 max-w-lg leading-relaxed">
                    Our AI architects can analyze your business challenges and map out the optimal technology path from our ecosystem.
                  </p>
                  
                  <Link href="/ai-assistant">
                    <Button size="lg" className="bg-primary text-white font-bold hover:bg-accent hover:text-white rounded-2xl px-12 h-16 transition-all shadow-xl shadow-primary/20 group">
                      Try AI Assistant
                      <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </Link>
                </div>

                <div className="relative w-full lg:w-72 aspect-square flex items-center justify-center">
                  <div className="absolute inset-0 border border-white/5 rounded-[3rem] rotate-12 scale-110 opacity-20" />
                  <div className="absolute inset-0 border border-primary/20 rounded-[3rem] -rotate-12 scale-105 opacity-20 animate-pulse" />
                  
                  <div className="relative p-12 bg-background/40 backdrop-blur-xl border border-white/10 rounded-[2.5rem] shadow-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-700">
                    <Sparkles className="w-20 h-20 text-accent animate-pulse" />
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
