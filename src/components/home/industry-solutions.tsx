
"use client";

import { useEffect, useRef, useMemo } from "react";
import { useFirestore, useDoc } from "@/firebase";
import { doc } from "firebase/firestore";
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
  Landmark
} from "lucide-react";

const INDUSTRIES = [
  { id: "health", name: "Healthcare", challenge: "Biometric Data Privacy Kernels", icon: Activity },
  { id: "fintech", name: "Fintech", challenge: "High-Frequency Transaction Nodes", icon: DollarSign },
  { id: "logistics", name: "Logistics", challenge: "Autonomous Route Propagation", icon: Truck },
  { id: "retail", name: "E-commerce", challenge: "Dynamic Inventory Synapse", icon: ShoppingBag },
  { id: "edtech", name: "Education", challenge: "Adaptive Learning Neural Nodes", icon: GraduationCap },
  { id: "energy", name: "Energy", challenge: "Smart Grid Telemetry Mesh", icon: Zap },
  { id: "manu", name: "Manufacturing", challenge: "Predictive Maintenance Kernels", icon: Factory },
  { id: "prop", name: "Real Estate", challenge: "Automated Valuation Engines", icon: Building },
  { id: "hosp", name: "Hospitality", challenge: "Guest Experience Orchestration", icon: Bed },
  { id: "media", name: "Media", challenge: "High-Bandwidth Propagation", icon: Play },
  { id: "legal", name: "Legal", challenge: "Automated Discovery Kernels", icon: Scale },
  { id: "auto", name: "Automotive", challenge: "V2X Protocol Synchronization", icon: Car },
  { id: "agri", name: "Agriculture", challenge: "Precision Sensor Mesh", icon: Sprout },
  { id: "sec", name: "Security", challenge: "Zero-Trust Surveillance Nodes", icon: Shield },
  { id: "telco", name: "Telecom", challenge: "5G Signal Propagation Logic", icon: Radio },
  { id: "aero", name: "Aerospace", challenge: "High-Fidelity Avionics Telemetry", icon: Plane },
  { id: "insure", name: "Insurance", challenge: "Dynamic Risk Assessment Kernels", icon: Umbrella },
  { id: "game", name: "Gaming", challenge: "Low-Latency State Synchronization", icon: Gamepad2 },
  { id: "hr", name: "HR Tech", challenge: "Neural Talent Matching Mesh", icon: Users },
  { id: "gov", name: "Government", challenge: "Public Sector Ledger Nodes", icon: Landmark },
];

