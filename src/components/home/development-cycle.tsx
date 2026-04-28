"use client";

import { useEffect, useState, useRef, useMemo } from "react";
import { useFirestore, useDoc } from "@/firebase";
import { doc } from "firebase/firestore";
import { CanvasServiceIcon } from "./canvas-icons";
import { cn } from "@/lib/utils";
import { Sparkles, Smartphone, Globe } from "lucide-react";

const STEPS = [
  { id: "strategy", label: "UX Strategy", icon: "strategy" as const, desc: "Mapping user journeys & business logic kernels." },
  { id: "prototype", label: "Prototyping", icon: "layout" as const, desc: "High-fidelity wireframes & interactive nodes." },
  { id: "web", label: "Web Engine", icon: "web" as const, desc: "Constructing V8-accelerated responsive interfaces." },
  { id: "mobile", label: "Mobile Kernel", icon: "mobile" as const, desc: "Engineering cross-platform native performance." },
  { id: "qa", label: "QA & Audit", icon: "security" as const, desc: "Zero-trust validation & performance tests." },
];

export function DevelopmentCycle() {
  const db = useFirestore();
  const settingsRef = useMemo(() => db ? doc(db, "settings", "homepage") : null, [db]);
  const { data: settings } = useDoc(settingsRef);

  const [activeStep, setActiveStep] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const displayTitle = settings?.devCycleTitle || "Development";
  const displayAccent = settings?.devCycleAccent || "Continuum";
  const displaySubtitle = settings?.devCycleSubtitle || "Our circular methodology fuses UI/UX strategy with elite web and mobile engineering, ensuring a seamless data flow across the entire digital lifecycle.";

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % STEPS.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let frame = 0;
    const draw = () => {
      frame++;
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;
      
      const isMobile = window.innerWidth < 768;
      const radius = Math.min(cx, cy) * (isMobile ? 0.65 : 0.7);

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.05)";
      ctx.lineWidth = 1;
      ctx.setLineDash([10, 15]);
      ctx.stroke();
      ctx.setLineDash([]);

      const pulseCount = 3;
      for (let i = 0; i < pulseCount; i++) {
        const offset = (frame * 0.005 + (i / pulseCount)) % 1;
        const angle = offset * Math.PI * 2;
        const px = cx + Math.cos(angle) * radius;
        const py = cy + Math.sin(angle) * radius;

        ctx.beginPath();
        ctx.arc(px, py, 4, 0, Math.PI * 2);
        ctx.fillStyle = "hsl(216, 100%, 50%)";
        ctx.shadowBlur = 15;
        ctx.shadowColor = "hsla(216, 100%, 50%, 0.6)";
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      requestAnimationFrame(draw);
    };

    const anim = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(anim);
  }, []);

  return (
    <section className="py-16 md:py-24 lg:py-40 bg-background relative overflow-hidden border-t border-white/5">
       <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[200px] h-[200px] md:w-[600px] md:h-[600px] bg-primary/5 blur-[80px] md:blur-[150px] rounded-full pointer-events-none" />

       <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
          <div className="text-center mb-16 md:mb-24 lg:mb-32">
             <div className="flex items-center justify-center gap-2 text-primary mb-4 sm:mb-6">
                <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 fill-current" />
                <span className="font-bold uppercase tracking-[0.4em] text-[8px] sm:text-xs">Lifecycle Engineering</span>
             </div>
             <h2 className="text-3xl sm:text-5xl lg:text-[7rem] font-editorial tracking-tighter uppercase mb-4 sm:mb-8 leading-[0.9] lg:leading-none">
                {displayTitle} <span className="text-primary">{displayAccent}</span>
             </h2>
             <p className="text-xs sm:text-sm lg:text-xl max-w-2xl mx-auto font-light leading-relaxed text-muted-foreground">
                {displaySubtitle}
             </p>
          </div>

          <div className="relative aspect-square max-w-[280px] sm:max-w-[450px] md:max-w-[600px] lg:max-w-[800px] mx-auto flex items-center justify-center mb-12 md:mb-0">
             <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />
             
             <div className="relative z-20 w-20 h-24 sm:w-32 sm:h-32 md:w-40 md:h-40 lg:w-56 lg:h-56 bg-background border border-primary/20 rounded-full flex flex-col items-center justify-center text-center p-3 md:p-6 shadow-[0_0_80px_rgba(20, 102, 204, 0.15)] group hover:border-primary/50 transition-all duration-700">
                <div className="absolute inset-0 rounded-full border border-primary/10 animate-ping opacity-20" />
                <div className="p-1.5 sm:p-2 md:p-4 bg-primary/10 rounded-xl mb-1 sm:mb-2 md:mb-4">
                   <Globe className="w-5 h-5 md:w-10 md:h-10 text-primary animate-pulse" />
                </div>
                <h3 className="font-headline font-bold text-[8px] sm:text-base md:text-xl lg:text-2xl leading-tight">TEQ<br/><span className="text-primary">OS</span></h3>
             </div>

             {STEPS.map((step, i) => {
                const angle = (i / STEPS.length) * Math.PI * 2 - Math.PI / 2;
                const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
                const dist = isMobile ? 42 : 38;
                return (
                  <div 
                    key={step.id}
                    className={cn(
                      "absolute z-30 transition-all duration-1000 flex flex-col items-center",
                      activeStep === i ? "scale-105 md:scale-110" : "opacity-30 md:opacity-40 grayscale-[0.5]"
                    )}
                    style={{
                      left: `${50 + Math.cos(angle) * dist}%`,
                      top: `${50 + Math.sin(angle) * dist}%`,
                      transform: 'translate(-50%, -50%)'
                    }}
                  >
                    <div className={cn(
                      "p-2 sm:p-3 md:p-6 lg:p-8 bg-secondary/20 backdrop-blur-3xl border rounded-xl md:rounded-[2rem] shadow-2xl transition-all duration-500",
                      activeStep === i ? "border-primary bg-primary/5 shadow-primary/20" : "border-white/5"
                    )}>
                      <div className="scale-[0.5] sm:scale-75 md:scale-100 origin-center">
                        <CanvasServiceIcon type={step.icon} color={activeStep === i ? "hsl(216, 100%, 50%)" : "rgba(255,255,255,0.2)"} />
                      </div>
                    </div>
                    <div className={cn(
                      "mt-2 sm:mt-4 text-center max-w-[80px] md:max-w-[140px] transition-opacity duration-500 hidden sm:block",
                      activeStep === i ? "opacity-100" : "opacity-0"
                    )}>
                      <h4 className="font-headline font-bold text-[10px] md:text-base uppercase tracking-widest">{step.label}</h4>
                      <p className="text-[7px] md:text-[10px] text-muted-foreground mt-0.5 md:mt-2 font-light leading-tight">{step.desc}</p>
                    </div>
                  </div>
                );
             })}
          </div>

          <div className="mt-12 md:mt-32 grid md:grid-cols-2 gap-6 md:gap-8 items-center bg-secondary/10 border border-white/5 p-6 sm:p-8 md:p-12 lg:p-16 rounded-[1.5rem] md:rounded-[4rem] relative overflow-hidden group">
             <div className="absolute top-0 right-0 w-48 h-48 sm:w-64 sm:h-64 bg-primary/5 blur-[80px] rounded-full pointer-events-none group-hover:bg-primary/10 transition-colors" />
             
             <div className="relative z-10">
                <h4 className="text-xl sm:text-2xl md:text-4xl lg:text-5xl font-headline font-bold mb-4 sm:mb-6 tracking-tight">Cross-Platform <span className="text-primary">Synchronization</span></h4>
                <p className="text-xs sm:text-sm lg:text-lg text-muted-foreground leading-relaxed font-light mb-6 sm:mb-8 lg:mb-10">
                   Our V8 runtime allows us to share core business logic kernels between your web interfaces and mobile native shells, reducing latency and ensuring absolute state consistency.
                </p>
                <div className="flex flex-wrap gap-2 sm:gap-4">
                   <div className="px-4 py-1.5 sm:px-6 sm:py-3 bg-primary/10 border border-primary/20 rounded-lg sm:rounded-xl flex items-center gap-2">
                      <Globe className="w-3 h-3 sm:w-5 sm:h-5 text-primary" />
                      <span className="text-[7px] sm:text-[10px] font-bold uppercase tracking-widest">Web Node</span>
                   </div>
                   <div className="px-4 py-1.5 sm:px-6 sm:py-3 bg-accent/10 border border-accent/20 rounded-lg sm:rounded-xl flex items-center gap-2">
                      <Smartphone className="w-3 h-3 sm:w-5 sm:h-5 text-accent" />
                      <span className="text-[7px] sm:text-[10px] font-bold uppercase tracking-widest">Mobile Node</span>
                   </div>
                </div>
             </div>
             
             <div className="relative z-10 mt-6 md:mt-0">
                <div className="absolute inset-0 bg-primary/20 blur-[80px] rounded-full opacity-50" />
                <div className="relative bg-background/50 backdrop-blur-2xl border border-white/10 p-5 sm:p-10 rounded-xl sm:rounded-[3rem] shadow-2xl">
                   <div className="space-y-3 sm:space-y-6">
                      <div className="flex justify-between items-center pb-2 sm:pb-4 border-b border-white/5">
                         <span className="text-muted-foreground text-[8px] sm:text-sm">Deployment Velocity</span>
                         <span className="font-mono text-primary font-bold text-[10px] sm:text-base">4.2ms / region</span>
                      </div>
                      <div className="flex justify-between items-center pb-2 sm:pb-4 border-b border-white/5">
                         <span className="text-muted-foreground text-[8px] sm:text-sm">Logic Shared State</span>
                         <span className="font-mono text-accent font-bold text-[10px] sm:text-base">98.4%</span>
                      </div>
                      <div className="flex justify-between items-center">
                         <span className="text-muted-foreground text-[8px] sm:text-sm">QA Pass Rate</span>
                         <span className="font-mono text-green-500 font-bold tracking-tighter flex items-center gap-1.5 text-[10px] sm:text-base">
                           <Sparkles className="w-2.5 h-2.5 sm:w-3 sm:h-3" /> SUCCESS_ALL
                         </span>
                      </div>
                   </div>
                </div>
             </div>
          </div>
       </div>
    </section>
  );
}