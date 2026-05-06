"use client";

import { useEffect, useRef } from "react";
import { useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc } from "firebase/firestore";
import { Zap } from "lucide-react";

export function CollaborativeMesh() {
  const db = useFirestore();
  const settingsRef = useMemoFirebase(() => db ? doc(db, "settings", "homepage") : null, [db]);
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
      lane: number;
    }

    const particles: Particle[] = [];
    const particleCount = 120;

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
      const lane = Math.floor(Math.random() * 5);
      const isInput = Math.random() > 0.4;
      particles.push({
        x: isInput ? -50 : Math.random() * w,
        y: isInput ? (h / 6) + (lane * (h / 8)) : Math.random() * h,
        tx: w / 2,
        ty: h / 2,
        size: Math.random() * 2 + 1,
        color: isInput ? "hsla(190, 100%, 50%, 0.4)" : "hsla(216, 100%, 50%, 0.4)",
        speed: Math.random() * 1.5 + 0.8,
        phase: Math.random() * Math.PI * 2,
        transformed: false,
        lane: lane,
      });
    };

    const draw = () => {
      frame++;
      const w = canvas.width / (window.devicePixelRatio || 1);
      const h = canvas.height / (window.devicePixelRatio || 1);
      const cx = w / 2;
      const cy = h / 2;

      ctx.clearRect(0, 0, w, h);

      // Strategic Grid
      ctx.strokeStyle = "rgba(255, 255, 255, 0.02)";
      ctx.lineWidth = 0.5;
      const step = 60;
      for (let x = (frame * 0.2) % step; x < w; x += step) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      }
      for (let y = (frame * 0.2) % step; y < h; y += step) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }

      particles.forEach((p, i) => {
        p.phase += 0.03;
        
        if (!p.transformed) {
          const dx = cx - p.x;
          const dy = cy - p.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          
          if (dist < 50) {
            p.transformed = true;
            p.color = "hsl(216, 100%, 50%)";
            p.speed *= 3;
          } else {
            // Strategic path logic
            const approachSpeed = p.speed * (dist / 100);
            p.x += (dx / dist) * Math.max(approachSpeed, 1.2);
            p.y += (dy / dist) * Math.max(approachSpeed, 0.8) + Math.sin(p.phase) * 0.4;
          }
        } else {
          p.x += p.speed;
          p.y = cy + Math.sin(p.x * 0.02 + p.lane) * (p.lane * 15);
          if (p.x > w + 100) {
            particles.splice(i, 1);
            createParticle(w, h);
          }
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.transformed ? p.size * 1.5 : p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.shadowBlur = p.transformed ? 10 : 0;
        ctx.shadowColor = p.color;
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
      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        <div className="mb-12 md:mb-20 lg:mb-24">
          <div className="flex items-center gap-3 text-primary mb-4">
            <div className="p-2 bg-primary/10 rounded-lg border border-primary/20">
              <Zap className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <span className="font-bold uppercase tracking-[0.4em] text-[8px] sm:text-xs">Logic Synthesis Mesh</span>
          </div>
          <h2 className="text-3xl sm:text-5xl lg:text-[7rem] font-editorial tracking-tighter uppercase mb-6 leading-[0.9]">
            {displayTitle} <span className="text-primary">{displayAccent}</span>
          </h2>
          <p className="text-xs sm:text-sm lg:text-xl text-muted-foreground max-w-2xl leading-relaxed font-light">
            {displaySubtitle}
          </p>
        </div>

        <div className="w-full relative h-[450px] sm:h-[600px] md:h-[650px] rounded-[1.5rem] sm:rounded-[4rem] border border-white/5 bg-[#030406] overflow-hidden">
           <canvas ref={canvasRef} className="w-full h-full opacity-95" />
           <div className="absolute top-6 right-6 p-5 bg-background/60 backdrop-blur-2xl border border-white/10 rounded-2xl">
              <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest font-bold">V8_Transformation_Node</span>
              <p className="text-xl font-headline font-bold text-primary tracking-tighter">SYNTHESIZING_INFRA</p>
           </div>
        </div>
      </div>
    </section>
  );
}
