"use client";

import { useEffect, useRef, useMemo } from "react";
import { useFirestore, useDoc } from "@/firebase";
import { doc } from "firebase/firestore";
import { Zap } from "lucide-react";

export function CollaborativeMesh() {
  const db = useFirestore();
  const settingsRef = useMemo(() => db ? doc(db, "settings", "homepage") : null, [db]);
  const { data: settings } = useDoc(settingsRef);

  const canvasRef = useRef<HTMLCanvasElement>(null);

  const displayTitle = settings?.strategyTitle || "Strategic";
  const displayAccent = settings?.strategyAccent || "Synergy";
  const displaySubtitle = settings?.strategySubtitle || "Our elite engineering clusters synchronize human strategy with automated ERP construction at the planetary edge.";

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    let frame = 0;

    interface Particle {
      x: number;
      y: number;
      tx: number;
      ty: number;
      size: number;
      color: string;
      speed: number;
      phase: number;
      transformed: boolean;
    }

    const particles: Particle[] = [];
    const particleCount = 100;

    const init = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * (window.devicePixelRatio || 1);
      canvas.height = rect.height * (window.devicePixelRatio || 1);
      ctx.scale(window.devicePixelRatio || 1, window.devicePixelRatio || 1);

      particles.length = 0;
      for (let i = 0; i < particleCount; i++) {
        createParticle(rect.width, rect.height);
      }
    };

    const createParticle = (w: number, h: number) => {
      const isInput = Math.random() > 0.3;
      particles.push({
        x: isInput ? -50 : Math.random() * w,
        y: Math.random() * h,
        tx: w / 2,
        ty: h / 2,
        size: Math.random() * 2 + 1,
        color: isInput ? "hsla(190, 100%, 50%, 0.4)" : "hsla(216, 100%, 50%, 0.4)",
        speed: Math.random() * 1.5 + 0.5,
        phase: Math.random() * Math.PI * 2,
        transformed: false,
      });
    };

    const draw = () => {
      frame++;
      const w = canvas.width / (window.devicePixelRatio || 1);
      const h = canvas.height / (window.devicePixelRatio || 1);
      const cx = w / 2;
      const cy = h / 2;

      ctx.clearRect(0, 0, w, h);

      // --- 1. Background Grid & Field ---
      ctx.strokeStyle = "rgba(255, 255, 255, 0.02)";
      ctx.lineWidth = 0.5;
      const step = 40;
      for (let x = 0; x < w; x += step) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      }
      for (let y = 0; y < h; y += step) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }

      // --- 2. Transformation Nexus Core ---
      const coreSize = 80 + Math.sin(frame * 0.05) * 10;
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreSize * 1.5);
      grad.addColorStop(0, "rgba(20, 102, 204, 0.1)");
      grad.addColorStop(0.5, "rgba(12, 209, 247, 0.05)");
      grad.addColorStop(1, "transparent");
      
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, coreSize * 1.5, 0, Math.PI * 2);
      ctx.fill();

      // Nexus Rings
      ctx.lineWidth = 1;
      for (let i = 0; i < 3; i++) {
        const r = coreSize * (0.6 + i * 0.3) + Math.sin(frame * 0.02 + i) * 10;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.strokeStyle = i === 1 ? "rgba(12, 209, 247, 0.2)" : "rgba(20, 102, 204, 0.1)";
        ctx.setLineDash([5, 15]);
        ctx.stroke();
      }
      ctx.setLineDash([]);

      // --- 3. Particle Flow ---
      particles.forEach((p, i) => {
        p.phase += 0.02;
        
        if (!p.transformed) {
          // Move towards nexus
          const dx = cx - p.x;
          const dy = cy - p.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          
          if (dist < 40) {
            p.transformed = true;
            p.color = "hsl(216, 100%, 50%)";
            p.speed *= 2.5;
          } else {
            p.x += (dx / dist) * p.speed;
            p.y += (dy / dist) * p.speed + Math.sin(p.phase) * 0.5;
          }
        } else {
          // Flow out of nexus as structured data
          p.x += p.speed;
          p.y += Math.sin(p.x * 0.01) * 2;
          
          if (p.x > w + 50) {
            particles.splice(i, 1);
            createParticle(w, h);
          }
        }

        // Draw connections for nearby particles
        if (p.transformed) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - 20, p.y);
          ctx.strokeStyle = "rgba(20, 102, 204, 0.15)";
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.transformed ? p.size * 1.2 : p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        if (p.transformed) {
          ctx.shadowBlur = 10;
          ctx.shadowColor = p.color;
        }
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      animId = requestAnimationFrame(draw);
    };

    init();
    draw();
    window.addEventListener("resize", init);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", init);
    };
  }, []);

  return (
    <section className="py-16 md:py-24 lg:py-40 bg-background border-y border-white/5 relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-primary/[0.02] blur-[150px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        <div className="mb-12 md:mb-20 lg:mb-24">
          <div className="flex items-center gap-3 text-primary mb-4 sm:mb-6">
            <div className="p-2 bg-primary/10 rounded-lg border border-primary/20">
              <Zap className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <span className="font-bold uppercase tracking-[0.4em] text-[8px] sm:text-xs">Data Transformation Engine</span>
          </div>
          <h2 className="text-3xl sm:text-5xl lg:text-[7rem] font-editorial tracking-tighter uppercase mb-6 sm:mb-8 leading-[0.9] lg:leading-[0.85]">
            {displayTitle} <span className="text-primary">{displayAccent}</span>
          </h2>
          <p className="text-xs sm:text-sm lg:text-xl text-muted-foreground max-w-2xl leading-relaxed font-light">
            {displaySubtitle}
          </p>
        </div>

        <div className="w-full relative h-[400px] sm:h-[550px] md:h-[600px] lg:h-[700px] rounded-[1.5rem] sm:rounded-[3rem] border border-white/5 bg-[#050608] overflow-hidden shadow-2xl group transition-all duration-700 hover:bg-[#08090C]">
           <div className="absolute inset-0 bg-gradient-to-br from-primary/[0.03] to-transparent pointer-events-none" />
           <canvas ref={canvasRef} className="w-full h-full opacity-90" />
           
           <div className="absolute top-6 right-6 p-4 bg-background/50 backdrop-blur-xl border border-white/10 rounded-xl">
              <div className="flex items-center gap-2 mb-2">
                 <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                 <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">Logic Synth Status</span>
              </div>
              <p className="text-lg font-headline font-bold text-primary">OPTIMIZING_MESH</p>
           </div>
        </div>
      </div>
    </section>
  );
}
