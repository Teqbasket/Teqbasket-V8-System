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
    const dotCount = typeof window !== 'undefined' && window.innerWidth < 1024 ? 200 : 400;
    
    const getRadius = () => {
      if (typeof window === 'undefined') return 200;
      const w = window.innerWidth;
      if (w < 640) return 150;
      if (w < 1024) return 200;
      if (w < 1440) return 220;
      return 250;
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
          size: Math.random() * 1.8 + 1.0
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

      const rotX = frame * 0.0015;
      const rotY = frame * 0.003;

      // Design Grid
      ctx.strokeStyle = "rgba(20, 102, 204, 0.04)";
      ctx.lineWidth = 0.5;
      const step = 60;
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
        const perspective = 1200 / (1200 - z2);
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
        ctx.fillStyle = `rgba(${baseColor}, ${opacity * 0.7})`;
        ctx.shadowBlur = p.z > 0 ? 15 : 0;
        ctx.shadowColor = `rgba(${baseColor}, 0.6)`;
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      // Scanning Beam
      const scanY = (frame * 2.5) % h;
      const scanGrad = ctx.createLinearGradient(0, scanY - 80, 0, scanY + 80);
      scanGrad.addColorStop(0, "transparent");
      scanGrad.addColorStop(0.5, "rgba(20, 102, 204, 0.15)");
      scanGrad.addColorStop(1, "transparent");
      ctx.fillStyle = scanGrad;
      ctx.fillRect(0, scanY - 80, w, 160);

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
    <section ref={containerRef} className="py-20 md:py-24 lg:py-32 bg-[#020408] relative overflow-hidden border-t border-white/5">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-primary/[0.01] pointer-events-none" />
      
      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        <div className="mb-12 md:mb-16 xl:mb-24 flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div className="max-w-5xl text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start gap-3 text-primary mb-6">
              <div className="p-2 bg-primary/10 rounded-xl border border-primary/20">
                <Network className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <span className="font-bold uppercase tracking-[0.4em] text-[8px] sm:text-xs">Propagating Industry Mesh v8.4</span>
            </div>
            <h2 className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-editorial tracking-tighter uppercase mb-6 leading-[0.9] md:leading-[0.85] lg:leading-none">
              {displayTitle} <br className="hidden sm:block" />
              <span className="text-primary">{displayAccent}</span>
            </h2>
            <p className="text-xs sm:text-sm lg:text-xl text-muted-foreground leading-relaxed font-light max-w-2xl mx-auto md:mx-0">
              {displaySubtitle}
            </p>
          </div>
          <div className="hidden lg:block bg-secondary/10 border border-white/5 p-8 rounded-[2rem] backdrop-blur-3xl shadow-2xl relative overflow-hidden group min-w-[280px]">
             <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:scale-110 transition-transform">
               <Zap className="w-12 h-12 text-primary" />
             </div>
             <div className="flex items-center gap-3 mb-3">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-muted-foreground">Registry_Nodes</span>
             </div>
             <p className="text-4xl font-headline font-bold text-white uppercase">{industries.length}<span className="text-primary">_ACTIVE</span></p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          
          {/* Main Visual Node */}
          <div className="lg:col-span-7 xl:col-span-8 relative rounded-[2rem] md:rounded-[3rem] lg:rounded-[4rem] border border-white/5 bg-background overflow-hidden group shadow-2xl min-h-[400px] sm:min-h-[550px] lg:min-h-[700px]">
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
                  <div className="absolute top-6 left-6 lg:top-12 lg:left-12 flex flex-col gap-6 max-w-[90%]">
                    <div className="p-4 sm:p-8 lg:p-10 bg-background/60 backdrop-blur-3xl border border-white/10 rounded-2xl md:rounded-[2.5rem] shadow-2xl relative overflow-hidden group/overlay">
                       <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover/overlay:opacity-100 transition-opacity" />
                       <span className="text-[8px] md:text-[10px] font-mono text-muted-foreground uppercase tracking-widest font-bold block mb-2">node_id: {activeIndustry?.id}</span>
                       <h3 className="text-xl sm:text-4xl lg:text-5xl font-headline font-bold text-primary tracking-tighter uppercase leading-none mb-4 truncate">SYNTHESIZING_{activeIndustry?.name?.toUpperCase()}</h3>
                       <div className="flex flex-wrap gap-2 sm:gap-3">
                          <div className="px-3 py-1 sm:px-4 sm:py-2 bg-background/40 backdrop-blur-md border border-white/5 rounded-xl flex items-center gap-2 sm:gap-3">
                             <Activity className="w-3 h-3 sm:w-5 sm:h-5 text-accent" />
                             <span className="text-[8px] sm:text-sm font-mono font-bold uppercase tracking-widest">{activeIndustry?.telemetry || "OPTIMAL_FLOW"}</span>
                          </div>
                          <div className="px-3 py-1 sm:px-4 sm:py-2 bg-background/40 backdrop-blur-md border border-white/5 rounded-xl flex items-center gap-2 sm:gap-3">
                             <ShieldCheck className="w-3 h-3 sm:w-5 sm:h-5 text-green-500" />
                             <span className="text-[8px] sm:text-sm font-mono font-bold uppercase tracking-widest">{activeIndustry?.throughput || "SECURE_MESH"}</span>
                          </div>
                       </div>
                    </div>
                  </div>

                  {/* Terminal Log */}
                  <div className="absolute bottom-6 right-6 lg:bottom-12 lg:right-12 hidden md:block">
                     <div className="p-6 bg-black/40 backdrop-blur-2xl border border-white/10 rounded-2xl font-mono text-[10px] text-primary/60 max-w-[280px] shadow-2xl space-y-1">
                        <p className="text-white/40 mb-2">&gt; MESH_CALIBRATION_ACTIVE</p>
                        <p className="animate-pulse">&gt; mapping_{activeIndustry?.name?.toLowerCase()}... success</p>
                        <p>&gt; latency: 14ms (planetary_edge)</p>
                        <p>&gt; protocol: V8_ZERO_TRUST</p>
                        <div className="h-1 w-full bg-white/5 mt-4 rounded-full overflow-hidden">
                           <div className="h-full bg-primary animate-progress-mesh" style={{ width: '99.4%' }} />
                        </div>
                     </div>
                  </div>
                </>
             )}
          </div>
          
          {/* Industry Registry List - 2 Column on Mobile */}
          <div className="lg:col-span-5 xl:col-span-4 grid grid-cols-2 lg:flex lg:flex-col gap-3 max-h-[500px] lg:max-h-[700px] overflow-y-auto pr-2 custom-scrollbar">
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
                    "group p-4 sm:p-6 md:p-8 bg-secondary/10 border transition-all duration-500 flex flex-col justify-center relative overflow-hidden rounded-xl sm:rounded-2xl lg:rounded-3xl cursor-pointer",
                    isHovered ? "border-primary bg-primary/[0.08] lg:-translate-x-2 shadow-[0_0_50px_rgba(20, 102, 204, 0.12)]" : "border-white/5"
                  )}
                >
                  <div className="absolute top-0 right-0 p-4 sm:p-6 opacity-[0.03] group-hover:opacity-10 transition-opacity">
                    <Icon className="w-8 h-8 sm:w-16 sm:h-16 text-primary" />
                  </div>
                  
                  <div className="flex items-start justify-between mb-2 sm:mb-4">
                    <div className="flex items-center gap-2 sm:gap-4">
                       <div className={cn(
                        "p-2 sm:p-4 bg-background border rounded-lg sm:rounded-xl transition-all duration-700",
                        isHovered ? "border-primary scale-110 shadow-xl shadow-primary/20 rotate-3" : "border-white/10"
                       )}>
                         <Icon className={cn("w-4 h-4 sm:w-7 sm:h-7", isHovered ? "text-primary" : "text-muted-foreground")} />
                       </div>
                       <div className="flex flex-col">
                         <span className="text-[7px] sm:text-[11px] font-mono text-muted-foreground uppercase tracking-widest font-bold opacity-60">node: {String(i+1).padStart(2, '0')}</span>
                         <h4 className="text-sm sm:text-2xl font-headline font-bold text-white group-hover:text-primary transition-colors tracking-tight uppercase truncate max-w-[80px] sm:max-w-none">{ind.name}</h4>
                       </div>
                    </div>
                  </div>

                  <p className={cn(
                    "text-[8px] sm:text-base leading-relaxed font-light transition-colors duration-500 line-clamp-2 mb-2 sm:mb-4",
                    isHovered ? "text-foreground" : "text-muted-foreground"
                  )}>
                    {ind.challenge}
                  </p>

                  <div className="mt-auto pt-2 sm:pt-4 border-t border-white/5 flex items-center justify-between">
                     <div className="flex items-center gap-1.5 sm:gap-2">
                        <div className={cn("w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full animate-pulse shadow-lg", isHovered ? "bg-primary shadow-primary/50" : "bg-green-500 shadow-green-500/50")} />
                        <span className="text-[6px] sm:text-[10px] font-mono text-muted-foreground uppercase tracking-widest font-bold hidden sm:inline">handshake_{isHovered ? 'active' : 'stable'}</span>
                     </div>
                     <button className="flex items-center gap-1 sm:gap-2 text-primary font-bold text-[7px] sm:text-xs uppercase tracking-widest group-hover:gap-3 transition-all">
                        <span className="hidden sm:inline">Analyze Node</span> <ArrowRight className="w-2.5 h-2.5 sm:w-4 sm:h-4" />
                     </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Technical Features Bar */}
        <div className="mt-12 md:mt-20 grid grid-cols-2 md:grid-cols-4 gap-4 lg:gap-8">
           {[
             { label: "Isolate Concurrency", value: "Infinity", icon: Cpu, color: "text-primary" },
             { label: "Security Mesh", value: "Zero-Trust", icon: ShieldCheck, color: "text-green-500" },
             { label: "Data Propagation", value: "99.4%", icon: Activity, color: "text-accent" },
             { label: "Global Handshake", value: "14ms", icon: Globe, color: "text-indigo-400" }
           ].map((feat, i) => (
             <div key={i} className="p-6 sm:p-10 bg-secondary/10 border border-white/5 rounded-2xl md:rounded-[2.5rem] text-center space-y-3 sm:space-y-4 hover:border-white/20 transition-all shadow-2xl group">
                <div className={cn("p-3 sm:p-6 bg-background border border-white/5 rounded-2xl w-fit mx-auto transition-transform group-hover:scale-110", feat.color)}>
                   <feat.icon className="w-5 h-5 sm:w-10 sm:h-10" />
                </div>
                <p className="text-[7px] sm:text-xs font-bold text-muted-foreground uppercase tracking-widest">{feat.label}</p>
                <p className="text-lg sm:text-4xl font-headline font-bold text-white uppercase tracking-tighter">{feat.value}</p>
             </div>
           ))}
        </div>
      </div>

      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: rgba(255, 255, 255, 0.01); }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(20, 102, 204, 0.2); border-radius: 10px; }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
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
