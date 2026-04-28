"use client";

import { useEffect, useRef, useMemo } from "react";
import { useFirestore, useDoc } from "@/firebase";
import { doc } from "firebase/firestore";
import { Layers, Box } from "lucide-react";

export function NeuralInfrastructure() {
  const db = useFirestore();
  const settingsRef = useMemo(() => db ? doc(db, "settings", "homepage") : null, [db]);
  const { data: settings } = useDoc(settingsRef);

  const canvasRef = useRef<HTMLCanvasElement>(null);

  const displayTitle = settings?.infraTitle || "Neural";
  const displayAccent = settings?.infraAccent || "Infrastructure";
  const displaySubtitle = settings?.infraSubtitle || "A high-performance mesh of self-assembling UI kernels and adaptive layouts, built on high-concurrency V8 runtimes for planetary scale.";

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let frame = 0;
    let animationFrameId: number;

    const blocks: {
      x: number;
      y: number;
      w: number;
      h: number;
      opacity: number;
      speed: number;
      delay: number;
    }[] = [];

    const init = () => {
      const rect = canvas.getBoundingClientRect();
      width = canvas.width = rect.width * (window.devicePixelRatio || 1);
      height = canvas.height = rect.height * (window.devicePixelRatio || 1);
      ctx.scale(window.devicePixelRatio || 1, window.devicePixelRatio || 1);
      
      const logicW = rect.width;
      const logicH = rect.height;

      blocks.length = 0;
      const count = logicW < 768 ? 8 : 15;
      for (let i = 0; i < count; i++) {
        blocks.push({
          x: Math.random() * (logicW - 100) + 50,
          y: Math.random() * (logicH - 80) + 40,
          w: Math.random() * 80 + 40,
          h: Math.random() * 40 + 20,
          opacity: 0,
          speed: Math.random() * 0.01 + 0.005,
          delay: Math.random() * 100,
        });
      }
    };

    const draw = () => {
      frame++;
      const logicW = canvas.width / (window.devicePixelRatio || 1);
      const logicH = canvas.height / (window.devicePixelRatio || 1);

      ctx.clearRect(0, 0, logicW, logicH);
      
      // Draw Logic Mesh Grid
      ctx.strokeStyle = "rgba(255, 255, 255, 0.03)";
      ctx.lineWidth = 1;
      const gridSize = 40;
      for (let x = 0; x < logicW; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, logicH);
        ctx.stroke();
      }
      for (let y = 0; y < logicH; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(logicW, y);
        ctx.stroke();
      }

      // Draw Connection Web
      ctx.setLineDash([5, 15]);
      ctx.strokeStyle = "rgba(20, 102, 204, 0.1)";
      for (let i = 0; i < blocks.length; i++) {
        for (let j = i + 1; j < blocks.length; j++) {
          const dist = Math.sqrt((blocks[i].x - blocks[j].x) ** 2 + (blocks[i].y - blocks[j].y) ** 2);
          if (dist < (logicW < 768 ? 150 : 250)) {
            ctx.beginPath();
            ctx.moveTo(blocks[i].x + blocks[i].w/2, blocks[i].y + blocks[i].h/2);
            ctx.lineTo(blocks[j].x + blocks[j].w/2, blocks[j].y + blocks[j].h/2);
            ctx.stroke();
          }
        }
      }
      ctx.setLineDash([]);

      // Draw V8 Kernel Blocks
      blocks.forEach((block) => {
        if (frame > block.delay) {
          block.opacity += block.speed;
          if (block.opacity > 1) block.opacity = 0;
        }

        ctx.lineWidth = 1.5;
        ctx.strokeStyle = `rgba(12, 209, 247, ${block.opacity * 0.4})`;
        ctx.fillStyle = `rgba(12, 209, 247, ${block.opacity * 0.05})`;
        
        ctx.beginPath();
        ctx.roundRect(block.x, block.y, block.w, block.h, 8);
        ctx.fill();
        ctx.stroke();

        // High-velocity code pulse inside block
        const codeLines = 3;
        const gap = block.h / (codeLines + 1);
        ctx.strokeStyle = `rgba(12, 209, 247, ${block.opacity * 0.2})`;
        for(let i=1; i<=codeLines; i++) {
            ctx.beginPath();
            ctx.moveTo(block.x + 8, block.y + i * gap);
            ctx.lineTo(block.x + block.w - 8, block.y + i * gap);
            ctx.stroke();
        }
      });

      animationFrameId = requestAnimationFrame(draw);
    };

    init();
    draw();
    window.addEventListener('resize', init);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', init);
    };
  }, []);

  return (
    <section className="py-16 md:py-24 lg:py-40 bg-background relative overflow-hidden border-t border-white/5">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        <div className="mb-12 md:mb-20 lg:mb-24">
          <div className="flex items-center gap-3 text-accent mb-4 sm:mb-6">
            <div className="p-2 bg-accent/10 rounded-lg border border-accent/20">
              <Box className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <span className="font-bold uppercase tracking-[0.4em] text-[8px] sm:text-xs">Architectural Core</span>
          </div>
          <h2 className="text-3xl sm:text-5xl lg:text-8xl font-editorial tracking-tighter uppercase mb-6 sm:mb-8 leading-[0.9] lg:leading-none">
            {displayTitle} <span className="text-accent">{displayAccent}</span>
          </h2>
          <p className="text-xs sm:text-sm lg:text-xl text-muted-foreground max-w-2xl leading-relaxed font-light">
            {displaySubtitle}
          </p>
        </div>

        <div className="w-full relative h-[350px] sm:h-[500px] md:h-[650px] rounded-[1.5rem] sm:rounded-[3rem] border border-white/5 bg-secondary/10 overflow-hidden shadow-2xl group transition-all duration-700">
           <div className="absolute inset-0 bg-gradient-to-tr from-accent/[0.03] to-transparent pointer-events-none" />
           <canvas ref={canvasRef} className="w-full h-full opacity-70" />
           
           <div className="absolute bottom-6 right-6 sm:bottom-12 sm:right-12 p-4 sm:p-8 bg-background/50 backdrop-blur-xl border border-white/10 rounded-xl sm:rounded-2xl shadow-2xl animate-in slide-in-from-right-4">
              <div className="flex items-center gap-2 sm:gap-4 mb-2 sm:mb-4">
                 <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-accent animate-pulse" />
                 <span className="text-[7px] sm:text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Hydration Status</span>
              </div>
              <p className="text-lg sm:text-2xl font-headline font-bold">OPTIMAL_EDGE</p>
           </div>
        </div>
      </div>
    </section>
  );
}