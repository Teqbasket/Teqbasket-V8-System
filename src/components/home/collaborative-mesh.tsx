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
  const displaySubtitle = settings?.strategySubtitle || "Our elite engineering clusters synchronize human strategy with automated ERP construction.";

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    let frame = 0;
    const particles: any[] = [];
    const count = 80;

    const init = () => {
      canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight;
      particles.length = 0;
      for (let i = 0; i < count; i++) {
        particles.push({ x: Math.random() * canvas.width, y: Math.random() * canvas.height, vx: (Math.random()-0.5)*0.5, vy: (Math.random()-0.5)*0.5, size: Math.random()*1.5+0.5 });
      }
    };

    const draw = () => {
      frame++; ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1; if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI*2); ctx.fillStyle = "rgba(20, 102, 204, 0.4)"; ctx.fill();
      });
      animId = requestAnimationFrame(draw);
    };

    init(); draw();
    window.addEventListener("resize", init);
    return () => { cancelAnimationFrame(animId); window.removeEventListener("resize", init); };
  }, []);

  return (
    <section className="py-12 md:py-20 lg:py-24 bg-background border-y border-white/5 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        <div className="mb-10 md:mb-16">
          <div className="flex items-center gap-2 text-primary mb-4">
            <Zap className="w-4 h-4" />
            <span className="font-bold uppercase tracking-[0.4em] text-[8px]">Logic Synthesis Mesh</span>
          </div>
          <h2 className="text-3xl md:text-5xl lg:text-6xl font-editorial tracking-tighter uppercase mb-4 leading-none md:leading-[0.95]">
            {displayTitle} <span className="text-primary">{displayAccent}</span>
          </h2>
          <p className="text-sm md:text-lg text-muted-foreground max-w-xl leading-relaxed font-light">
            {displaySubtitle}
          </p>
        </div>
        <div className="w-full relative h-[300px] md:h-[450px] rounded-[1.5rem] md:rounded-[2.5rem] border border-white/5 bg-[#030406] overflow-hidden">
           <canvas ref={canvasRef} className="w-full h-full opacity-60" />
           <div className="absolute top-4 right-4 p-4 bg-background/60 backdrop-blur-xl border border-white/10 rounded-xl">
              <p className="text-sm md:text-lg font-headline font-bold text-primary uppercase">SYNTHESIZING_INFRA</p>
           </div>
        </div>
      </div>
    </section>
  );
}
