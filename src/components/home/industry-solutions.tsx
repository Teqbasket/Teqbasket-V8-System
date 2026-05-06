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

const FALLBACK_INDUSTRIES = [
  { id: 'fintech-node', name: "Fintech", challenge: "High-frequency transaction kernels & 256-bit encryption mesh.", icon: "DollarSign", priority: 1 },
  { id: 'healthtech-node', name: "Healthtech", challenge: "HIPAA-compliant data silos & neural diagnostic nodes.", icon: "Activity", priority: 2 },
  { id: 'ecommerce-node', name: "E-commerce", challenge: "Elastic inventory clusters & global checkout tunnels.", icon: "ShoppingBag", priority: 3 },
  { id: 'logistics-node', name: "Logistics", challenge: "Autonomous fleet propagation & real-time pathfinding.", icon: "Truck", priority: 4 }
];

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

  const { data: rawIndustries, isLoading } = useCollection(industriesQuery);

  const industries = useMemo(() => {
    // If we have data from Firestore, use it
    if (rawIndustries && rawIndustries.length > 0) {
      return rawIndustries
        .filter((ind: any) => ind.status === 'Active' || !ind.status)
        .sort((a: any, b: any) => (a.priority || 0) - (b.priority || 0));
    }
    // Otherwise, return fallback data for "Fast View" integration
    return FALLBACK_INDUSTRIES;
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
    const dotCount = typeof window !== 'undefined' && window.innerWidth < 1024 ? 150 : 350;
    
    const getRadius = () => {
      const w = window.innerWidth;
      if (w < 640) return 110;
      if (w < 1024) return 150;
      if (w < 1440) return 180;
      return 230;
    };

    let currentRadius = getRadius();

    const initDots = () => {
      dots.length = 0;
      for (let i = 0; i < dotCount; i++) {
        const phi = Math.acos(-1 + (2 * i) / dotCount);
        const theta = Math.sqrt(dotCount * Math.PI) * phi;
        dots.push({
          x: currentRadius * Math.cos(theta) * Math.sin(phi),
          y: currentRadius * Math.sin(theta) * Math.sin(phi),
          z: currentRadius * Math.cos(phi),
          phi,
          theta,
          size: Math.random() * 1.5 + 0.5
        });
      }
    };

    const observer = new IntersectionObserver(([entry]) => {
      isIntersecting = entry.isIntersecting;
    }, { threshold: 0.1 });

    if (containerRef.current) observer.observe(containerRef.current);

    const init = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * (window.devicePixelRatio || 1);
      canvas.height = rect.height * (window.devicePixelRatio || 1);
      ctx.scale(window.devicePixelRatio || 1, window.devicePixelRatio || 1);
      currentRadius = getRadius();
      initDots();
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

      const rotX = frame * 0.002;
      const rotY = frame * 0.004;

      ctx.strokeStyle = "rgba(20, 102, 204, 0.02)";
      ctx.lineWidth = 0.5;
      for (let i = 0; i < w; i += 40) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke();
      }
      for (let i = 0; i < h; i += 40) {
        ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(w, i); ctx.stroke();
      }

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
        const opacity = (p.z + currentRadius) / (2 * currentRadius);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = hoveredNode ? `rgba(12, 209, 247, ${opacity * 0.4})` : `rgba(20, 102, 204, ${opacity * 0.3})`;
        ctx.fill();
      });

      const scanY = (frame * 1.5) % h;
      ctx.beginPath();
      const scanGrad = ctx.createLinearGradient(0, scanY - 60, 0, scanY + 60);
      scanGrad.addColorStop(0, "transparent");
      scanGrad.addColorStop(0.5, "rgba(20, 102, 204, 0.08)");
      scanGrad.addColorStop(1, "transparent");
      ctx.fillStyle = scanGrad;
      ctx.fillRect(0, scanY - 60, w, 120);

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
    <section ref={containerRef} className="py-16 md:py-24 lg:py-32 xl:py-40 bg-[#020408] relative overflow-hidden border-t border-white/5">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-primary/[0.01] pointer-events-none" />
      
      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        <div className="mb-10 md:mb-16 lg:mb-20 xl:mb-24 flex flex-col md:flex-row md:items-end justify-between gap-6 md:gap-8">
          <div className="max-w-3xl">
            <div className="flex items-center gap-2 md:gap-3 text-primary mb-4 md:mb-6">
              <div className="p-1.5 md:p-2 bg-primary/10 rounded-lg md:rounded-xl border border-primary/20">
                <Network className="w-4 h-4 md:w-5 md:h-5 lg:w-6 lg:h-6" />
              </div>
              <span className="font-bold uppercase tracking-[0.3em] md:tracking-[0.4em] text-[7px] md:text-xs">Industry Propagation Mesh</span>
            </div>
            <h2 className="text-4xl sm:text-5xl lg:text-6xl xl:text-[7rem] 2xl:text-[8rem] font-editorial tracking-tighter uppercase mb-4 md:mb-6 leading-[0.95] md:leading-[0.9] lg:leading-none">
              {displayTitle} <span className="text-primary">{displayAccent}</span>
            </h2>
            <p className="text-sm sm:text-base lg:text-lg xl:text-xl text-muted-foreground leading-relaxed font-light max-w-2xl">
              {displaySubtitle}
            </p>
          </div>
          <div className="bg-secondary/20 border border-white/5 p-4 xl:p-6 rounded-2xl hidden lg:block backdrop-blur-xl shrink-0">
             <div className="flex items-center gap-4 mb-2">
                <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-muted-foreground">Registry_Status</span>
             </div>
             <p className="text-xl xl:text-2xl font-headline font-bold text-white uppercase">{industries.length} NODES_ACTIVE</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8 lg:gap-8 xl:gap-12 items-stretch">
          <div className="lg:col-span-7 xl:col-span-8 relative rounded-[1.5rem] md:rounded-[3rem] border border-white/5 bg-background overflow-hidden group shadow-2xl min-h-[300px] sm:min-h-[450px] lg:min-h-[500px]">
             <div className="absolute inset-0 bg-gradient-to-br from-primary/[0.03] to-transparent pointer-events-none" />
             {isLoading && industries.length === 0 ? (
                <div className="w-full h-full flex flex-col items-center justify-center gap-4">
                   <Loader2 className="w-8 h-8 md:w-12 md:h-12 animate-spin text-primary/30" />
                   <p className="text-[8px] md:text-[10px] font-mono text-muted-foreground uppercase tracking-widest">Hydrating_Projection...</p>
                </div>
             ) : (
                <>
                  <canvas ref={canvasRef} className="w-full h-full opacity-90 transition-opacity duration-1000" />
                  
                  <div className="absolute top-4 left-4 md:top-8 md:left-8 xl:top-12 xl:left-12 flex flex-col gap-2 md:gap-4 lg:gap-6 max-w-[90%] sm:max-w-none">
                    <div className="p-3 md:p-4 bg-background/60 backdrop-blur-xl border border-white/10 rounded-lg md:rounded-2xl">
                       <span className="text-[6px] md:text-[9px] font-mono text-muted-foreground uppercase tracking-widest font-bold block mb-1">v8_planetary_mesh</span>
                       <p className="text-sm md:text-xl lg:text-2xl font-headline font-bold text-primary tracking-tight truncate uppercase">SOLVING_EVERY_INDUSTRY</p>
                    </div>
                    <div className="flex gap-2 md:gap-4 overflow-x-auto no-scrollbar pb-2 md:pb-0">
                       <div className="p-1.5 md:p-3 bg-background/40 backdrop-blur-md border border-white/5 rounded-md md:rounded-xl flex items-center gap-1.5 md:gap-3 shrink-0">
                          <Activity className="w-2.5 md:w-3 h-2.5 md:h-3 text-accent" />
                          <span className="text-[6px] md:text-[8px] font-mono font-bold uppercase tracking-widest">Sync: 99.4%</span>
                       </div>
                       <div className="p-1.5 md:p-3 bg-background/40 backdrop-blur-md border border-white/5 rounded-md md:rounded-xl flex items-center gap-1.5 md:gap-3 shrink-0">
                          <ShieldCheck className="w-2.5 md:w-3 h-2.5 md:h-3 text-green-500" />
                          <span className="text-[6px] md:text-[8px] font-mono font-bold uppercase tracking-widest">v1.0_STABLE</span>
                       </div>
                    </div>
                  </div>
                </>
             )}
          </div>
          
          <div className="lg:col-span-5 xl:col-span-4 flex flex-col gap-3 md:gap-4 max-h-[450px] lg:max-h-[500px] xl:max-h-[600px] overflow-y-auto pr-1 custom-scrollbar">
            {industries.length > 0 ? industries.map((ind: any, i: number) => {
              const Icon = ICON_MAP[ind.icon] || Globe;
              const isHovered = hoveredNode === ind.id;
              
              return (
                <div 
                  key={ind.id} 
                  onMouseEnter={() => setHoveredNode(ind.id)}
                  onMouseLeave={() => setHoveredNode(null)}
                  className={cn(
                    "group p-4 md:p-5 lg:p-6 bg-secondary/10 border transition-all duration-500 flex flex-col justify-center relative overflow-hidden rounded-[1rem] md:rounded-[1.5rem]",
                    isHovered ? "border-primary bg-primary/[0.05] lg:-translate-x-2" : "border-white/5"
                  )}
                >
                  <div className="absolute top-0 right-0 p-3 md:p-4 opacity-[0.03] group-hover:opacity-10 transition-opacity">
                    <Icon className="w-12 h-12 md:w-16 md:h-16 text-primary" />
                  </div>
                  
                  <div className="flex items-start justify-between mb-3 md:mb-4">
                    <div className="flex items-center gap-3 md:gap-4">
                       <div className={cn(
                        "p-2 md:p-3 bg-background border rounded-lg md:rounded-xl transition-all duration-500",
                        isHovered ? "border-primary scale-110 shadow-lg shadow-primary/20" : "border-white/10"
                       )}>
                         <Icon className={cn("w-4 h-4 md:w-5 md:h-5 lg:w-6 lg:h-6", isHovered ? "text-primary" : "text-muted-foreground")} />
                       </div>
                       <div className="flex flex-col">
                         <span className="text-[6px] md:text-[8px] font-mono text-muted-foreground uppercase tracking-widest font-bold">Node_{String(i+1).padStart(2, '0')}</span>
                         <h4 className="text-sm md:text-lg lg:text-xl font-headline font-bold text-white group-hover:text-primary transition-colors tracking-tight truncate max-w-[150px] sm:max-w-none uppercase">{ind.name}</h4>
                       </div>
                    </div>
                  </div>

                  <p className={cn(
                    "text-[10px] md:text-xs leading-relaxed font-light transition-colors duration-500 line-clamp-2",
                    isHovered ? "text-foreground" : "text-muted-foreground"
                  )}>
                    {ind.challenge}
                  </p>

                  <div className="mt-4 md:mt-6 pt-3 md:pt-4 border-t border-white/5 flex items-center justify-between">
                     <div className="flex items-center gap-2">
                        <div className={cn("w-1 h-1 md:w-1.5 md:h-1.5 rounded-full animate-pulse", isHovered ? "bg-primary" : "bg-green-500")} />
                        <span className="text-[6px] md:text-[8px] font-mono text-muted-foreground uppercase tracking-widest">{isHovered ? 'Handshake_Active' : 'Core_Linked'}</span>
                     </div>
                     <button className="p-1 md:p-1.5 hover:bg-white/5 rounded-lg transition-colors">
                        <MousePointer2 className={cn("w-2.5 h-2.5 md:w-3 md:h-3", isHovered ? "text-primary" : "text-muted-foreground")} />
                     </button>
                  </div>
                </div>
              );
            }) : !isLoading && (
              <div className="flex flex-col items-center justify-center h-full border border-dashed border-white/10 rounded-[1.5rem] md:rounded-[2rem] p-8 md:p-12 text-center bg-secondary/5">
                <Network className="w-8 h-8 md:w-12 md:h-12 text-muted-foreground/20 mb-4" />
                <p className="text-muted-foreground text-[10px] md:text-sm font-light italic">No active industry kernels detected.</p>
              </div>
            )}
          </div>
        </div>
      </div>
      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar { width: 2px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: rgba(255, 255, 255, 0.01); }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(20, 102, 204, 0.2); border-radius: 10px; }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </section>
  );
}