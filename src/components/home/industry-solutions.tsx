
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

      // Draw Global Mesh Grid
      ctx.strokeStyle = "rgba(20, 102, 204, 0.05)";
      ctx.lineWidth = 0.5;
      const step = 40;
      for (let x = 0; x < w; x += step) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      }
      for (let y = 0; y < h; y += step) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }

      // Draw Orbital Paths
      ctx.setLineDash([5, 10]);
      for (let i = 1; i <= 3; i++) {
        ctx.beginPath();
        ctx.arc(cx, cy, 80 * i, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 255, 255, ${0.05 / i})`;
        ctx.stroke();
      }
      ctx.setLineDash([]);

      // Draw Industry Nodes
      INDUSTRIES.forEach((ind, i) => {
        const angle = (i / INDUSTRIES.length) * Math.PI * 2 + frame * 0.003;
        const radius = 180 + Math.sin(frame * 0.02 + i) * 10;
        const px = cx + Math.cos(angle) * radius;
        const py = cy + Math.sin(angle) * radius;

        // Node Glow
        const grad = ctx.createRadialGradient(px, py, 0, px, py, 40);
        grad.addColorStop(0, "rgba(20, 102, 204, 0.15)");
        grad.addColorStop(1, "transparent");
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.arc(px, py, 40, 0, Math.PI * 2); ctx.fill();

        // Node Point
        ctx.beginPath();
        ctx.arc(px, py, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = i % 2 === 0 ? "hsl(216, 100%, 50%)" : "hsl(190, 100%, 50%)";
        ctx.shadowBlur = 10;
        ctx.shadowColor = ctx.fillStyle as string;
        ctx.fill();
        ctx.shadowBlur = 0;

        // Node Connection to Center
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(px, py);
        ctx.strokeStyle = `rgba(255, 255, 255, ${0.03})`;
        ctx.stroke();

        // Data Pulse on Connection
        const pulseProg = (frame * 0.01 + i * 0.1) % 1;
        const ppx = cx + (px - cx) * pulseProg;
        const ppy = cy + (py - cy) * pulseProg;
        ctx.beginPath();
        ctx.arc(ppx, ppy, 1.2, 0, Math.PI * 2);
        ctx.fillStyle = "white";
        ctx.fill();
      });

      // Draw Center Core
      const coreSize = 60 + Math.sin(frame * 0.05) * 5;
      const coreGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreSize);
      coreGrad.addColorStop(0, "rgba(20, 102, 204, 0.4)");
      coreGrad.addColorStop(1, "transparent");
      ctx.fillStyle = coreGrad;
      ctx.beginPath(); ctx.arc(cx, cy, coreSize, 0, Math.PI * 2); ctx.fill();
      
      ctx.beginPath();
      ctx.arc(cx, cy, 8, 0, Math.PI * 2);
      ctx.fillStyle = "#fff";
      ctx.fill();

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
    <section className="py-16 md:py-24 lg:py-40 bg-background relative overflow-hidden border-t border-white/5">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        <div className="mb-12 md:mb-20 lg:mb-24">
          <div className="flex items-center gap-3 text-primary mb-4 sm:mb-6">
            <div className="p-2 bg-primary/10 rounded-lg border border-primary/20">
              <Globe className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <span className="font-bold uppercase tracking-[0.4em] text-[8px] sm:text-xs">Planetary Solutions Mesh</span>
          </div>
          <h2 className="text-3xl sm:text-5xl lg:text-8xl font-editorial tracking-tighter uppercase mb-6 sm:mb-8 leading-[0.9] lg:leading-none">
            {displayTitle} <span className="text-primary">{displayAccent}</span>
          </h2>
          <p className="text-xs sm:text-sm lg:text-xl text-muted-foreground max-w-2xl leading-relaxed font-light">
            {displaySubtitle}
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-8 items-center">
          {/* Visual Mesh */}
          <div className="lg:col-span-7 relative h-[400px] sm:h-[500px] md:h-[600px] rounded-[1.5rem] sm:rounded-[3rem] border border-white/5 bg-[#050608] overflow-hidden shadow-2xl group transition-all duration-700">
             <div className="absolute inset-0 bg-gradient-to-br from-primary/[0.05] to-transparent pointer-events-none" />
             <canvas ref={canvasRef} className="w-full h-full opacity-90" />
             
             <div className="absolute top-6 left-6 p-3 bg-background/50 backdrop-blur-xl border border-white/10 rounded-xl flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">Global_Mesh_Active</span>
             </div>
          </div>

          {/* Industry Cards List */}
          <div className="lg:col-span-5 space-y-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
            {INDUSTRIES.map((ind, idx) => (
              <div key={ind.id} className="group p-6 bg-secondary/10 border border-white/5 rounded-2xl hover:border-primary/30 hover:bg-secondary/20 transition-all duration-300 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-20 transition-opacity">
                  <ind.icon className="w-12 h-12 text-primary" />
                </div>
                <div className="flex items-center gap-4 mb-3">
                   <div className="p-2 bg-background border border-white/10 rounded-lg group-hover:border-primary/50 transition-colors">
                     <ind.icon className="w-5 h-5 text-primary" />
                   </div>
                   <h4 className="text-lg font-headline font-bold text-white group-hover:text-primary transition-colors">{ind.name}</h4>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  <span className="text-accent font-bold mr-2">Kernel Logic:</span>
                  {ind.challenge}
                </p>
                <div className="mt-3 flex items-center gap-2">
                   <div className="w-1 h-1 rounded-full bg-green-500" />
                   <span className="text-[8px] font-mono text-muted-foreground/60 uppercase tracking-widest">Node_Sync: Verified</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.02);
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(20, 102, 204, 0.2);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(20, 102, 204, 0.4);
        }
      `}</style>
    </section>
  );
}
