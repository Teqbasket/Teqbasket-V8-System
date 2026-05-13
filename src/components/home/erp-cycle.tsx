"use client";

import { useEffect, useRef, useState } from "react";
import { useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc } from "firebase/firestore";
import { Cpu, Layers, ShieldCheck, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import { CanvasServiceIcon } from "./canvas-icons";

const ERP_MODULES = [
  { id: "finance", label: "Financial Matrix", desc: "Real-time ledger synchronization.", type: "database" as const, color: "#0CD1F7" },
  { id: "supply", label: "Supply Mesh", desc: "Autonomous logistics propagation.", type: "ops" as const, color: "#1466CC" },
  { id: "hr", label: "HR Neural Node", desc: "Workforce optimization kernels.", type: "crm" as const, color: "#6366f1" },
  { id: "sales", label: "Sales Pipeline", desc: "Predictive revenue forecasting.", type: "strategy" as const, color: "#f43f5e" },
  { id: "inventory", label: "Inventory Synapse", desc: "Zero-latency stock tracking.", type: "cloud" as const, color: "#10b981" },
  { id: "analytics", label: "Intelligence Hub", desc: "Deep-mesh business analytics.", type: "ai" as const, color: "#f59e0b" },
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
  const displaySubtitle = settings?.erpSubtitle || "Our high-performance ERP kernels synchronize mission-critical business logic across your entire enterprise infrastructure.";

  useEffect(() => {
    setMounted(true);
    const interval = setInterval(() => {
      setActiveModule((prev) => (prev + 1) % ERP_MODULES.length);
    }, 4500);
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
    const packets: { x: number; y: number; progress: number; fromCore: boolean; moduleIdx: number }[] = [];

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
      
      const isMobile = window.innerWidth < 768;
      const radius = Math.min(cx, cy) * (isMobile ? 0.7 : 0.75);

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Central Core Glow
      const corePulse = Math.sin(frame * 0.05) * 5;
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, 60 + corePulse);
      grad.addColorStop(0, "rgba(20, 102, 204, 0.15)");
      grad.addColorStop(1, "transparent");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, 100, 0, Math.PI * 2);
      ctx.fill();

      // Connecting Mesh Lines
      ctx.setLineDash([5, 15]);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.05)";
      ctx.lineWidth = 1;

      ERP_MODULES.forEach((_, i) => {
        const angle = (i / ERP_MODULES.length) * Math.PI * 2 - Math.PI / 2;
        const px = cx + Math.cos(angle) * radius;
        const py = cy + Math.sin(angle) * radius;
        
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(px, py);
        ctx.stroke();

        // Cross-module connections
        const nextIdx = (i + 1) % ERP_MODULES.length;
        const nAngle = (nextIdx / ERP_MODULES.length) * Math.PI * 2 - Math.PI / 2;
        const npx = cx + Math.cos(nAngle) * radius;
        const npy = cy + Math.sin(nAngle) * radius;
        
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(npx, npy);
        ctx.stroke();
      });
      ctx.setLineDash([]);

      // Spawn Packets
      if (frame % 30 === 0) {
        const moduleIdx = Math.floor(Math.random() * ERP_MODULES.length);
        packets.push({
          x: cx,
          y: cy,
          progress: 0,
          fromCore: Math.random() > 0.5,
          moduleIdx: moduleIdx
        });
      }

      // Draw Packets
      packets.forEach((p, idx) => {
        p.progress += 0.012;
        const angle = (p.moduleIdx / ERP_MODULES.length) * Math.PI * 2 - Math.PI / 2;
        const targetX = cx + Math.cos(angle) * radius;
        const targetY = cy + Math.sin(angle) * radius;

        if (p.fromCore) {
          p.x = cx + (targetX - cx) * p.progress;
          p.y = cy + (targetY - cy) * p.progress;
        } else {
          p.x = targetX + (cx - targetX) * p.progress;
          p.y = targetY + (cy - targetY) * p.progress;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
        ctx.fillStyle = ERP_MODULES[p.moduleIdx].color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = ERP_MODULES[p.moduleIdx].color;
        ctx.fill();
        ctx.shadowBlur = 0;

        if (p.progress >= 1) packets.splice(idx, 1);
      });

      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(animId);
      observer.disconnect();
    };
  }, [mounted]);

  return (
    <section ref={containerRef} className="py-20 md:py-32 lg:py-48 bg-[#020305] border-y border-white/5 relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-primary/[0.02] blur-[150px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        <div className="text-center mb-16 md:mb-32 lg:mb-48">
          <div className="flex items-center justify-center gap-3 text-primary mb-6">
            <div className="p-2 bg-primary/10 rounded-lg border border-primary/20">
              <Layers className="w-6 h-6 sm:w-10 sm:h-10" />
            </div>
            <span className="font-bold uppercase tracking-[0.4em] text-[8px] sm:text-xs">Enterprise Orchestration</span>
          </div>
          <h2 className="text-4xl sm:text-6xl md:text-8xl lg:text-[10rem] xl:text-[12rem] font-editorial tracking-tighter uppercase mb-8 leading-[0.9]">
            {displayTitle} <span className="text-primary">{displayAccent}</span>
          </h2>
          <p className="text-sm sm:text-2xl text-muted-foreground max-w-3xl mx-auto leading-relaxed font-light">
            {displaySubtitle}
          </p>
        </div>

        <div className="relative aspect-square max-w-[320px] sm:max-w-[600px] md:max-w-[800px] lg:max-w-[1000px] mx-auto flex items-center justify-center mb-24 lg:mb-48">
          <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />
          
          <div className="relative z-20 w-32 h-32 sm:w-48 sm:h-48 md:w-64 md:h-64 lg:w-80 lg:h-80 bg-background border border-primary/20 rounded-[2.5rem] sm:rounded-[5rem] flex flex-col items-center justify-center text-center p-6 sm:p-12 shadow-[0_0_120px_rgba(20, 102, 204, 0.2)] group hover:border-primary/50 transition-all duration-700">
             <div className="absolute inset-0 rounded-[2.5rem] sm:rounded-[5rem] border border-primary/10 animate-ping opacity-10" />
             <div className="p-3 sm:p-6 bg-primary/10 rounded-[2rem] mb-4 sm:mb-8">
                <Cpu className="w-8 h-8 sm:w-16 sm:h-16 text-primary animate-spin" style={{ animationDuration: '6s' }} />
             </div>
             <h3 className="font-headline font-bold text-sm sm:text-4xl uppercase tracking-tighter">V8<span className="text-primary">CORE</span></h3>
             <span className="mt-2 sm:mt-4 text-[7px] sm:text-xs font-mono font-bold text-green-500 uppercase tracking-widest">Master_Handshake</span>
          </div>

          {mounted && ERP_MODULES.map((module, i) => {
            const angle = (i / ERP_MODULES.length) * Math.PI * 2 - Math.PI / 2;
            const dist = 45;

            return (
              <div 
                key={module.id}
                className={cn(
                  "absolute z-30 transition-all duration-1000 flex flex-col items-center",
                  activeModule === i ? "scale-105 sm:scale-125" : "opacity-30 grayscale-[0.4]"
                )}
                style={{
                  left: `${50 + Math.cos(angle) * dist}%`,
                  top: `${50 + Math.sin(angle) * dist}%`,
                  transform: 'translate(-50%, -50%)'
                }}
              >
                <div className={cn(
                  "p-3 sm:p-6 md:p-10 bg-secondary/30 backdrop-blur-2xl border rounded-[1.5rem] sm:rounded-[3rem] shadow-2xl transition-all duration-700",
                  activeModule === i ? "border-primary bg-primary/5 shadow-primary/20" : "border-white/5"
                )}>
                  <div className="scale-[0.6] sm:scale-100 lg:scale-125 origin-center">
                    <CanvasServiceIcon type={module.type} color={activeModule === i ? module.color : "rgba(255,255,255,0.1)"} />
                  </div>
                </div>
                <div className={cn(
                  "mt-4 sm:mt-10 text-center max-w-[100px] sm:max-w-[200px] transition-all duration-500 hidden sm:block",
                  activeModule === i ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
                )}>
                  <h4 className="font-headline font-bold text-xs sm:text-2xl uppercase tracking-widest mb-2" style={{ color: module.color }}>{module.label}</h4>
                  <p className="text-[8px] sm:text-xs text-muted-foreground font-light leading-tight">{module.desc}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 sm:gap-12">
           <div className="p-10 lg:p-16 bg-secondary/10 border border-white/5 rounded-[2.5rem] lg:rounded-[4rem] relative overflow-hidden group hover:border-primary/30 transition-all shadow-2xl">
              <div className="p-6 bg-primary/10 rounded-3xl w-fit mb-10 shadow-xl">
                <ShieldCheck className="w-10 h-10 text-primary" />
              </div>
              <h4 className="text-3xl font-headline font-bold mb-6 tracking-tight uppercase">Zero-Trust <span className="text-primary">Financials</span></h4>
              <p className="text-base sm:text-lg text-muted-foreground leading-relaxed font-light">
                Encrypted transaction nodes using 256-bit mesh standards, ensuring absolute fiscal integrity across global regions.
              </p>
           </div>
           <div className="p-10 lg:p-16 bg-secondary/10 border border-white/5 rounded-[2.5rem] lg:rounded-[4rem] relative overflow-hidden group hover:border-accent/30 transition-all shadow-2xl">
              <div className="p-6 bg-accent/10 rounded-3xl w-fit mb-10 shadow-xl">
                <Zap className="w-10 h-10 text-accent" />
              </div>
              <h4 className="text-3xl font-headline font-bold mb-6 tracking-tight uppercase">JIT <span className="text-accent">Supply Chain</span></h4>
              <p className="text-base sm:text-lg text-muted-foreground leading-relaxed font-light">
                Just-In-Time propagation logic for inventory kernels, reducing latency and maximizing efficiency in planetary logistics clusters.
              </p>
           </div>
           <div className="p-10 lg:p-16 bg-secondary/10 border border-white/5 rounded-[2.5rem] lg:rounded-[4rem] relative overflow-hidden group hover:border-primary/30 transition-all shadow-2xl md:col-span-2 lg:col-span-1">
              <div className="p-6 bg-primary/10 rounded-3xl w-fit mb-10 shadow-xl">
                <Cpu className="w-10 h-10 text-primary" />
              </div>
              <h4 className="text-3xl font-headline font-bold mb-6 tracking-tight uppercase">Agentic <span className="text-primary">Operations</span></h4>
              <p className="text-base sm:text-lg text-muted-foreground leading-relaxed font-light">
                Autonomous ERP agents monitor system health and self-heal infrastructure nodes before propagation failure occurs.
              </p>
           </div>
        </div>
      </div>
    </section>
  );
}
