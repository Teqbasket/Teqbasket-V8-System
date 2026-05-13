"use client";

import { useEffect, useState, useRef } from "react";
import { useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc } from "firebase/firestore";
import { CanvasServiceIcon } from "./canvas-icons";
import { cn } from "@/lib/utils";
import { Sparkles, Globe } from "lucide-react";

const STEPS = [
  { id: "strategy", label: "UX Strategy", icon: "strategy" as const },
  { id: "prototype", label: "Prototyping", icon: "layout" as const },
  { id: "web", label: "Web Engine", icon: "web" as const },
  { id: "mobile", label: "Mobile Kernel", icon: "mobile" as const },
  { id: "qa", label: "QA & Audit", icon: "security" as const },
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
  const displaySubtitle = settings?.devCycleSubtitle || "Our circular methodology fuses UI/UX strategy with elite engineering.";

  useEffect(() => {
    setMounted(true);
    const interval = setInterval(() => setActiveStep((prev) => (prev + 1) % STEPS.length), 4000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !mounted) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let frame = 0; let animId: number;
    const draw = () => {
      frame++; canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight;
      const cx = canvas.width / 2; const cy = canvas.height / 2;
      const radius = Math.min(cx, cy) * 0.7;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.beginPath(); ctx.arc(cx, cy, radius, 0, Math.PI * 2); ctx.strokeStyle = "rgba(255, 255, 255, 0.05)"; ctx.stroke();
      animId = requestAnimationFrame(draw);
    };
    animId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animId);
  }, [mounted]);

  return (
    <section ref={containerRef} className="py-12 md:py-20 lg:py-24 bg-background relative overflow-hidden border-t border-white/5">
       <div className="max-w-7xl mx-auto px-6 lg:px-12 text-center">
          <div className="mb-10 md:mb-16">
             <div className="flex items-center justify-center gap-2 text-primary mb-4">
                <Sparkles className="w-4 h-4 fill-current" />
                <span className="font-bold uppercase tracking-[0.4em] text-[8px]">Lifecycle Engineering</span>
             </div>
             <h2 className="text-3xl md:text-5xl lg:text-6xl font-editorial tracking-tighter uppercase mb-4 leading-none">
                {displayTitle} <span className="text-primary">{displayAccent}</span>
             </h2>
             <p className="text-sm md:text-lg text-muted-foreground max-w-xl mx-auto font-light">
                {displaySubtitle}
             </p>
          </div>
          <div className="relative aspect-square max-w-[280px] md:max-w-[500px] mx-auto flex items-center justify-center">
             <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
             <div className="relative z-20 w-20 h-24 md:w-40 md:h-48 bg-background border border-primary/20 rounded-full flex flex-col items-center justify-center shadow-xl">
                <Globe className="w-6 h-6 md:w-10 text-primary mb-2" />
                <h3 className="font-headline font-bold text-[8px] md:text-xl uppercase">TEQ<br/>OS</h3>
             </div>
             {mounted && STEPS.map((step, i) => {
                const angle = (i / STEPS.length) * Math.PI * 2 - Math.PI / 2;
                return (
                  <div key={step.id} className={cn("absolute z-30 transition-all duration-1000", activeStep === i ? "scale-110" : "opacity-30")} style={{ left: `${50 + Math.cos(angle) * 40}%`, top: `${50 + Math.sin(angle) * 40}%`, transform: 'translate(-50%, -50%)' }}>
                    <div className={cn("p-2 md:p-6 bg-secondary/30 backdrop-blur-xl border rounded-2xl", activeStep === i ? "border-primary" : "border-white/5")}>
                       <div className="scale-50 md:scale-75"><CanvasServiceIcon type={step.icon} color={activeStep === i ? "hsl(216, 100%, 50%)" : "white"} /></div>
                    </div>
                  </div>
                );
             })}
          </div>
       </div>
    </section>
  );
}
