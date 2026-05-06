'use client';

import { useEffect, useRef, useState } from "react";
import { useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from "firebase/firestore";
import { Cpu, Zap, ShieldCheck, Loader2, Database, Globe, Terminal, Activity } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

export default function MaintenancePage() {
  const [progress, setProgress] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const db = useFirestore();
  const designRef = useMemoFirebase(() => db ? doc(db, "settings", "design") : null, [db]);
  const { data: settings } = useDoc(designRef);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 99) return 99;
        const inc = Math.random() * 0.1;
        return prev + inc;
      });
    }, 100);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let frame = 0;
    const particles: { x: number; y: number; vx: number; vy: number; life: number; color: string; size: number }[] = [];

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
      ctx.strokeStyle = "rgba(20, 102, 204, 0.1)";
      ctx.lineWidth = 1;
      const step = 60;
      const offsetX = (frame * 0.5) % step;
      const offsetY = (frame * 0.5) % step;

      for(let x = offsetX; x < canvas.width; x += step) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
      }
      for(let y = offsetY; y < canvas.height; y += step) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
      }

      // Spawn Technical Particles
      if (frame % 2 === 0 && particles.length < 200) {
        particles.push({
          x: cx + (Math.random() - 0.5) * 800,
          y: cy + (Math.random() - 0.5) * 800,
          vx: (Math.random() - 0.5) * 1.5,
          vy: (Math.random() - 0.5) * 1.5,
          life: 1,
          size: Math.random() * 2 + 1,
          color: Math.random() > 0.5 ? "#1466CC" : "#0CD1F7"
        });
      }

      particles.forEach((p, i) => {
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.003;
        
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.life;
        ctx.shadowBlur = 10;
        ctx.shadowColor = p.color;
        ctx.fill();
        ctx.shadowBlur = 0;
        
        if (p.life <= 0) particles.splice(i, 1);
      });
      ctx.globalAlpha = 1;

      // Scan Laser Effect
      const scanY = (frame * 2) % canvas.height;
      const scanGrad = ctx.createLinearGradient(0, scanY - 100, 0, scanY + 100);
      scanGrad.addColorStop(0, "transparent");
      scanGrad.addColorStop(0.5, "rgba(20, 102, 204, 0.2)");
      scanGrad.addColorStop(1, "transparent");
      ctx.fillStyle = scanGrad;
      ctx.fillRect(0, scanY - 100, canvas.width, 200);

      // Pulse Glow at Center
      const pulse = Math.sin(frame * 0.05) * 30;
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, 500 + pulse);
      grad.addColorStop(0, "rgba(20, 102, 204, 0.08)");
      grad.addColorStop(1, "transparent");
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(cx, cy, 500 + pulse, 0, Math.PI * 2); ctx.fill();

      requestAnimationFrame(draw);
    };

    init();
    draw();
    window.addEventListener('resize', init);
    return () => {
      window.removeEventListener('resize', init);
    };
  }, []);

  const maintenanceMessage = settings?.maintenanceMessage || "Our architectural clusters are undergoing scheduled propagation. Optimizing planetary edge nodes for absolute performance.";

  return (
    <div className="min-h-screen bg-[#050608] flex items-center justify-center p-6 relative overflow-hidden selection:bg-primary">
      <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none" />
      
      <div className="max-w-5xl w-full relative z-10 text-center">
        <div className="flex flex-col items-center mb-16">
          <div className="relative mb-16">
            <div className="absolute inset-0 bg-primary/30 blur-[120px] rounded-full animate-pulse" />
            <div className="w-40 h-40 bg-background border border-primary/20 rounded-[3rem] flex items-center justify-center shadow-2xl relative overflow-hidden group">
              <Cpu className="w-20 h-20 text-primary animate-spin" style={{ animationDuration: '10s' }} />
              <div className="absolute inset-0 border-[10px] border-white/5 pointer-events-none" />
            </div>
            <div className="absolute -bottom-4 -right-4 bg-accent p-3 rounded-2xl shadow-xl animate-bounce">
               <Zap className="w-6 h-6 text-background fill-current" />
            </div>
          </div>
          
          <div className="inline-flex items-center gap-3 px-8 py-3 bg-primary/10 border border-primary/20 rounded-full mb-10 backdrop-blur-xl">
            <Activity className="w-5 h-5 text-primary animate-pulse" />
            <span className="text-xs font-bold uppercase tracking-[0.5em] text-primary">V8 MESH CALIBRATION IN PROGRESS</span>
          </div>

          <h1 className="text-7xl md:text-[10rem] font-editorial tracking-tighter uppercase mb-8 leading-none text-white">
            Neural <span className="text-primary">Sync</span>
          </h1>
          
          <p className="text-muted-foreground text-xl md:text-3xl max-w-3xl mx-auto font-light leading-relaxed">
            {maintenanceMessage}
          </p>
        </div>

        <div className="bg-secondary/10 border border-white/5 backdrop-blur-3xl rounded-[3.5rem] p-10 md:p-20 shadow-2xl space-y-16 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary to-transparent opacity-50" />
          
          <div className="space-y-6">
             <div className="flex justify-between items-end">
                <div className="flex items-center gap-4">
                   <div className="w-3 h-3 rounded-full bg-primary animate-pulse" />
                   <span className="text-xs font-mono font-bold uppercase tracking-[0.2em] text-muted-foreground">Neural_Pathway_Establishing...</span>
                </div>
                <span className="text-xl font-mono font-bold text-primary">{Math.floor(progress)}%</span>
             </div>
             <Progress value={progress} className="h-2 bg-white/5" />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
            <MaintenanceStat icon={Database} label="Registry" status="HYDRATING" color="text-blue-400" />
            <MaintenanceStat icon={ShieldCheck} label="Zero-Trust" status="VERIFIED" color="text-green-500" />
            <MaintenanceStat icon={Globe} label="Edge Mesh" status="PROPAGATING" color="text-accent" />
            <MaintenanceStat icon={Cpu} label="V8 Isolates" status="CALIBRATING" color="text-primary" />
          </div>

          <div className="pt-12 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-10">
             <div className="flex items-center gap-6">
                <div className="p-5 bg-primary/5 rounded-[1.5rem] border border-primary/10">
                   <Loader2 className="w-8 h-8 text-primary animate-spin" />
                </div>
                <div className="text-left">
                   <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-2">Estimated Restoration</p>
                   <p className="text-3xl font-mono font-bold text-white uppercase tracking-tighter">T-MINUS 12:44</p>
                </div>
             </div>
             <div className="px-8 py-4 bg-white/5 border border-white/10 rounded-2xl font-mono text-xs text-muted-foreground uppercase tracking-widest flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-green-500" />
                NODE_ID: TEQ_V8_PRD_CLUSTER
             </div>
          </div>
        </div>

        <div className="mt-16 p-8 bg-secondary/5 border border-white/5 rounded-3xl max-w-md mx-auto flex items-start gap-6 backdrop-blur-md">
           <Terminal className="w-6 h-6 text-primary shrink-0 mt-1" />
           <div className="text-left space-y-2">
             <p className="text-xs font-mono text-muted-foreground uppercase font-bold tracking-widest">Master_Terminal_Log:</p>
             <p className="text-sm font-mono text-primary/80 leading-relaxed italic">
               &quot;&gt; Architecting digital flow with absolute precision. Stand by for master handshake.&quot;
             </p>
           </div>
        </div>
      </div>
    </div>
  );
}

function MaintenanceStat({ icon: Icon, label, status, color }: { icon: any, label: string, status: string, color: string }) {
  return (
    <div className="p-8 bg-background/40 border border-white/5 rounded-[2rem] flex flex-col items-center gap-6 group hover:border-primary/40 transition-all duration-700 hover:-translate-y-2">
       <div className={cn("p-4 rounded-2xl bg-white/5 transition-all duration-500 group-hover:scale-110", color)}>
          <Icon className="w-8 h-8" />
       </div>
       <div className="text-center">
          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-2">{label}</p>
          <p className="text-xs font-mono font-bold text-foreground tracking-widest">{status}</p>
       </div>
    </div>
  );
}