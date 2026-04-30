
"use client";

import { useEffect, useRef, useMemo, useState } from "react";
import { useFirestore, useDoc, useCollection, useMemoFirebase } from "@/firebase";
import { doc, collection } from "firebase/firestore";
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
  Loader2,
  Network,
  Cpu,
  ShieldCheck,
  MousePointer2
} from "lucide-react";
import { cn } from "@/lib/utils";

const ICON_MAP: Record<string, any> = {
  Activity, DollarSign, Truck, ShoppingBag, GraduationCap, Zap, Factory, Building, Bed, Play, Scale, Car, Sprout, Shield, Radio, Plane, Umbrella, Gamepad2, Users, Landmark, Globe, Network
};

export function IndustrySolutions() {
  const db = useFirestore();
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const settingsRef = useMemoFirebase(() => db ? doc(db, "settings", "homepage") : null, [db]);
  const { data: settings } = useDoc(settingsRef);

  const industriesQuery = useMemoFirebase(() => {
    if (!db) return null;
    return collection(db, 'industries');
  }, [db]);

  const { data: rawIndustries, loading } = useCollection(industriesQuery);

  const industries = useMemo(() => {
    if (!rawIndustries) return [];
    return rawIndustries
      .filter((ind: any) => ind.status === 'Active')
      .sort((a: any, b: any) => (a.priority || 0) - (b.priority || 0));
  }, [rawIndustries]);

  const displayTitle = settings?.industryTitle || "Solving IT Challenges";
  const displayAccent = settings?.industryAccent || "Every Industry";
  const displaySubtitle = settings?.industrySubtitle || "We engineer specialized technical kernels for mission-critical operations across 20 global industry verticals, every single day.";

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let frame = 0;
    let animId: number;
    let isIntersecting = false;

    const dots: { x: number; y: number; z: number; size: number; phi: number; theta: number }[] = [];
    const dotCount = 400;
    const radius = 250;

    for (let i = 0; i < dotCount; i++) {
      const phi = Math.acos(-1 + (2 * i) / dotCount);
      const theta = Math.sqrt(dotCount * Math.PI) * phi;
      dots.push({
        x: radius * Math.cos(theta) * Math.sin(phi),
        y: radius * Math.sin(theta) * Math.sin(phi),
        z: radius * Math.cos(phi),
        phi,
        theta,
        size: Math.random() * 1.5 + 0.5
      });
    }

    const observer = new IntersectionObserver(([entry]) => {
      isIntersecting = entry.isIntersecting;
    }, { threshold: 0.1 });

    if (containerRef.current) observer.observe(containerRef.current);

    const init = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * (window.devicePixelRatio || 1);
      canvas.height = rect.height * (window.devicePixelRatio || 1);
      ctx.scale(window.devicePixelRatio || 1, window.devicePixelRatio || 1);
    };

    const draw = () => {
      if (!isIntersecting) {
        animId = requestAnimationFrame(draw);
        return;
      }
      frame++;
      const w = canvas.width / (window.devicePixelRatio || 1);
      const h = canvas.height / (window.devicePixelRatio || 1);
      const cx = w / 2;
      const cy = h / 2;
      ctx.clearRect(0, 0, w, h);

      // Orbital Rotation
      const rotX = frame * 0.002;
      const rotY = frame * 0.004;

      // Draw Grid Backdrop
      ctx.strokeStyle = "rgba(20, 102, 204, 0.02)";
      ctx.lineWidth = 0.5;
      for (let i = 0; i < w; i += 40) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke();
      }
      for (let i = 0; i < h; i += 40) {
        ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(w, i); ctx.stroke();
      }

      // Project and Draw Globe Nodes
      const projected = dots.map(dot => {
        let x1 = dot.x * Math.cos(rotY) - dot.z * Math.sin(rotY);
        let z1 = dot.x * Math.sin(rotY) + dot.z * Math.cos(rotY);
        let y2 = dot.y * Math.cos(rotX) - z1 * Math.sin(rotX);
        let z2 = dot.y * Math.sin(rotX) + z1 * Math.cos(rotX);
        const perspective = 1000 / (1000 - z2);
        return {
          x: cx + x1 * perspective,
          y: cy + y2 * perspective,
          z: z2,
          size: dot.size * perspective
        };
      });

      projected.sort((a, b) => a.z - b.z).forEach(p => {
        const opacity = (p.z + radius) / (2 * radius);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = hoveredNode ? `rgba(12, 209, 247, ${opacity * 0.4})` : `rgba(20, 102, 204, ${opacity * 0.3})`;
        ctx.fill();
      });

      // Scan Laser Effect
      const scanY = (frame * 1.5) % h;
      ctx.beginPath();
      const scanGrad = ctx.createLinearGradient(0, scanY - 60, 0, scanY + 60);
      scanGrad.addColorStop(0, "transparent");
      scanGrad.addColorStop(0.5, "rgba(20, 102, 204, 0.1)");
      scanGrad.addColorStop(1, "transparent");
      ctx.fillStyle = scanGrad;
      ctx.fillRect(0, scanY - 60, w, 120);

      // Active Node Pulses
      if (frame % 40 === 0) {
        const target = projected[Math.floor(Math.random() * projected.length)];
        ctx.beginPath();
        ctx.arc(target.x, target.y, 4, 0, Math.PI * 2);
        ctx.fillStyle = "#0CD1F7";
        ctx.shadowBlur = 15;
        ctx.shadowColor = "#0CD1F7";
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      animId = requestAnimationFrame(draw);
    };

    init();
    draw();
    window.addEventListener('resize', init);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', init);
      observer.disconnect();
    };
  }, [hoveredNode]);

  return (
    <section ref={containerRef} className="py-16 md:py-24 lg:py-40 bg-[#020408] relative overflow-hidden border-t border-white/5">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-primary/[0.01] pointer-events-none" />
      
      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        <div className="mb-12 md:mb-20 lg:mb-24 flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div className="max-w-3xl">
            <div className="flex items-center gap-3 text-primary mb-6">
              <div className="p-2 bg-primary/10 rounded-xl border border-primary/20">
                <Network className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <span className="font-bold uppercase tracking-[0.4em] text-[8px] sm:text-xs">Industry Propagation Mesh</span>
            </div>
            <h2 className="text-4xl sm:text-6xl lg:text-[8rem] font-editorial tracking-tighter uppercase mb-6 leading-[0.85] lg:leading-none">
              {displayTitle} <span className="text-primary">{displayAccent}</span>
            </h2>
            <p className="text-xs sm:text-base lg:text-xl text-muted-foreground leading-relaxed font-light">
              {displaySubtitle}
            </p>
          </div>
          <div className="bg-secondary/20 border border-white/5 p-4 rounded-2xl hidden lg:block backdrop-blur-xl shrink-0">
             <div className="flex items-center gap-4 mb-2">
                <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-muted-foreground">Registry_Status</span>
             </div>
             <p className="text-xl font-headline font-bold text-white uppercase">{industries.length} NODES_ACTIVE</p>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-stretch min-h-[600px]">
          {/* Main Visual Node Projection */}
          <div className="lg:col-span-8 relative rounded-[2rem] sm:rounded-[3.5rem] border border-white/5 bg-background overflow-hidden group shadow-2xl">
             <div className="absolute inset-0 bg-gradient-to-br from-primary/[0.03] to-transparent pointer-events-none" />
             {loading ? (
                <div className="w-full h-full flex flex-col items-center justify-center gap-4">
                   <Loader2 className="w-12 h-12 animate-spin text-primary/30" />
                   <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">Hydrating_Projection...</p>
                </div>
             ) : (
                <>
                  <canvas ref={canvasRef} className="w-full h-full opacity-90 transition-opacity duration-1000" />
                  
                  {/* Neural Terminal HUD */}
                  <div className="absolute top-8 left-8 flex flex-col gap-6">
                    <div className="p-4 bg-background/60 backdrop-blur-xl border border-white/10 rounded-2xl animate-in slide-in-from-left-4 duration-700">
                       <span className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest font-bold block mb-2">v8_planetary_mesh</span>
                       <p className="text-2xl font-headline font-bold text-primary tracking-tight">SOLVING_EVERY_INDUSTRY</p>
                    </div>
                    <div className="flex gap-4">
                       <div className="p-3 bg-background/40 backdrop-blur-md border border-white/5 rounded-xl flex items-center gap-3">
                          <Activity className="w-3 h-3 text-accent" />
                          <span className="text-[8px] font-mono font-bold uppercase tracking-widest">Mesh_Sync: 99.4%</span>
                       </div>
                       <div className="p-3 bg-background/40 backdrop-blur-md border border-white/5 rounded-xl flex items-center gap-3">
                          <ShieldCheck className="w-3 h-3 text-green-500" />
                          <span className="text-[8px] font-mono font-bold uppercase tracking-widest">Secure_Node: v1.0</span>
                       </div>
                    </div>
                  </div>

                  <div className="absolute bottom-8 right-8 p-6 bg-background/50 backdrop-blur-xl border border-white/10 rounded-[2rem] shadow-2xl animate-in slide-in-from-bottom-4 duration-700 max-w-xs">
                     <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 bg-accent/10 rounded-lg">
                           <Zap className="w-4 h-4 text-accent fill-current" />
                        </div>
                        <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-muted-foreground">Neural Pulse Status</span>
                     </div>
                     <p className="text-sm font-light text-foreground/80 leading-relaxed mb-4">
                        Autonomous kernels are currently evaluating industry constraints across 140+ global edge regions.
                     </p>
                     <div className="flex justify-between items-center text-[10px] font-mono font-bold text-accent">
                        <span>LATENCY_MESURED</span>
                        <span>14.2ms</span>
                     </div>
                  </div>
                </>
             )}
          </div>
          
          {/* Registry Scroll Mesh */}
          <div className="lg:col-span-4 flex flex-col gap-4 max-h-[500px] lg:max-h-none overflow-y-auto pr-2 custom-scrollbar">
            {industries.length > 0 ? industries.map((ind: any, i: number) => {
              const Icon = ICON_MAP[ind.icon] || Globe;
              const isHovered = hoveredNode === ind.id;
              
              return (
                <div 
                  key={ind.id} 
                  onMouseEnter={() => setHoveredNode(ind.id)}
                  onMouseLeave={() => setHoveredNode(null)}
                  className={cn(
                    "group p-6 bg-secondary/10 border transition-all duration-500 flex flex-col justify-center relative overflow-hidden rounded-[1.5rem]",
                    isHovered ? "border-primary bg-primary/[0.05] -translate-x-2" : "border-white/5"
                  )}
                >
                  <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                    <Icon className="w-16 h-16 text-primary" />
                  </div>
                  
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-4">
                       <div className={cn(
                        "p-3 bg-background border rounded-xl transition-all duration-500",
                        isHovered ? "border-primary scale-110 shadow-lg shadow-primary/20" : "border-white/10"
                       )}>
                         <Icon className={cn("w-6 h-6", isHovered ? "text-primary" : "text-muted-foreground")} />
                       </div>
                       <div className="flex flex-col">
                         <span className="text-[8px] font-mono text-muted-foreground uppercase tracking-widest font-bold">Node_{String(i+1).padStart(2, '0')}</span>
                         <h4 className="text-xl font-headline font-bold text-white group-hover:text-primary transition-colors tracking-tight">{ind.name}</h4>
                       </div>
                    </div>
                    {isHovered && (
                       <div className="text-[10px] font-mono text-primary animate-pulse font-bold tracking-tighter">
                          ACCESSING_KERNEL...
                       </div>
                    )}
                  </div>

                  <p className={cn(
                    "text-[11px] sm:text-xs leading-relaxed font-light transition-colors duration-500",
                    isHovered ? "text-foreground" : "text-muted-foreground"
                  )}>
                    {ind.challenge}
                  </p>

                  <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-between">
                     <div className="flex items-center gap-2">
                        <div className={cn("w-1.5 h-1.5 rounded-full animate-pulse", isHovered ? "bg-primary" : "bg-green-500")} />
                        <span className="text-[8px] font-mono text-muted-foreground uppercase tracking-widest">{isHovered ? 'Handshake_Active' : 'Core_Linked'}</span>
                     </div>
                     <button className="p-2 hover:bg-white/5 rounded-lg transition-colors group/btn">
                        <MousePointer2 className={cn("w-3 h-3", isHovered ? "text-primary" : "text-muted-foreground")} />
                     </button>
                  </div>
                </div>
              );
            }) : !loading && (
              <div className="flex flex-col items-center justify-center h-full border border-dashed border-white/10 rounded-[2rem] p-12 text-center bg-secondary/5">
                <Network className="w-12 h-12 text-muted-foreground/20 mb-4" />
                <p className="text-muted-foreground text-sm font-light italic">No active industry kernels detected.</p>
              </div>
            )}
          </div>
        </div>
      </div>
      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: rgba(255, 255, 255, 0.02); }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(20, 102, 204, 0.3); border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(20, 102, 204, 0.5); }
      `}</style>
    </section>
  );
}