export function IndustrySolutions() {
  const db = useFirestore();
  const settingsRef = useMemo(() => db ? doc(db, "settings", "homepage") : null, [db]);
  const { data: settings } = useDoc(settingsRef);

  const canvasRef = useRef<HTMLCanvasElement>(null);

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

      // --- 1. Background Logic Grid ---
      ctx.strokeStyle = "rgba(20, 102, 204, 0.04)";
      ctx.lineWidth = 0.5;
      const step = 50;
      const offset = (frame * 0.1) % step;
      for (let x = offset; x < w; x += step) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      }
      for (let y = offset; y < h; y += step) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }

      // --- 2. Advanced Orbital Systems ---
      for (let i = 1; i <= 4; i++) {
        const rotation = frame * (0.001 / i);
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(rotation);
        
        ctx.beginPath();
        ctx.setLineDash([2, 12, 1, 12]);
        ctx.arc(0, 0, 70 * i, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(12, 209, 247, ${0.1 / i})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        
        const dotAngle = (frame * 0.02 + i) % (Math.PI * 2);
        ctx.beginPath();
        ctx.arc(Math.cos(dotAngle) * (70 * i), Math.sin(dotAngle) * (70 * i), 1.5, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(12, 209, 247, 0.5)";
        ctx.fill();
        
        ctx.restore();
      }
      ctx.setLineDash([]);

      // --- 3. Neural Connection & Packets ---
      INDUSTRIES.forEach((ind, i) => {
        const orbitRadius = 140 + (i % 3) * 25; // Adjusted for laptop visibility
        const angle = (i / INDUSTRIES.length) * Math.PI * 2 + frame * 0.0015;
        const px = cx + Math.cos(angle) * orbitRadius;
        const py = cy + Math.sin(angle) * orbitRadius;

        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(px, py);
        const linkGrad = ctx.createLinearGradient(cx, cy, px, py);
        linkGrad.addColorStop(0, "rgba(20, 102, 204, 0.12)");
        linkGrad.addColorStop(1, "transparent");
        ctx.strokeStyle = linkGrad;
        ctx.lineWidth = 0.6;
        ctx.stroke();

        const packetCount = 2;
        for (let j = 0; j < packetCount; j++) {
          const packetProg = (frame * 0.01 + (i * 0.1) + (j * 0.5)) % 1;
          const ppx = cx + (px - cx) * packetProg;
          const ppy = cy + (py - cy) * packetProg;
          
          ctx.beginPath();
          ctx.arc(ppx, ppy, 1, 0, Math.PI * 2);
          ctx.fillStyle = "#fff";
          ctx.shadowBlur = 6;
          ctx.shadowColor = "rgba(12, 209, 247, 1)";
          ctx.fill();
          ctx.shadowBlur = 0;
        }

        const nodeGlow = ctx.createRadialGradient(px, py, 0, px, py, 30);
        nodeGlow.addColorStop(0, i % 2 === 0 ? "rgba(20, 102, 204, 0.15)" : "rgba(12, 209, 247, 0.1)");
        nodeGlow.addColorStop(1, "transparent");
        ctx.fillStyle = nodeGlow;
        ctx.beginPath(); ctx.arc(px, py, 30, 0, Math.PI * 2); ctx.fill();

        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(frame * 0.015);
        ctx.beginPath();
        ctx.moveTo(0, -4);
        ctx.lineTo(4, 0);
        ctx.lineTo(0, 4);
        ctx.lineTo(-4, 0);
        ctx.closePath();
        ctx.fillStyle = i % 2 === 0 ? "hsl(216, 100%, 50%)" : "hsl(190, 100%, 50%)";
        ctx.shadowBlur = 10;
        ctx.shadowColor = ctx.fillStyle as string;
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.restore();
      });

      // --- 4. Central Core Hub ---
      const coreSize = 55 + Math.sin(frame * 0.03) * 6;
      const coreGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreSize * 1.5);
      coreGrad.addColorStop(0, "rgba(20, 102, 204, 0.25)");
      coreGrad.addColorStop(0.5, "rgba(20, 102, 204, 0.05)");
      coreGrad.addColorStop(1, "transparent");
      ctx.fillStyle = coreGrad;
      ctx.beginPath(); ctx.arc(cx, cy, coreSize * 1.5, 0, Math.PI * 2); ctx.fill();

      ctx.beginPath();
      ctx.arc(cx, cy, 8, 0, Math.PI * 2);
      ctx.fillStyle = "#fff";
      ctx.shadowBlur = 15;
      ctx.shadowColor = "hsl(216, 100%, 50%)";
      ctx.fill();
      ctx.shadowBlur = 0;

      animId = requestAnimationFrame(draw);
    };

    init();
    draw();
    window.addEventListener('resize', init);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', init);
    };
  }, []);

  return (
    <section className="py-12 md:py-20 lg:py-32 bg-background relative overflow-hidden border-t border-white/5">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        <div className="mb-10 md:mb-16 lg:mb-20">
          <div className="flex items-center gap-3 text-primary mb-4">
            <div className="p-1.5 bg-primary/10 rounded-lg border border-primary/20">
              <Globe className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <span className="font-bold uppercase tracking-[0.4em] text-[8px] sm:text-xs">Planetary Solutions Mesh</span>
          </div>
          <h2 className="text-3xl sm:text-5xl lg:text-7xl xl:text-8xl font-editorial tracking-tighter uppercase mb-4 sm:mb-6 leading-[0.9] lg:leading-none">
            {displayTitle} <span className="text-primary">{displayAccent}</span>
          </h2>
          <p className="text-xs sm:text-sm lg:text-xl text-muted-foreground max-w-2xl leading-relaxed font-light">
            {displaySubtitle}
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-6 lg:gap-12 items-stretch">
          {/* Visual Mesh */}
          <div className="lg:col-span-7 relative h-[350px] sm:h-[450px] md:h-[550px] lg:h-auto min-h-[400px] rounded-[1.5rem] sm:rounded-[2.5rem] border border-white/5 bg-[#050608] overflow-hidden shadow-2xl group transition-all duration-700">
             <div className="absolute inset-0 bg-gradient-to-br from-primary/[0.05] to-transparent pointer-events-none" />
             <canvas ref={canvasRef} className="w-full h-full opacity-90" />
             
             <div className="absolute top-4 left-4 p-2 bg-background/60 backdrop-blur-md border border-white/10 rounded-lg flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                <span className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest">Global_Mesh_Active</span>
             </div>

             <div className="absolute bottom-4 left-4 p-2 bg-primary/5 backdrop-blur-md border border-primary/10 rounded-lg">
                <p className="text-[7px] font-mono text-primary uppercase tracking-widest">Latency: 0.04ms</p>
             </div>
          </div>

          {/* Industry Cards List */}
          <div className="lg:col-span-5 space-y-3 max-h-[500px] lg:max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
            {INDUSTRIES.map((ind) => (
              <div key={ind.id} className="group p-4 sm:p-5 bg-secondary/5 border border-white/5 rounded-xl hover:border-primary/30 hover:bg-secondary/15 transition-all duration-300 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-3 opacity-[0.03] group-hover:opacity-10 transition-opacity">
                  <ind.icon className="w-10 h-10 text-primary" />
                </div>
                <div className="flex items-center gap-3 mb-2">
                   <div className="p-1.5 bg-background border border-white/10 rounded-lg group-hover:border-primary/40 transition-colors shrink-0">
                     <ind.icon className="w-4 h-4 text-primary" />
                   </div>
                   <h4 className="text-base sm:text-lg font-headline font-bold text-white group-hover:text-primary transition-colors">{ind.name}</h4>
                </div>
                <p className="text-[10px] sm:text-xs text-muted-foreground leading-relaxed">
                  <span className="text-accent font-bold mr-1.5">Kernel Logic:</span>
                  {ind.challenge}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.01);
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(20, 102, 204, 0.15);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(20, 102, 204, 0.3);
        }
      `}</style>
    </section>
  );
}
