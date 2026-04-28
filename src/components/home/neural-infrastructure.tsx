"use client";

import { useEffect, useRef, useMemo } from "react";
import { useFirestore, useDoc } from "@/firebase";
import { doc } from "firebase/firestore";
import { Layers, Box, Globe, MousePointer2 } from "lucide-react";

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

    const uiElements: {
      type: "box" | "circle" | "line" | "text";
      x: number;
      y: number;
      w: number;
      h: number;
      targetX: number;
      targetY: number;
      opacity: number;
      delay: number;
    }[] = [];

    const init = () => {
      const rect = canvas.getBoundingClientRect();
      width = canvas.width = rect.width * (window.devicePixelRatio || 1);
      height = canvas.height = rect.height * (window.devicePixelRatio || 1);
      ctx.scale(window.devicePixelRatio || 1, window.devicePixelRatio || 1);
      
      const logicW = rect.width;
      const logicH = rect.height;

      uiElements.length = 0;
      
      // Create a "Browser Frame" layout elements
      // Header
      uiElements.push({ type: "box", x: 50, y: 50, w: logicW - 100, h: 40, targetX: 50, targetY: 50, opacity: 0, delay: 0 });
      // Sidebar (only on desktop)
      if (logicW > 768) {
        uiElements.push({ type: "box", x: 50, y: 100, w: 200, h: logicH - 150, targetX: 50, targetY: 100, opacity: 0, delay: 20 });
      }
      // Content Grid
      const startX = logicW > 768 ? 270 : 50;
      const contentW = logicW > 768 ? logicW - 320 : logicW - 100;
      
      for(let i=0; i<6; i++) {
        const col = i % (logicW > 1024 ? 3 : 2);
        const row = Math.floor(i / (logicW > 1024 ? 3 : 2));
        const cardW = (contentW - 40) / (logicW > 1024 ? 3 : 2);
        uiElements.push({ 
          type: "box", 
          x: startX + col * (cardW + 20), 
          y: 100 + row * 160, 
          w: cardW, 
          h: 140, 
          targetX: startX + col * (cardW + 20), 
          targetY: 100 + row * 160, 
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
      
      // Draw Grid Overlay (Design Canvas Style)
      ctx.strokeStyle = "rgba(255, 255, 255, 0.02)";
      ctx.lineWidth = 0.5;
      const gridSize = 20;
      for (let x = 0; x < logicW; x += gridSize) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, logicH); ctx.stroke();
      }
      for (let y = 0; y < logicH; y += gridSize) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(logicW, y); ctx.stroke();
      }

      // Draw "Construction" Laser Scan
      const scanY = (frame * 2) % logicH;
      const scanGrad = ctx.createLinearGradient(0, scanY - 50, 0, scanY + 50);
      scanGrad.addColorStop(0, "transparent");
      scanGrad.addColorStop(0.5, "rgba(20, 102, 204, 0.1)");
      scanGrad.addColorStop(1, "transparent");
      ctx.fillStyle = scanGrad;
      ctx.fillRect(0, scanY - 50, logicW, 100);

      // Draw Infrastructure Elements
      uiElements.forEach((el) => {
        if (frame > el.delay) {
          el.opacity = Math.min(el.opacity + 0.02, 1);
        }

        if (el.opacity <= 0) return;

        ctx.lineWidth = 1;
        ctx.strokeStyle = `rgba(12, 209, 247, ${el.opacity * 0.3})`;
        ctx.fillStyle = `rgba(12, 209, 247, ${el.opacity * 0.03})`;
        
        // Draw the element border
        ctx.beginPath();
        ctx.roundRect(el.x, el.y, el.w, el.h, 4);
        ctx.fill();
        ctx.stroke();

        // Draw "Layout Measurements"
        if (el.opacity > 0.5 && frame % 100 < 30) {
          ctx.font = "8px monospace";
          ctx.fillStyle = "rgba(12, 209, 247, 0.4)";
          ctx.fillText(`${Math.round(el.w)}px × ${Math.round(el.h)}px`, el.x, el.y - 5);
        }

        // Draw internal "wireframe" content
        if (el.type === "box") {
          const padding = 10;
          ctx.beginPath();
          ctx.strokeStyle = `rgba(12, 209, 247, ${el.opacity * 0.1})`;
          ctx.moveTo(el.x + padding, el.y + padding + 5);
          ctx.lineTo(el.x + el.w - padding, el.y + padding + 5);
          ctx.stroke();
          
          if (el.h > 60) {
            ctx.beginPath();
            ctx.arc(el.x + padding + 10, el.y + 40, 10, 0, Math.PI * 2);
            ctx.stroke();
            for(let j=0; j<2; j++) {
               ctx.beginPath();
               ctx.moveTo(el.x + padding + 30, el.y + 35 + j * 10);
               ctx.lineTo(el.x + el.w - padding, el.y + 35 + j * 10);
               ctx.stroke();
            }
          }
        }
      });

      // Draw "Active Node" Connections
      ctx.setLineDash([2, 4]);
      ctx.strokeStyle = "rgba(20, 102, 204, 0.2)";
      uiElements.forEach((el, i) => {
        if (i === 0) return;
        ctx.beginPath();
        ctx.moveTo(uiElements[0].x + uiElements[0].w / 2, uiElements[0].y + uiElements[0].h);
        ctx.lineTo(el.x + el.w / 2, el.y);
        ctx.stroke();
      });
      ctx.setLineDash([]);

      // Draw "Cursor" following the construction
      const cursorX = logicW / 2 + Math.cos(frame * 0.02) * (logicW / 3);
      const cursorY = logicH / 2 + Math.sin(frame * 0.03) * (logicH / 3);
      
      ctx.fillStyle = "rgba(12, 209, 247, 0.8)";
      ctx.beginPath();
      ctx.moveTo(cursorX, cursorY);
      ctx.lineTo(cursorX + 10, cursorY + 15);
      ctx.lineTo(cursorX + 4, cursorY + 12);
      ctx.lineTo(cursorX, cursorY + 20);
      ctx.closePath();
      ctx.fill();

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
              <MousePointer2 className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <span className="font-bold uppercase tracking-[0.4em] text-[8px] sm:text-xs">Self-Assembling Interfaces</span>
          </div>
          <h2 className="text-3xl sm:text-5xl lg:text-8xl font-editorial tracking-tighter uppercase mb-6 sm:mb-8 leading-[0.9] lg:leading-none">
            {displayTitle} <span className="text-accent">{displayAccent}</span>
          </h2>
          <p className="text-xs sm:text-sm lg:text-xl text-muted-foreground max-w-2xl leading-relaxed font-light">
            {displaySubtitle}
          </p>
        </div>

        <div className="w-full relative h-[450px] sm:h-[600px] md:h-[750px] rounded-[1.5rem] sm:rounded-[3rem] border border-white/5 bg-[#08090C] overflow-hidden shadow-2xl group transition-all duration-700">
           <div className="absolute inset-0 bg-gradient-to-tr from-accent/[0.05] to-transparent pointer-events-none" />
           <canvas ref={canvasRef} className="w-full h-full opacity-90" />
           
           <div className="absolute top-6 left-6 p-3 bg-background/80 backdrop-blur-xl border border-white/10 rounded-lg flex items-center gap-3">
              <div className="flex gap-1.5">
                <div className="w-2 h-2 rounded-full bg-red-500/50" />
                <div className="w-2 h-2 rounded-full bg-yellow-500/50" />
                <div className="w-2 h-2 rounded-full bg-green-500/50" />
              </div>
              <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">v8_teqbasket_v4.app</span>
           </div>

           <div className="absolute bottom-6 right-6 sm:bottom-12 sm:right-12 p-4 sm:p-8 bg-background/50 backdrop-blur-xl border border-white/10 rounded-xl sm:rounded-2xl shadow-2xl animate-in slide-in-from-right-4">
              <div className="flex items-center gap-2 sm:gap-4 mb-2 sm:mb-4">
                 <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-accent animate-pulse" />
                 <span className="text-[7px] sm:text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Compilation Status</span>
              </div>
              <p className="text-lg sm:text-2xl font-headline font-bold text-accent">HYDRATING_NODE</p>
           </div>
        </div>
      </div>
    </section>
  );
}
