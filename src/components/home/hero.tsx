"use client";

import { useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc } from "firebase/firestore";
import { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Shield, Zap } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function Hero() {
  const db = useFirestore();
  const settingsRef = useMemoFirebase(() => db ? doc(db, "settings", "homepage") : null, [db]);
  const { data: content } = useDoc(settingsRef);

  const displayContent = {
    badge: content?.heroBadge || "V8 Runtimes for Enterprise",
    title: content?.heroTitle || "We manage your IT,",
    accent: content?.heroTitleAccent || "so you can manage your business.",
    subtitle: content?.heroSubtitle || "We engineer high-performance software ecosystems, automated cloud meshes, and digital asset marketplaces for the next era of scale.",
    primaryBtn: content?.heroPrimaryBtn || "Deploy Services",
    primaryLink: content?.heroPrimaryLink || "/services",
    secondaryBtn: content?.heroSecondaryBtn || "View Mesh",
    secondaryLink: content?.heroSecondaryLink || "/portfolio"
  };

  const titleWords = displayContent.title.split(' ');
  const accentWords = displayContent.accent.split(' ');

  return (
    <section className="relative pt-24 pb-16 md:pt-32 md:pb-24 lg:pt-36 xl:pt-44 lg:pb-32 xl:pb-40 overflow-hidden min-h-[85vh] md:min-h-[95vh] flex items-center hardware-accelerated">
      {/* Optimized Floating Orbs */}
      <div className="absolute top-1/4 -left-20 w-[200px] h-[200px] md:w-[400px] md:h-[400px] bg-primary/5 blur-[150px] rounded-full animate-pulse pointer-events-none" />
      <div className="absolute bottom-1/4 -right-20 w-[180px] h-[180px] md:w-[350px] md:h-[350px] bg-accent/5 blur-[120px] rounded-full animate-bounce pointer-events-none" style={{ animationDuration: '12s' }} />

      <div className="max-w-7xl mx-auto px-6 lg:px-12 grid lg:grid-cols-2 gap-10 md:gap-16 lg:gap-8 xl:gap-20 items-center relative z-10">
        <div className="flex flex-col items-start gap-5 md:gap-8 lg:gap-6 xl:gap-8">
          <div className="animate-fade-in-up">
            <Badge variant="outline" className="border-accent/30 text-accent px-4 py-1.5 rounded-full bg-accent/5 backdrop-blur-sm text-[8px] md:text-[10px] tracking-widest font-bold">
              <Zap className="w-3 h-3 mr-2 fill-current" />
              {displayContent.badge}
            </Badge>
          </div>
          
          <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-5xl xl:text-7xl font-editorial leading-[1.1] md:leading-[0.9] tracking-tighter uppercase">
            <div className="flex flex-wrap gap-x-[0.2em] gap-y-0">
              {titleWords.map((word, i) => (
                <span 
                  key={i} 
                  className="inline-block animate-fade-in-up opacity-0" 
                  style={{ animationDelay: `${i * 0.08}s` }}
                >
                  {word}
                </span>
              ))}
            </div>
            <div className="flex flex-wrap gap-x-[0.2em] gap-y-0 gradient-text">
              {accentWords.map((word, i) => (
                <span 
                  key={i} 
                  className="inline-block animate-fade-in-up opacity-0" 
                  style={{ animationDelay: `${(titleWords.length + i) * 0.08}s` }}
                >
                  {word}
                </span>
              ))}
            </div>
          </h1>
          
          <div className="animate-fade-in-up opacity-0" style={{ animationDelay: '0.4s' }}>
            <p className="text-sm md:text-lg lg:text-base xl:text-lg text-muted-foreground max-w-xl leading-relaxed font-light">
              {displayContent.subtitle}
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 lg:gap-5 mt-4 w-full sm:w-auto animate-fade-in-up opacity-0" style={{ animationDelay: '0.6s' }}>
            <Link href={displayContent.primaryLink} className="w-full sm:w-auto">
              <Button size="lg" className="w-full bg-primary text-white h-12 md:h-16 px-10 rounded-full shadow-2xl shadow-primary/20 hover:scale-105 transition-all text-xs md:text-lg font-bold group">
                {displayContent.primaryBtn}
                <ArrowRight className="ml-2 w-4 h-4 md:w-5 md:h-5 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
            <Link href={displayContent.secondaryLink} className="w-full sm:w-auto">
              <Button size="lg" variant="outline" className="w-full h-12 md:h-16 px-10 rounded-full border-white/10 bg-white/5 hover:bg-white/10 backdrop-blur-sm text-xs md:text-lg font-medium">
                {displayContent.secondaryBtn}
              </Button>
            </Link>
          </div>
        </div>
        
        {/* Visual Terminal - Optimized Static Overlay */}
        <div className="relative lg:block hidden animate-fade-in-up opacity-0" style={{ animationDelay: '0.8s' }}>
          <div className="absolute inset-0 bg-primary/15 blur-[120px] rounded-full" />
          
          <div className="relative glass-morphism p-1 rounded-[2.5rem] border-white/10 shadow-2xl">
            <div className="bg-background/80 backdrop-blur-2xl p-6 xl:p-12 rounded-[2.3rem] border border-white/5">
              <div className="flex items-center justify-between mb-8">
                <div className="flex gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-500/30" />
                  <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/30" />
                  <div className="w-2.5 h-2.5 rounded-full bg-green-500/30" />
                </div>
                <div className="text-[8px] text-muted-foreground font-mono uppercase tracking-[0.3em] font-bold">teq_v8_core.sh</div>
              </div>
              <pre className="font-mono text-[10px] xl:text-sm text-primary/70 overflow-hidden leading-relaxed">
                <code className="block">
{`const Mesh = async () => {
  const infra = await V8.mesh.provision({
    region: 'global_edge',
    concurrency: 'INFINITY',
    security: 'ZERO_TRUST'
  });

  return infra.inject({
    intelligence: 'AI_AGENT_V4',
    state: 'HYDRATED'
  });
};

Mesh.execute('teqbasket');`}
                </code>
              </pre>
            </div>
          </div>
          
          <div className="absolute -bottom-6 -right-6 glass-morphism p-6 rounded-3xl flex items-center gap-4 shadow-2xl border-accent/20 animate-bounce" style={{ animationDuration: '10s' }}>
            <div className="p-3 bg-accent/20 rounded-2xl">
              <Shield className="w-6 h-6 text-accent" />
            </div>
            <div>
              <p className="text-[8px] font-bold text-muted-foreground uppercase tracking-[0.2em]">Audit Status</p>
              <p className="text-xl font-bold font-headline">100% SECURE</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
