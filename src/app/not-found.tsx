'use client';

import Link from "next/link";
import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { Button } from "@/components/ui/button";
import { Cpu, Terminal, ArrowLeft, Search, ShieldAlert, Zap } from "lucide-react";
import { ParticleBackground } from "@/components/home/particle-background";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <ParticleBackground />
      
      <main className="flex-1 flex items-center justify-center p-6 relative z-10 pt-32">
        <div className="max-w-2xl w-full text-center">
          <div className="mb-12 relative inline-block">
            {/* Background Glow */}
            <div className="absolute inset-0 bg-primary/20 blur-[60px] rounded-full animate-pulse" />
            
            <div className="relative p-8 md:p-12 bg-secondary/10 border border-white/5 rounded-[2.5rem] backdrop-blur-xl shadow-2xl overflow-hidden group">
              {/* Holographic Shimmer */}
              <div className="absolute inset-0 holographic-shimmer opacity-30 pointer-events-none" />
              
              <div className="relative z-10">
                <div className="flex justify-center mb-6">
                  <div className="p-4 bg-primary/10 rounded-2xl border border-primary/20">
                    <ShieldAlert className="w-12 h-12 text-primary" />
                  </div>
                </div>
                
                <h1 className="text-8xl md:text-9xl font-editorial tracking-tighter uppercase leading-none mb-2">404</h1>
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/20 border border-primary/30 rounded-full">
                  <Zap className="w-3 h-3 text-primary fill-current" />
                  <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-primary font-bold">Node_Resolve_Error</span>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6 mb-12">
            <h2 className="text-3xl md:text-5xl font-headline font-bold tracking-tight">Registry Search <span className="text-primary">Failure</span></h2>
            <p className="text-muted-foreground text-lg max-w-md mx-auto leading-relaxed font-light">
              The neural pathway you are attempting to access does not exist in the current V8 mesh or has been de-prioritized by the core orchestrator.
            </p>
          </div>

          <div className="p-6 bg-secondary/20 border border-white/5 rounded-2xl max-w-sm mx-auto text-left flex items-start gap-4 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-2 opacity-10">
              <Cpu className="w-8 h-8 text-primary" />
            </div>
            <Terminal className="w-5 h-5 text-primary shrink-0 mt-1" />
            <div className="space-y-1 relative z-10">
               <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">System_Log:</p>
               <p className="text-[11px] font-mono text-primary/80 leading-relaxed">
                 ERR_NODE_RESOLVE_FAILED: The target cluster path could not be mapped to any active isolate in the global mesh.
               </p>
            </div>
          </div>

          <div className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/" className="w-full sm:w-auto">
              <Button size="lg" className="w-full h-14 px-8 bg-primary rounded-full gap-2 font-bold group shadow-xl shadow-primary/20 transition-all hover:scale-105">
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                Return to Main Mesh
              </Button>
            </Link>
            <Link href="/services" className="w-full sm:w-auto">
              <Button size="lg" variant="outline" className="w-full h-14 px-8 rounded-full border-white/10 bg-white/5 gap-2 hover:bg-white/10 transition-all">
                <Search className="w-4 h-4" />
                Scan Services
              </Button>
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
