"use client";

import { useEffect, useState, useRef } from "react";
import { useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc } from "firebase/firestore";
import { CanvasServiceIcon } from "./canvas-icons";
import { cn } from "@/lib/utils";
import { Sparkles, Smartphone, Globe } from "lucide-react";

const STEPS = [
  { id: "strategy", label: "UX Strategy", icon: "strategy" as const, desc: "Mapping user journeys." },
  { id: "prototype", label: "Prototyping", icon: "layout" as const, desc: "Interactive nodes." },
  { id: "web", label: "Web Engine", icon: "web" as const, desc: "V8 interfaces." },
  { id: "mobile", label: "Mobile Kernel", icon: "mobile" as const, desc: "Native shell shell." },
  { id: "qa", label: "QA & Audit", icon: "security" as const, desc: "Zero-trust validation." },
];

export function DevelopmentCycle() {
  const db = useFirestore();
  const settingsRef = useMemoFirebase(() => db ? doc(db, "settings", "homepage") : null, [db]);
  const { data: settings } = useDoc(settingsRef);

  const [mounted, setMounted] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const displayTitle = settings?.devCycleTitle || "Development";
  const displayAccent = settings?.devCycleAccent || "Continuum";
  const displaySubtitle = settings?.devCycleSubtitle || "Our circular methodology fuses UI/UX strategy with elite web and mobile engineering, ensuring a seamless data flow across the entire digital lifecycle.";

  useEffect(() => {
    setMounted(true);
    const interval = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % STEPS.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !mounted) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let frame = 0;
    let animId: number;
    let isIntersecting = false;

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
      
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;
      
      const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
      const isLaptop = typeof window !== 'undefined' && window.innerWidth < 1440;
      const radius = Math.min(cx, cy) * (isMobile ? 0.6 : isLaptop ? 0.65 : 0.7);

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
        ctx.arc(px, py, isMobile ? 3 : 4, 0, Math.PI * 2);
        ctx.fillStyle = "hsl(216, 100%, 50%)";
        ctx.shadowBlur = 15;
        ctx.shadowColor = "hsla(216, 100%, 50%, 0.6)";
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(animId);
      observer.disconnect();
    };
  }, [mounted]);

  return (
    <section ref={containerRef} className="py-16 md:py-24 lg:py-32 xl:py-40 bg-background relative overflow-hidden border-t border-white/5">
       <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[200px] h-[200px] md:w-[600px] md:h-[600px] bg-primary/5 blur-[80px] md:blur-[150px] rounded-full pointer-events-none" />

       <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
          <div className="text-center mb-16 md:mb-20 lg:mb-24 xl:mb-32">
             <div className="flex items-center justify-center gap-2 text-primary mb-4 sm:mb-6">
                <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 fill-current" />
                <span className="font-bold uppercase tracking-[0.4em] text-[8px] sm:text-xs">Lifecycle Engineering</span>
             </div>
             <h2 className="text-3xl sm:text-5xl lg:text-6xl xl:text-[7rem] font-editorial tracking-tighter uppercase mb-4 sm:mb-8 leading-[0.9] lg:leading-none">
                {displayTitle} <span className="text-primary">{displayAccent}</span>
             </h2>
             <p className="text-xs sm:text-sm lg:text-lg xl:text-xl max-w-2xl mx-auto font-light leading-relaxed text-muted-foreground">
                {displaySubtitle}
             </p>
          </div>

          <div className="relative aspect-square max-w-[320px] sm:max-w-[450px] md:max-w-[550px] lg:max-w-[700px] xl:max-w-[800px] mx-auto flex items-center justify-center">
             <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />
             
             <div className="relative z-20 w-24 h-24 sm:w-32 sm:h-32 md:w-40 md:h-40 lg:w-48 xl:w-64 lg:h-48 xl:h-64 bg-background border border-primary/20 rounded-full flex flex-col items-center justify-center text-center p-3 md:p-6 xl:p-10 shadow-[0_0_80px_rgba(20, 102, 204, 0.15)] group hover:border-primary/50 transition-all duration-700">
                <div className="p-1.5 sm:p-2 md:p-4 xl:p-6 bg-primary/10 rounded-xl xl:rounded-2xl mb-1 sm:mb-2 md:mb-4">
                   <Globe className="w-5 h-5 md:w-8 xl:w-12 md:h-8 xl:h-12 text-primary animate-pulse" />
                </div>
                <h3 className="font-headline font-bold text-[10px] sm:text-base md:text-lg lg:text-xl xl:text-3xl leading-tight uppercase">TEQ<br/><span className="text-primary">OS</span></h3>
             </div>

             {mounted && STEPS.map((step, i) => {
                const angle = (i / STEPS.length) * Math.PI * 2 - Math.PI / 2;
                const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
                const isLaptop = typeof window !== 'undefined' && window.innerWidth < 1440;
                const dist = isMobile ? 38 : isLaptop ? 36 : 38;
                
                return (
                  <div 
                    key={step.id}
                    className={cn(
                      "absolute z-30 transition-all duration-1000 flex flex-col items-center",
                      activeStep === i ? "scale-105 md:scale-110" : "opacity-30 grayscale-[0.5]"
                    )}
                    style={{
                      left: `${50 + Math.cos(angle) * dist}%`,
                      top: `${50 + Math.sin(angle) * dist}%`,
                      transform: 'translate(-50%, -50%)'
                    }}
                  >
                    <div className={cn(
                      "p-2 sm:p-4 md:p-5 lg:p-6 xl:p-8 bg-secondary/30 backdrop-blur-3xl border rounded-xl md:rounded-[2rem] shadow-2xl transition-all duration-500",
                      activeStep === i ? "border-primary bg-primary/5 shadow-primary/20" : "border-white/5"
                    )}>
                      <div className="scale-[0.4] sm:scale-65 md:scale-90 xl:scale-100 origin-center">
                        <CanvasServiceIcon type={step.icon} color={activeStep === i ? "hsl(216, 100%, 50%)" : "rgba(255,255,255,0.2)"} />
                      </div>
                    </div>
                    <div className={cn(
                      "mt-2 text-center max-w-[80px] md:max-w-[140px] transition-all duration-500 hidden sm:block",
                      activeStep === i ? "opacity-100" : "opacity-0"
                    )}>
                      <h4 className="font-headline font-bold text-[8px] md:text-[10px] xl:text-xs uppercase tracking-widest">{step.label}</h4>
                    </div>
                  </div>
                );
             })}
          </div>

          <div className="mt-16 md:mt-24 lg:mt-32 xl:mt-40 grid md:grid-cols-2 gap-8 items-center bg-secondary/10 border border-white/5 p-6 sm:p-10 lg:p-14 xl:p-20 rounded-[2rem] md:rounded-[3rem] xl:rounded-[5rem] relative overflow-hidden group">
             <div className="absolute top-0 right-0 w-48 h-48 sm:w-64 sm:h-64 bg-primary/5 blur-[80px] rounded-full pointer-events-none group-hover:bg-primary/10 transition-colors" />
             
             <div className="relative z-10">
                <h4 className="text-2xl sm:text-3xl md:text-4xl lg:text-3xl xl:text-5xl font-headline font-bold mb-4 sm:mb-6 tracking-tight uppercase">Cross-Platform <br className="hidden lg:block"/><span className="text-primary">Synchronization</span></h4>
                <p className="text-xs sm:text-base lg:text-base xl:text-lg text-muted-foreground leading-relaxed font-light mb-6 sm:mb-10 max-w-2xl">
                   Our V8 runtime allows us to share core business logic kernels between your web interfaces and mobile native shells, reducing latency and ensuring absolute state consistency across your digital portfolio.
                </p>
                <div className="flex flex-wrap gap-3 sm:gap-4">
                   <div className="px-5 py-2 sm:px-8 sm:py-3 bg-primary/10 border border-primary/20 rounded-xl flex items-center gap-2 sm:gap-3 transition-all hover:bg-primary/20">
                      <Globe className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
                      <span className="text-[8px] sm:text-[10px] font-bold uppercase tracking-widest">Web Node</span>
                   </div>
                   <div className="px-5 py-2 sm:px-8 sm:py-3 bg-accent/10 border border-accent/20 rounded-xl flex items-center gap-2 sm:gap-3 transition-all hover:bg-accent/20">
                      <Smartphone className="w-4 h-4 sm:w-5 sm:h-5 text-accent" />
                      <span className="text-[8px] sm:text-[10px] font-bold uppercase tracking-widest">Mobile Node</span>
                   </div>
                </div>
             </div>
             
             <div className="relative z-10">
                <div className="bg-background/50 backdrop-blur-2xl border border-white/10 p-6 sm:p-10 xl:p-14 rounded-2xl sm:rounded-[2.5rem] xl:rounded-[3.5rem] shadow-2xl">
                   <div className="space-y-4 sm:space-y-6">
                      <div className="flex justify-between items-center pb-3 sm:pb-4 border-b border-white/5">
                         <span className="text-muted-foreground text-[10px] sm:text-sm uppercase tracking-widest font-bold">Velocity</span>
                         <span className="font-mono text-primary font-bold text-xs sm:text-base xl:text-lg">4.2ms / region</span>
                      </div>
                      <div className="flex justify-between items-center pb-3 sm:pb-4 border-b border-white/5">
                         <span className="text-muted-foreground text-[10px] sm:text-sm uppercase tracking-widest font-bold">Logic Shared</span>
                         <span className="font-mono text-accent font-bold text-xs sm:text-base xl:text-lg">98.4%</span>
                      </div>
                      <div className="flex justify-between items-center">
                         <span className="text-muted-foreground text-[10px] sm:text-sm uppercase tracking-widest font-bold">QA Status</span>
                         <span className="font-mono text-green-500 font-bold tracking-tighter flex items-center gap-2 text-xs sm:text-base xl:text-lg">
                           <Sparkles className="w-3.5 h-3.5" /> SUCCESS_ALL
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
