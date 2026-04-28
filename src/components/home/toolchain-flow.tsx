"use client";

import { useEffect, useRef, useState } from "react";
import { Terminal, Code, Cpu, Activity, Share2, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { CanvasServiceIcon } from "./canvas-icons";

const TOOL_STEPS = [
  {
    id: "authorship",
    label: "Authoring Hub",
    desc: "Intelligent code composition within our localized V8 IDE kernels.",
    type: "terminal" as const,
    color: "text-blue-500",
  },
  {
    id: "versioning",
    label: "Logic Sync",
    desc: "Asynchronous version control and distributed mesh synchronization.",
    type: "git" as const,
    color: "text-accent",
  },
  {
    id: "compilation",
    label: "Kernel Build",
    desc: "V8-accelerated compilation and tree-shaking optimization cycles.",
    type: "compiler" as const,
    color: "text-primary",
  },
  {
    id: "telemetry",
    label: "Real-time Ops",
    desc: "Planetary monitoring and predictive error-correction telemetry.",
    type: "ops" as const,
    color: "text-green-500",
  },
];

export function ToolchainFlow() {
  const [activeStep, setActiveStep] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % TOOL_STEPS.length);
    }, 4000);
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
      ctx.setLineDash([15, 20]);
      ctx.lineWidth = 1;
      ctx.strokeStyle = "rgba(255, 255, 255, 0.05)";

      const nodeCount = TOOL_STEPS.length;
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

        // Data Pulse Animation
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
          ctx.fillStyle = "hsl(var(--primary))";
          ctx.shadowBlur = 20;
          ctx.shadowColor = "hsl(var(--primary))";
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
    <section className="py-24 lg:py-40 bg-background relative overflow-hidden border-t border-white/5">
      <div className="absolute top-1/2 left-0 w-96 h-96 bg-primary/5 blur-[150px] rounded-full pointer-events-none" />
      
      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        <div className="mb-20">
          <div className="flex items-center gap-3 text-primary mb-6">
            <div className="p-2 bg-primary/10 rounded-lg border border-primary/20">
              <Code className="w-6 h-6" />
            </div>
            <span className="font-bold uppercase tracking-[0.4em] text-xs">Engineering Stack</span>
          </div>
          <h2 className="text-4xl lg:text-[6rem] font-editorial tracking-tighter uppercase mb-8 leading-[0.85]">
            Toolchain <span className="text-primary">Mesh</span>
          </h2>
          <p className="text-muted-foreground text-base lg:text-xl max-w-2xl leading-relaxed font-light">
            Our developers operate within a specialized kernel environment, utilizing automated toolchains for instant code propagation and planetary-scale monitoring.
          </p>
        </div>

        <div className="relative mb-24 min-h-[400px] flex items-center">
          <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none hidden md:block" />
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 lg:gap-12 relative z-10 w-full">
            {TOOL_STEPS.map((step, index) => (
              <div
                key={step.id}
                className={cn(
                  "flex flex-col items-center text-center p-10 rounded-[2.5rem] border transition-all duration-1000",
                  activeStep === index 
                    ? "bg-primary/10 border-primary shadow-[0_0_60px_rgba(20, 102, 204, 0.2)] scale-110 -translate-y-4" 
                    : "bg-secondary/10 border-white/5 opacity-30 grayscale-[0.5]"
                )}
              >
                <div className="mb-8">
                   <CanvasServiceIcon 
                    type={step.type} 
                    color={activeStep === index ? "hsl(var(--primary))" : "rgba(255,255,255,0.2)"} 
                   />
                </div>
                <h3 className="font-headline font-bold text-xl mb-4 tracking-tight">{step.label}</h3>
                <p className="text-[10px] text-muted-foreground uppercase leading-relaxed tracking-widest font-bold px-2">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
           <div className="lg:col-span-7 bg-secondary/10 border border-white/5 p-12 rounded-[3rem] relative overflow-hidden group hover:border-primary/40 transition-all duration-700">
              <div className="absolute top-0 left-0 w-64 h-64 bg-primary/10 blur-[100px] rounded-full pointer-events-none" />
              <div className="relative z-10 flex flex-col justify-center h-full">
                <h4 className="text-3xl lg:text-5xl font-headline font-bold mb-8 tracking-tight">V8 Runtime <span className="text-primary">Authorship</span></h4>
                <p className="text-muted-foreground text-lg leading-relaxed font-light mb-10 max-w-xl">
                  We don't just write code; we architect isolates. Every line authored by Teqbasket engineers is optimized for V8 execution contexts, ensuring zero-latency hydration and absolute thread safety at the edge.
                </p>
                <div className="flex gap-4">
                  <button className="flex items-center gap-4 text-primary font-bold uppercase tracking-[0.2em] text-xs hover:gap-6 transition-all group/btn">
                    Explore Repository Mesh 
                    <ArrowRight className="w-5 h-5 group-hover/btn:translate-x-1 transition-transform" />
                  </button>
                </div>
              </div>
           </div>

           <div className="lg:col-span-5 bg-secondary/20 border border-white/5 p-10 rounded-[3rem] shadow-2xl backdrop-blur-3xl">
              <div className="flex items-center justify-between mb-10">
                <h4 className="text-[10px] font-bold uppercase tracking-[0.3em] text-muted-foreground">Mesh Intelligence</h4>
                <div className="px-3 py-1 bg-green-500/10 border border-green-500/20 rounded-full">
                  <span className="text-[8px] font-mono text-green-500 font-bold uppercase tracking-widest">Live Telemetry</span>
                </div>
              </div>
              <div className="space-y-6">
                {[
                  { label: "Build Velocity", value: "2.4s", icon: <Cpu className="w-4 h-4" /> },
                  { label: "Isolate Count", value: "84,120", icon: <Share2 className="w-4 h-4" /> },
                  { label: "Edge Propagation", value: "14ms", icon: <Activity className="w-4 h-4" /> },
                  { label: "State Integrity", value: "99.99%", icon: <Terminal className="w-4 h-4" /> },
                ].map((stat, i) => (
                  <div key={i} className="flex justify-between items-center pb-4 border-b border-white/5 last:border-0 last:pb-0">
                    <div className="flex items-center gap-3 text-muted-foreground">
                      {stat.icon}
                      <span className="text-sm font-medium">{stat.label}</span>
                    </div>
                    <span className="text-sm font-mono text-primary font-bold">{stat.value}</span>
                  </div>
                ))}
              </div>
              <div className="mt-10 p-5 bg-background/50 rounded-2xl border border-white/5 border-dashed">
                 <p className="text-[10px] text-muted-foreground uppercase font-bold text-center italic">
                   "Optimizing local kernels for planetary propagation."
                 </p>
              </div>
           </div>
        </div>
      </div>
    </section>
  );
}
