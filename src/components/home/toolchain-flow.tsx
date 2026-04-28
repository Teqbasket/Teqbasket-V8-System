"use client";

import { useEffect, useRef, useState } from "react";
import { Terminal, Code, Cpu, Activity, Share2, ArrowRight, Layers, Database, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import { CanvasServiceIcon } from "./canvas-icons";

const TOOL_STEPS = [
  {
    id: "authorship",
    label: "V8 Authorship",
    desc: "Low-latency isolate composition within localized IDE kernels.",
    type: "terminal" as const,
    accent: "text-blue-500",
  },
  {
    id: "versioning",
    label: "Logic Sync",
    desc: "Distributed state synchronization across global mesh nodes.",
    type: "git" as const,
    accent: "text-accent",
  },
  {
    id: "compilation",
    label: "Kernel Build",
    desc: "JIT-optimized tree-shaking and V8 isolate propagation.",
    type: "compiler" as const,
    accent: "text-primary",
  },
  {
    id: "telemetry",
    label: "Mesh Ops",
    desc: "Planetary monitoring with predictive edge-recovery logic.",
    type: "ops" as const,
    accent: "text-green-500",
  },
];

export function ToolchainFlow() {
  const [activeStep, setActiveStep] = useState(0);
  const [terminalLogs, setTerminalLogs] = useState<string[]>([]);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % TOOL_STEPS.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const logInterval = setInterval(() => {
      const logs = [
        "> teq_v8: authorship established",
        "> synching logical_kernel_v4...",
        "> git_mesh: branching successful",
        "> compiler: tree-shaking 14.2kb",
        "> isolate_v8: hydrated at edge",
        "> telemetry: 0.2ms latency in HKG",
        "> mesh: global state synced",
        "> security: zero-trust audit PASS"
      ];
      const newLog = logs[Math.floor(Math.random() * logs.length)];
      setTerminalLogs(prev => [newLog, ...prev.slice(0, 5)]);
    }, 2500);
    return () => clearInterval(logInterval);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let frame = 0;
    const packets: { x: number; y: number; progress: number; lane: number }[] = [];

    const draw = () => {
      frame++;
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      const nodeCount = TOOL_STEPS.length;
      const isMobile = window.innerWidth < 768;
      
      if (!isMobile) {
        const spacing = canvas.width / (nodeCount + 1);
        const centerY = canvas.height / 2.2;

        ctx.setLineDash([5, 15]);
        ctx.lineWidth = 1;
        ctx.strokeStyle = "rgba(255, 255, 255, 0.03)";
        
        for (let i = 0; i < nodeCount - 1; i++) {
          const x1 = spacing * (i + 1);
          const x2 = spacing * (i + 2);
          ctx.beginPath();
          ctx.moveTo(x1, centerY);
          ctx.lineTo(x2, centerY);
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(x1, centerY - 20);
          ctx.lineTo(x2, centerY - 20);
          ctx.moveTo(x1, centerY + 20);
          ctx.lineTo(x2, centerY + 20);
          ctx.globalAlpha = 0.5;
          ctx.stroke();
          ctx.globalAlpha = 1;
        }

        if (frame % 15 === 0) {
          packets.push({
            x: spacing * (activeStep + 1),
            y: centerY + (Math.floor(Math.random() * 3) - 1) * 20,
            progress: 0,
            lane: activeStep
          });
        }

        ctx.setLineDash([]);
        packets.forEach((p, idx) => {
          p.progress += 0.025;
          const startX = spacing * (p.lane + 1);
          const endX = spacing * ((p.lane + 1) % nodeCount + 1);
          p.x = startX + (endX - startX) * p.progress;
          
          const gradient = ctx.createLinearGradient(p.x - 40, p.y, p.x, p.y);
          gradient.addColorStop(0, "transparent");
          gradient.addColorStop(1, "hsla(216, 100%, 50%, 0.8)");
          
          ctx.beginPath();
          ctx.moveTo(p.x - 40, p.y);
          ctx.lineTo(p.x, p.y);
          ctx.strokeStyle = gradient;
          ctx.lineWidth = 2;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
          ctx.fillStyle = "white";
          ctx.shadowBlur = 10;
          ctx.shadowColor = "hsla(216, 100%, 50%, 0.6)";
          ctx.fill();
          ctx.shadowBlur = 0;

          if (p.progress >= 1) packets.splice(idx, 1);
        });
      }

      requestAnimationFrame(draw);
    };

    const anim = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(anim);
  }, [activeStep]);

  return (
    <section className="py-20 md:py-32 lg:py-40 bg-background relative overflow-hidden border-t border-white/5">
      <div className="absolute top-0 right-0 w-[400px] h-[400px] md:w-[800px] md:h-[800px] bg-primary/5 blur-[120px] md:blur-[200px] rounded-full pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[300px] h-[300px] md:w-[400px] md:h-[400px] bg-accent/5 blur-[100px] md:blur-[150px] rounded-full pointer-events-none" />
      
      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        <div className="flex flex-col lg:flex-row items-start lg:items-end justify-between mb-16 md:mb-20 gap-8">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3 text-primary mb-6">
              <div className="p-2.5 bg-primary/10 rounded-xl border border-primary/20 shadow-lg shadow-primary/10">
                <Code className="w-6 h-6" />
              </div>
              <span className="font-bold uppercase tracking-[0.4em] text-[10px] md:text-xs">V8 Propagation Mesh</span>
            </div>
            <h2 className="text-4xl md:text-6xl lg:text-[7rem] font-editorial tracking-tighter uppercase mb-8 leading-[0.85]">
              Toolchain <span className="text-primary">Continuum</span>
            </h2>
            <p className="text-sm md:text-lg lg:text-xl max-w-2xl leading-relaxed font-light text-muted-foreground">
              We leverage highly-specialized localized authorship environments that synchronize directly with global V8 clusters for instant code-to-edge hydration.
            </p>
          </div>
          
          <div className="hidden lg:flex flex-col items-end gap-2 bg-secondary/10 border border-white/5 p-6 rounded-3xl backdrop-blur-xl">
             <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Global Build Velocity</span>
             <span className="text-4xl font-editorial text-accent">2.4<span className="text-sm font-sans font-bold">s</span></span>
          </div>
        </div>

        <div className="relative mb-16 md:mb-24 lg:mb-32 min-h-[300px] md:min-h-[450px] flex items-center">
          <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none hidden md:block" />
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 lg:gap-12 relative z-10 w-full">
            {TOOL_STEPS.map((step, index) => (
              <div
                key={step.id}
                className={cn(
                  "group flex flex-col items-center text-center p-8 lg:p-10 rounded-2xl md:rounded-[2.5rem] border transition-all duration-1000 tech-card-glow",
                  activeStep === index 
                    ? "bg-primary/10 border-primary shadow-[0_0_60px_rgba(20, 102, 204, 0.15)] scale-105 md:scale-110 md:-translate-y-8" 
                    : "bg-secondary/10 border-white/5 opacity-40 md:opacity-30 md:grayscale-[0.5] hover:opacity-50"
                )}
              >
                <div className="mb-6 md:mb-10 transform group-hover:scale-110 transition-transform duration-500 origin-center scale-75 md:scale-100">
                   <CanvasServiceIcon 
                    type={step.type} 
                    color={activeStep === index ? "hsl(216, 100%, 50%)" : "rgba(255,255,255,0.2)"} 
                   />
                </div>
                <h3 className="font-headline font-bold text-lg md:text-xl lg:text-2xl mb-3 md:mb-4 tracking-tight">{step.label}</h3>
                <p className="text-[9px] md:text-[10px] text-muted-foreground uppercase leading-relaxed tracking-widest font-bold px-2">
                  {step.desc}
                </p>
                <div className={cn(
                  "mt-6 md:mt-8 w-full h-[1px] bg-gradient-to-r from-transparent via-primary to-transparent opacity-0 transition-opacity duration-1000",
                  activeStep === index ? "opacity-100 animate-pulse" : ""
                )} />
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
           <div className="lg:col-span-8 bg-secondary/10 border border-white/5 p-8 md:p-12 rounded-2xl md:rounded-[3rem] relative overflow-hidden group hover:border-primary/40 transition-all duration-700">
              <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_-20%,rgba(20,102,204,0.1),transparent_70%)]" />
              
              <div className="relative z-10 grid md:grid-cols-2 gap-10 lg:gap-12 h-full">
                <div className="flex flex-col justify-center">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-primary/20 rounded-lg">
                      <Layers className="w-5 h-5 text-primary" />
                    </div>
                    <h4 className="text-[10px] font-bold uppercase tracking-[0.3em] text-primary">Runtime Authorship</h4>
                  </div>
                  <h4 className="text-2xl md:text-4xl lg:text-5xl font-headline font-bold mb-6 tracking-tight">V8 Runtime <span className="text-primary">Isolates</span></h4>
                  <p className="text-muted-foreground text-sm md:text-lg leading-relaxed font-light mb-8 md:mb-10">
                    We don't just write code; we architect thread-safe isolates. Every line authored by Teqbasket engineers is optimized for the V8 execution context.
                  </p>
                  <button className="flex items-center gap-4 text-primary font-bold uppercase tracking-[0.2em] text-[10px] md:text-xs hover:gap-6 transition-all group/btn w-fit">
                    Initialize Protocol Consultation 
                    <ArrowRight className="w-5 h-5 group-hover/btn:translate-x-1 transition-transform" />
                  </button>
                </div>

                <div className="bg-background/80 backdrop-blur-2xl rounded-2xl border border-white/10 p-5 md:p-6 font-mono text-[10px] md:text-[11px] h-full shadow-2xl min-h-[200px]">
                   <div className="flex items-center justify-between mb-4 md:mb-6 border-b border-white/5 pb-3">
                      <div className="flex gap-1.5">
                        <div className="w-2 h-2 rounded-full bg-red-500/50" />
                        <div className="w-2 h-2 rounded-full bg-yellow-500/50" />
                        <div className="w-2 h-2 rounded-full bg-green-500/50" />
                      </div>
                      <span className="text-[8px] uppercase tracking-widest text-muted-foreground font-bold">teq_v8_terminal</span>
                   </div>
                   <div className="space-y-1.5 md:space-y-2">
                      {terminalLogs.map((log, i) => (
                        <div key={i} className={cn(
                          "animate-in fade-in slide-in-from-left-2",
                          log.includes('PASS') ? "text-green-500 font-bold" : 
                          log.includes('estable') ? "text-primary" : "text-muted-foreground"
                        )}>
                          {log}
                        </div>
                      ))}
                      <div className="flex items-center gap-2">
                        <span className="text-primary">$</span>
                        <span className="w-2 h-4 bg-primary animate-pulse" />
                      </div>
                   </div>
                </div>
              </div>
           </div>

           <div className="lg:col-span-4 bg-secondary/20 border border-white/5 p-8 md:p-10 rounded-2xl md:rounded-[3rem] shadow-2xl backdrop-blur-3xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-64 h-64 bg-accent/5 blur-[80px] rounded-full pointer-events-none" />
              <div className="flex items-center justify-between mb-8 md:mb-10 relative z-10">
                <h4 className="text-[10px] font-bold uppercase tracking-[0.3em] text-muted-foreground">Mesh Intelligence</h4>
                <div className="flex items-center gap-2 px-2.5 py-1 bg-green-500/10 border border-green-500/20 rounded-full">
                  <Activity className="w-3 h-3 text-green-500 animate-pulse" />
                  <span className="text-[7px] md:text-[8px] font-mono text-green-500 font-bold uppercase tracking-widest">Live Flow</span>
                </div>
              </div>
              
              <div className="space-y-5 md:space-y-6 relative z-10">
                {[
                  { label: "Isolate Count", value: "84,120", icon: <Share2 className="w-4 h-4 text-primary" />, trend: "+12%" },
                  { label: "Edge Propagation", value: "14.2ms", icon: <Activity className="w-4 h-4 text-accent" />, trend: "-2ms" },
                  { label: "State Integrity", value: "99.99%", icon: <Zap className="w-4 h-4 text-yellow-500" />, trend: "STABLE" },
                  { label: "Thread Safety", value: "VERIFIED", icon: <Database className="w-4 h-4 text-blue-400" />, trend: "PASS" },
                ].map((stat, i) => (
                  <div key={i} className="flex justify-between items-center pb-4 border-b border-white/5 last:border-0 last:pb-0">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-background rounded-lg border border-white/5 shrink-0">{stat.icon}</div>
                      <span className="text-xs md:text-sm font-medium text-muted-foreground">{stat.label}</span>
                    </div>
                    <div className="text-right">
                      <p className="text-xs md:text-sm font-mono font-bold text-foreground">{stat.value}</p>
                      <p className={cn("text-[8px] md:text-[9px] font-bold uppercase", 
                        stat.trend.includes('+') || stat.trend === 'PASS' ? "text-green-500" : "text-primary"
                      )}>{stat.trend}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-8 md:mt-10 p-4 md:p-5 bg-background/50 rounded-xl border border-white/5 border-dashed relative z-10 group-hover:border-primary/30 transition-colors">
                 <p className="text-[9px] md:text-[10px] text-muted-foreground uppercase font-bold text-center italic leading-relaxed">
                   "Kernel mesh integrity optimized for global scale."
                 </p>
              </div>
           </div>
        </div>
      </div>
    </section>
  );
}