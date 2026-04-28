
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

      // --- 1. Strategy Hub (Meeting Nodes) ---
      const tableX = w * 0.35;
      const tableY = cy;
      const tableRadius = w < 768 ? 60 : 100;
      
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
        ctx.arc(px, py, 14, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(255, 255, 255, 0.1)";
        ctx.lineWidth = 1;
        ctx.stroke();
        
        ctx.beginPath();
        ctx.arc(px, py, 5, 0, Math.PI * 2);
        ctx.fillStyle = "#1466CC";
        ctx.shadowBlur = 15;
        ctx.shadowColor = "#1466CC";
        ctx.fill();
        ctx.shadowBlur = 0;

        if ((localFrame + i * 50) % 200 < 50) {
          ctx.beginPath();
          ctx.arc(px, py, 25 + ((localFrame % 50) * 0.8), 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(20, 102, 204, ${1 - (localFrame % 50) / 50})`;
          ctx.stroke();
        }
      }

      // --- 2. ERP Architect (Build Node) ---
      const engineerX = w * 0.65;
      const engineerY = cy;
      
      const termW = 120;
      const termH = 70;
      ctx.beginPath();
      ctx.roundRect(engineerX - termW/2, engineerY - termH/2, termW, termH, 12);
      ctx.strokeStyle = "rgba(12, 209, 247, 0.3)";
      ctx.lineWidth = 2;
      ctx.stroke();
      
      ctx.lineWidth = 1;
      for (let i = 0; i < 6; i++) {
        const lineOffset = (localFrame * 0.6 + i * 12) % termH;
        ctx.beginPath();
        ctx.moveTo(engineerX - termW/2 + 15, engineerY - termH/2 + lineOffset);
        ctx.lineTo(engineerX - termW/2 + 50 + Math.random()*30, engineerY - termH/2 + lineOffset);
        ctx.strokeStyle = "rgba(12, 209, 247, 0.15)";
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.arc(engineerX, engineerY + 80, 18, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.2)";
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(engineerX, engineerY + 80, 7, 0, Math.PI * 2);
      ctx.fillStyle = "#0CD1F7";
      ctx.fill();

      // --- 3. Signal Propagation ---
      ctx.setLineDash([6, 18]);
      ctx.beginPath();
      ctx.moveTo(tableX + tableRadius, tableY);
      ctx.bezierCurveTo(cx, cy - 120, cx, cy + 120, engineerX - termW/2, engineerY);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
      ctx.stroke();
      ctx.setLineDash([]);

      const packetCount = 4;
      for (let i = 0; i < packetCount; i++) {
        const progress = (localFrame * 0.006 + i / packetCount) % 1;
        const t = progress;
        const x = (1-t)**3 * (tableX+tableRadius) + 3*(1-t)**2*t * cx + 3*(1-t)*t**2 * cx + t**3 * (engineerX-termW/2);
        const y = (1-t)**3 * tableY + 3*(1-t)**2*t * (cy-120) + 3*(1-t)*t**2 * (cy+120) + t**3 * engineerY;
        
        ctx.beginPath();
        ctx.arc(x, y, 3.5, 0, Math.PI * 2);
        ctx.fillStyle = "#BFFF00";
        ctx.shadowBlur = 20;
        ctx.shadowColor = "#BFFF00";
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      // --- 4. Rotating V8 Kernel Prototype ---
      const kernelX = cx;
      const kernelY = h * 0.25;
      const rotate = localFrame * 0.008;
      
      ctx.save();
      ctx.translate(kernelX, kernelY);
      ctx.rotate(rotate);
      for (let i = 0; i < 4; i++) {
        ctx.rotate(Math.PI / 2);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(50, 25);
        ctx.lineTo(50, -25);
        ctx.closePath();
        ctx.strokeStyle = "rgba(191, 255, 0, 0.25)";
        ctx.stroke();
      }
      ctx.restore();

      animId = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(animId);
  }, []);

  return (
    <section className="py-24 lg:py-40 bg-background border-y border-white/5 relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-primary/[0.02] blur-[150px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        <div className="mb-16 lg:mb-24">
          <div className="flex items-center gap-3 text-primary mb-6">
            <div className="p-2 bg-primary/10 rounded-lg border border-primary/20">
              <Users className="w-6 h-6" />
            </div>
            <span className="font-bold uppercase tracking-[0.4em] text-xs">Collaborative Engineering</span>
          </div>
          <h2 className="text-4xl lg:text-8xl font-editorial tracking-tight uppercase mb-8 leading-none">
            {displayTitle} <span className="text-primary">{displayAccent}</span>
          </h2>
          <p className="text-muted-foreground text-base lg:text-xl max-w-2xl leading-relaxed">
            {displaySubtitle}
          </p>
        </div>

        <div className="w-full relative h-[450px] md:h-[600px] lg:h-[700px] rounded-[3rem] border border-white/5 bg-secondary/10 overflow-hidden shadow-2xl group transition-all duration-700 hover:bg-secondary/15">
           <div className="absolute inset-0 bg-gradient-to-br from-primary/[0.03] to-transparent pointer-events-none" />
           <canvas ref={canvasRef} className="w-full h-full opacity-80" />
           <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-primary/10 rounded-full animate-ping opacity-20 pointer-events-none" />
        </div>
      </div>
    </section>
  );
}
