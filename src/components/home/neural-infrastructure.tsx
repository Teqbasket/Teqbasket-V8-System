"use client";

import { useEffect, useRef } from "react";
import { useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc } from "firebase/firestore";
import { MousePointer2 } from "lucide-react";

export function NeuralInfrastructure() {
  const db = useFirestore();
  const settingsRef = useMemoFirebase(() => db ? doc(db, "settings", "homepage") : null, [db]);
  const { data: settings } = useDoc(settingsRef);

  const canvasRef = useRef<HTMLCanvasElement>(null);

  const displayTitle = settings?.infraTitle || "Neural";
  const displayAccent = settings?.infraAccent || "Infrastructure";
  const displaySubtitle = settings?.infraSubtitle || "A high-performance mesh of self-assembling UI kernels and adaptive layouts, built on high-concurrency V8 runtimes.";

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let frame = 0;
    let animationFrameId: number;

    const uiElements: any[] = [];

    const init = () => {
      const rect = canvas.getBoundingClientRect();
      width = canvas.width = rect.width * (window.devicePixelRatio || 1);
      height = canvas.height = rect.height * (window.devicePixelRatio || 1);
      ctx.scale(window.devicePixelRatio || 1, window.devicePixelRatio || 1);
      
      const logicW = rect.width;
      const logicH = rect.height;

      uiElements.length = 0;
      uiElements.push({ type: "box", x: 50, y: 50, w: logicW - 100, h: 40, opacity: 0, delay: 0 });
      if (logicW > 768) {
        uiElements.push({ type: "box", x: 50, y: 100, w: 150, h: logicH - 150, opacity: 0, delay: 20 });
      }
      const startX = logicW > 768 ? 220 : 50;
      const contentW = logicW > 768 ? logicW - 270 : logicW - 100;
      
      for(let i=0; i<4; i++) {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const cardW = (contentW - 20) / 2;
        uiElements.push({ 
          type: "box", 
          x: startX + col * (cardW + 15), 
          y: 100 + row * 130, 
          w: cardW, 
          h: 110, 
          opacity: 0, 
          delay: 40 + i * 10 
        });
      }
    };

    const draw = () => {
      frame++;
      const logicW = canvas.width / (window.devicePixelRatio || 1);
      const logicH = canvas.height / (window.devicePixelRatio || 1);

      ctx.clearRect(0, 0, logicW, logicH);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.02)";
      ctx.lineWidth = 0.5;
      for (let x = 0; x < logicW; x += 30) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, logicH); ctx.stroke();
      }
      for (let y = 0; y < logicH; y += 30) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(logicW, y); ctx.stroke();
      }

      uiElements.forEach((el) => {
        if (frame > el.delay) el.opacity = Math.min(el.opacity + 0.02, 1);
        if (el.opacity <= 0) return;
        ctx.lineWidth = 1;
        ctx.strokeStyle = `rgba(12, 209, 247, ${el.opacity * 0.3})`;
        ctx.fillStyle = `rgba(12, 209, 247, ${el.opacity * 0.03})`;
        ctx.beginPath();
        ctx.roundRect(el.x, el.y, el.w, el.h, 4);
        ctx.fill();
        ctx.stroke();
      });

      const cursorX = logicW / 2 + Math.cos(frame * 0.02) * (logicW / 4);
      const cursorY = logicH / 2 + Math.sin(frame * 0.03) * (logicH / 4);
      ctx.fillStyle = "rgba(12, 209, 247, 0.8)";
      ctx.beginPath();
      ctx.moveTo(cursorX, cursorY); ctx.lineTo(cursorX + 8, cursorY + 12); ctx.lineTo(cursorX + 3, cursorY + 10); ctx.lineTo(cursorX, cursorY + 15); ctx.closePath(); ctx.fill();

      animationFrameId = requestAnimationFrame(draw);
    };

    init(); draw();
    window.addEventListener('resize', init);
    return () => { cancelAnimationFrame(animationFrameId); window.removeEventListener('resize', init); };
  }, []);

  return (
    <section className="py-12 md:py-20 bg-background relative overflow-hidden border-t border-white/5">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        <div className="mb-10 md:mb-16">
          <div className="flex items-center gap-2 text-accent mb-4">
            <MousePointer2 className="w-4 h-4" />
            <span className="font-bold uppercase tracking-[0.4em] text-[8px]">Self-Assembling Interfaces</span>
          </div>
          <h2 className="text-3xl md:text-5xl lg:text-6xl font-editorial tracking-tighter uppercase mb-4 leading-none md:leading-[0.95]">
            {displayTitle} <span className="text-accent">{displayAccent}</span>
          </h2>
          <p className="text-sm md:text-lg text-muted-foreground max-w-2xl leading-relaxed font-light">
            {displaySubtitle}
          </p>
        </div>

        <div className="w-full relative h-[350px] md:h-[500px] rounded-[1.5rem] md:rounded-[2.5rem] border border-white/5 bg-[#08090C] overflow-hidden shadow-2xl">
           <canvas ref={canvasRef} className="w-full h-full opacity-90" />
           <div className="absolute bottom-6 right-6 p-4 bg-background/50 backdrop-blur-xl border border-white/10 rounded-xl shadow-2xl">
              <span className="text-[7px] font-bold uppercase tracking-widest text-muted-foreground block mb-2">Node Status</span>
              <p className="text-base md:text-xl font-headline font-bold text-accent">HYDRATING_NODE</p>
           </div>
        </div>
      </div>
    </section>
  );
}
