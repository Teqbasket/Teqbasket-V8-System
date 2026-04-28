
"use client";

import { useFirestore, useDoc } from "@/firebase";
import { doc } from "firebase/firestore";
import { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Shield, Zap } from "lucide-react";
import Link from "next/link";

export function Hero() {
  const db = useFirestore();
  const settingsRef = useMemo(() => db ? doc(db, "settings", "homepage") : null, [db]);
  const { data: content } = useDoc(settingsRef);

  // Fallback defaults if no data in Firestore yet
  const displayContent = {
    badge: content?.heroBadge || "V8 Runtimes for Enterprise",
    title: content?.heroTitle || "Architect",
    accent: content?.heroTitleAccent || "Digital Flow",
    subtitle: content?.heroSubtitle || "We engineer high-performance software ecosystems, automated cloud meshes, and digital asset marketplaces for the next era of scale.",
    primaryBtn: content?.heroPrimaryBtn || "Deploy Services",
    secondaryBtn: content?.heroSecondaryBtn || "View Mesh"
  };

  return (
    <section className="relative pt-32 pb-20 lg:pt-40 lg:pb-32 overflow-hidden min-h-[90vh] flex items-center">
      {/* Floating Animated Orbs */}
      <div className="absolute top-1/4 -left-20 w-[300px] h-[300px] lg:w-[500px] lg:h-[500px] bg-primary/10 blur-[100px] lg:blur-[120px] rounded-full animate-pulse pointer-events-none" />
      <div className="absolute bottom-1/4 -right-20 w-[250px] h-[250px] lg:w-[400px] lg:h-[400px] bg-accent/5 blur-[80px] lg:blur-[100px] rounded-full animate-bounce pointer-events-none" style={{ animationDuration: '8s' }} />

      <div className="max-w-7xl mx-auto px-6 lg:px-12 grid lg:grid-cols-2 gap-12 lg:gap-16 items-center relative z-10">
        <div className="flex flex-col items-start gap-6 lg:gap-8 animate-fade-in-up">
          <Badge variant="outline" className="border-accent/30 text-accent px-4 py-1.5 lg:px-5 lg:py-2 rounded-full bg-accent/5 backdrop-blur-sm text-[10px] lg:text-xs">
            <Zap className="w-3 h-3 lg:w-3.5 lg:h-3.5 mr-2" />
            {displayContent.badge}
          </Badge>
          
          <h1 className="text-5xl md:text-7xl lg:text-[10rem] font-editorial leading-[0.9] lg:leading-[0.85] tracking-tighter uppercase">
            {displayContent.title} <br />
            <span className="gradient-text">{displayContent.accent}</span>
          </h1>
          
          <p className="text-base lg:text-xl text-muted-foreground max-w-lg leading-relaxed font-light">
            {displayContent.subtitle}
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 lg:gap-6 mt-4 w-full sm:w-auto">
            <Link href="/services" className="w-full sm:w-auto">
              <Button size="lg" className="w-full bg-primary text-white h-14 lg:h-16 px-8 lg:px-10 rounded-full shadow-xl lg:shadow-2xl shadow-primary/30 hover:scale-105 transition-all text-base lg:text-lg font-bold">
                {displayContent.primaryBtn}
                <ArrowRight className="ml-2 w-5 h-5 lg:w-6 lg:h-6" />
              </Button>
            </Link>
            <Link href="/portfolio" className="w-full sm:w-auto">
              <Button size="lg" variant="outline" className="w-full h-14 lg:h-16 px-8 lg:px-10 rounded-full border-white/10 bg-white/5 hover:bg-white/10 backdrop-blur-sm text-base lg:text-lg">
                {displayContent.secondaryBtn}
              </Button>
            </Link>
          </div>
        </div>
        
        <div className="relative lg:block hidden animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
          <div className="absolute inset-0 bg-primary/20 blur-[120px] rounded-full" />
          
          <div className="relative glass-morphism p-1 rounded-[2rem] border-white/10 shadow-2xl">
            <div className="bg-background/80 backdrop-blur-2xl p-10 rounded-[1.8rem] border border-white/5">
              <div className="flex items-center justify-between mb-10">
                <div className="flex gap-2">
                  <div className="w-3.5 h-3.5 rounded-full bg-red-500/30" />
                  <div className="w-3.5 h-3.5 rounded-full bg-yellow-500/30" />
                  <div className="w-3.5 h-3.5 rounded-full bg-green-500/30" />
                </div>
                <div className="text-[10px] text-muted-foreground font-mono uppercase tracking-widest">teq_v8_architecture.sh</div>
              </div>
              <pre className="font-mono text-sm text-primary/70 overflow-hidden leading-relaxed">
                <code className="block animate-pulse">
{`const Mesh = async (client) => {
  const infra = await Cloud.mesh.provision({
    region: 'global',
    concurrency: Infinity
  });

  return infra.inject({
    intelligence: 'AI_AGENT_V4',
    security: 'ZERO_TRUST'
  });
};

// Executing pipeline...
Mesh.execute('teqbasket');`}
                </code>
              </pre>
            </div>
          </div>
          
          <div className="absolute -bottom-10 -right-10 glass-morphism p-6 rounded-2xl flex items-center gap-4 shadow-2xl border-accent/20 animate-bounce" style={{ animationDuration: '6s' }}>
            <div className="p-3 bg-accent/20 rounded-xl">
              <Shield className="w-8 h-8 text-accent" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Audit Status</p>
              <p className="text-lg font-bold">100% SECURE</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
