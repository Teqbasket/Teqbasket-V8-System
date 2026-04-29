
"use client";

import { useEffect, useRef, useMemo } from "react";
import { useFirestore, useDoc, useCollection } from "@/firebase";
import { doc, collection, query, where, orderBy } from "firebase/firestore";
import { 
  Globe, 
  Zap, 
  Activity, 
  DollarSign, 
  Truck, 
  ShoppingBag, 
  GraduationCap, 
  Factory, 
  Building, 
  Bed, 
  Play,
  Scale,
  Car,
  Sprout,
  Shield,
  Radio,
  Plane,
  Umbrella,
  Gamepad2,
  Users,
  Landmark,
  Loader2
} from "lucide-react";

const ICON_MAP: Record<string, any> = {
  Activity, DollarSign, Truck, ShoppingBag, GraduationCap, Zap, Factory, Building, Bed, Play, Scale, Car, Sprout, Shield, Radio, Plane, Umbrella, Gamepad2, Users, Landmark, Globe
};

export function IndustrySolutions() {
  const db = useFirestore();
  const settingsRef = useMemo(() => db ? doc(db, "settings", "homepage") : null, [db]);
  const { data: settings } = useDoc(settingsRef);

  const industriesQuery = useMemo(() => {
    if (!db) return null;
    return query(collection(db, 'industries'), where('status', '==', 'Active'), orderBy('priority', 'asc'));
  }, [db]);

  const { data: industries, loading } = useCollection(industriesQuery);

  const canvasRef = useRef<HTMLCanvasElement>(null);

  const displayTitle = settings?.industryTitle || "Solving IT Challenges";
  const displayAccent = settings?.industryAccent || "Every Industry";
  const displaySubtitle = settings?.industrySubtitle || "We engineer specialized technical kernels for mission-critical operations across global industry verticals, every single day.";

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !industries) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let frame = 0;
    let animId: number;

    const init = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * (window.devicePixelRatio || 1);
      canvas.height = rect.height * (window.devicePixelRatio || 1);
      ctx.scale(window.devicePixelRatio || 1, window.devicePixelRatio || 1);
    };

    const draw = () => {
      frame++;
      const w = canvas.width / (window.devicePixelRatio || 1);
      const h = canvas.height / (window.devicePixelRatio || 1);
      const cx = w / 2;
      const cy = h / 2;

      ctx.clearRect(0, 0, w, h);

      // --- 1. Advanced Logic Grid ---
      ctx.strokeStyle = "rgba(20, 102, 204, 0.06)";
      ctx.lineWidth = 0.5;
      const step = 40;
      const gridOffset = (frame * 0.15) % step;
      for (let x = gridOffset; x < w; x += step) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      }
      for (let y = gridOffset; y < h; y += step) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }

      // --- 2. Orbital System Mesh ---
      for (let i = 1; i <= 5; i++) {
        const orbitRadius = 60 * i;
        const speed = 0.0005 * (6 - i);
        const rotation = frame * speed;
        
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(rotation);
        
        // Orbital Path
        ctx.beginPath();
        ctx.setLineDash([2, 15, 1, 15]);
        ctx.arc(0, 0, orbitRadius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(12, 209, 247, ${0.15 / i})`;
        ctx.lineWidth = 1;
        ctx.stroke();
        
        // Satellite Nodes
        const dotCount = i + 1;
        for (let d = 0; d < dotCount; d++) {
          const dotAngle = (d / dotCount) * Math.PI * 2;
          ctx.beginPath();
          ctx.arc(Math.cos(dotAngle) * orbitRadius, Math.sin(dotAngle) * orbitRadius, 1.5, 0, Math.PI * 2);
          ctx.fillStyle = i % 2 === 0 ? "hsl(190, 100%, 50%)" : "hsl(216, 100%, 50%)";
          ctx.fill();
        }
        
        ctx.restore();
      }
      ctx.setLineDash([]);

      // --- 3. Neural Propagation Nodes ---
      industries.forEach((ind, i) => {
        const angle = (i / industries.length) * Math.PI * 2 + frame * 0.001;
        const orbitRadius = 150 + (i % 3) * 30;
        const px = cx + Math.cos(angle) * orbitRadius;
        const py = cy + Math.sin(angle) * orbitRadius;

        // Neural Connection Path
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(px, py);
        const linkGrad = ctx.createLinearGradient(cx, cy, px, py);
        linkGrad.addColorStop(0, "rgba(20, 102, 204, 0.15)");
        linkGrad.addColorStop(0.5, "rgba(12, 209, 247, 0.05)");
        linkGrad.addColorStop(1, "transparent");
        ctx.strokeStyle = linkGrad;
        ctx.lineWidth = 0.8;
        ctx.stroke();

        // Traveling Logic Packets
        const packetCount = 3;
        for (let j = 0; j < packetCount; j++) {
          const packetProg = (frame * (0.008 + (i % 5) * 0.001) + (j / packetCount)) % 1;
          const ppx = cx + (px - cx) * packetProg;
          const ppy = cy + (py - cy) * packetProg;
          
          ctx.beginPath();
          ctx.arc(ppx, ppy, 1.2, 0, Math.PI * 2);
          ctx.fillStyle = "#fff";
          ctx.shadowBlur = 8;
          ctx.shadowColor = "rgba(12, 209, 247, 1)";
          ctx.fill();
          ctx.shadowBlur = 0;
        }

        // Node Visual Identity
        const nodeGlow = ctx.createRadialGradient(px, py, 0, px, py, 40);
        nodeGlow.addColorStop(0, i % 2 === 0 ? "rgba(20, 102, 204, 0.2)" : "rgba(12, 209, 247, 0.15)");
        nodeGlow.addColorStop(1, "transparent");
        ctx.fillStyle = nodeGlow;
        ctx.beginPath(); ctx.arc(px, py, 40, 0, Math.PI * 2); ctx.fill();

        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(frame * 0.02 + i);
        
        // Geometric Handshake
        ctx.beginPath();
        ctx.rect(-5, -5, 10, 10);
        ctx.strokeStyle = i % 2 === 0 ? "hsl(216, 100%, 50%)" : "hsl(190, 100%, 50%)";
        ctx.lineWidth = 1.5;
        ctx.stroke();
        
        ctx.beginPath();
        ctx.arc(0, 0, 2, 0, Math.PI * 2);
        ctx.fillStyle = "#fff";
        ctx.fill();
        
        ctx.restore();
      });

      // --- 4. V8 Core Processor ---
      const coreSize = 60 + Math.sin(frame * 0.04) * 8;
      const coreGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreSize * 1.8);
      coreGrad.addColorStop(0, "rgba(20, 102, 204, 0.3)");
      coreGrad.addColorStop(0.6, "rgba(20, 102, 204, 0.05)");
      coreGrad.addColorStop(1, "transparent");
      ctx.fillStyle = coreGrad;
      ctx.beginPath(); ctx.arc(cx, cy, coreSize * 1.8, 0, Math.PI * 2); ctx.fill();

      // Core Hexagon
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(frame * 0.01);
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const x = Math.cos(a) * 15;
        const y = Math.sin(a) * 15;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.strokeStyle = "white";
      ctx.lineWidth = 2;
      ctx.shadowBlur = 20;
      ctx.shadowColor = "hsl(216, 100%, 50%)";
      ctx.stroke();
      ctx.restore();

      animId = requestAnimationFrame(draw);
    };

    init();
    draw();
    window.addEventListener('resize', init);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', init);
    };
  }, [industries]);

  return (
    <section className="py-16 md:py-24 lg:py-40 bg-background relative overflow-hidden border-t border-white/5">
      {/* Background Decor */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-primary/[0.02] blur-[150px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        <div className="mb-12 md:mb-20 lg:mb-24">
          <div className="flex items-center gap-3 text-primary mb-4">
            <div className="p-2 bg-primary/10 rounded-xl border border-primary/20">
              <Globe className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <span className="font-bold uppercase tracking-[0.4em] text-[8px] sm:text-xs">Industry Solution Mesh</span>
          </div>
          <h2 className="text-4xl sm:text-6xl lg:text-8xl font-editorial tracking-tighter uppercase mb-6 sm:mb-8 leading-[0.9] lg:leading-none">
            {displayTitle} <span className="text-primary">{displayAccent}</span>
          </h2>
          <p className="text-xs sm:text-base lg:text-xl text-muted-foreground max-w-2xl leading-relaxed font-light">
            {displaySubtitle}
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-8 lg:gap-16 items-stretch">
          {/* Visual Propagation Canvas */}
          <div className="lg:col-span-7 relative h-[400px] sm:h-[500px] md:h-[650px] lg:h-auto min-h-[500px] rounded-[2rem] sm:rounded-[4rem] border border-white/5 bg-[#030406] overflow-hidden shadow-2xl group transition-all duration-1000">
             <div className="absolute inset-0 bg-gradient-to-br from-primary/[0.08] to-transparent pointer-events-none" />
             {loading ? (
                <div className="w-full h-full flex flex-col items-center justify-center gap-4">
                   <Loader2 className="w-12 h-12 animate-spin text-primary/30" />
                   <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">Warming_Edge_Node...</p>
                </div>
             ) : (
                <canvas ref={canvasRef} className="w-full h-full opacity-95" />
             )}
             
             {/* Dynamic Status Badges */}
             <div className="absolute top-6 left-6 p-3 bg-background/70 backdrop-blur-xl border border-white/10 rounded-xl flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <div className="flex flex-col">
                  <span className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest leading-none">Status</span>
                  <span className="text-[11px] font-bold text-white uppercase tracking-tighter">MESH_PROPAGATION_ACTIVE</span>
                </div>
             </div>

             <div className="absolute bottom-6 left-6 p-3 bg-primary/10 backdrop-blur-xl border border-primary/20 rounded-xl">
                <p className="text-[9px] font-mono text-primary uppercase tracking-[0.2em] font-bold">Throughput: 14.8 PB/s</p>
             </div>

             <div className="absolute bottom-6 right-6 p-3 bg-accent/10 backdrop-blur-xl border border-accent/20 rounded-xl">
                <p className="text-[9px] font-mono text-accent uppercase tracking-[0.2em] font-bold">Latency: 0.002ms</p>
             </div>
          </div>

          {/* Industry Logic Registry */}
          <div className="lg:col-span-5 flex flex-col gap-4 max-h-[500px] lg:max-h-[750px] overflow-y-auto pr-4 custom-scrollbar">
            {loading ? (
              Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="h-28 bg-secondary/5 border border-white/5 rounded-2xl animate-pulse" />
              ))
            ) : !industries || industries.length === 0 ? (
               <div className="py-32 text-center text-muted-foreground italic border border-dashed border-white/10 rounded-[3rem] bg-secondary/5">
                  <Zap className="w-12 h-12 text-primary/20 mx-auto mb-4" />
                  <p>System Registry Empty.</p>
                  <p className="text-[10px] mt-2 uppercase tracking-widest">Initialize Node via Admin Panel</p>
               </div>
            ) : industries.map((ind: any) => {
              const Icon = ICON_MAP[ind.icon] || Globe;
              return (
                <div key={ind.id} className="group p-6 bg-secondary/10 border border-white/5 rounded-2xl hover:border-primary/40 hover:bg-primary/[0.02] transition-all duration-500 relative overflow-hidden flex flex-col justify-center">
                  <div className="absolute top-0 right-0 p-4 opacity-[0.02] group-hover:opacity-10 transition-opacity">
                    <Icon className="w-16 h-16 text-primary" />
                  </div>
                  
                  <div className="flex items-center gap-4 mb-3">
                     <div className="p-2.5 bg-background border border-white/10 rounded-xl group-hover:border-primary/50 transition-all shadow-xl shrink-0">
                       <Icon className="w-5 h-5 text-primary group-hover:scale-110 transition-transform" />
                     </div>
                     <div className="flex flex-col">
                        <h4 className="text-xl font-headline font-bold text-white group-hover:text-primary transition-colors leading-none mb-1">{ind.name}</h4>
                        <span className="text-[8px] font-mono text-muted-foreground uppercase tracking-widest">NODE_ID: {ind.id.slice(0, 8)}</span>
                     </div>
                  </div>
                  
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    <span className="text-accent font-bold mr-2 uppercase tracking-tighter">Kernel Logic:</span>
                    {ind.challenge}
                  </p>
                  
                  {/* Progress Line */}
                  <div className="mt-4 h-[1px] w-full bg-white/5 relative overflow-hidden">
                     <div className="absolute inset-0 bg-primary/40 w-1/3 animate-marquee-fast" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.01);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(20, 102, 204, 0.2);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(20, 102, 204, 0.4);
        }
        @keyframes marquee-fast {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(300%); }
        }
        .animate-marquee-fast {
          animation: marquee-fast 3s linear infinite;
        }
      `}</style>
    </section>
  );
}
