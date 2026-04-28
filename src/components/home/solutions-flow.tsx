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
      ctx.strokeStyle = "rgba(20, 209, 247, 0.1)";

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

        // Data Pulse Animation logic
        if (frame % 30 === 0) {
          pulses.push({
            x: spacing * (activeStep + 1),
            y: y,
            progress: 0,
          });
        }

        ctx.setLineDash([]);
        pulses.forEach((p, idx) => {
          p.progress += 0.01;
          const startX = spacing * (activeStep + 1);
          const endX = spacing * ((activeStep + 1) % nodeCount + 1);
          p.x = startX + (endX - startX) * p.progress;
          
          ctx.beginPath();
          ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
          ctx.fillStyle = "hsl(var(--accent))";
          ctx.shadowBlur = 15;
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
    <section className="py-24 lg:py-40 bg-background relative overflow-hidden">
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-accent/5 blur-[150px] rounded-full pointer-events-none" />
      
      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        <div className="mb-20 lg:mb-32">
          <div className="flex items-center gap-3 text-accent mb-6">
            <div className="p-2 bg-accent/10 rounded-lg border border-accent/20">
              <Database className="w-6 h-6" />
            </div>
            <span className="font-bold uppercase tracking-[0.4em] text-xs">Ecosystem Integration</span>
          </div>
          <h2 className="text-4xl lg:text-8xl font-editorial tracking-tight uppercase mb-8 leading-none">
            Unified <span className="text-accent">Ecosystem</span>
          </h2>
          <p className="text-muted-foreground text-base lg:text-xl max-w-2xl leading-relaxed">
            We orchestrate the complex interplay between web interfaces, content engines, and relationship datasets into a single, high-performance runtime.
          </p>
        </div>

        <div className="relative mb-24 min-h-[400px] flex items-center">
          <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none hidden md:block" />
          
          <div className="grid grid-cols-1 md:grid-cols-5 gap-6 lg:gap-8 relative z-10 w-full">
            {SOLUTION_STEPS.map((step, index) => (
              <div
                key={step.id}
                className={cn(
                  "flex flex-col items-center text-center p-8 lg:p-12 rounded-[2.5rem] border transition-all duration-700",
                  activeStep === index 
                    ? "bg-accent/10 border-accent shadow-[0_0_50px_rgba(12, 209, 247, 0.2)] scale-110 -translate-y-4" 
                    : "bg-secondary/10 border-white/5 opacity-40"
                )}
              >
                <div className="mb-10 flex justify-center">
                   <CanvasServiceIcon type={step.type} color={activeStep === index ? "hsl(var(--accent))" : "rgba(255,255,255,0.1)"} />
                </div>
                <h3 className="font-headline font-bold text-xl lg:text-2xl mb-4 tracking-tight">{step.label}</h3>
                <p className="text-xs text-muted-foreground uppercase leading-relaxed tracking-widest font-bold px-4">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
           <div className="bg-secondary/20 border border-white/5 p-10 rounded-[3rem] backdrop-blur-xl">
              <div className="flex items-center gap-4 mb-10">
                <Settings className="w-5 h-5 text-accent animate-spin-slow" />
                <h4 className="text-sm font-bold uppercase tracking-widest">Runtime Logic</h4>
              </div>
              <div className="space-y-6">
                {[
                  { label: "Sync Latency", value: "0.8ms", color: "text-accent" },
                  { label: "DB Connectivity", value: "OPTIMIZED", color: "text-green-500" },
                  { label: "V8 Isolate Cache", value: "99.2%", color: "text-primary" },
                ].map((stat, i) => (
                  <div key={i} className="flex justify-between items-center border-b border-white/5 pb-4 last:border-0 last:pb-0">
                    <span className="text-sm text-muted-foreground">{stat.label}</span>
                    <span className={cn("text-xs font-mono font-bold", stat.color)}>{stat.value}</span>
                  </div>
                ))}
              </div>
           </div>

           <div className="lg:col-span-2 bg-secondary/10 border border-white/5 rounded-[3rem] p-12 flex flex-col justify-center relative group hover:border-accent/40 transition-all duration-500 overflow-hidden">
              <div className="absolute top-0 right-0 w-80 h-80 bg-accent/10 blur-[120px] rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="flex items-center gap-4 mb-8">
                <ShieldCheck className="w-8 h-8 text-green-500" />
                <h4 className="text-3xl font-headline font-bold">End-to-End Integrity</h4>
              </div>
              <p className="text-lg text-muted-foreground mb-10 max-w-3xl leading-relaxed">
                Our architecture ensures that your website, CMS, and CRM aren't just connected—they're fused into a singular logical unit with shared security kernels and real-time state synchronization.
              </p>
              <button className="flex items-center gap-4 text-accent font-bold uppercase tracking-widest text-sm hover:gap-6 transition-all group/btn">
                Deploy Integrated Stack
                <ArrowRight className="w-5 h-5 group-hover/btn:translate-x-1 transition-transform" />
              </button>
           </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-spin-slow {
          animation: spin-slow 8s linear infinite;
        }
      `}</style>
    </section>
  );
}
