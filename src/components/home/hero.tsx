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
    secondaryBtn: content?.heroSecondaryBtn || "View Mesh"
  };

  const titleWords = displayContent.title.split(' ');
  const accentWords = displayContent.accent.split(' ');

  return (
    <section className="relative pt-24 pb-16 md:pt-32 md:pb-24 lg:pt-36 xl:pt-44 lg:pb-32 xl:pb-40 overflow-hidden min-h-[85vh] md:min-h-[95vh] flex items-center">
      {/* Floating Animated Orbs */}
      <div className="absolute top-1/4 -left-20 w-[200px] h-[200px] md:w-[400px] md:h-[400px] lg:w-[500px] lg:h-[500px] bg-primary/10 blur-[80px] md:blur-[120px] lg:blur-[180px] rounded-full animate-pulse pointer-events-none" />
      <div className="absolute bottom-1/4 -right-20 w-[180px] h-[180px] md:w-[350px] md:h-[350px] lg:w-[450px] lg:h-[450px] bg-accent/5 blur-[60px] md:blur-[100px] lg:blur-[140px] rounded-full animate-bounce pointer-events-none" style={{ animationDuration: '10s' }} />

      <div className="max-w-7xl mx-auto px-6 lg:px-12 grid lg:grid-cols-2 gap-10 md:gap-16 lg:gap-8 xl:gap-20 items-center relative z-10">
        <div className="flex flex-col items-start gap-5 md:gap-8 lg:gap-6 xl:gap-8">
          <div className="animate-fade-in-up">
            <Badge variant="outline" className="border-accent/30 text-accent px-4 md:px-5 py-1.5 md:py-2 rounded-full bg-accent/5 backdrop-blur-sm text-[8px] md:text-[10px] xl:text-xs tracking-widest font-bold">
              <Zap className="w-3 h-3 md:w-3.5 md:h-3.5 mr-2 fill-current" />
              {displayContent.badge}
            </Badge>
          </div>
          
          <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-5xl xl:text-7xl 2xl:text-[7.5rem] font-editorial leading-[1.1] md:leading-[0.9] lg:leading-[1] xl:leading-[0.9] tracking-tighter uppercase">
            <div className="flex flex-wrap gap-x-[0.2em] gap-y-0">
              {titleWords.map((word, i) => (
                <span 
                  key={i} 
                  className="inline-block animate-fade-in-up opacity-0" 
                  style={{ animationDelay: `${i * 0.1}s` }}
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
                  style={{ animationDelay: `${(titleWords.length + i) * 0.1}s` }}
                >
                  {word}
                </span>
              ))}
            </div>
          </h1>
          
          <div className="animate-fade-in-up opacity-0" style={{ animationDelay: `${(titleWords.length + accentWords.length) * 0.1 + 0.2}s` }}>
            <p className="text-sm md:text-lg lg:text-base xl:text-lg 2xl:text-xl text-muted-foreground max-w-xl leading-relaxed font-light lg:pr-4 xl:pr-10">
              {displayContent.subtitle}
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 lg:gap-4 xl:gap-5 mt-4 md:mt-6 w-full sm:w-auto animate-fade-in-up opacity-0" style={{ animationDelay: `${(titleWords.length + accentWords.length) * 0.1 + 0.4}s` }}>
            <Link href="/services" className="w-full sm:w-auto">
              <Button size="lg" className="w-full bg-primary text-white h-12 md:h-16 lg:h-14 xl:h-16 px-6 md:px-12 xl:px-10 rounded-full shadow-2xl shadow-primary/30 hover:scale-105 transition-all text-xs md:text-lg xl:text-lg font-bold group">
                {displayContent.primaryBtn}
                <ArrowRight className="ml-2 w-4 h-4 md:w-5 md:h-5 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
            <Link href="/portfolio" className="w-full sm:w-auto">
              <Button size="lg" variant="outline" className="w-full h-12 md:h-16 lg:h-14 xl:h-16 px-6 md:px-12 xl:px-10 rounded-full border-white/10 bg-white/5 hover:bg-white/10 backdrop-blur-sm text-xs md:text-lg xl:text-lg font-medium">
                {displayContent.secondaryBtn}
              </Button>
            </Link>
          </div>
        </div>
        
        {/* Visual Terminal - Responsive Visibility */}
        <div className="relative lg:block hidden animate-fade-in-up opacity-0" style={{ animationDelay: '0.8s' }}>
          <div className="absolute inset-0 bg-primary/20 blur-[100px] xl:blur-[150px] rounded-full" />
          
          <div className="relative glass-morphism p-1 rounded-[1.5rem] xl:rounded-[2.5rem] border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.5)]">
            <div className="bg-background/80 backdrop-blur-2xl p-6 xl:p-12 2xl:p-14 rounded-[1.3rem] xl:rounded-[2.3rem] border border-white/5">
              <div className="flex items-center justify-between mb-6 xl:mb-10 2xl:mb-12">
                <div className="flex gap-1.5 xl:gap-2">
                  <div className="w-2.5 h-2.5 xl:w-3.5 xl:h-3.5 rounded-full bg-red-500/40" />
                  <div className="w-2.5 h-2.5 xl:w-3.5 xl:h-3.5 rounded-full bg-yellow-500/40" />
                  <div className="w-2.5 h-2.5 xl:w-3.5 xl:h-3.5 rounded-full bg-green-500/40" />
                </div>
                <div className="text-[7px] xl:text-[9px] 2xl:text-[10px] text-muted-foreground font-mono uppercase tracking-[0.2em] xl:tracking-[0.3em] font-bold">teq_v8_architecture.sh</div>
              </div>
              <pre className="font-mono text-[10px] xl:text-sm 2xl:text-base text-primary/80 overflow-hidden leading-relaxed">
                <code className="block animate-pulse">
{`const Mesh = async (client) => {
  const infra = await Cloud.mesh.provision({
    region: 'global',
    concurrency: Infinity,
    runtime: 'V8_ISOLATE'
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
          
          <div className="absolute -bottom-6 -right-6 xl:-bottom-10 xl:-right-12 glass-morphism p-5 xl:p-8 2xl:p-10 rounded-2xl xl:rounded-3xl flex items-center gap-3 xl:gap-5 shadow-2xl border-accent/20 animate-bounce" style={{ animationDuration: '8s' }}>
            <div className="p-2.5 xl:p-4 bg-accent/20 rounded-xl xl:rounded-2xl">
              <Shield className="w-5 h-5 xl:w-8 2xl:w-10 text-accent" />
            </div>
            <div>
              <p className="text-[7px] xl:text-[10px] 2xl:text-[11px] font-bold text-muted-foreground uppercase tracking-[0.1em] xl:tracking-[0.2em]">Audit Status</p>
              <p className="text-sm xl:text-xl 2xl:text-2xl font-bold font-headline">100% SECURE</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
