'use client';

import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowRight, ExternalLink, Briefcase, Zap, ShieldCheck, Activity, Cpu } from "lucide-react";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { cn } from "@/lib/utils";

// Synchronized with technical IDs from the system seeder
const projects = [
  {
    id: "global-ecommerce-hub",
    title: "Global E-commerce Hub",
    category: "E-Commerce",
    image: "project-ecommerce",
    tags: ["Next.js", "Stripe", "V8"],
    sync: "14ms"
  },
  {
    id: "ai-support-neural-node",
    title: "AI Support Neural Node",
    category: "Artificial Intelligence",
    image: "project-fintech",
    tags: ["Genkit", "Gemini", "Firebase"],
    sync: "8ms"
  },
];

export function PortfolioTeaser() {
  return (
    <section className="py-20 md:py-32 lg:py-40 bg-background border-t border-white/5 relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-primary/[0.02] blur-[150px] pointer-events-none" />
      
      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        <div className="text-center mb-16 md:mb-24">
          <div className="flex items-center justify-center gap-3 text-accent mb-6">
            <Cpu className="w-5 h-5 animate-spin" style={{ animationDuration: '6s' }} />
            <span className="font-bold uppercase tracking-[0.4em] text-[8px] sm:text-xs">Strategic Propagation</span>
          </div>
          <h2 className="text-4xl sm:text-6xl md:text-8xl font-editorial tracking-tighter uppercase mb-6 leading-none">
            Selected <span className="text-primary">Case Studies</span>
          </h2>
          <p className="text-sm md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed font-light">
            High-fidelity technical kernels engineered for elite enterprise clusters and planetary edge propagation.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
          {projects.map((project, index) => {
            const imgData = PlaceHolderImages.find(img => img.id === project.image);
            return (
              <div key={index} className="group relative overflow-hidden rounded-[2rem] md:rounded-[3.5rem] bg-secondary/10 border border-white/5 tech-card-glow shadow-2xl transition-all duration-700 hover:border-primary/40">
                
                {/* Node ID Telemetry */}
                <div className="absolute top-0 left-0 right-0 h-12 px-8 flex items-center justify-between z-30 bg-black/40 backdrop-blur-xl border-b border-white/5">
                   <div className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                      <span className="text-[8px] font-mono font-bold text-muted-foreground uppercase tracking-widest">NODE_PRD_{String(index+1).padStart(2, '0')}</span>
                   </div>
                   <span className="text-[8px] font-mono font-bold text-primary uppercase tracking-widest opacity-60">SYNC: {project.sync}</span>
                </div>

                <div className="aspect-[16/10] relative overflow-hidden mt-12">
                  <Image 
                    src={imgData?.imageUrl || "https://picsum.photos/seed/teq5/800/600"} 
                    alt={project.title}
                    fill
                    className="object-cover opacity-40 group-hover:scale-110 transition-transform duration-[2s]"
                    data-ai-hint={imgData?.imageHint}
                  />
                  
                  {/* Scanning Laser */}
                  <div className="absolute inset-0 z-10 pointer-events-none overflow-hidden opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                     <div className="w-full h-[2px] bg-primary/50 shadow-[0_0_20px_rgba(20,102,204,0.8)] absolute top-0 animate-scan-laser-teaser" />
                  </div>

                  <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent opacity-90" />
                </div>
                
                <div className="p-8 md:p-12 relative z-20 bg-background/20 backdrop-blur-sm border-t border-white/5">
                  <div className="flex flex-wrap gap-2 mb-6">
                    {project.tags.map(tag => (
                      <Badge key={tag} variant="secondary" className="bg-primary/5 text-primary border-primary/20 text-[8px] uppercase tracking-widest px-3 py-1 font-bold">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                  
                  <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div className="max-w-md">
                      <div className="flex items-center gap-2 text-accent mb-3">
                         <ShieldCheck className="w-4 h-4" />
                         <span className="text-[9px] font-bold uppercase tracking-[0.2em]">{project.category}</span>
                      </div>
                      <h3 className="text-3xl lg:text-4xl font-headline font-bold uppercase tracking-tight leading-none mb-4 group-hover:text-primary transition-colors">{project.title}</h3>
                    </div>
                    <Link href={`/portfolio/${project.id}`} className="shrink-0">
                      <Button variant="default" size="icon" className="w-16 h-16 rounded-2xl bg-primary hover:bg-accent transition-all shadow-xl shadow-primary/20 group-hover:scale-110 active:scale-95">
                        <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                      </Button>
                    </Link>
                  </div>
                </div>

                {/* Shimmer Overlay */}
                <div className="absolute inset-0 pointer-events-none holographic-shimmer opacity-0 group-hover:opacity-5 transition-opacity duration-1000" />
              </div>
            );
          })}
        </div>

        <div className="mt-16 md:mt-24 text-center">
          <Link href="/portfolio">
            <Button size="lg" variant="outline" className="border-white/10 bg-white/5 hover:bg-white/10 text-white rounded-full px-12 h-16 font-bold uppercase tracking-[0.2em] text-xs gap-4 shadow-2xl">
               View Full Registry <Activity className="w-4 h-4 text-primary animate-pulse" />
            </Button>
          </Link>
        </div>
      </div>

      <style jsx global>{`
        @keyframes scan-laser-teaser {
          0% { top: 0; }
          100% { top: 100%; }
        }
        .animate-scan-laser-teaser {
          animation: scan-laser-teaser 3s linear infinite;
        }
      `}</style>
    </section>
  );
}
