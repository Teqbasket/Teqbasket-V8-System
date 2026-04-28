import { Navbar } from "@/components/shared/navbar";
import { Hero } from "@/components/home/hero";
import { ServicesOverview } from "@/components/home/services-overview";
import { PortfolioTeaser } from "@/components/home/portfolio-teaser";
import { MarketplaceHighlight } from "@/components/home/marketplace-highlight";
import { Footer } from "@/components/shared/footer";
import { Button } from "@/components/ui/button";
import { Sparkles, ArrowRight } from "lucide-react";
import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <Hero />
      
      <main>
        <ServicesOverview />
        
        <section className="py-24 bg-secondary/30 relative overflow-hidden">
          <div className="max-w-7xl mx-auto px-6 lg:px-12">
            <div className="glass-morphism p-12 rounded-3xl flex flex-col lg:flex-row items-center justify-between gap-12 relative z-10">
              <div className="max-w-xl">
                <div className="flex items-center gap-2 text-accent mb-4">
                  <Sparkles className="w-5 h-5" />
                  <span className="font-semibold uppercase tracking-widest text-sm">GenAI Integration</span>
                </div>
                <h2 className="text-4xl font-bold mb-4">Not sure where to start?</h2>
                <p className="text-muted-foreground text-lg mb-8">
                  Our AI-powered assistant can help you find the perfect service or browse relevant past projects based on your specific business challenges.
                </p>
                <Link href="/ai-assistant">
                  <Button size="lg" className="bg-accent text-accent-foreground font-bold hover:bg-accent/80 rounded-full px-8">
                    Try AI Assistant
                    <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                </Link>
              </div>
              <div className="w-full lg:w-1/3 aspect-square relative bg-accent/10 rounded-2xl flex items-center justify-center">
                <div className="absolute inset-0 bg-gradient-to-tr from-accent/20 to-transparent animate-pulse" />
                <div className="p-8 bg-background border border-accent/30 rounded-full shadow-2xl shadow-accent/20">
                  <Sparkles className="w-24 h-24 text-accent" />
                </div>
              </div>
            </div>
          </div>
        </section>

        <PortfolioTeaser />
        <MarketplaceHighlight />
      </main>

      <Footer />
    </div>
  );
}