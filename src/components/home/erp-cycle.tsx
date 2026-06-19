"use client";

import { useEffect, useRef, useState } from "react";
import { useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc } from "firebase/firestore";
import { Cpu, Layers } from "lucide-react";
import { cn } from "@/lib/utils";
import { CanvasServiceIcon } from "./canvas-icons";

const ERP_MODULES = [
  { id: "finance", label: "Finance", type: "database" as const, color: "#0CD1F7" },
  { id: "supply", label: "Supply", type: "ops" as const, color: "#1466CC" },
  { id: "hr", label: "HR Node", type: "crm" as const, color: "#6366f1" },
  { id: "sales", label: "Sales", type: "strategy" as const, color: "#f43f5e" },
  { id: "inventory", label: "Stock", type: "cloud" as const, color: "#10b981" },
  { id: "analytics", label: "Data", type: "ai" as const, color: "#f59e0b" },
];

export function ErpCycle() {
  const db = useFirestore();
  const settingsRef = useMemoFirebase(() => db ? doc(db, "settings", "homepage") : null, [db]);
  const { data: settings } = useDoc(settingsRef);

  const [mounted, setMounted] = useState(false);
  const [activeModule, setActiveModule] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const displayTitle = settings?.erpTitle || "Enterprise";
  const displayAccent = settings?.erpAccent || "Mesh";
  const displaySubtitle = settings?.erpSubtitle || "Our high-performance ERP kernels synchronize mission-critical business logic across your entire enterprise.";

  useEffect(() => {
    setMounted(true);
    const interval = setInterval(() => setActiveModule((prev) => (prev + 1) % ERP_MODULES.length), 4000);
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

    const observer = new IntersectionObserver(([entry]) => isIntersecting = entry.isIntersecting, { threshold: 0.1 });
    if (containerRef.current) observer.observe(containerRef.current);

    const draw = () => {
      if (!isIntersecting) { animId = requestAnimationFrame(draw); return; }
      frame++;
      canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight;
      const cx = canvas.width / 2; const cy = canvas.height / 2;
      const radius = Math.min(cx, cy) * 0.7;

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setLineDash([5, 15]); ctx.strokeStyle = "rgba(0, 0, 0, 0.05)";
      ERP_MODULES.forEach((_, i) => {
        const angle = (i / ERP_MODULES.length) * Math.PI * 2 - Math.PI / 2;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius); ctx.stroke();
      });
      ctx.setLineDash([]);
      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(animId); observer.disconnect(); };
  }, [mounted]);

  return (
    <section ref={containerRef} className="py-12 md:py-20 lg:py-24 bg-background border-y border-border relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10 text-center">
        <div className="mb-12 md:mb-20">
          <div className="flex items-center justify-center gap-2 text-primary mb-4">
            <Layers className="w-5 h-5" />
            <span className="font-bold uppercase tracking-[0.4em] text-[8px]">Enterprise Orchestration</span>
          </div>
          <h2 className="text-3xl md:text-5xl lg:text-6xl font-editorial tracking-tighter uppercase mb-6 leading-none">
            {displayTitle} <span className="text-primary">{displayAccent}</span>
          </h2>
          <p className="text-sm md:text-lg text-muted-foreground max-w-xl mx-auto font-light">
            {displaySubtitle}
          </p>
        </div>

        <div className="relative aspect-square max-w-[300px] md:max-w-[600px] mx-auto flex items-center justify-center">
          <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />
          <div className="relative z-20 w-24 h-24 md:w-48 md:h-48 bg-background border border-primary/20 rounded-full flex flex-col items-center justify-center p-4 shadow-2xl">
             <div className="p-2 md:p-4 bg-primary/10 rounded-xl mb-2 shadow-sm">
                <Cpu className="w-6 h-6 md:w-10 text-primary animate-spin" style={{ animationDuration: '8s' }} />
             </div>
             <h3 className="font-headline font-bold text-[8px] md:text-xl uppercase">V8<span className="text-primary">CORE</span></h3>
          </div>
          {mounted && ERP_MODULES.map((module, i) => {
            const angle = (i / ERP_MODULES.length) * Math.PI * 2 - Math.PI / 2;
            const dist = 42;
            return (
              <div key={module.id} className={cn("absolute z-30 transition-all duration-1000", activeModule === i ? "scale-110" : "opacity-30")} style={{ left: `${50 + Math.cos(angle) * dist}%`, top: `${50 + Math.sin(angle) * dist}%`, transform: 'translate(-50%, -50%)' }}>
                <div className={cn("p-2 md:p-6 bg-secondary/30 backdrop-blur-xl border rounded-2xl shadow-xl", activeModule === i ? "border-primary" : "border-border")}>
                   <div className="scale-50 md:scale-75"><CanvasServiceIcon type={module.type} color={activeModule === i ? module.color : "gray"} /></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
