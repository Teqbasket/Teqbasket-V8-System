"use client";

import { useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc } from "firebase/firestore";
import { ArrowRight, Zap, Layout } from "lucide-react";
import { NeuralNetwork } from "./neural-network";
import { LiveMetrics } from "./live-metrics";
import { CanvasServiceIcon } from "./canvas-icons";

export function BentoGrid() {
  const db = useFirestore();
  const settingsRef = useMemoFirebase(() => db ? doc(db, "settings", "homepage") : null, [db]);
  const { data: settings } = useDoc(settingsRef);

  const displayTitle = settings?.bentoTitle || "Core";
  const displayAccent = settings?.bentoAccent || "Ecosystem";
  const displaySubtitle = settings?.bentoSubtitle || "A modular approach to high-performance technology infrastructure, built on distributed V8 isolates and zero-trust kernels.";

  return (
    <section className="py-20 lg:py-32 xl:py-48 bg-background border-t border-white/5">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <div className="mb-16 md:mb-24 lg:mb-32 xl:mb-40">
          <div className="flex items-center gap-3 text-primary mb-6">
            <Zap className="w-5 h-5 fill-current" />
            <span className="font-bold uppercase tracking-[0.3em] text-[10px] sm:text-xs">Kernel Mesh</span>
          </div>
          <h2 className="text-4xl sm:text-6xl lg:text-8xl xl:text-9xl font-editorial tracking-tight uppercase mb-8 leading-none">
            {displayTitle} <span className="text-primary">{displayAccent}</span>
          </h2>
          <p className="text-sm md:text-2xl text-muted-foreground max-w-3xl leading-relaxed font-light">
            {displaySubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:auto-rows-[250px] xl:auto-rows-[300px]">
          {/* Main Architectural Construction Panel */}
          <div className="md:col-span-8 md:row-span-2 group relative overflow-hidden rounded-[2rem] lg:rounded-[4rem] border border-white/5 bg-secondary/10 p-10 lg:p-16 hover:border-accent/40 transition-all duration-500 tech-card-glow min-h-[450px] md:min-h-0">
            <div className="absolute top-0 right-0 w-full h-full pointer-events-none opacity-80">
              <NeuralNetwork />
            </div>
            <div className="relative z-10 flex flex-col justify-between h-full max-w-xl">
              <div>
                <div className="w-14 h-14 lg:w-20 lg:h-20 bg-background border border-white/5 rounded-2xl lg:rounded-[2rem] flex items-center justify-center mb-8 lg:mb-12 shadow-xl">
                  <Layout className="w-8 h-8 lg:w-10 lg:h-10 text-accent" />
                </div>
                <h3 className="text-2xl lg:text-5xl xl:text-6xl font-headline font-bold mb-6 lg:mb-10 tracking-tight uppercase">Neural Architecture</h3>
                <p className="text-sm lg:text-lg xl:text-xl text-muted-foreground leading-relaxed font-light">
                  Self-assembling UI kernels and adaptive layouts powered by high-concurrency V8 runtimes for instant edge hydration and absolute performance supremacy.
                </p>
              </div>
              <div className="flex items-center gap-4 text-accent font-bold cursor-pointer group-hover:gap-8 transition-all text-xs lg:text-lg mt-12 md:mt-0 uppercase tracking-[0.2em]">
                Initialize Construction <ArrowRight className="w-6 h-6" />
              </div>
            </div>
          </div>

          {/* System Metrics */}
          <div className="md:col-span-4 md:row-span-2 rounded-[2rem] lg:rounded-[4rem] border border-white/5 bg-primary/5 p-8 lg:p-12 min-h-[450px] md:min-h-0 relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
            <h3 className="text-[10px] lg:text-xs font-bold uppercase tracking-[0.4em] text-primary mb-8 lg:mb-12 flex items-center gap-3 relative z-10">
              <Zap className="w-4 h-4 fill-current" /> Live Execution
            </h3>
            <div className="relative z-10">
              <LiveMetrics />
            </div>
          </div>

          {/* Web Dev */}
          <div className="md:col-span-4 md:row-span-1 group relative overflow-hidden rounded-[2rem] lg:rounded-[3rem] border border-white/5 bg-secondary/10 p-8 lg:p-12 hover:bg-secondary/20 transition-all duration-500 hover:border-primary/30">
            <div className="flex items-center gap-6 mb-6">
              <div className="scale-100 lg:scale-125 origin-left">
                <CanvasServiceIcon type="web" color="hsl(216, 100%, 50%)" />
              </div>
              <h4 className="text-xl lg:text-3xl xl:text-4xl font-headline font-bold uppercase">V8 Engines</h4>
            </div>
            <p className="text-xs lg:text-base text-muted-foreground leading-relaxed font-light">High-performance Next.js runtimes with zero-latency edge deployment and absolute state consistency.</p>
          </div>

          {/* Cloud */}
          <div className="md:col-span-4 md:row-span-1 group relative overflow-hidden rounded-[2rem] lg:rounded-[3rem] border border-white/5 bg-secondary/10 p-8 lg:p-12 hover:bg-secondary/20 transition-all duration-500 hover:border-accent/30">
            <div className="flex items-center gap-6 mb-6">
              <div className="scale-100 lg:scale-125 origin-left">
                <CanvasServiceIcon type="cloud" color="#0CD1F7" />
              </div>
              <h4 className="text-xl lg:text-3xl xl:text-4xl font-headline font-bold uppercase">Cloud Mesh</h4>
            </div>
            <p className="text-xs lg:text-base text-muted-foreground leading-relaxed font-light">Scalable serverless infrastructure distributed across 140+ global regions for planetary edge proximity.</p>
          </div>

          {/* Database */}
          <div className="md:col-span-4 md:row-span-1 group relative overflow-hidden rounded-[2rem] lg:rounded-[3rem] border border-white/5 bg-secondary/10 p-8 lg:p-12 hover:bg-secondary/20 transition-all duration-500 hover:border-primary/30">
            <div className="flex items-center gap-6 mb-6">
              <div className="scale-100 lg:scale-125 origin-left">
                <CanvasServiceIcon type="database" color="hsl(216, 100%, 50%)" />
              </div>
              <h4 className="text-xl lg:text-3xl xl:text-4xl font-headline font-bold uppercase">Data Fabric</h4>
            </div>
            <p className="text-xs lg:text-base text-muted-foreground leading-relaxed font-light">Distributed low-latency persistence layer with ACID compliance and real-time mesh synchronization.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
