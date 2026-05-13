"use client";

import { useEffect, useRef, useState } from "react";
import { useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc } from "firebase/firestore";
import { Database } from "lucide-react";
import { cn } from "@/lib/utils";
import { CanvasServiceIcon } from "./canvas-icons";

const SOLUTION_STEPS = [
  { id: "interface", label: "UI Architecture", desc: "Crafting interfaces.", type: "interface" as const },
  { id: "cms", label: "CMS Engine", desc: "Injecting content layers.", type: "cms" as const },
  { id: "crm", label: "CRM Matrix", desc: "Synchronizing datasets.", type: "crm" as const },
  { id: "api", label: "API Bridge", desc: "Establishing secure tunnels.", type: "api" as const },
  { id: "launch", label: "Global Mesh", desc: "Propagating to the edge.", type: "deployment" as const },
];

export function SolutionsFlow() {
  const db = useFirestore();
  const settingsRef = useMemoFirebase(() => db ? doc(db, "settings", "homepage") : null, [db]);
  const { data: settings } = useDoc(settingsRef);

  const [activeStep, setActiveStep] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const displayTitle = settings?.solutionsTitle || "Unified";
  const displayAccent = settings?.solutionsAccent || "Ecosystem";
  const displaySubtitle = settings?.solutionsSubtitle || "We fuse website interfaces, high-propagation content engines, and secure relationship kernels into a singular runtime mesh.";

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % SOLUTION_STEPS.length);
    }, 3500);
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
    const pulses: { x: number; y: number; progress: number }[] = [];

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
      ctx.setLineDash([5, 10]);
      ctx.lineWidth = 1;
      ctx.strokeStyle = "rgba(12, 209, 247, 0.1)";

      const nodeCount = SOLUTION_STEPS.length;
      const spacing = canvas.width / (nodeCount + 1);
      const y = canvas.height / 2;

      ctx.beginPath();
      for (let i = 0; i < nodeCount - 1; i++) {
        ctx.moveTo(spacing * (i + 1), y);
        ctx.lineTo(spacing * (i + 2), y);
      }
      ctx.stroke();

      if (frame % 20 === 0) {
        pulses.push({
          x: spacing * (activeStep + 1),
          y: y,
          progress: 0,
        });
      }

      ctx.setLineDash([]);
      pulses.forEach((p, idx) => {
        p.progress += 0.02;
        const startX = spacing * (activeStep + 1);
        const endX = spacing * ((activeStep + 1) % nodeCount + 1);
        p.x = startX + (endX - startX) * p.progress;
        
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
        ctx.fillStyle = "#0CD1F7";
        ctx.shadowBlur = 15;
        ctx.shadowColor = "#0CD1F7";
        ctx.fill();
        ctx.shadowBlur = 0;

        if (p.progress >= 1) pulses.splice(idx, 1);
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
    <section ref={containerRef} className="py-12 md:py-20 bg-background relative overflow-hidden border-y border-white/5">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        <div className="mb-10 md:mb-16 lg:mb-20">
          <div className="flex items-center gap-2 text-accent mb-4">
            <Database className="w-4 h-4" />
            <span className="font-bold uppercase tracking-[0.4em] text-[8px]">Ecosystem Synergy</span>
          </div>
          <h2 className="text-3xl md:text-5xl lg:text-6xl font-editorial tracking-tighter uppercase mb-4 leading-none">
            {displayTitle} <span className="text-accent">{displayAccent}</span>
          </h2>
          <p className="text-sm md:text-lg text-muted-foreground max-w-2xl leading-relaxed font-light">
            {displaySubtitle}
          </p>
        </div>

        <div className="relative mb-8 md:mb-12 min-h-[300px] md:min-h-[450px] flex items-center">
          <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none hidden md:block" />
          
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 lg:gap-8 relative z-10 w-full">
            {SOLUTION_STEPS.map((step, index) => (
              <div
                key={step.id}
                className={cn(
                  "flex flex-col items-center text-center p-6 lg:p-10 rounded-[1.5rem] md:rounded-[2.5rem] border transition-all duration-1000 tech-card-glow",
                  activeStep === index 
                    ? "bg-accent/10 border-accent shadow-xl scale-105" 
                    : "bg-secondary/10 border-white/5 opacity-40 grayscale-[0.8]"
                )}
              >
                <div className="mb-6 flex justify-center scale-75 origin-center">
                   <CanvasServiceIcon 
                    type={step.type} 
                    color={activeStep === index ? "#0CD1F7" : "rgba(255,255,255,0.1)"} 
                   />
                </div>
                <h3 className="font-headline font-bold text-lg lg:text-xl mb-2 uppercase">{step.label}</h3>
                <p className="text-[9px] text-muted-foreground uppercase tracking-widest font-bold line-clamp-2">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
