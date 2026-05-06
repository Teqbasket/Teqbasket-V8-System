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
  { id: 'fintech-node', name: "Fintech", challenge: "High-frequency transaction kernels & 256-bit encryption mesh.", icon: "DollarSign", priority: 1, telemetry: "14ms Latency", throughput: "8.4 GB/s" },
  { id: 'healthtech-node', name: "Healthtech", challenge: "HIPAA-compliant data silos & neural diagnostic nodes.", icon: "Activity", priority: 2, telemetry: "Zero-Trust", throughput: "4.2 GB/s" },
  { id: 'ecommerce-node', name: "E-commerce", challenge: "Elastic inventory clusters & global checkout tunnels.", icon: "ShoppingBag", priority: 3, telemetry: "99.9% Uptime", throughput: "12.1 GB/s" },
  { id: 'logistics-node', name: "Logistics", challenge: "Autonomous fleet propagation & real-time pathfinding.", icon: "Truck", priority: 4, telemetry: "Real-time AI", throughput: "6.8 GB/s" },
  { id: 'edtech-node', name: "Edtech", challenge: "Scalable learning meshes & neural knowledge graphs.", icon: "GraduationCap", priority: 5, telemetry: "120k Users", throughput: "2.4 GB/s" },
  { id: 'manufacturing-node', name: "Manufacturing", challenge: "Smart factory automation & predictive maintenance loops.", icon: "Factory", priority: 6, telemetry: "IIoT Active", throughput: "5.5 GB/s" },
  { id: 'realestate-node', name: "Real Estate", challenge: "Tokenized property assets & smart contract registries.", icon: "Building", priority: 7, telemetry: "Blockchain Sync", throughput: "1.8 GB/s" },
  { id: 'hospitality-node', name: "Hospitality", challenge: "Yield management engines & global booking isolates.", icon: "Bed", priority: 8, telemetry: "API Stable", throughput: "3.1 GB/s" },
  { id: 'entertainment-node', name: "Entertainment", challenge: "High-bandwidth streaming nodes & content delivery meshes.", icon: "Play", priority: 9, telemetry: "4K Flow", throughput: "25.0 GB/s" },
  { id: 'legal-node', name: "Legal", challenge: "Immutable evidence chains & automated contract audits.", icon: "Scale", priority: 10, telemetry: "Encrypted", throughput: "0.9 GB/s" },
  { id: 'automotive-node', name: "Automotive", challenge: "Connected vehicle telemetry & autonomous driving kernels.", icon: "Car", priority: 11, telemetry: "Edge V2X", throughput: "18.2 GB/s" },
  { id: 'agriculture-node', name: "Agriculture", challenge: "Precision farming kernels & environmental sensor meshes.", icon: "Sprout", priority: 12, telemetry: "Satellite Link", throughput: "0.5 GB/s" },
  { id: 'security-node', name: "Cybersecurity", challenge: "Zero-day threat detection & automated cluster isolation.", icon: "Shield", priority: 13, telemetry: "Guard Active", throughput: "9.1 GB/s" },
  { id: 'telecom-node', name: "Telecommunications", challenge: "5G signal propagation & network slice orchestration.", icon: "Radio", priority: 14, telemetry: "Spectrum Sync", throughput: "40.0 GB/s" },
  { id: 'aerospace-node', name: "Aerospace", challenge: "High-altitude communication nodes & avionics telemetry.", icon: "Plane", priority: 15, telemetry: "Flight Stable", throughput: "14.4 GB/s" },
  { id: 'insurance-node', name: "Insurance", challenge: "Actuarial risk kernels & automated claims propagation.", icon: "Umbrella", priority: 16, telemetry: "Risk Model v4", throughput: "2.2 GB/s" },
  { id: 'gaming-node', name: "Gaming", challenge: "Low-latency multiplayer mesh & real-time state sync.", icon: "Gamepad2", priority: 17, telemetry: "8ms Latency", throughput: "32.0 GB/s" },
  { id: 'hr-node', name: "Human Resources", challenge: "Workforce analytics & neural talent acquisition nodes.", icon: "Users", priority: 18, telemetry: "Bio-Mesh", throughput: "1.4 GB/s" },
  { id: 'banking-node', name: "Banking", challenge: "Sovereign wealth registries & global clearing isolates.", icon: "Landmark", priority: 19, telemetry: "Master Node", throughput: "15.0 GB/s" },
  { id: 'energy-node', name: "Energy", challenge: "Smart grid stabilization & renewable energy propagation.", icon: "Zap", priority: 20, telemetry: "Load Balance", throughput: "10.2 GB/s" }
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
      if (w < 1440) return 190;
      return 220;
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

      // Design Grid Overlay
      ctx.strokeStyle = "rgba(20, 102, 204, 0.03)";
      ctx.lineWidth = 0.5;
      const step = 40;
      for (let i = 0; i < w; i += step) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke();
      }
      for (let i = 0; i < h; i += step) {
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
    <section ref={containerRef} className="py-16 md:py-20 lg:py-32 bg-[#020408] relative overflow-hidden border-t border-white/5">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-primary/[0.01] pointer-events-none" />
      
      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        <div className="mb-10 md:mb-16 lg:mb-20 flex flex-col md:flex-row md:items-end justify-between gap-8 lg:gap-12">
          <div className="max-w-5xl text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start gap-3 text-primary mb-5 sm:mb-6">
              <div className="p-2 bg-primary/10 rounded-xl border border-primary/20">
                <Network className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <span className="font-bold uppercase tracking-[0.4em] text-[8px] sm:text-xs">Industry_Propagation_Mesh_v8.4</span>
            </div>
            <h2 className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-editorial tracking-tighter uppercase mb-6 leading-[0.9] md:leading-[0.85] lg:leading-none">
              {displayTitle} <br className="hidden sm:block" />
              <span className="text-primary">{displayAccent}</span>
            </h2>
            <p className="text-xs sm:text-sm lg:text-lg xl:text-xl text-muted-foreground leading-relaxed font-light max-w-2xl mx-auto md:mx-0">
              {displaySubtitle}
            </p>
          </div>
          <div className="hidden md:block bg-secondary/10 border border-white/5 p-6 lg:p-8 rounded-[2rem] backdrop-blur-3xl shadow-2xl relative overflow-hidden group min-w-[260px]">
             <div className="absolute top-0 right-0 p-5 opacity-10 group-hover:scale-110 transition-transform">
               <Zap className="w-10 h-10 text-primary" />
             </div>
             <div className="flex items-center gap-3 mb-2">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse shadow-[0_0_10px_rgba(34,197,94,0.5)]" />
                <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-muted-foreground">Registry_Online</span>
             </div>
             <p className="text-3xl lg:text-4xl font-headline font-bold text-white uppercase">{industries.length}<span className="text-primary">_ACTIVE</span></p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 xl:gap-12 items-stretch">
          
          {/* Main Visual Node */}
          <div className="lg:col-span-7 relative rounded-[1.5rem] md:rounded-[2.5rem] lg:rounded-[3rem] border border-white/5 bg-background/50 overflow-hidden group shadow-2xl min-h-[400px] sm:min-h-[500px] lg:min-h-[600px]">
             <div className="absolute inset-0 bg-gradient-to-br from-primary/[0.03] to-transparent pointer-events-none" />
             
             {isLoading && industries.length === 0 ? (
                <div className="w-full h-full flex flex-col items-center justify-center gap-6">
                   <Loader2 className="w-12 h-12 animate-spin text-primary/40" />
                   <p className="text-xs font-mono text-muted-foreground uppercase tracking-[0.4em] animate-pulse">Hydrating_Projection...</p>
                </div>
             ) : (
                <>
                  <canvas ref={canvasRef} className="w-full h-full opacity-95 transition-opacity duration-1000" />
                  
                  {/* Neural Overlay */}
                  <div className="absolute top-6 left-6 lg:top-10 lg:left-10 flex flex-col gap-6 max-w-[90%]">
                    <div className="p-5 sm:p-6 lg:p-10 bg-background/60 backdrop-blur-3xl border border-white/10 rounded-2xl md:rounded-[2rem] shadow-2xl relative overflow-hidden group/overlay">
                       <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover/overlay:opacity-100 transition-opacity" />
                       <span className="text-[8px] md:text-[10px] font-mono text-muted-foreground uppercase tracking-widest font-bold block mb-2 opacity-60">node_id: {activeIndustry?.id}</span>
                       <h3 className="text-2xl sm:text-3xl lg:text-4xl xl:text-5xl font-headline font-bold text-primary tracking-tighter uppercase leading-none mb-4 truncate">SYNTHESIZING_{activeIndustry?.name?.toUpperCase()}</h3>
                       <div className="flex flex-wrap gap-3 sm:gap-4">
                          <div className="px-4 py-2 bg-background/60 backdrop-blur-md border border-white/5 rounded-xl flex items-center gap-2">
                             <Activity className="w-3 h-3 sm:w-4 sm:h-4 text-accent" />
                             <span className="text-[8px] sm:text-xs font-mono font-bold uppercase tracking-widest">{activeIndustry?.telemetry || "OPTIMAL_FLOW"}</span>
                          </div>
                          <div className="px-4 py-2 bg-background/60 backdrop-blur-md border border-white/5 rounded-xl flex items-center gap-2">
                             <ShieldCheck className="w-3 h-3 sm:w-4 sm:h-4 text-green-500" />
                             <span className="text-[8px] sm:text-xs font-mono font-bold uppercase tracking-widest">{activeIndustry?.throughput || "SECURE_MESH"}</span>
                          </div>
                       </div>
                    </div>
                  </div>

                  {/* Terminal Log */}
                  <div className="absolute bottom-6 right-6 lg:bottom-10 lg:right-10 hidden md:block">
                     <div className="p-5 lg:p-6 bg-black/60 backdrop-blur-2xl border border-white/10 rounded-2xl font-mono text-[9px] text-primary/60 max-w-[280px] shadow-2xl space-y-1.5">
                        <p className="text-white/40 mb-2">&gt; MESH_CALIBRATION_ACTIVE</p>
                        <p className="animate-pulse">&gt; mapping_{activeIndustry?.name?.toLowerCase()}... success</p>
                        <p>&gt; latency: 14ms (planetary_edge)</p>
                        <p>&gt; protocol: V8_ZERO_TRUST</p>
                        <div className="h-1 w-full bg-white/5 mt-3 rounded-full overflow-hidden">
                           <div className="h-full bg-primary animate-progress-mesh" style={{ width: '99.4%' }} />
                        </div>
                     </div>
                  </div>
                </>
             )}
          </div>
          
          {/* Industry Registry List */}
          <div className="lg:col-span-5 grid grid-cols-2 lg:flex lg:flex-col gap-4 lg:gap-3.5 max-h-[450px] lg:max-h-[600px] overflow-y-auto pr-3 custom-scrollbar">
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
                    "group p-4 sm:p-6 bg-secondary/10 border transition-all duration-500 flex flex-col justify-center relative overflow-hidden rounded-xl lg:rounded-[2rem] cursor-pointer min-h-[120px] lg:min-h-0",
                    isHovered ? "border-primary bg-primary/[0.08] lg:-translate-x-2 shadow-[0_0_40px_rgba(20, 102, 204, 0.1)]" : "border-white/5"
                  )}
                >
                  <div className="absolute top-0 right-0 p-3 sm:p-4 opacity-[0.03] group-hover:opacity-10 transition-opacity">
                    <Icon className="w-8 h-8 sm:w-16 sm:h-16 text-primary" />
                  </div>
                  
                  <div className="flex items-center gap-3 sm:gap-4 mb-2 sm:mb-3 relative z-10">
                    <div className={cn(
                    "p-2 sm:p-3 bg-background border rounded-lg sm:rounded-xl transition-all duration-700",
                    isHovered ? "border-primary scale-110 shadow-lg shadow-primary/20 rotate-3" : "border-white/10"
                    )}>
                      <Icon className={cn("w-4 h-4 sm:w-6 sm:h-6", isHovered ? "text-primary" : "text-muted-foreground")} />
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-[6px] sm:text-[9px] font-mono text-muted-foreground uppercase tracking-widest font-bold opacity-60 leading-none mb-1">node: {String(i+1).padStart(2, '0')}</span>
                      <h4 className="text-xs sm:text-xl font-headline font-bold text-white group-hover:text-primary transition-colors tracking-tight uppercase truncate">{ind.name}</h4>
                    </div>
                  </div>

                  <p className={cn(
                    "text-[8px] sm:text-sm leading-relaxed font-light transition-colors duration-500 line-clamp-2 mb-2 sm:mb-4 px-1 relative z-10",
                    isHovered ? "text-foreground" : "text-muted-foreground"
                  )}>
                    {ind.challenge}
                  </p>

                  <div className="mt-auto pt-3 border-t border-white/5 flex items-center justify-between relative z-10">
                     <div className="flex items-center gap-2">
                        <div className={cn("w-1.5 h-1.5 rounded-full animate-pulse shadow-[0_0_8px_currentColor]", isHovered ? "bg-primary" : "bg-green-500")} />
                        <span className="text-[6px] sm:text-[9px] font-mono text-muted-foreground uppercase tracking-widest font-bold">handshake_{isHovered ? 'active' : 'stable'}</span>
                     </div>
                     <button className="flex items-center gap-1 text-primary font-bold text-[7px] sm:text-[10px] uppercase tracking-widest group-hover:gap-2 transition-all">
                        <span className="hidden sm:inline">Analyze</span> <ArrowRight className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5" />
                     </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Technical Features Mesh */}
        <div className="mt-12 md:mt-16 lg:mt-20 grid grid-cols-2 md:grid-cols-4 gap-4 lg:gap-8">
           {[
             { label: "Isolate Concurrency", value: "Infinity", icon: Cpu, color: "text-primary" },
             { label: "Security Mesh", value: "Zero-Trust", icon: ShieldCheck, color: "text-green-500" },
             { label: "Data Propagation", value: "99.4%", icon: Activity, color: "text-accent" },
             { label: "Global Handshake", value: "14ms", icon: Globe, color: "text-indigo-400" }
           ].map((feat, i) => (
             <div key={i} className="p-6 lg:p-10 bg-secondary/10 border border-white/5 rounded-2xl lg:rounded-[2.5rem] text-center space-y-3 hover:border-white/20 transition-all shadow-2xl group">
                <div className={cn("p-3 lg:p-6 bg-background border border-white/5 rounded-xl w-fit mx-auto transition-all group-hover:scale-110 group-hover:rotate-3 shadow-xl", feat.color)}>
                   <feat.icon className="w-5 h-5 lg:w-9 lg:h-9" />
                </div>
                <div className="space-y-1">
                   <p className="text-[7px] sm:text-[9px] font-bold text-muted-foreground uppercase tracking-[0.3em]">{feat.label}</p>
                   <p className="text-xl sm:text-3xl lg:text-4xl font-headline font-bold text-white uppercase tracking-tighter">{feat.value}</p>
                </div>
             </div>
           ))}
        </div>
      </div>

      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: rgba(255, 255, 255, 0.01); border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(20, 102, 204, 0.3); border-radius: 10px; border: 2px solid transparent; background-clip: content-box; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(20, 102, 204, 0.5); border: 2px solid transparent; background-clip: content-box; }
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