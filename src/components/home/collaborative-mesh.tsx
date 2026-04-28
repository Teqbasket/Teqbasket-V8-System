"use client";

import { useEffect, useRef, useState, useMemo } from "react";
import { useFirestore, useDoc } from "@/firebase";
import { doc } from "firebase/firestore";
import { Users, Zap } from "lucide-react";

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
    let localFrame = 0;

    const draw = () => {
      localFrame++;
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * (window.devicePixelRatio || 1);
      canvas.height = rect.height * (window.devicePixelRatio || 1);
      ctx.scale(window.devicePixelRatio || 1, window.devicePixelRatio || 1);

      const w = rect.width;
      const h = rect.height;
      const cx = w / 2;
      const cy = h / 2;

      ctx.clearRect(0, 0, w, h);
      const isMobile = w < 768;

      // --- 1. Strategy Hub (Meeting Nodes) ---
      const tableX = isMobile ? cx : w * 0.35;
      const tableY = isMobile ? h * 0.3 : cy;
      const tableRadius = isMobile ? 50 : 100;
      
      const tableGrad = ctx.createRadialGradient(tableX, tableY, 0, tableX, tableY, tableRadius * 1.5);
      tableGrad.addColorStop(0, "rgba(20, 102, 204, 0.1)");
      tableGrad.addColorStop(1, "transparent");
      ctx.fillStyle = tableGrad;
      ctx.beginPath();
      ctx.arc(tableX, tableY, tableRadius * 1.5, 0, Math.PI * 2);
      ctx.fill();

      for (let i = 0; i < 5; i++) {
        const angle = (i / 5) * Math.PI * 2 + localFrame * 0.005;
        const px = tableX + Math.cos(angle) * tableRadius;
        const py = tableY + Math.sin(angle) * tableRadius;

        ctx.beginPath();
        ctx.arc(px, py, isMobile ? 8 : 14, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(255, 255, 255, 0.1)";
        ctx.lineWidth = 1;
        ctx.stroke();
        
        ctx.beginPath();
        ctx.arc(px, py, isMobile ? 3 : 5, 0, Math.PI * 2);
        ctx.fillStyle = "#1466CC";
        ctx.shadowBlur = 15;
        ctx.shadowColor = "#1466CC";
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      // --- 2. ERP Architect (Build Node) ---
      const engineerX = isMobile ? cx : w * 0.65;
      const engineerY = isMobile ? h * 0.75 : cy;
      
      const termW = isMobile ? 90 : 120;
      const termH = isMobile ? 50 : 70;
      ctx.beginPath();
      ctx.roundRect(engineerX - termW/2, engineerY - termH/2, termW, termH, 12);
      ctx.strokeStyle = "rgba(12, 209, 247, 0.3)";
      ctx.lineWidth = 2;
      ctx.stroke();
      
      // --- 3. Signal Propagation ---
      ctx.setLineDash([6, 18]);
      ctx.beginPath();
      ctx.moveTo(tableX, isMobile ? tableY + tableRadius : tableY);
      if (isMobile) {
        ctx.lineTo(engineerX, engineerY - termH/2);
      } else {
        ctx.bezierCurveTo(cx, cy - 120, cx, cy + 120, engineerX - termW/2, engineerY);
      }
      ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
      ctx.stroke();
      ctx.setLineDash([]);

      animId = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(animId);
  }, []);

  return (
    <section className="py-16 md:py-24 lg:py-40 bg-background border-y border-white/5 relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-primary/[0.02] blur-[150px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        <div className="mb-12 md:mb-20 lg:mb-24">
          <div className="flex items-center gap-3 text-primary mb-4 sm:mb-6">
            <div className="p-2 bg-primary/10 rounded-lg border border-primary/20">
              <Users className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <span className="font-bold uppercase tracking-[0.4em] text-[8px] sm:text-xs">Collaborative Engineering</span>
          </div>
          <h2 className="text-3xl sm:text-5xl lg:text-[7rem] font-editorial tracking-tighter uppercase mb-6 sm:mb-8 leading-[0.9] lg:leading-[0.85]">
            {displayTitle} <span className="text-primary">{displayAccent}</span>
          </h2>
          <p className="text-xs sm:text-sm lg:text-xl text-muted-foreground max-w-2xl leading-relaxed font-light">
            {displaySubtitle}
          </p>
        </div>

        <div className="w-full relative h-[400px] sm:h-[550px] md:h-[600px] lg:h-[700px] rounded-[1.5rem] sm:rounded-[3rem] border border-white/5 bg-secondary/10 overflow-hidden shadow-2xl group transition-all duration-700 hover:bg-secondary/15">
           <div className="absolute inset-0 bg-gradient-to-br from-primary/[0.03] to-transparent pointer-events-none" />
           <canvas ref={canvasRef} className="w-full h-full opacity-80" />
           <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 sm:w-32 sm:h-32 bg-primary/10 rounded-full animate-ping opacity-20 pointer-events-none" />
        </div>
      </div>
    </section>
  );
}