"use client";

import { useEffect, useRef, useState } from "react";
import { useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc } from "firebase/firestore";
import { Cpu, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { CanvasServiceIcon } from "./canvas-icons";

const FLOW_STEPS = [
  { id: "inquiry", label: "Neural Inquiry", desc: "Ingesting requirements.", type: "inquiry" as const },
  { id: "analysis", label: "Deep Analysis", desc: "Cross-referencing meshes.", type: "analysis" as const },
  { id: "strategy", label: "Strategic Synthesis", desc: "Generating blueprints.", type: "strategy" as const },
  { id: "execution", label: "Automated Build", desc: "V8-accelerated pipelines.", type: "execution" as const },
  { id: "deployment", label: "Global Propagation", desc: "Propagating to edge nodes.", type: "deployment" as const },
];

export function AgentFlow() {
  const db = useFirestore();
  const settingsRef = useMemoFirebase(() => db ? doc(db, "settings", "homepage") : null, [db]);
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
      const spacing = canvas.width / (nodeCount + 1);
      const y = canvas.height / 2;

      ctx.beginPath();
      for (let i = 0; i < nodeCount - 1; i++) {
        ctx.moveTo(spacing * (i + 1), y);
        ctx.lineTo(spacing * (i + 2), y);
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

      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(animId);
      observer.disconnect();
    };
  }, [activeStep]);

  return (
    <section ref={containerRef} className="py-20 md:py-32 lg:py-48 bg-background/50 border-t border-white/5 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        <div className="mb-16 md:mb-24 lg:mb-40">
          <div className="flex items-center gap-3 text-primary mb-6 sm:mb-10">
            <div className="p-2 bg-primary/10 rounded-lg border border-primary/20">
              <Cpu className="w-6 h-6 sm:w-8 sm:h-8" />
            </div>
            <span className="font-bold uppercase tracking-[0.4em] text-[8px] sm:text-xs">Autonomous Protocols</span>
          </div>
          <h2 className="text-4xl sm:text-6xl md:text-8xl lg:text-[10rem] xl:text-[12rem] font-editorial tracking-tighter uppercase mb-6 sm:mb-10 leading-[0.9] lg:leading-none">
            {displayTitle} <span className="text-primary">{displayAccent}</span>
          </h2>
          <p className="text-sm md:text-2xl text-muted-foreground max-w-3xl leading-relaxed font-light">
            {displaySubtitle}
          </p>
        </div>

        <div className="relative mb-12 md:mb-40 flex items-center">
          <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none hidden md:block" />
          
          <div className="grid grid-cols-1 md:grid-cols-5 gap-6 sm:gap-10 lg:gap-12 relative z-10 w-full">
            {FLOW_STEPS.map((step, index) => (
              <div
                key={step.id}
                className={cn(
                  "flex flex-col items-center text-center p-8 sm:p-12 lg:p-16 rounded-[2rem] sm:rounded-[4rem] border transition-all duration-1000",
                  activeStep === index 
                    ? "bg-primary/10 border-primary shadow-[0_0_60px_rgba(20, 102, 204, 0.25)] scale-[1.02] md:scale-110 md:translate-y-[-15px]" 
                    : "bg-secondary/10 border-white/5 opacity-40 grayscale md:scale-95"
                )}
              >
                <div className="mb-6 sm:mb-12 flex justify-center scale-100 sm:scale-125 lg:scale-150 origin-center">
                   <CanvasServiceIcon type={step.type} color={activeStep === index ? "hsl(216, 100%, 50%)" : "rgba(255,255,255,0.2)"} />
                </div>
                <h3 className="font-headline font-bold text-base lg:text-2xl mb-2 sm:mb-4 tracking-tight uppercase w-full">{step.label}</h3>
                <p className="text-[8px] sm:text-xs lg:text-sm text-muted-foreground uppercase leading-relaxed tracking-widest font-bold line-clamp-2">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-secondary/20 border border-white/5 p-8 sm:p-12 rounded-[2rem] sm:rounded-[4rem] shadow-2xl backdrop-blur-xl max-w-2xl">
           <div className="flex items-center justify-between mb-8 sm:mb-12">
             <h4 className="text-[10px] sm:text-sm font-bold uppercase tracking-[0.3em] text-muted-foreground">Protocol Status</h4>
             <div className="flex gap-2">
               <div className="w-2 h-2 sm:w-3 sm:h-3 rounded-full bg-green-500 animate-pulse" />
               <div className="w-2 h-2 sm:w-3 sm:h-3 rounded-full bg-primary animate-pulse delay-150" />
               <div className="w-2 h-2 sm:w-3 sm:h-3 rounded-full bg-accent animate-pulse delay-300" />
             </div>
           </div>
           <div className="space-y-6 sm:space-y-10">
              <div className="flex justify-between items-center border-b border-white/5 pb-4 sm:pb-6">
                 <span className="text-[10px] sm:text-lg font-medium text-muted-foreground uppercase tracking-widest">Current State</span>
                 <span className="text-[10px] sm:text-xl font-mono text-primary font-bold uppercase tracking-widest">{FLOW_STEPS[activeStep].id}</span>
              </div>
              <div className="flex justify-between items-center border-b border-white/5 pb-4 sm:pb-6">
                 <span className="text-[10px] sm:text-lg font-medium text-muted-foreground uppercase tracking-widest">Inference Latency</span>
                 <span className="text-[10px] sm:text-xl font-mono text-accent font-bold tracking-tighter">14.2ms</span>
              </div>
              <div className="flex justify-between items-center">
                 <span className="text-[10px] sm:text-lg font-medium text-muted-foreground uppercase tracking-widest">Zero-Trust Audit</span>
                 <span className="text-[10px] sm:text-xl font-mono text-green-500 flex items-center gap-2 sm:gap-4 font-bold tracking-tighter">
                   <ShieldCheck className="w-4 h-4 sm:w-6 sm:h-6" /> VERIFIED
                 </span>
              </div>
           </div>
        </div>
      </div>
    </section>
  );
}
