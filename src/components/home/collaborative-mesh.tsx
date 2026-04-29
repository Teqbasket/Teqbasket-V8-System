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

      // --- 1. Architectural Logic Grid ---
      ctx.strokeStyle = "rgba(255, 255, 255, 0.02)";
      ctx.lineWidth = 0.5;
      const step = 60;
      const gridOffset = (frame * 0.2) % step;
      for (let x = gridOffset; x < w; x += step) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      }
      for (let y = gridOffset; y < h; y += step) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }

      // --- 2. Transformation Nexus Core (High-Perf Processor Style) ---
      const coreSize = 90 + Math.sin(frame * 0.04) * 12;
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreSize * 1.8);
      grad.addColorStop(0, "rgba(20, 102, 204, 0.15)");
      grad.addColorStop(0.4, "rgba(12, 209, 247, 0.08)");
      grad.addColorStop(1, "transparent");
      
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, coreSize * 2, 0, Math.PI * 2);
      ctx.fill();

      // Nexus Hardware Rings
      for (let i = 0; i < 4; i++) {
        const rotation = frame * (0.01 / (i + 1));
        const r = coreSize * (0.5 + i * 0.4);
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(rotation * (i % 2 === 0 ? 1 : -1));
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 0.6);
        ctx.strokeStyle = i === 1 ? "rgba(12, 209, 247, 0.4)" : "rgba(20, 102, 204, 0.2)";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }

      // --- 3. Structured Data Flow ---
      particles.forEach((p, i) => {
        p.phase += 0.03;
        
        if (!p.transformed) {
          // Move towards nexus logic
          const dx = cx - p.x;
          const dy = cy - p.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          
          if (dist < 50) {
            p.transformed = true;
            p.color = "hsl(216, 100%, 50%)";
            p.speed *= 3;
            // Immediate sync flash
            ctx.beginPath();
            ctx.arc(p.x, p.y, 15, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(12, 209, 247, 0.2)";
            ctx.fill();
          } else {
            // Strategic path logic
            const approachSpeed = p.speed * (dist / 100);
            p.x += (dx / dist) * Math.max( approachSpeed, 1.2 );
            p.y += (dy / dist) * Math.max( approachSpeed, 0.8 ) + Math.sin(p.phase) * 0.4;
          }
        } else {
          // Propagate out as Synthesized Infrastructure
          p.x += p.speed;
          // Follow an architectural sine wave
          p.y = cy + Math.sin(p.x * 0.02 + p.lane) * (p.lane * 15);
          
          if (p.x > w + 100) {
            particles.splice(i, 1);
            createParticle(w, h);
          }
        }

        // Draw Logic Tunnels
        if (p.transformed && frame % 2 === 0) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - 30, p.y);
          ctx.strokeStyle = "rgba(20, 102, 204, 0.2)";
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }

        // Render Packet Node
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.transformed ? p.size * 1.5 : p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        
        if (p.transformed) {
          ctx.shadowBlur = 15;
          ctx.shadowColor = p.color;
          // Technical Square Marker
          ctx.strokeRect(p.x - 4, p.y - 4, 8, 8);
          ctx.strokeStyle = p.color;
        }
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      // --- 4. Central Hub Spark ---
      ctx.beginPath();
      ctx.arc(cx, cy, 6, 0, Math.PI * 2);
      ctx.fillStyle = "#fff";
      ctx.shadowBlur = 20;
      ctx.shadowColor = "hsl(216, 100%, 50%)";
      ctx.fill();
      ctx.shadowBlur = 0;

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
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-primary/[0.03] blur-[150px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        <div className="mb-12 md:mb-20 lg:mb-24">
          <div className="flex items-center gap-3 text-primary mb-4 sm:mb-6">
            <div className="p-2 bg-primary/10 rounded-lg border border-primary/20">
              <Zap className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <span className="font-bold uppercase tracking-[0.4em] text-[8px] sm:text-xs">Logic Synthesis Mesh</span>
          </div>
          <h2 className="text-3xl sm:text-5xl lg:text-[7rem] font-editorial tracking-tighter uppercase mb-6 sm:mb-8 leading-[0.9] lg:leading-[0.85]">
            {displayTitle} <span className="text-primary">{displayAccent}</span>
          </h2>
          <p className="text-xs sm:text-sm lg:text-xl text-muted-foreground max-w-2xl leading-relaxed font-light">
            {displaySubtitle}
          </p>
        </div>

        <div className="w-full relative h-[450px] sm:h-[600px] md:h-[650px] lg:h-[750px] rounded-[1.5rem] sm:rounded-[4rem] border border-white/5 bg-[#030406] overflow-hidden shadow-2xl group transition-all duration-700 hover:bg-[#050608]">
           <div className="absolute inset-0 bg-gradient-to-br from-primary/[0.05] to-transparent pointer-events-none" />
           <canvas ref={canvasRef} className="w-full h-full opacity-95" />
           
           <div className="absolute top-6 right-6 p-5 bg-background/60 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-2xl animate-in fade-in zoom-in duration-700">
              <div className="flex items-center gap-3 mb-3">
                 <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                 <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest font-bold">V8_Transformation_Node</span>
              </div>
              <p className="text-xl font-headline font-bold text-primary tracking-tighter">SYNTHESIZING_INFRA</p>
              <div className="mt-3 h-1 w-full bg-white/5 rounded-full overflow-hidden">
                 <div className="h-full bg-primary animate-progress-glow" style={{ width: '84%' }} />
              </div>
           </div>

           <div className="absolute bottom-6 left-6 p-4 bg-primary/5 backdrop-blur-md border border-primary/10 rounded-xl">
              <p className="text-[9px] font-mono text-primary/60 uppercase tracking-[0.3em] font-bold">Continuum Phase: ARCHITECTURAL_REFINEMENT</p>
           </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes progress-glow {
          0% { opacity: 0.6; transform: translateX(-100%); }
          50% { opacity: 1; }
          100% { opacity: 0.6; transform: translateX(100%); }
        }
        .animate-progress-glow {
          animation: progress-glow 3s infinite;
        }
      `}</style>
    </section>
  );
}
