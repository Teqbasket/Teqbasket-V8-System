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
  MousePointer2,
  Terminal,
  Layers,
  ArrowRight
} from "lucide-react";
import { cn } from "@/lib/utils";

const ICON_MAP: Record<string, any> = {
  Activity, DollarSign, Truck, ShoppingBag, GraduationCap, Zap, Factory, Building, Bed, Play, Scale, Car, Sprout, Shield, Radio, Plane, Umbrella, Gamepad2, Users, Landmark, Globe, Network
};

const FALLBACK_INDUSTRIES = [
  { id: 'fintech-node', name: "Fintech", challenge: "High-frequency transaction kernels & 256-bit encryption mesh.", icon: "DollarSign", priority: 1, telemetry: "SYNC_STABLE", throughput: "ANALYZE" },
  { id: 'healthtech-node', name: "Healthtech", challenge: "HIPAA-compliant data silos & neural diagnostic nodes.", icon: "Activity", priority: 2, telemetry: "SYNC_STABLE", throughput: "ANALYZE" },
  { id: 'ecommerce-node', name: "E-commerce", challenge: "Elastic inventory clusters & global checkout tunnels.", icon: "ShoppingBag", priority: 3, telemetry: "SYNC_STABLE", throughput: "ANALYZE" },
  { id: 'logistics-node', name: "Logistics", challenge: "Autonomous fleet propagation & real-time pathfinding.", icon: "Truck", priority: 4, telemetry: "SYNC_STABLE", throughput: "ANALYZE" },
  { id: 'edtech-node', name: "Edtech", challenge: "Scalable learning meshes & neural knowledge graphs.", icon: "GraduationCap", priority: 5, telemetry: "SYNC_STABLE", throughput: "ANALYZE" },
  { id: 'manufacturing-node', name: "Manufacturing", challenge: "Smart factory automation & predictive maintenance loops.", icon: "Factory", priority: 6, telemetry: "SYNC_STABLE", throughput: "ANALYZE" },
  { id: 'realestate-node', name: "Real Estate", challenge: "Tokenized property assets & smart contract registries.", icon: "Building", priority: 7, telemetry: "SYNC_STABLE", throughput: "ANALYZE" },
  { id: 'hospitality-node', name: "Hospitality", challenge: "Yield management engines & global booking isolates.", icon: "Bed", priority: 8, telemetry: "SYNC_STABLE", throughput: "ANALYZE" },
  { id: 'entertainment-node', name: "Entertainment", challenge: "High-bandwidth streaming nodes & content delivery meshes.", icon: "Play", priority: 9, telemetry: "SYNC_STABLE", throughput: "ANALYZE" },
  { id: 'legal-node', name: "Legal", challenge: "Immutable evidence chains & automated contract audits.", icon: "Scale", priority: 10, telemetry: "SYNC_STABLE", throughput: "ANALYZE" },
  { id: 'automotive-node', name: "Automotive", challenge: "Connected vehicle telemetry & autonomous driving kernels.", icon: "Car", priority: 11, telemetry: "SYNC_STABLE", throughput: "ANALYZE" },
  { id: 'agriculture-node', name: "Agriculture", challenge: "Precision farming kernels & environmental sensor meshes.", icon: "Sprout", priority: 12, telemetry: "SYNC_STABLE", throughput: "ANALYZE" },
  { id: 'security-node', name: "Cybersecurity", challenge: "Zero-day threat detection & automated cluster isolation.", icon: "Shield", priority: 13, telemetry: "SYNC_STABLE", throughput: "ANALYZE" },
  { id: 'telecom-node', name: "Telecommunications", challenge: "5G signal propagation & network slice orchestration.", icon: "Radio", priority: 14, telemetry: "SYNC_STABLE", throughput: "ANALYZE" },
  { id: 'aerospace-node', name: "Aerospace", challenge: "High-altitude communication nodes & avionics telemetry.", icon: "Plane", priority: 15, telemetry: "SYNC_STABLE", throughput: "ANALYZE" },
  { id: 'insurance-node', name: "Insurance", challenge: "Actuarial risk kernels & automated claims propagation.", icon: "Umbrella", priority: 16, telemetry: "SYNC_STABLE", throughput: "ANALYZE" },
  { id: 'gaming-node', name: "Gaming", challenge: "Low-latency multiplayer mesh & real-time state sync.", icon: "Gamepad2", priority: 17, telemetry: "SYNC_STABLE", throughput: "ANALYZE" },
  { id: 'hr-node', name: "Human Resources", challenge: "Workforce analytics & neural talent acquisition nodes.", icon: "Users", priority: 18, telemetry: "SYNC_STABLE", throughput: "ANALYZE" },
  { id: 'banking-node', name: "Banking", challenge: "Sovereign wealth registries & global clearing isolates.", icon: "Landmark", priority: 19, telemetry: "SYNC_STABLE", throughput: "ANALYZE" },
  { id: 'energy-node', name: "Energy", challenge: "Smart grid stabilization & renewable energy propagation.", icon: "Zap", priority: 20, telemetry: "SYNC_STABLE", throughput: "ANALYZE" }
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
    if (rawIndustries && rawIndustries.length > 0) {
      return rawIndustries
        .filter((ind: any) => ind.status === 'Active' || !ind.status)
        .sort((a: any, b: any) => (a.priority || 0) - (b.priority || 0));
    }
    return FALLBACK_INDUSTRIES;
  }, [rawIndustries]);

  const activeIndustry = useMemo(() => {
    return industries.find(ind => ind.id === hoveredNode) || industries[0];
  }, [industries, hoveredNode]);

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
    const dotCount = typeof window !== 'undefined' && window.innerWidth < 1024 ? 150 : 300;
    
    const getRadius = () => {
      if (typeof window === 'undefined') return 200;
      const w = window.innerWidth;
      if (w < 640) return 120;
      if (w < 1024) return 180;
      if (w < 1440) return 180;
      return 200;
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
          size: Math.random() * 1.5 + 0.8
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

      const rotX = frame * 0.0012;
      const rotY = frame * 0.0025;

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
        const baseColor = hoveredNode ? "12, 209, 247" : "20, 102, 204";
        ctx.fillStyle = `rgba(${baseColor}, ${opacity * 0.6})`;
        if (p.z > 0) {
           ctx.shadowBlur = 10;
           ctx.shadowColor = `rgba(${baseColor}, 0.4)`;
        }
        ctx.fill();
        ctx.shadowBlur = 0;
      });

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
    <section ref={containerRef} className="py-16 md:py-20 lg:py-24 bg-[#020408] relative overflow-hidden border-t border-white/5">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-primary/[0.01] pointer-events-none" />
      
      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        <div className="mb-10 md:mb-14 lg:mb-16 text-center md:text-left">
          <div className="flex items-center justify-center md:justify-start gap-3 text-primary mb-4">
            <div className="p-2 bg-primary/10 rounded-xl border border-primary/20">
              <Network className="w-5 h-5 sm:w-6" />
            </div>
            <span className="font-bold uppercase tracking-[0.4em] text-[8px] sm:text-xs">Industry_Propagation_v8.4</span>
          </div>
          <h2 className="text-3xl sm:text-5xl lg:text-7xl font-editorial tracking-tighter uppercase mb-4 leading-[0.9] md:leading-[0.85]">
            {displayTitle} <span className="text-primary">{displayAccent}</span>
          </h2>
          <p className="text-xs sm:text-sm lg:text-lg text-muted-foreground leading-relaxed font-light max-w-2xl mx-auto md:mx-0">
            {displaySubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          
          {/* Visual Projection Node */}
          <div className="lg:col-span-6 relative rounded-[1.5rem] md:rounded-[2.5rem] border border-white/5 bg-background/50 overflow-hidden shadow-2xl h-[400px] sm:h-[500px] lg:h-[600px]">
             <div className="absolute inset-0 bg-gradient-to-br from-primary/[0.03] to-transparent pointer-events-none" />
             
             {isLoading && industries.length === 0 ? (
                <div className="w-full h-full flex flex-col items-center justify-center gap-6">
                   <Loader2 className="w-10 h-10 animate-spin text-primary/40" />
                   <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-[0.4em] animate-pulse">Syncing_Projection...</p>
                </div>
             ) : (
                <>
                  <canvas ref={canvasRef} className="w-full h-full opacity-90 transition-opacity duration-1000" />
                  
                  {/* Floating Telemetry */}
                  <div className="absolute top-6 left-6 lg:top-8 lg:left-8 flex flex-col gap-4 max-w-[90%] animate-in fade-in slide-in-from-left-4 duration-1000">
                    <div className="p-5 sm:p-6 lg:p-8 bg-background/70 backdrop-blur-3xl border border-white/10 rounded-2xl md:rounded-[2rem] shadow-2xl relative overflow-hidden group/overlay">
                       <span className="text-[8px] md:text-[9px] font-mono text-muted-foreground uppercase tracking-widest font-bold block mb-2 opacity-50">node_id: {activeIndustry?.id}</span>
                       <h3 className="text-xl sm:text-3xl lg:text-4xl font-headline font-bold text-primary tracking-tighter uppercase leading-none mb-4 truncate">SYNTHESIZING_{activeIndustry?.name?.toUpperCase()}</h3>
                       <div className="flex flex-wrap gap-3">
                          <div className="px-3 py-1.5 bg-background/60 backdrop-blur-md border border-white/5 rounded-xl flex items-center gap-2">
                             <Activity className="w-3 h-3 text-accent" />
                             <span className="text-[8px] sm:text-[9px] font-mono font-bold uppercase tracking-widest">ACTIVE_NODE</span>
                          </div>
                          <div className="px-3 py-1.5 bg-background/60 backdrop-blur-md border border-white/5 rounded-xl flex items-center gap-2">
                             <ShieldCheck className="w-3 h-3 text-green-500" />
                             <span className="text-[8px] sm:text-[9px] font-mono font-bold uppercase tracking-widest">ENCRYPTED</span>
                          </div>
                       </div>
                    </div>
                  </div>

                  {/* Terminal Ingestion */}
                  <div className="absolute bottom-6 right-6 lg:bottom-8 lg:right-8 hidden sm:block">
                     <div className="p-4 lg:p-6 bg-black/70 backdrop-blur-2xl border border-white/10 rounded-2xl font-mono text-[9px] text-primary/60 max-w-[240px] shadow-2xl space-y-1.5">
                        <p className="text-white/40 mb-1">&gt; V8_CALIBRATION_SYNC</p>
                        <p className="animate-pulse">&gt; mapping_{activeIndustry?.name?.toLowerCase()}... ok</p>
                        <p>&gt; latency: 14ms</p>
                        <div className="h-1 w-full bg-white/5 mt-3 rounded-full overflow-hidden">
                           <div className="h-full bg-primary animate-progress-mesh" style={{ width: '99.4%' }} />
                        </div>
                     </div>
                  </div>
                </>
             )}
          </div>
          
          {/* Universal 2-Column Registry Grid */}
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4 h-[400px] sm:h-[500px] lg:h-[600px] overflow-y-auto pr-2 custom-scrollbar">
            {industries.map((ind: any, i: number) => {
              const Icon = ICON_MAP[ind.icon] || Globe;
              const isHovered = hoveredNode === ind.id;
              
              return (
                <div 
                  key={ind.id} 
                  onMouseEnter={() => setHoveredNode(ind.id)}
                  onMouseLeave={() => setHoveredNode(null)}
                  onClick={() => setHoveredNode(ind.id)}
                  className={cn(
                    "group p-5 sm:p-6 bg-secondary/10 border transition-all duration-500 flex flex-col justify-between relative overflow-hidden rounded-[1.5rem] sm:rounded-[2rem] cursor-pointer min-h-[160px]",
                    isHovered ? "border-primary bg-primary/[0.08] lg:-translate-y-1 shadow-[0_0_40px_rgba(20, 102, 204, 0.1)]" : "border-white/5"
                  )}
                >
                  <div className="absolute top-0 right-0 p-4 opacity-[0.02] group-hover:opacity-10 transition-opacity">
                    <Icon className="w-12 h-12 sm:w-20 sm:h-20 text-primary" />
                  </div>
                  
                  <div className="relative z-10">
                    <div className="flex items-center gap-4 mb-4">
                      <div className={cn(
                        "p-2.5 bg-background border rounded-xl transition-all duration-700",
                        isHovered ? "border-primary scale-110 rotate-3 shadow-lg shadow-primary/20" : "border-white/10"
                      )}>
                        <Icon className={cn("w-4 h-4 sm:w-5 sm:h-5", isHovered ? "text-primary" : "text-muted-foreground")} />
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="text-[7px] sm:text-[8px] font-mono text-muted-foreground uppercase tracking-widest font-bold opacity-60 leading-none mb-1">node: {String(i+1).padStart(2, '0')}</span>
                        <h4 className="text-xs sm:text-base font-headline font-bold text-white group-hover:text-primary transition-colors tracking-tight uppercase truncate">{ind.name}</h4>
                      </div>
                    </div>

                    <p className={cn(
                      "text-[9px] sm:text-xs leading-relaxed font-light transition-colors duration-500 line-clamp-2 mb-4",
                      isHovered ? "text-foreground" : "text-muted-foreground"
                    )}>
                      {ind.challenge}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-white/5 flex items-center justify-between relative z-10 mt-auto">
                     <div className="flex items-center gap-2">
                        <div className={cn("w-1 h-1 rounded-full animate-pulse shadow-[0_0_8px_currentColor]", isHovered ? "bg-primary" : "bg-green-500")} />
                        <span className="text-[7px] sm:text-[8px] font-mono text-muted-foreground uppercase tracking-widest font-bold">{ind.telemetry || "SYNC_STABLE"}</span>
                     </div>
                     <button className="flex items-center gap-1.5 text-primary font-bold text-[8px] sm:text-[10px] uppercase tracking-widest group-hover:gap-2.5 transition-all">
                        {ind.throughput || "ANALYZE"} <ArrowRight className="w-3 h-3 sm:w-4 sm:h-4" />
                     </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Global Features Mesh */}
        <div className="mt-12 lg:mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 lg:gap-6">
           {[
             { label: "Concurrency", value: "Infinity", icon: Cpu, color: "text-primary" },
             { label: "Security Mesh", value: "Zero-Trust", icon: ShieldCheck, color: "text-green-500" },
             { label: "Propagation", value: "99.4%", icon: Activity, color: "text-accent" },
             { label: "Latency", value: "14ms", icon: Globe, color: "text-indigo-400" }
           ].map((feat, i) => (
             <div key={i} className="p-6 sm:p-8 lg:p-10 bg-secondary/10 border border-white/5 rounded-[1.5rem] lg:rounded-[2rem] text-center space-y-3 hover:border-white/20 transition-all shadow-2xl group">
                <div className={cn("p-3 sm:p-4 bg-background border border-white/5 rounded-xl w-fit mx-auto transition-all group-hover:scale-110 group-hover:rotate-3 shadow-xl", feat.color)}>
                   <feat.icon className="w-5 h-5 sm:w-7 sm:h-7" />
                </div>
                <div className="space-y-1">
                   <p className="text-[7px] sm:text-[8px] lg:text-[9px] font-bold text-muted-foreground uppercase tracking-[0.3em]">{feat.label}</p>
                   <p className="text-lg sm:text-2xl lg:text-3xl font-headline font-bold text-white uppercase tracking-tighter">{feat.value}</p>
                </div>
             </div>
           ))}
        </div>
      </div>

      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar { width: 5px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: rgba(255, 255, 255, 0.01); border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(20, 102, 204, 0.25); border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(20, 102, 204, 0.45); }
        @keyframes progress-mesh {
          0% { width: 0%; }
          100% { width: 99.4%; }
        }
        .animate-progress-mesh {
          animation: progress-mesh 3s ease-out forwards;
        }
      `}</style>
    </section>
  );
}
