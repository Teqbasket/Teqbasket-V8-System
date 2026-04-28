"use client";

import { useEffect, useRef, useState, useMemo } from "react";
import { useFirestore, useDoc } from "@/firebase";
import { doc } from "firebase/firestore";
import { ArrowRight, Globe, Database, Settings, ShieldCheck, Cpu } from "lucide-react";
import { cn } from "@/lib/utils";
import { CanvasServiceIcon } from "./canvas-icons";

const SOLUTION_STEPS = [
  { id: "interface", label: "UI Architecture", desc: "Crafting high-fidelity website interfaces with modular kernel components.", type: "interface" as const },
  { id: "cms", label: "CMS Engine", desc: "Injecting content management layers for dynamic asset propagation.", type: "cms" as const },
  { id: "crm", label: "CRM Matrix", desc: "Synchronizing relationship datasets with automated customer kernels.", type: "crm" as const },
  { id: "api", label: "API Bridge", desc: "Establishing secure cross-service tunnels for real-time data flow.", type: "api" as const },
  { id: "launch", label: "Global Mesh", desc: "Propagating the integrated ecosystem to the planetary edge.", type: "deployment" as const },
];

export function SolutionsFlow() {
  const db = useFirestore();
  const settingsRef = useMemo(() => db ? doc(db, "settings", "homepage") : null, [db]);
  const { data: settings } = useDoc(settingsRef);

  const [activeStep, setActiveStep] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);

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
    const pulses: { x: number; y: number; progress: number }[] = [];

    const draw = () => {
      frame++;
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setLineDash([5, 10]);
      ctx.lineWidth = 1;
      ctx.strokeStyle = "rgba(12, 209, 247, 0.15)";

      const nodeCount = SOLUTION_STEPS.length;
      const isMobile = window.innerWidth < 768;
      
      if (!isMobile) {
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
          p.progress += 0.015;
          const startX = spacing * (activeStep + 1);
          const endX = spacing * ((activeStep + 1) % nodeCount + 1);
          p.x = startX + (endX - startX) * p.progress;
          
          ctx.beginPath();
          ctx.arc(p.x, p.y, 6, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(12, 209, 247, 0.2)";
          ctx.fill();

          ctx.beginPath();
          ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2);
          ctx.fillStyle = "#0CD1F7";
          ctx.shadowBlur = 20;
          ctx.shadowColor = "#0CD1F7";
          ctx.fill();
          ctx.shadowBlur = 0;

          if (p.progress >= 1) pulses.splice(idx, 1);
        });
      }

      requestAnimationFrame(draw);
    };

    const anim = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(anim);
  }, [activeStep]);

  return (
    <section className="py-24 lg:py-40 bg-background relative overflow-hidden border-y border-white/5">
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-accent/5 blur-[180px] rounded-full pointer-events-none" />
      
      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        <div className="mb-20 lg:mb-32">
          <div className="flex items-center gap-3 text-accent mb-6">
            <div className="p-2.5 bg-accent/10 rounded-xl border border-accent/20">
              <Database className="w-6 h-6" />
            </div>
            <span className="font-bold uppercase tracking-[0.4em] text-xs">Ecosystem Synergy</span>
          </div>
          <h2 className="text-4xl lg:text-[7rem] font-editorial tracking-tighter uppercase mb-8 leading-[0.85]">
            {displayTitle} <span className="text-accent">{displayAccent}</span>
          </h2>
          <p className="text-muted-foreground text-base lg:text-xl max-w-2xl leading-relaxed font-light">
            {displaySubtitle}
          </p>
        </div>

        <div className="relative mb-24 min-h-[450px] flex items-center">
          <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none hidden md:block" />
          
          <div className="grid grid-cols-1 md:grid-cols-5 gap-6 lg:gap-8 relative z-10 w-full">
            {SOLUTION_STEPS.map((step, index) => (
              <div
                key={step.id}
                className={cn(
                  "flex flex-col items-center text-center p-8 lg:p-12 rounded-[2.5rem] border transition-all duration-1000 tech-card-glow",
                  activeStep === index 
                    ? "bg-accent/10 border-accent shadow-[0_0_80px_rgba(12, 209, 247, 0.15)] scale-110 -translate-y-6" 
                    : "bg-secondary/10 border-white/5 opacity-40 grayscale-[0.8]"
                )}
              >
                <div className="mb-10 flex justify-center">
                   <CanvasServiceIcon 
                    type={step.type} 
                    color={activeStep === index ? "#0CD1F7" : "rgba(255,255,255,0.1)"} 
                   />
                </div>
                <h3 className="font-headline font-bold text-xl lg:text-2xl mb-4 tracking-tight">{step.label}</h3>
                <p className="text-[10px] text-muted-foreground uppercase leading-relaxed tracking-[0.15em] font-bold px-2">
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
