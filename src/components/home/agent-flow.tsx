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
    desc: "Ingesting business requirements via natural language processing kernels.",
    type: "inquiry" as const,
    color: "text-blue-500",
  },
  {
    id: "analysis",
    label: "Deep Analysis",
    desc: "Cross-referencing global infrastructure meshes and technical constraints.",
    type: "analysis" as const,
    color: "text-accent",
  },
  {
    id: "strategy",
    label: "Strategic Synthesis",
    desc: "Generating optimal architectural blueprints and resource allocation maps.",
    type: "strategy" as const,
    color: "text-indigo-400",
  },
  {
    id: "execution",
    label: "Automated Build",
    desc: "Executing V8-accelerated CI/CD pipelines with zero-trust validation.",
    type: "execution" as const,
    color: "text-primary",
  },
  {
    id: "deployment",
    label: "Global Deployment",
    desc: "Propagating production-ready assets to edge nodes worldwide.",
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
    const particles: { x: number; y: number; progress: number }[] = [];

    const draw = () => {
      frame++;
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setLineDash([8, 12]);
      ctx.lineWidth = 1;
      ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";

      const nodeCount = FLOW_STEPS.length;
      const isMobile = window.innerWidth < 768;
      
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

        // Data Pulse Animation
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
          ctx.fillStyle = "hsl(216, 100%, 50%)"; // Standard HSL string
          ctx.shadowBlur = 10;
          ctx.shadowColor = "hsl(216, 100%, 50%)";
          ctx.fill();
          ctx.shadowBlur = 0;

          if (p.progress >= 1) particles.splice(idx, 1);
        });
      }

      requestAnimationFrame(draw);
    };

    const anim = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(anim);
  }, [activeStep]);

  return (
    <section className="py-24 lg:py-40 bg-background/50 border-t border-white/5 relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] lg:w-[800px] lg:h-[800px] bg-primary/5 blur-[100px] lg:blur-[200px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        <div className="mb-16 lg:mb-24">
          <div className="flex items-center gap-3 text-primary mb-6">
            <div className="p-2 bg-primary/10 rounded-lg border border-primary/20">
              <Cpu className="w-6 h-6" />
            </div>
            <span className="font-bold uppercase tracking-[0.4em] text-xs">Autonomous Protocols</span>
          </div>
          <h2 className="text-4xl lg:text-8xl font-editorial tracking-tight uppercase mb-8 leading-none">
            {displayTitle} <span className="text-primary">{displayAccent}</span>
          </h2>
          <p className="text-muted-foreground text-base lg:text-xl max-w-2xl leading-relaxed">
            {displaySubtitle}
          </p>
        </div>

        <div className="relative mb-20 lg:mb-32 min-h-[350px] flex items-center">
          <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none hidden md:block" />
          
          <div className="grid grid-cols-1 md:grid-cols-5 gap-6 lg:gap-8 relative z-10 w-full">
            {FLOW_STEPS.map((step, index) => (
              <div
                key={step.id}
                className={cn(
                  "flex flex-col items-center text-center p-8 lg:p-10 rounded-3xl border transition-all duration-1000",
                  activeStep === index 
                    ? "bg-primary/10 border-primary shadow-[0_0_40px_rgba(20, 102, 204, 0.25)] scale-[1.05] md:translate-y-[-10px]" 
                    : "bg-secondary/10 border-white/5 grayscale opacity-30 md:scale-95"
                )}
              >
                <div className="mb-8 flex justify-center">
                   <CanvasServiceIcon type={step.type} color={activeStep === index ? "hsl(216, 100%, 50%)" : "rgba(255,255,255,0.2)"} />
                </div>
                <h3 className="font-headline font-bold text-lg lg:text-xl mb-3 tracking-tight">{step.label}</h3>
                <p className="text-[11px] lg:text-xs text-muted-foreground uppercase leading-relaxed tracking-wider font-medium line-clamp-3 px-2">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
           <div className="lg:col-span-4 bg-secondary/20 border border-white/5 p-8 lg:p-10 rounded-[2.5rem] shadow-2xl backdrop-blur-xl">
              <div className="flex items-center justify-between mb-8">
                <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">Protocol Status</h4>
                <div className="flex gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                  <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse delay-150" />
                  <div className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse delay-300" />
                </div>
              </div>
              <div className="space-y-6">
                 <div className="flex justify-between items-center border-b border-white/5 pb-4">
                    <span className="text-sm font-medium text-muted-foreground">Current State</span>
                    <span className="text-sm font-mono text-primary font-bold uppercase tracking-wider">{FLOW_STEPS[activeStep].id}</span>
                 </div>
                 <div className="flex justify-between items-center border-b border-white/5 pb-4">
                    <span className="text-sm font-medium text-muted-foreground">Inference Latency</span>
                    <span className="text-sm font-mono text-accent font-bold">14.2ms</span>
                 </div>
                 <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-muted-foreground">Zero-Trust Audit</span>
                    <span className="text-sm font-mono text-green-500 flex items-center gap-2 font-bold tracking-tighter">
                      <ShieldCheck className="w-4 h-4" /> VERIFIED_PASSED
                    </span>
                 </div>
              </div>
           </div>
           
           <div className="lg:col-span-8 bg-secondary/10 border border-white/5 rounded-[2.5rem] p-10 lg:p-12 flex flex-col justify-center relative overflow-hidden group hover:border-primary/30 transition-all duration-500">
              <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 blur-[100px] rounded-full pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
              <h4 className="text-3xl lg:text-4xl font-headline font-bold mb-6 tracking-tight">Need a custom <span className="text-primary">Autonomous Flow?</span></h4>
              <p className="text-base lg:text-lg text-muted-foreground mb-10 max-w-2xl leading-relaxed">
                We architect specialized agentic pipelines for mission-critical ERP integration, automated marketing meshes, and predictive security monitoring kernels tailored to your specific enterprise constraints.
              </p>
              <button className="flex items-center gap-4 text-primary font-bold uppercase tracking-[0.2em] text-xs lg:text-sm hover:gap-6 transition-all group/btn">
                Initialize Protocol Consultation 
                <ArrowRight className="w-5 h-5 group-hover/btn:translate-x-1 transition-transform" />
              </button>
           </div>
        </div>
      </div>
    </section>
  );
}
