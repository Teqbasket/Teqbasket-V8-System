"use client";

import { useEffect, useRef, useState } from "react";
import { Brain, Search, Cpu, Zap, Globe, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

const FLOW_STEPS = [
  {
    id: "inquiry",
    label: "Neural Inquiry",
    desc: "Ingesting business requirements via natural language processing kernels.",
    icon: Search,
    color: "text-blue-500",
  },
  {
    id: "analysis",
    label: "Deep Analysis",
    desc: "Cross-referencing global infrastructure meshes and technical constraints.",
    icon: Brain,
    color: "text-accent",
  },
  {
    id: "strategy",
    label: "Strategic Synthesis",
    desc: "Generating optimal architectural blueprints and resource allocation maps.",
    icon: Cpu,
    color: "text-indigo-400",
  },
  {
    id: "execution",
    label: "Automated Build",
    desc: "Executing V8-accelerated CI/CD pipelines with zero-trust validation.",
    icon: Zap,
    color: "text-primary",
  },
  {
    id: "deployment",
    label: "Global Deployment",
    desc: "Propagating production-ready assets to edge nodes worldwide.",
    icon: Globe,
    color: "text-green-500",
  },
];

export function AgentFlow() {
  const [activeStep, setActiveStep] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);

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
    const particles: { x: number; y: number; targetIdx: number; progress: number }[] = [];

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
      const spacing = canvas.width / (nodeCount + 1);
      const y = canvas.height / 2;

      // Draw Connection Lines
      ctx.beginPath();
      for (let i = 0; i < nodeCount - 1; i++) {
        const x1 = spacing * (i + 1);
        const x2 = spacing * (i + 2);
        ctx.moveTo(x1, y);
        ctx.lineTo(x2, y);
      }
      ctx.stroke();

      // Spawn Particles between active and next node
      if (frame % 30 === 0) {
        particles.push({
          x: spacing * (activeStep + 1),
          y: y,
          targetIdx: (activeStep + 1) % nodeCount,
          progress: 0,
        });
      }

      // Draw Animated Particles
      ctx.setLineDash([]);
      particles.forEach((p, idx) => {
        p.progress += 0.01;
        const startX = spacing * (activeStep + 1);
        const endX = spacing * ((activeStep + 1) % nodeCount + 1);
        
        // Horizontal flow
        p.x = startX + (endX - startX) * p.progress;
        
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
        ctx.fillStyle = "hsl(var(--primary))";
        ctx.fill();

        if (p.progress >= 1) particles.splice(idx, 1);
      });

      requestAnimationFrame(draw);
    };

    const anim = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(anim);
  }, [activeStep]);

  return (
    <section className="py-24 bg-background border-t border-white/5 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        <div className="mb-16">
          <div className="flex items-center gap-2 text-primary mb-4">
            <Cpu className="w-5 h-5" />
            <span className="font-bold uppercase tracking-[0.3em] text-[10px]">Autonomous Reasoning</span>
          </div>
          <h2 className="text-5xl lg:text-7xl font-editorial tracking-tight uppercase mb-6">
            Agentic <span className="text-primary">Lifecycle</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-xl">
            Our AI agents orchestrate the entire development mesh, from initial inquiry to global propagation.
          </p>
        </div>

        <div className="relative mb-20">
          <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />
          
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 relative z-10">
            {FLOW_STEPS.map((step, index) => (
              <div
                key={step.id}
                className={cn(
                  "flex flex-col items-center text-center p-6 rounded-3xl border transition-all duration-700",
                  activeStep === index 
                    ? "bg-primary/10 border-primary shadow-[0_0_30px_rgba(20,102,204,0.15)] scale-105" 
                    : "bg-secondary/10 border-white/5 grayscale opacity-40 scale-95"
                )}
              >
                <div className={cn("p-4 rounded-2xl bg-background border border-white/5 mb-6", step.color)}>
                  <step.icon className="w-8 h-8" />
                </div>
                <h3 className="font-headline font-bold text-lg mb-2">{step.label}</h3>
                <p className="text-[10px] text-muted-foreground uppercase leading-relaxed tracking-wider">
                  {step.desc}
                </p>
                
                {activeStep === index && (
                  <div className="mt-4 flex items-center gap-1">
                    <div className="w-1 h-1 rounded-full bg-primary animate-ping" />
                    <span className="text-[8px] font-mono text-primary font-bold uppercase tracking-widest">Active</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
           <Card className="bg-secondary/20 border-white/5 p-8 rounded-[2rem]">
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
                    <span className="text-xs font-mono text-green-500">VERIFIED</span>
                 </div>
              </div>
           </Card>
           
           <div className="md:col-span-2 bg-secondary/10 border border-white/5 rounded-[2rem] p-8 flex flex-col justify-center relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 blur-[60px] rounded-full pointer-events-none" />
              <h4 className="text-3xl font-headline font-bold mb-4 tracking-tight">Need a custom <span className="text-primary">Autonomous Flow?</span></h4>
              <p className="text-muted-foreground mb-8 max-w-lg">
                We can architect specialized agentic pipelines for ERP integration, automated marketing meshes, or security monitoring kernels.
              </p>
              <button className="flex items-center gap-3 text-primary font-bold uppercase tracking-widest text-xs hover:gap-4 transition-all">
                Initialize Protocol Consultation <ArrowRight className="w-4 h-4" />
              </button>
           </div>
        </div>
      </div>
    </section>
  );
}

function Card({ children, className }: { children: React.ReactNode, className?: string }) {
  return <div className={className}>{children}</div>;
}
