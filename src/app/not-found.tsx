
'use client';

import Link from "next/link";
import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { Button } from "@/components/ui/button";
import { Cpu, Terminal, ArrowLeft, Search, ShieldAlert } from "lucide-react";
import { ParticleBackground } from "@/components/home/particle-background";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <ParticleBackground />
      
      <main className="flex-1 flex items-center justify-center p-6 relative z-10 pt-32">
        <div className="max-w-2xl w-full text-center">
          <div className="mb-12 relative inline-block">
            <div className="absolute inset-0 bg-primary/20 blur-[60px] rounded-full animate-pulse" />
            <div className="relative p-8 bg-secondary/10 border border-white/5 rounded-[2.5rem] backdrop-blur-xl shadow-2xl">
              <ShieldAlert className="w-20 h-20 text-primary mx-auto mb-6" />
              <h1 className="text-8xl lg:text-9xl font-editorial tracking-tighter uppercase leading-none">404</h1>
              <p className="text-[10px] font-mono uppercase tracking-[0.4em] text-primary font-bold mt-4">Node_Not_Detected</p>
            </div>
          </div>

          <div className="space-y-6">
            <h2 className="text-3xl md:text-5xl font-headline font-bold tracking-tight">Registry Search <span className="text-primary">Failure</span></h2>
            <p className="text-muted-foreground text-lg max-w-md mx-auto leading-relaxed">
              The neural pathway you are attempting to access does not exist in the current V8 mesh or has been de-prioritized.
            </p>
          </div>

          <div className="mt-12 p-6 bg-secondary/10 border border-white/5 rounded-2xl max-w-sm mx-auto text-left flex items-start gap-4">
            <Terminal className="w-5 h-5 text-primary shrink-0 mt-1" />
            <div className="space-y-1">
               <p className="text-[10px] font-mono text-muted-foreground uppercase">System_Log:</p>
               <p className="text-xs font-mono text-primary/80">ERR_NODE_RESOLVE_FAILED: The target cluster path could not be mapped to any active isolate.</p>
            </div>
          </div>

          <div className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/" className="w-full sm:w-auto">
              <Button size="lg" className="w-full h-14 px-8 bg-primary rounded-full gap-2 font-bold group">
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                Return to Main Mesh
              </Button>
            </Link>
            <Link href="/services" className="w-full sm:w-auto">
              <Button size="lg" variant="outline" className="w-full h-14 px-8 rounded-full border-white/10 bg-white/5 gap-2">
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
