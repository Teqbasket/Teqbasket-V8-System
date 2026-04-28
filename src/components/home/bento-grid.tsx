"use client";

import { useFirestore, useDoc } from "@/firebase";
import { doc } from "firebase/firestore";
import { useMemo } from "react";
import { ArrowRight, Zap, Layout } from "lucide-react";
import { NeuralNetwork } from "./neural-network";
import { LiveMetrics } from "./live-metrics";
import { CanvasServiceIcon } from "./canvas-icons";

export function BentoGrid() {
  const db = useFirestore();
  const settingsRef = useMemo(() => db ? doc(db, "settings", "homepage") : null, [db]);
  const { data: settings } = useDoc(settingsRef);

  const displayTitle = settings?.bentoTitle || "Core";
  const displayAccent = settings?.bentoAccent || "Ecosystem";
  const displaySubtitle = settings?.bentoSubtitle || "A modular approach to high-performance technology infrastructure, built on distributed V8 isolates and zero-trust kernels.";

  return (
    <section className="py-20 lg:py-32 bg-background">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <div className="mb-16 lg:mb-24">
          <div className="flex items-center gap-2 text-primary mb-4">
            <Zap className="w-4 h-4 fill-current" />
            <span className="font-bold uppercase tracking-[0.3em] text-[10px]">Kernel Mesh</span>
          </div>
          <h2 className="text-4xl lg:text-7xl font-editorial tracking-tight uppercase mb-6 leading-none">
            {displayTitle} <span className="text-primary">{displayAccent}</span>
          </h2>
          <p className="text-muted-foreground text-base lg:text-xl max-w-2xl leading-relaxed">
            {displaySubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-8 md:auto-rows-[250px]">
          {/* Main Architectural Construction Panel */}
          <div className="md:col-span-8 md:row-span-2 group relative overflow-hidden rounded-[2.5rem] border border-white/5 bg-secondary/10 p-8 lg:p-12 hover:border-accent/40 transition-all duration-500 tech-card-glow min-h-[400px] md:min-h-0">
            <div className="absolute top-0 right-0 w-full h-full pointer-events-none opacity-80">
              <NeuralNetwork />
            </div>
            <div className="relative z-10 flex flex-col justify-between h-full max-w-md">
              <div>
                <div className="w-14 h-14 bg-background border border-white/5 rounded-2xl flex items-center justify-center mb-8 shadow-xl">
                  <Layout className="w-8 h-8 text-accent" />
                </div>
                <h3 className="text-3xl lg:text-4xl font-headline font-bold mb-6 tracking-tight">Neural Architecture</h3>
                <p className="text-base lg:text-lg text-muted-foreground leading-relaxed">
                  Self-assembling UI kernels and adaptive layouts powered by high-concurrency V8 runtimes for instant edge hydration.
                </p>
              </div>
              <div className="flex items-center gap-3 text-accent font-bold cursor-pointer group-hover:gap-5 transition-all text-sm lg:text-base mt-10 md:mt-0 uppercase tracking-widest">
                Initialize Construction <ArrowRight className="w-5 h-5" />
              </div>
            </div>
          </div>

          {/* System Metrics */}
          <div className="md:col-span-4 md:row-span-2 rounded-[2.5rem] border border-white/5 bg-primary/5 p-8 lg:p-10 min-h-[400px] md:min-h-0 relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
            <h3 className="text-[11px] lg:text-xs font-bold uppercase tracking-[0.3em] text-primary mb-8 flex items-center gap-3 relative z-10">
              <Zap className="w-4 h-4 fill-current" /> Live Execution
            </h3>
            <div className="relative z-10">
              <LiveMetrics />
            </div>
          </div>

          {/* Web Dev */}
          <div className="md:col-span-4 md:row-span-1 group relative overflow-hidden rounded-3xl border border-white/5 bg-secondary/10 p-8 lg:p-10 hover:bg-secondary/20 transition-all duration-500 hover:border-primary/30">
            <div className="flex items-center gap-6 mb-4">
              <CanvasServiceIcon type="web" color="hsl(216, 100%, 50%)" />
              <h4 className="text-xl lg:text-2xl font-headline font-bold">V8 Engines</h4>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">High-performance Next.js runtimes with zero-latency edge deployment.</p>
          </div>

          {/* Cloud */}
          <div className="md:col-span-4 md:row-span-1 group relative overflow-hidden rounded-3xl border border-white/5 bg-secondary/10 p-8 lg:p-10 hover:bg-secondary/20 transition-all duration-500 hover:border-accent/30">
            <div className="flex items-center gap-6 mb-4">
              <CanvasServiceIcon type="cloud" color="#0CD1F7" />
              <h4 className="text-xl lg:text-2xl font-headline font-bold">Cloud Mesh</h4>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">Scalable serverless infrastructure distributed across 15+ global regions.</p>
          </div>

          {/* Database */}
          <div className="md:col-span-4 md:row-span-1 group relative overflow-hidden rounded-3xl border border-white/5 bg-secondary/10 p-8 lg:p-10 hover:bg-secondary/20 transition-all duration-500 hover:border-primary/30">
            <div className="flex items-center gap-6 mb-4">
              <CanvasServiceIcon type="database" color="hsl(216, 100%, 50%)" />
              <h4 className="text-xl lg:text-2xl font-headline font-bold">Data Fabric</h4>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">Distributed low-latency persistence layer with ACID compliance at the edge.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
