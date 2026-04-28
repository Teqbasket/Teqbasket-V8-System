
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
    }, 3500);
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
      ctx.setLineDash([5, 5]);
      ctx.lineWidth = 1;
      ctx.strokeStyle = "rgba(255, 255, 255, 0.05)";

      const nodeCount = FLOW_STEPS.length;
      const isMobile = window.innerWidth < 768;
      
      if (!isMobile) {
        const spacing = canvas.width / (nodeCount + 1);
        const y = canvas.height / 2;

        ctx.beginPath();
        for (let i = 0; i < nodeCount - 1; i++) {
          const x1 = spacing * (i + 1);
          const x2 = spacing * (i + 2);
          ctx.moveTo(x1, y);
          ctx.lineTo(x2, y);
        }
        ctx.stroke();

        if (frame % 30 === 0) {
          particles.push({
            x: spacing * (activeStep + 1),
            y: y,
            progress: 0,
          });
        }

        ctx.setLineDash([]);
        particles.forEach((p, idx) => {
          p.progress += 0.01;
          const startX = spacing * (activeStep + 1);
          const endX = spacing * ((activeStep + 1) % nodeCount + 1);
          p.x = startX + (endX - startX) * p.progress;
          
          ctx.beginPath();
          ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
          ctx.fillStyle = "hsl(var(--primary))";
          ctx.fill();

          if (p.progress >= 1) particles.splice(idx, 1);
        });
      }

      requestAnimationFrame(draw);
    };

    const anim = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(anim);
  }, [activeStep]);

  return (
    <section className="py-20 lg:py-24 bg-background/50 border-t border-white/5 relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] lg:w-[600px] lg:h-[600px] bg-primary/5 blur-[80px] lg:blur-[150px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        <div className="mb-12 lg:mb-16">
          <div className="flex items-center gap-2 text-primary mb-4">
            <Cpu className="w-5 h-5" />
            <span className="font-bold uppercase tracking-[0.3em] text-[10px]">Autonomous Reasoning</span>
          </div>
          <h2 className="text-4xl lg:text-7xl font-editorial tracking-tight uppercase mb-6">
            {displayTitle} <span className="text-primary">{displayAccent}</span>
          </h2>
          <p className="text-muted-foreground text-base lg:text-lg max-w-xl leading-relaxed">
            {displaySubtitle}
          </p>
        </div>

        <div className="relative mb-12 lg:mb-20 min-h-[300px] flex items-center">
          <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none hidden md:block" />
          
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 lg:gap-6 relative z-10 w-full">
            {FLOW_STEPS.map((step, index) => (
              <div
                key={step.id}
                className={cn(
                  "flex flex-col items-center text-center p-6 lg:p-8 rounded-2xl lg:rounded-3xl border transition-all duration-700",
                  activeStep === index 
                    ? "bg-primary/10 border-primary shadow-[0_0_30px_rgba(20, 102, 204, 0.2)] scale-[1.02] md:scale-105" 
                    : "bg-secondary/10 border-white/5 grayscale opacity-40 md:scale-95"
                )}
              >
                <div className="mb-4 lg:mb-6 flex justify-center">
                   <CanvasServiceIcon type={step.type} color={activeStep === index ? "hsl(var(--primary))" : "rgba(255,255,255,0.3)"} />
                </div>
                <h3 className="font-headline font-bold text-base lg:text-lg mb-2">{step.label}</h3>
                <p className="text-[10px] text-muted-foreground uppercase leading-relaxed tracking-wider line-clamp-2 px-2">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
           <div className="bg-secondary/20 border border-white/5 p-6 lg:p-8 rounded-[1.5rem] lg:rounded-[2rem]">
              <h4 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-4">Protocol Status</h4>
              <div className="space-y-4">
                 <div className="flex justify-between items-center border-b border-white/5 pb-2">
                    <span className="text-xs">Current State</span>
                    <span className="text-xs font-mono text-primary font-bold uppercase">{FLOW_STEPS[activeStep].id}</span>
                 </div>
                 <div className="flex justify-between items-center border-b border-white/5 pb-2">
                    <span className="text-xs">Inference Latency</span>
                    <span className="text-xs font-mono text-accent">14ms</span>
                 </div>
                 <div className="flex justify-between items-center">
                    <span className="text-xs">Zero-Trust Audit</span>
                    <span className="text-xs font-mono text-green-500 flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3" /> VERIFIED
                    </span>
                 </div>
              </div>
           </div>
           
           <div className="lg:col-span-2 bg-secondary/10 border border-white/5 rounded-[1.5rem] lg:rounded-[2rem] p-6 lg:p-8 flex flex-col justify-center relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 blur-[60px] rounded-full pointer-events-none" />
              <h4 className="text-2xl lg:text-3xl font-headline font-bold mb-4 tracking-tight">Need a custom <span className="text-primary">Autonomous Flow?</span></h4>
              <p className="text-sm lg:text-base text-muted-foreground mb-6 lg:mb-8 max-w-lg">
                We can architect specialized agentic pipelines for ERP integration, automated marketing meshes, or security monitoring kernels.
              </p>
              <button className="flex items-center gap-3 text-primary font-bold uppercase tracking-widest text-[10px] lg:text-xs hover:gap-4 transition-all">
                Initialize Protocol Consultation <ArrowRight className="w-4 h-4" />
              </button>
           </div>
        </div>
      </div>
    </section>
  );
}
