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
    <section className="py-12 md:py-20 lg:py-24 bg-background border-t border-white/5">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <div className="mb-12 md:mb-16 lg:mb-20">
          <div className="flex items-center gap-3 text-primary mb-4">
            <Zap className="w-4 h-4 fill-current" />
            <span className="font-bold uppercase tracking-[0.3em] text-[8px]">Kernel Mesh</span>
          </div>
          <h2 className="text-3xl md:text-5xl lg:text-6xl font-editorial tracking-tight uppercase mb-6 leading-none">
            {displayTitle} <span className="text-primary">{displayAccent}</span>
          </h2>
          <p className="text-sm md:text-lg text-muted-foreground max-w-2xl leading-relaxed font-light">
            {displaySubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:auto-rows-[200px] lg:auto-rows-[250px]">
          {/* Main Architectural Construction Panel */}
          <div className="md:col-span-8 md:row-span-2 group relative overflow-hidden rounded-[2rem] border border-white/5 bg-secondary/10 p-8 lg:p-12 hover:border-accent/40 transition-all duration-500 tech-card-glow min-h-[350px] md:min-h-0">
            <div className="absolute inset-0 pointer-events-none opacity-60">
              <NeuralNetwork />
            </div>
            <div className="relative z-10 flex flex-col justify-between h-full max-w-lg">
              <div>
                <div className="w-12 h-12 lg:w-16 lg:h-16 bg-background border border-white/5 rounded-xl lg:rounded-2xl flex items-center justify-center mb-6 lg:mb-8 shadow-xl">
                  <Layout className="w-6 h-6 lg:w-8 lg:h-8 text-accent" />
                </div>
                <h3 className="text-xl lg:text-3xl font-headline font-bold mb-4 tracking-tight uppercase">Neural Architecture</h3>
                <p className="text-xs lg:text-base text-muted-foreground leading-relaxed font-light">
                  Self-assembling UI kernels powered by high-concurrency V8 runtimes for instant edge hydration and absolute performance supremacy.
                </p>
              </div>
              <div className="flex items-center gap-3 text-accent font-bold cursor-pointer group-hover:gap-6 transition-all text-xs lg:text-sm mt-8 md:mt-0 uppercase tracking-[0.2em]">
                Initialize Construction <ArrowRight className="w-4 h-4" />
              </div>
            </div>
          </div>

          {/* System Metrics */}
          <div className="md:col-span-4 md:row-span-2 rounded-[2rem] border border-white/5 bg-primary/5 p-6 lg:p-8 min-h-[350px] md:min-h-0 relative overflow-hidden group">
            <h3 className="text-[8px] font-bold uppercase tracking-[0.4em] text-primary mb-6 flex items-center gap-2 relative z-10">
              <Zap className="w-3 h-3 fill-current" /> Live Execution
            </h3>
            <div className="relative z-10">
              <LiveMetrics />
            </div>
          </div>

          {/* Web Dev */}
          <div className="md:col-span-4 md:row-span-1 group relative overflow-hidden rounded-[1.5rem] border border-white/5 bg-secondary/10 p-6 lg:p-8 hover:bg-secondary/20 transition-all duration-500">
            <div className="flex items-center gap-4 mb-4">
              <CanvasServiceIcon type="web" color="hsl(216, 100%, 50%)" />
              <h4 className="text-lg lg:text-xl font-headline font-bold uppercase">V8 Engines</h4>
            </div>
            <p className="text-[10px] lg:text-xs text-muted-foreground leading-relaxed font-light">High-performance Next.js runtimes with zero-latency edge deployment.</p>
          </div>

          {/* Cloud */}
          <div className="md:col-span-4 md:row-span-1 group relative overflow-hidden rounded-[1.5rem] border border-white/5 bg-secondary/10 p-6 lg:p-8 hover:bg-secondary/20 transition-all duration-500">
            <div className="flex items-center gap-4 mb-4">
              <CanvasServiceIcon type="cloud" color="#0CD1F7" />
              <h4 className="text-lg lg:text-xl font-headline font-bold uppercase">Cloud Mesh</h4>
            </div>
            <p className="text-[10px] lg:text-xs text-muted-foreground leading-relaxed font-light">Scalable serverless infrastructure distributed across 140+ global regions.</p>
          </div>

          {/* Data Fabric */}
          <div className="md:col-span-4 md:row-span-1 group relative overflow-hidden rounded-[1.5rem] border border-white/5 bg-secondary/10 p-6 lg:p-8 hover:bg-secondary/20 transition-all duration-500">
            <div className="flex items-center gap-4 mb-4">
              <CanvasServiceIcon type="database" color="hsl(216, 100%, 50%)" />
              <h4 className="text-lg lg:text-xl font-headline font-bold uppercase">Data Fabric</h4>
            </div>
            <p className="text-[10px] lg:text-xs text-muted-foreground leading-relaxed font-light">Distributed low-latency persistence with real-time mesh synchronization.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
