"use client";

import { useEffect, useRef, useState, useMemo } from "react";
import { useFirestore, useDoc } from "@/firebase";
import { doc } from "firebase/firestore";
import { Users, Monitor, Cpu, Zap, ArrowRight, Database } from "lucide-react";
import { cn } from "@/lib/utils";
import { CanvasServiceIcon } from "./canvas-icons";

export function CollaborativeMesh() {
  const db = useFirestore();
  const settingsRef = useMemo(() => db ? doc(db, "settings", "homepage") : null, [db]);
  const { data: settings } = useDoc(settingsRef);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [frame, setFrame] = useState(0);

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
      setFrame(localFrame);
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * (window.devicePixelRatio || 1);
      canvas.height = rect.height * (window.devicePixelRatio || 1);
      ctx.scale(window.devicePixelRatio || 1, window.devicePixelRatio || 1);

      const w = rect.width;
      const h = rect.height;
      const cx = w / 2;
      const cy = h / 2;

      ctx.clearRect(0, 0, w, h);

      // --- 1. Draw The Meeting Table (Strategy Hub) ---
      const tableX = w * 0.3;
      const tableY = cy;
      const tableRadius = 80;
      
      // Table Glow
      const tableGrad = ctx.createRadialGradient(tableX, tableY, 0, tableX, tableY, tableRadius * 1.5);
      tableGrad.addColorStop(0, "rgba(20, 102, 204, 0.1)");
      tableGrad.addColorStop(1, "transparent");
      ctx.fillStyle = tableGrad;
      ctx.beginPath();
      ctx.arc(tableX, tableY, tableRadius * 1.5, 0, Math.PI * 2);
      ctx.fill();

      // Participants (5 People)
      for (let i = 0; i < 5; i++) {
        const angle = (i / 5) * Math.PI * 2 + localFrame * 0.005;
        const px = tableX + Math.cos(angle) * tableRadius;
        const py = tableY + Math.sin(angle) * tableRadius;

        // Figure Node
        ctx.beginPath();
        ctx.arc(px, py, 12, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(255, 255, 255, 0.2)";
        ctx.lineWidth = 1;
        ctx.stroke();
        
        ctx.beginPath();
        ctx.arc(px, py, 4, 0, Math.PI * 2);
        ctx.fillStyle = "#1466CC";
        ctx.shadowBlur = 10;
        ctx.shadowColor = "#1466CC";
        ctx.fill();
        ctx.shadowBlur = 0;

        // "Talking" Pulse
        if ((localFrame + i * 50) % 200 < 50) {
          ctx.beginPath();
          ctx.arc(px, py, 20 + ((localFrame % 50) * 0.5), 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(20, 102, 204, ${1 - (localFrame % 50) / 50})`;
          ctx.stroke();
        }
      }

      // --- 2. Draw The ERP Architect (One Guy + Desktop) ---
      const engineerX = w * 0.7;
      const engineerY = cy;
      
      // Desktop Terminal Schematic
      const termW = 100;
      const termH = 60;
      ctx.beginPath();
      ctx.roundRect(engineerX - termW/2, engineerY - termH/2, termW, termH, 8);
      ctx.strokeStyle = "rgba(12, 209, 247, 0.4)";
      ctx.lineWidth = 2;
      ctx.stroke();
      
      // Scrolling "ERP Code" lines
      ctx.lineWidth = 1;
      for (let i = 0; i < 4; i++) {
        const lineOffset = (localFrame * 0.5 + i * 15) % termH;
        ctx.beginPath();
        ctx.moveTo(engineerX - termW/2 + 10, engineerY - termH/2 + lineOffset);
        ctx.lineTo(engineerX - termW/2 + 40 + Math.random()*20, engineerY - termH/2 + lineOffset);
        ctx.strokeStyle = "rgba(12, 209, 247, 0.2)";
        ctx.stroke();
      }

      // The Architect Figure
      ctx.beginPath();
      ctx.arc(engineerX, engineerY + 60, 15, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.3)";
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(engineerX, engineerY + 60, 6, 0, Math.PI * 2);
      ctx.fillStyle = "#0CD1F7";
      ctx.fill();

      // --- 3. Data Propagation Paths (V8 Signals) ---
      ctx.setLineDash([5, 15]);
      ctx.beginPath();
      ctx.moveTo(tableX + tableRadius, tableY);
      ctx.bezierCurveTo(cx, cy - 100, cx, cy + 100, engineerX - termW/2, engineerY);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.1)";
      ctx.stroke();
      ctx.setLineDash([]);

      // Moving Data Packets
      const packetCount = 3;
      for (let i = 0; i < packetCount; i++) {
        const progress = (localFrame * 0.005 + i / packetCount) % 1;
        // Simple cubic bezier calculation for demonstration
        const t = progress;
        const x = (1-t)**3 * (tableX+tableRadius) + 3*(1-t)**2*t * cx + 3*(1-t)*t**2 * cx + t**3 * (engineerX-termW/2);
        const y = (1-t)**3 * tableY + 3*(1-t)**2*t * (cy-100) + 3*(1-t)*t**2 * (cy+100) + t**3 * engineerY;
        
        ctx.beginPath();
        ctx.arc(x, y, 3, 0, Math.PI * 2);
        ctx.fillStyle = "#BFFF00";
        ctx.shadowBlur = 15;
        ctx.shadowColor = "#BFFF00";
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      // --- 4. The ERP Kernel Prototype ---
      const kernelX = cx;
      const kernelY = h * 0.2;
      const rotate = localFrame * 0.01;
      
      ctx.save();
      ctx.translate(kernelX, kernelY);
      ctx.rotate(rotate);
      
      // Floating Cube Schematic
      for (let i = 0; i < 4; i++) {
        ctx.rotate(Math.PI / 2);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(40, 20);
        ctx.lineTo(40, -20);
        ctx.closePath();
        ctx.strokeStyle = "rgba(191, 255, 0, 0.3)";
        ctx.stroke();
      }
      ctx.restore();

      ctx.font = "10px monospace";
      ctx.fillStyle = "rgba(255, 255, 255, 0.3)";
      ctx.fillText("ERPOS_KERNEL_V8", kernelX - 40, kernelY + 60);

      animId = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(animId);
  }, []);

  return (
    <section className="py-24 lg:py-40 bg-background border-y border-white/5 relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary/5 blur-[150px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        <div className="grid lg:grid-cols-12 gap-16 items-center">
          
          <div className="lg:col-span-5 flex flex-col items-start text-left">
            <div className="flex items-center gap-3 text-primary mb-6">
              <div className="p-2 bg-primary/10 rounded-lg border border-primary/20">
                <Users className="w-5 h-5" />
              </div>
              <span className="font-bold uppercase tracking-[0.4em] text-[10px]">Strategic Synergy</span>
            </div>
            <h2 className="text-4xl md:text-6xl lg:text-8xl font-editorial tracking-tighter uppercase mb-8 leading-none">
              {displayTitle} <br />
              <span className="text-primary">{displayAccent}</span>
            </h2>
            <p className="text-muted-foreground text-sm md:text-lg lg:text-xl font-light leading-relaxed mb-10 max-w-xl">
              {displaySubtitle}
            </p>
            
            <div className="space-y-6 w-full">
              {[
                { icon: Users, label: "5 Strategic Cluster Nodes", desc: "Human-led architectural planning." },
                { icon: Monitor, label: "Automated ERP Authorship", desc: "Real-time V8 kernel generation." },
                { icon: Database, label: "Data Mesh Integration", desc: "Secure persistence layer injection." }
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-5 group">
                  <div className="p-3 bg-secondary/20 rounded-xl border border-white/5 group-hover:border-primary/50 transition-all">
                    <item.icon className="w-5 h-5 text-accent" />
                  </div>
                  <div>
                    <h4 className="font-headline font-bold text-sm tracking-widest uppercase">{item.label}</h4>
                    <p className="text-xs text-muted-foreground mt-1">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <button className="mt-12 flex items-center gap-4 text-primary font-bold uppercase tracking-[0.2em] text-xs hover:gap-6 transition-all group/btn">
              Explore Synergy Matrix 
              <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
            </button>
          </div>

          <div className="lg:col-span-7 relative h-[400px] lg:h-[600px] rounded-[3rem] border border-white/5 bg-secondary/10 overflow-hidden shadow-2xl group">
             <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent pointer-events-none" />
             <canvas ref={canvasRef} className="w-full h-full" />
             
             {/* Dynamic Status Overlay */}
             <div className="absolute top-10 left-10 p-5 bg-background/60 backdrop-blur-xl border border-white/5 rounded-2xl flex flex-col gap-4 shadow-2xl">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                  <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-foreground/80">War_Room_Online</span>
                </div>
                <div className="space-y-2">
                   <div className="flex justify-between gap-8">
                     <span className="text-[9px] text-muted-foreground uppercase font-bold">Sync Speed</span>
                     <span className="text-[9px] text-primary font-mono font-bold">142GB/s</span>
                   </div>
                   <div className="flex justify-between gap-8">
                     <span className="text-[9px] text-muted-foreground uppercase font-bold">ERP Build</span>
                     <span className="text-[9px] text-accent font-mono font-bold">{Math.floor((frame % 500) / 5)}%</span>
                   </div>
                </div>
             </div>

             <div className="absolute bottom-10 right-10 flex gap-3">
                <div className="px-4 py-2 bg-primary/10 border border-primary/20 rounded-full text-[9px] font-bold uppercase tracking-widest text-primary flex items-center gap-2">
                  <Zap className="w-3 h-3 fill-current" /> High Concurrency
                </div>
                <div className="px-4 py-2 bg-accent/10 border border-accent/20 rounded-full text-[9px] font-bold uppercase tracking-widest text-accent flex items-center gap-2">
                  <Cpu className="w-3 h-3 fill-current" /> V8 Runtime
                </div>
             </div>
          </div>

        </div>
      </div>
    </section>
  );
}
