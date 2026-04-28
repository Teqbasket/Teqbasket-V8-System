"use client";

import { useRef, useEffect } from "react";
import { cn } from "@/lib/utils";
import { Code, Cloud, Brain, Shield, Smartphone, ArrowRight, Zap, Database, Layout } from "lucide-react";
import { NeuralNetwork } from "./neural-network";
import { LiveMetrics } from "./live-metrics";

export function BentoGrid() {
  return (
    <section className="py-24 bg-background">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <div className="mb-16">
          <h2 className="text-6xl font-editorial tracking-tight uppercase mb-4">Core <span className="text-primary">Ecosystem</span></h2>
          <p className="text-muted-foreground text-lg max-w-xl">
            A modular approach to high-performance technology infrastructure.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 auto-rows-[200px]">
          {/* Main Architectural Construction Panel */}
          <div className="md:col-span-8 md:row-span-2 group relative overflow-hidden rounded-3xl border border-white/5 bg-secondary/10 p-8 hover:border-accent/30 transition-all">
            <div className="absolute top-0 right-0 w-full h-full pointer-events-none">
              <NeuralNetwork />
            </div>
            <div className="relative z-10 flex flex-col justify-between h-full max-w-sm">
              <div>
                <Layout className="w-12 h-12 text-accent mb-6" />
                <h3 className="text-3xl font-bold mb-4">Neural Architecture</h3>
                <p className="text-muted-foreground">Self-assembling UI kernels and adaptive layouts powered by high-concurrency V8 runtimes.</p>
              </div>
              <div className="flex items-center gap-2 text-accent font-bold cursor-pointer group-hover:gap-3 transition-all">
                Initialize Construction <ArrowRight className="w-5 h-5" />
              </div>
            </div>
          </div>

          {/* System Metrics */}
          <div className="md:col-span-4 md:row-span-2 rounded-3xl border border-white/5 bg-primary/5 p-8">
            <h3 className="text-sm font-bold uppercase tracking-widest text-primary mb-6 flex items-center gap-2">
              <Zap className="w-4 h-4" /> Live Execution
            </h3>
            <LiveMetrics />
          </div>

          {/* Web Dev */}
          <div className="md:col-span-4 md:row-span-1 group relative overflow-hidden rounded-3xl border border-white/5 bg-secondary/10 p-6 hover:bg-secondary/20 transition-all">
            <div className="flex items-center gap-4 mb-4">
              <Code className="w-8 h-8 text-blue-500" />
              <h4 className="text-xl font-bold">V8 Engines</h4>
            </div>
            <p className="text-sm text-muted-foreground">High-performance React/Next.js runtimes.</p>
          </div>

          {/* Cloud */}
          <div className="md:col-span-4 md:row-span-1 group relative overflow-hidden rounded-3xl border border-white/5 bg-secondary/10 p-6 hover:bg-secondary/20 transition-all">
            <div className="flex items-center gap-4 mb-4">
              <Cloud className="w-8 h-8 text-cyan-400" />
              <h4 className="text-xl font-bold">Cloud Mesh</h4>
            </div>
            <p className="text-sm text-muted-foreground">Scalable serverless infrastructure.</p>
          </div>

          {/* Database */}
          <div className="md:col-span-4 md:row-span-1 group relative overflow-hidden rounded-3xl border border-white/5 bg-secondary/10 p-6 hover:bg-secondary/20 transition-all">
            <div className="flex items-center gap-4 mb-4">
              <Database className="w-8 h-8 text-indigo-400" />
              <h4 className="text-xl font-bold">Data Fabric</h4>
            </div>
            <p className="text-sm text-muted-foreground">Distributed low-latency persistence.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
