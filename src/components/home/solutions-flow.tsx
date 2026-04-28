"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Globe, Database, Settings, ShieldCheck, Cpu } from "lucide-react";
import { cn } from "@/lib/utils";
import { CanvasServiceIcon } from "./canvas-icons";

const SOLUTION_STEPS = [
  {
    id: "interface",
    label: "UI Architecture",
    desc: "Crafting high-fidelity website interfaces with modular kernel components.",
    type: "interface" as const,
  },
  {
    id: "cms",
    label: "CMS Engine",
    desc: "Injecting content management layers for dynamic asset propagation.",
    type: "cms" as const,
  },
  {
    id: "crm",
    label: "CRM Matrix",
    desc: "Synchronizing relationship datasets with automated customer kernels.",
    type: "crm" as const,
  },
  {
    id: "api",
    label: "API Bridge",
    desc: "Establishing secure cross-service tunnels for real-time data flow.",
    type: "api" as const,
  },
  {
    id: "launch",
    label: "Global Mesh",
    desc: "Propagating the integrated ecosystem to the planetary edge.",
    type: "deployment" as const,
  },
];

export function SolutionsFlow() {
  const [activeStep, setActiveStep] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % SOLUTION_STEPS.length);
    }, 3500);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let frame = 0;
    const pulses: { x: number; y: number; progress: number }[] = [];

    const draw = () => {
      frame++;
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setLineDash([5, 10]);
      ctx.lineWidth = 1;
      ctx.strokeStyle = "rgba(12, 209, 247, 0.15)";

      const nodeCount = SOLUTION_STEPS.length;
      const isMobile = window.innerWidth < 768;
      
      if (!isMobile) {
        const spacing = canvas.width / (nodeCount + 1);
        const y = canvas.height / 2;

        ctx.beginPath();
        for (let i = 0; i < nodeCount - 1; i++) {
          ctx.moveTo(spacing * (i + 1), y);
          ctx.lineTo(spacing * (i + 2), y);
        }
        ctx.stroke();

        // High-density Data Pulse Animation
        if (frame % 20 === 0) {
          pulses.push({
            x: spacing * (activeStep + 1),
            y: y,
            progress: 0,
          });
        }

        ctx.setLineDash([]);
        pulses.forEach((p, idx) => {
          p.progress += 0.015;
          const startX = spacing * (activeStep + 1);
          const endX = spacing * ((activeStep + 1) % nodeCount + 1);
          p.x = startX + (endX - startX) * p.progress;
          
          // Outer Glow
          ctx.beginPath();
          ctx.arc(p.x, p.y, 6, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(12, 209, 247, 0.2)";
          ctx.fill();

          // Inner Pulse
          ctx.beginPath();
          ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2);
          ctx.fillStyle = "hsl(var(--accent))";
          ctx.shadowBlur = 20;
          ctx.shadowColor = "hsl(var(--accent))";
          ctx.fill();
          ctx.shadowBlur = 0;

          if (p.progress >= 1) pulses.splice(idx, 1);
        });
      }

      requestAnimationFrame(draw);
    };

    const anim = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(anim);
  }, [activeStep]);

  return (
    <section className="py-24 lg:py-40 bg-background relative overflow-hidden border-y border-white/5">
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-accent/5 blur-[180px] rounded-full pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-primary/5 blur-[150px] rounded-full pointer-events-none" />
      
      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        <div className="mb-20 lg:mb-32">
          <div className="flex items-center gap-3 text-accent mb-6">
            <div className="p-2.5 bg-accent/10 rounded-xl border border-accent/20 shadow-lg shadow-accent/10">
              <Database className="w-6 h-6" />
            </div>
            <span className="font-bold uppercase tracking-[0.4em] text-xs">Ecosystem Synergy</span>
          </div>
          <h2 className="text-4xl lg:text-[7rem] font-editorial tracking-tighter uppercase mb-8 leading-[0.85]">
            Unified <span className="text-accent">Ecosystem</span>
          </h2>
          <p className="text-muted-foreground text-base lg:text-xl max-w-2xl leading-relaxed font-light">
            We fuse website interfaces, high-propagation content engines, and secure relationship kernels into a singular, high-performance runtime mesh.
          </p>
        </div>

        <div className="relative mb-24 min-h-[450px] flex items-center">
          <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none hidden md:block" />
          
          <div className="grid grid-cols-1 md:grid-cols-5 gap-6 lg:gap-8 relative z-10 w-full">
            {SOLUTION_STEPS.map((step, index) => (
              <div
                key={step.id}
                className={cn(
                  "flex flex-col items-center text-center p-8 lg:p-12 rounded-[2.5rem] border transition-all duration-1000 tech-card-glow",
                  activeStep === index 
                    ? "bg-accent/10 border-accent shadow-[0_0_80px_rgba(12, 209, 247, 0.15)] scale-110 -translate-y-6" 
                    : "bg-secondary/10 border-white/5 opacity-40 grayscale-[0.8]"
                )}
              >
                <div className="mb-10 flex justify-center">
                   <CanvasServiceIcon 
                    type={step.type} 
                    color={activeStep === index ? "hsl(var(--accent))" : "rgba(255,255,255,0.1)"} 
                   />
                </div>
                <h3 className="font-headline font-bold text-xl lg:text-2xl mb-4 tracking-tight">{step.label}</h3>
                <p className="text-[10px] text-muted-foreground uppercase leading-relaxed tracking-[0.15em] font-bold px-2">
                  {step.desc}
                </p>
                
                {/* Node Status Indicator */}
                <div className={cn(
                  "mt-8 w-full h-1 rounded-full bg-white/5 overflow-hidden transition-opacity duration-500",
                  activeStep === index ? "opacity-100" : "opacity-0"
                )}>
                  <div className="h-full bg-accent animate-progress-glow" style={{ width: '100%' }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
           <div className="bg-secondary/20 border border-white/5 p-10 rounded-[3rem] backdrop-blur-3xl shadow-2xl relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-br from-accent/5 to-transparent pointer-events-none" />
              <div className="flex items-center gap-4 mb-10 relative z-10">
                <div className="p-2 bg-accent/20 rounded-lg">
                  <Settings className="w-5 h-5 text-accent animate-spin-slow" />
                </div>
                <h4 className="text-xs font-bold uppercase tracking-[0.3em] text-accent">Runtime Matrix</h4>
              </div>
              <div className="space-y-6 relative z-10">
                {[
                  { label: "Sync Latency", value: "0.8ms", color: "text-accent" },
                  { label: "DB Connectivity", value: "OPTIMIZED", color: "text-green-500" },
                  { label: "Kernel Integrity", value: "99.2%", color: "text-primary" },
                  { label: "State Hydration", value: "PASS", color: "text-accent" },
                ].map((stat, i) => (
                  <div key={i} className="flex justify-between items-center border-b border-white/5 pb-4 last:border-0 last:pb-0 group/stat">
                    <span className="text-sm text-muted-foreground group-hover/stat:text-foreground transition-colors">{stat.label}</span>
                    <span className={cn("text-xs font-mono font-bold tracking-widest", stat.color)}>{stat.value}</span>
                  </div>
                ))}
              </div>
           </div>

           <div className="lg:col-span-2 bg-secondary/10 border border-white/5 rounded-[3rem] p-12 lg:p-16 flex flex-col justify-center relative group hover:border-accent/40 transition-all duration-700 overflow-hidden">
              <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-accent/10 blur-[150px] rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
              <div className="flex items-center gap-6 mb-8 relative z-10">
                <div className="p-4 bg-green-500/10 rounded-2xl border border-green-500/20">
                  <ShieldCheck className="w-10 h-10 text-green-500" />
                </div>
                <h4 className="text-3xl lg:text-5xl font-headline font-bold tracking-tight">End-to-End <span className="text-accent">Fusion</span></h4>
              </div>
              <p className="text-base lg:text-xl text-muted-foreground mb-12 max-w-3xl leading-relaxed font-light relative z-10">
                Our architecture ensures that your digital presence isn't just connected—it's fused. Website logic, content kernels, and relationship datasets operate as a singular entity with zero-trust security paths and shared neural states.
              </p>
              <div className="flex flex-wrap gap-4 relative z-10">
                <button className="flex items-center gap-4 bg-accent text-accent-foreground px-8 py-4 rounded-2xl font-bold uppercase tracking-widest text-xs hover:scale-105 active:scale-95 transition-all group/btn shadow-xl shadow-accent/20">
                  Deploy Integrated Stack
                  <ArrowRight className="w-5 h-5 group-hover/btn:translate-x-1 transition-transform" />
                </button>
                <button className="px-8 py-4 rounded-2xl border border-white/10 bg-white/5 font-bold uppercase tracking-widest text-xs hover:bg-white/10 transition-all">
                  Review Blueprints
                </button>
              </div>
           </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes progress-glow {
          0% { opacity: 0.3; filter: brightness(1); }
          50% { opacity: 1; filter: brightness(1.5); }
          100% { opacity: 0.3; filter: brightness(1); }
        }
        .animate-spin-slow {
          animation: spin-slow 12s linear infinite;
        }
        .animate-progress-glow {
          animation: progress-glow 2s ease-in-out infinite;
        }
      `}</style>
    </section>
  );
}
