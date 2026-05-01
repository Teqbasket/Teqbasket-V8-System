
'use client';

import { useEffect, useState } from 'react';
import { useFirestore } from '@/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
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
import { Loader2 } from "lucide-react";

export default function Home() {
  const db = useFirestore();
  const router = useRouter();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    async function checkSetup() {
      if (!db) return;
      try {
        const designDoc = await getDoc(doc(db, "settings", "design"));
        if (!designDoc.exists() || !designDoc.data()?.installed) {
          router.push('/install');
        } else {
          setChecking(false);
        }
      } catch (e) {
        // If there's a permission error or failure, it likely means the project is unconfigured
        console.warn("Home: Neural check failed, redirecting to install node.");
        router.push('/install');
      }
    }
    checkSetup();
  }, [db, router]);

  if (checking) {
    return (
      <div className="h-screen w-full bg-background flex flex-col items-center justify-center gap-6">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
        <p className="text-muted-foreground font-mono text-[10px] uppercase tracking-[0.4em]">Initializing_V8_Mesh...</p>
      </div>
    );
  }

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
