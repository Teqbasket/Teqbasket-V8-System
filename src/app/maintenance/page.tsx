'use client';

import { useEffect, useRef, useState } from "react";
import { Cpu, Zap, ShieldCheck, Loader2, Database, Globe, Terminal, Activity } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

export default function MaintenancePage() {
  const [progress, setProgress] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress(prev => (prev >= 100 ? 0 : prev + 0.05));
    }, 50);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let frame = 0;
    const particles: { x: number; y: number; vx: number; vy: number; life: number; color: string }[] = [];

    const init = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    const draw = () => {
      frame++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;

      // Draw Neural Mesh Grid
      ctx.strokeStyle = "rgba(20, 102, 204, 0.08)";
      ctx.lineWidth = 1;
      const step = 60;
      for(let x = (frame * 0.2) % step; x < canvas.width; x += step) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
      }
      for(let y = (frame * 0.2) % step; y < canvas.height; y += step) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
      }

      // Spawn Technical Particles
      if (frame % 2 === 0 && particles.length < 150) {
        particles.push({
          x: cx + (Math.random() - 0.5) * 400,
          y: cy + (Math.random() - 0.5) * 400,
          vx: (Math.random() - 0.5) * 2,
          vy: (Math.random() - 0.5) * 2,
          life: 1,
          color: Math.random() > 0.5 ? "#1466CC" : "#0CD1F7"
        });
      }

      particles.forEach((p, i) => {
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.005;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.5, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.life;
        ctx.fill();
        if (p.life <= 0) particles.splice(i, 1);
      });
      ctx.globalAlpha = 1;

      // Scan Laser Effect
      const scanY = (frame * 1.5) % canvas.height;
      const scanGrad = ctx.createLinearGradient(0, scanY - 50, 0, scanY + 50);
      scanGrad.addColorStop(0, "transparent");
      scanGrad.addColorStop(0.5, "rgba(20, 102, 204, 0.15)");
      scanGrad.addColorStop(1, "transparent");
      ctx.fillStyle = scanGrad;
      ctx.fillRect(0, scanY - 50, canvas.width, 100);

      // Pulse Glow
      const pulse = Math.sin(frame * 0.05) * 20;
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, 400 + pulse);
      grad.addColorStop(0, "rgba(20, 102, 204, 0.05)");
      grad.addColorStop(1, "transparent");
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(cx, cy, 400 + pulse, 0, Math.PI * 2); ctx.fill();

      requestAnimationFrame(draw);
    };

    init();
    draw();
    window.addEventListener('resize', init);
    return () => {
      window.removeEventListener('resize', init);
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#050608] flex items-center justify-center p-6 relative overflow-hidden selection:bg-primary">
      <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none" />
      
      <div className="max-w-4xl w-full relative z-10 text-center">
        <div className="flex flex-col items-center mb-16">
          <div className="relative mb-12">
            <div className="absolute inset-0 bg-primary/20 blur-[100px] rounded-full animate-pulse" />
            <div className="w-32 h-32 bg-background border border-primary/20 rounded-[2.5rem] flex items-center justify-center shadow-2xl relative overflow-hidden group">
              <Cpu className="w-16 h-16 text-primary animate-spin" style={{ animationDuration: '8s' }} />
            </div>
          </div>
          
          <div className="inline-flex items-center gap-3 px-6 py-2 bg-primary/10 border border-primary/20 rounded-full mb-8">
            <Activity className="w-4 h-4 text-primary animate-pulse" />
            <span className="text-[10px] font-bold uppercase tracking-[0.4em] text-primary">V8 Mesh Calibration Active</span>
          </div>

          <h1 className="text-6xl md:text-9xl font-editorial tracking-tighter uppercase mb-6 leading-none text-white">
            Neural <span className="text-primary">Sync</span>
          </h1>
          
          <p className="text-muted-foreground text-lg md:text-2xl max-w-2xl mx-auto font-light leading-relaxed">
            Our architectural clusters are undergoing scheduled propagation. <br className="hidden md:block" />
            We are optimizing the planetary edge nodes for absolute performance.
          </p>
        </div>

        <div className="bg-secondary/10 border border-white/5 backdrop-blur-3xl rounded-[3rem] p-8 md:p-16 shadow-2xl space-y-12">
          <div className="space-y-4">
             <div className="flex justify-between items-end">
                <div className="flex items-center gap-3">
                   <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                   <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-muted-foreground">Neural Path Synchronization...</span>
                </div>
                <span className="text-sm font-mono font-bold text-primary">{Math.floor(progress)}%</span>
             </div>
             <Progress value={progress} className="h-1.5 bg-white/5" />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            <MaintenanceStat icon={Database} label="Registry" status="SYNCING" color="text-blue-400" />
            <MaintenanceStat icon={ShieldCheck} label="Zero-Trust" status="VERIFIED" color="text-green-500" />
            <MaintenanceStat icon={Globe} label="Edge Nodes" status="WARMING" color="text-accent" />
            <MaintenanceStat icon={Cpu} label="V8 Isolates" status="STABLE" color="text-primary" />
          </div>

          <div className="pt-10 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-8">
             <div className="flex items-center gap-5">
                <div className="p-4 bg-primary/5 rounded-2xl border border-primary/10">
                   <Loader2 className="w-6 h-6 text-primary animate-spin" />
                </div>
                <div className="text-left">
                   <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">Estimated Recovery</p>
                   <p className="text-xl font-mono font-bold text-white uppercase">T-MINUS 12:44</p>
                </div>
             </div>
             <div className="px-6 py-3 bg-white/5 border border-white/10 rounded-xl font-mono text-[10px] text-muted-foreground uppercase tracking-widest">
                NODE_ID: TEQ_V8_PRD_MESH
             </div>
          </div>
        </div>

        <div className="mt-12 p-6 bg-secondary/5 border border-white/5 rounded-2xl max-w-sm mx-auto flex items-start gap-4">
           <Terminal className="w-5 h-5 text-primary shrink-0 mt-1" />
           <div className="text-left space-y-1">
             <p className="text-[10px] font-mono text-muted-foreground uppercase font-bold tracking-widest">Master_Log:</p>
             <p className="text-[11px] font-mono text-primary/80 leading-relaxed italic">
               "Architecting digital flow with absolute precision. Stand by for terminal access."
             </p>
           </div>
        </div>
      </div>
    </div>
  );
}

function MaintenanceStat({ icon: Icon, label, status, color }: { icon: any, label: string, status: string, color: string }) {
  return (
    <div className="p-6 bg-background/40 border border-white/5 rounded-2xl flex flex-col items-center gap-4 group hover:border-primary/30 transition-all duration-500 hover:-translate-y-1">
       <div className={cn("p-3 rounded-xl bg-white/5 transition-colors group-hover:bg-white/10", color)}>
          <Icon className="w-6 h-6" />
       </div>
       <div className="text-center">
          <p className="text-[8px] font-bold text-muted-foreground uppercase tracking-widest mb-1">{label}</p>
          <p className="text-[10px] font-mono font-bold text-foreground tracking-tighter">{status}</p>
       </div>
    </div>
  );
}