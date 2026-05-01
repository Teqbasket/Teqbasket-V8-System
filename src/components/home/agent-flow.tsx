"use client";

import { useEffect, useRef, useState, useMemo } from "react";
import { useFirestore, useDoc } from "@/firebase";
import { doc } from "firebase/firestore";
import { ArrowRight, Cpu, ShieldCheck, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { CanvasServiceIcon } from "./canvas-icons";

const FLOW_STEPS = [
  {
    id: "inquiry",
    label: "Neural Inquiry",
    desc: "Ingesting requirements via NLP kernels.",
    type: "inquiry" as const,
    color: "text-blue-500",
  },
  {
    id: "analysis",
    label: "Deep Analysis",
    desc: "Cross-referencing global meshes.",
    type: "analysis" as const,
    color: "text-accent",
  },
  {
    id: "strategy",
    label: "Strategic Synthesis",
    desc: "Generating architectural blueprints.",
    type: "strategy" as const,
    color: "text-indigo-400",
  },
  {
    id: "execution",
    label: "Automated Build",
    desc: "Executing V8-accelerated pipelines.",
    type: "execution" as const,
    color: "text-primary",
  },
  {
    id: "deployment",
    label: "Global Propagation",
    desc: "Propagating assets to edge nodes.",
    type: "deployment" as const,
    color: "text-green-500",
  },
];

export function AgentFlow() {
  const db = useFirestore();
  const settingsRef = useMemo(() => db ? doc(db, "settings", "homepage") : null, [db]);
  const { data: settings } = useDoc(settingsRef);

  const [activeStep, setActiveStep] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const displayTitle = settings?.agentTitle || "Agentic";
  const displayAccent = settings?.agentAccent || "Lifecycle";
  const displaySubtitle = settings?.agentSubtitle || "Our AI agents orchestrate the entire development mesh, from initial inquiry to global propagation.";

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % FLOW_STEPS.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let frame = 0;
    let animId: number;
    let isIntersecting = false;
    const particles: { x: number; y: number; progress: number }[] = [];

    const observer = new IntersectionObserver(([entry]) => {
      isIntersecting = entry.isIntersecting;
    }, { threshold: 0.1 });

    if (containerRef.current) observer.observe(containerRef.current);

    const draw = () => {
      if (!isIntersecting) {
        animId = requestAnimationFrame(draw);
        return;
      }
      frame++;
      const rect = canvas.getBoundingClientRect();
      if (canvas.width !== rect.width || canvas.height !== rect.height) {
        canvas.width = rect.width;
        canvas.height = rect.height;
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setLineDash([8, 12]);
      ctx.lineWidth = 1;
      ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";

      const nodeCount = FLOW_STEPS.length;
      const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
      
      if (!isMobile) {
        const spacing = canvas.width / (nodeCount + 1);
        const y = canvas.height / 2.2;

        ctx.beginPath();
        for (let i = 0; i < nodeCount - 1; i++) {
          const x1 = spacing * (i + 1);
          const x2 = spacing * (i + 2);
          ctx.moveTo(x1, y);
          ctx.lineTo(x2, y);
        }
        ctx.stroke();

        if (frame % 40 === 0) {
          particles.push({
            x: spacing * (activeStep + 1),
            y: y,
            progress: 0,
          });
        }

        ctx.setLineDash([]);
        particles.forEach((p, idx) => {
          p.progress += 0.008;
          const startX = spacing * (activeStep + 1);
          const endX = spacing * ((activeStep + 1) % nodeCount + 1);
          p.x = startX + (endX - startX) * p.progress;
          
          ctx.beginPath();
          ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
          ctx.fillStyle = "hsl(216, 100%, 50%)";
          ctx.shadowBlur = 10;
          ctx.shadowColor = "hsl(216, 100%, 50%)";
          ctx.fill();
          ctx.shadowBlur = 0;

          if (p.progress >= 1) particles.splice(idx, 1);
        });
      }

      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(animId);
      observer.disconnect();
    };
  }, [activeStep]);

  return (
    <section ref={containerRef} className="py-16 md:py-24 lg:py-40 bg-background/50 border-t border-white/5 relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] md:w-[800px] md:h-[800px] bg-primary/5 blur-[80px] md:blur-[200px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        <div className="mb-12 md:mb-20 lg:mb-24">
          <div className="flex items-center gap-3 text-primary mb-4 sm:mb-6">
            <div className="p-2 bg-primary/10 rounded-lg border border-primary/20">
              <Cpu className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <span className="font-bold uppercase tracking-[0.4em] text-[8px] sm:text-xs">Autonomous Protocols</span>
          </div>
          <h2 className="text-3xl sm:text-5xl lg:text-8xl font-editorial tracking-tighter uppercase mb-6 sm:mb-8 leading-[0.9] lg:leading-none">
            {displayTitle} <span className="text-primary">{displayAccent}</span>
          </h2>
          <p className="text-xs sm:text-sm lg:text-xl text-muted-foreground max-w-2xl leading-relaxed font-light">
            {displaySubtitle}
          </p>
        </div>

        <div className="relative mb-12 md:mb-32 flex items-center overflow-x-auto pb-8 md:pb-0 custom-scrollbar">
          <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none hidden md:block" />
          
          <div className="flex md:grid md:grid-cols-5 gap-4 sm:gap-6 lg:gap-8 relative z-10 w-full min-w-[800px] md:min-w-0">
            {FLOW_STEPS.map((step, index) => (
              <div
                key={step.id}
                className={cn(
                  "flex flex-col items-center text-center p-6 sm:p-8 lg:p-10 rounded-[1.5rem] sm:rounded-[2.5rem] border transition-all duration-1000 w-[200px] md:w-auto",
                  activeStep === index 
                    ? "bg-primary/10 border-primary shadow-[0_0_40px_rgba(20, 102, 204, 0.25)] scale-[1.02] md:scale-105 md:translate-y-[-10px]" 
                    : "bg-secondary/10 border-white/5 opacity-40 grayscale md:scale-95"
                )}
              >
                <div className="mb-4 sm:mb-8 flex justify-center scale-75 sm:scale-100 origin-center">
                   <CanvasServiceIcon type={step.type} color={activeStep === index ? "hsl(216, 100%, 50%)" : "rgba(255,255,255,0.2)"} />
                </div>
                <h3 className="font-headline font-bold text-sm lg:text-xl mb-1 sm:mb-3 tracking-tight truncate w-full">{step.label}</h3>
                <p className="text-[7px] sm:text-[9px] lg:text-xs text-muted-foreground uppercase leading-relaxed tracking-wider font-medium line-clamp-3">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
           <div className="lg:col-span-4 bg-secondary/20 border border-white/5 p-6 sm:p-8 rounded-[1.5rem] sm:rounded-[2.5rem] shadow-2xl backdrop-blur-xl">
              <div className="flex items-center justify-between mb-6 sm:mb-8">
                <h4 className="text-[8px] sm:text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">Protocol Status</h4>
                <div className="flex gap-1">
                  <div className="w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full bg-green-500 animate-pulse" />
                  <div className="w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full bg-primary animate-pulse delay-150" />
                  <div className="w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full bg-accent animate-pulse delay-300" />
                </div>
              </div>
              <div className="space-y-4 sm:space-y-6">
                 <div className="flex justify-between items-center border-b border-white/5 pb-3 sm:pb-4">
                    <span className="text-[10px] sm:text-sm font-medium text-muted-foreground">Current State</span>
                    <span className="text-[10px] sm:text-sm font-mono text-primary font-bold uppercase tracking-wider">{FLOW_STEPS[activeStep].id}</span>
                 </div>
                 <div className="flex justify-between items-center border-b border-white/5 pb-3 sm:pb-4">
                    <span className="text-[10px] sm:text-sm font-medium text-muted-foreground">Inference Latency</span>
                    <span className="text-[10px] sm:text-sm font-mono text-accent font-bold">14.2ms</span>
                 </div>
                 <div className="flex justify-between items-center">
                    <span className="text-[10px] sm:text-sm font-medium text-muted-foreground">Zero-Trust Audit</span>
                    <span className="text-[10px] sm:text-sm font-mono text-green-500 flex items-center gap-1.5 sm:gap-2 font-bold tracking-tighter">
                      <ShieldCheck className="w-3 h-3 sm:w-4 sm:h-4" /> VERIFIED
                    </span>
                 </div>
              </div>
           </div>
           
           <div className="lg:col-span-8 bg-secondary/10 border border-white/5 rounded-[1.5rem] sm:rounded-[2.5rem] p-8 lg:p-12 flex flex-col justify-center relative overflow-hidden group hover:border-primary/30 transition-all duration-500">
              <div className="absolute top-0 right-0 w-48 h-48 sm:w-64 sm:h-64 bg-primary/10 blur-[80px] rounded-full pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
              <h4 className="text-xl sm:text-2xl lg:text-4xl font-headline font-bold mb-4 sm:mb-6 tracking-tight">Need a custom <span className="text-primary">Autonomous Flow?</span></h4>
              <p className="text-xs sm:text-base lg:text-lg text-muted-foreground mb-6 sm:mb-10 max-w-2xl leading-relaxed">
                We architect specialized agentic pipelines for mission-critical ERP integration and automated marketing meshes tailored to your enterprise constraints.
              </p>
              <button className="flex items-center gap-3 sm:gap-4 text-primary font-bold uppercase tracking-[0.2em] text-[10px] lg:text-sm hover:gap-6 transition-all group/btn">
                Initialize Protocol Consultation 
                <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 group-hover/btn:translate-x-1 transition-transform" />
              </button>
           </div>
        </div>
      </div>
      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar { height: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: rgba(255, 255, 255, 0.01); }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(20, 102, 204, 0.2); border-radius: 10px; }
      `}</style>
    </section>
  );
}
