"use client";

import { useEffect, useRef, useMemo } from "react";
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
  AlertCircle,
  Network
} from "lucide-react";

const ICON_MAP: Record<string, any> = {
  Activity, DollarSign, Truck, ShoppingBag, GraduationCap, Zap, Factory, Building, Bed, Play, Scale, Car, Sprout, Shield, Radio, Plane, Umbrella, Gamepad2, Users, Landmark, Globe, Network
};

export function IndustrySolutions() {
  const db = useFirestore();
  const settingsRef = useMemoFirebase(() => db ? doc(db, "settings", "homepage") : null, [db]);
  const { data: settings } = useDoc(settingsRef);
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const industriesQuery = useMemoFirebase(() => {
    if (!db) return null;
    return collection(db, 'industries');
  }, [db]);

  const { data: rawIndustries, loading, error } = useCollection(industriesQuery);

  const industries = useMemo(() => {
    if (!rawIndustries) return [];
    return rawIndustries
      .filter((ind: any) => ind.status === 'Active')
      .sort((a: any, b: any) => (a.priority || 0) - (b.priority || 0));
  }, [rawIndustries]);

  const displayTitle = settings?.industryTitle || "Solving IT Challenges";
  const displayAccent = settings?.industryAccent || "Every Industry";
  const displaySubtitle = settings?.industrySubtitle || "We engineer specialized technical kernels for mission-critical operations across global industry verticals, every single day.";

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let frame = 0;
    let animId: number;
    let isIntersecting = false;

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

    const packets: { x: number; y: number; tx: number; ty: number; p: number; speed: number; size: number; color: string }[] = [];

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

      // Strategic Grid
      ctx.strokeStyle = "rgba(20, 102, 204, 0.03)";
      ctx.lineWidth = 0.5;
      const step = 60;
      for (let x = (frame * 0.1) % step; x < w; x += step) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      }
      for (let y = (frame * 0.1) % step; y < h; y += step) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }

      // Orbital Rings
      const ringCount = 5;
      for (let i = 1; i <= ringCount; i++) {
        const radius = i * (w / (ringCount * 2.2));
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(12, 209, 247, ${0.1 / i})`;
        ctx.setLineDash([5, 15]);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Central V8 Core Node
      const corePulse = Math.sin(frame * 0.05) * 5;
      ctx.beginPath();
      ctx.arc(cx, cy, 30 + corePulse, 0, Math.PI * 2);
      const coreGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, 40 + corePulse);
      coreGrad.addColorStop(0, "rgba(20, 102, 204, 0.2)");
      coreGrad.addColorStop(1, "transparent");
      ctx.fillStyle = coreGrad;
      ctx.fill();
      
      ctx.strokeStyle = "rgba(20, 102, 204, 0.5)";
      ctx.lineWidth = 2;
      ctx.stroke();

      // Draw Industry Nodes & Connections
      const nodeCount = industries.length > 0 ? Math.min(industries.length, 12) : 8;
      for (let i = 0; i < nodeCount; i++) {
        const angle = (i / nodeCount) * Math.PI * 2 + (frame * 0.0005);
        const radius = 180 + (i % 2) * 50;
        const px = cx + Math.cos(angle) * radius;
        const py = cy + Math.sin(angle) * radius;

        // Radial Connection
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(px, py);
        ctx.strokeStyle = `rgba(20, 102, 204, ${0.05 + Math.sin(frame * 0.02 + i) * 0.02})`;
        ctx.lineWidth = 1;
        ctx.stroke();

        // Node Box
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(frame * 0.01 + i);
        ctx.strokeStyle = i % 2 === 0 ? "hsl(216, 100%, 50%)" : "hsl(190, 100%, 50%)";
        ctx.lineWidth = 1;
        ctx.strokeRect(-6, -6, 12, 12);
        
        if (frame % 100 < 50) {
          ctx.fillStyle = ctx.strokeStyle;
          ctx.globalAlpha = 0.2;
          ctx.fillRect(-6, -6, 12, 12);
        }
        ctx.restore();

        // Spawn Signal Packets
        if (frame % 60 === 0 && Math.random() > 0.7) {
          packets.push({
            x: cx,
            y: cy,
            tx: px,
            ty: py,
            p: 0,
            speed: 0.008 + Math.random() * 0.01,
            size: 2,
            color: i % 2 === 0 ? "#1466CC" : "#0CD1F7"
          });
        }
      }

      // Draw Packets
      packets.forEach((p, idx) => {
        p.p += p.speed;
        const curX = p.x + (p.tx - p.x) * p.p;
        const curY = p.y + (p.ty - p.y) * p.p;

        ctx.beginPath();
        ctx.arc(curX, curY, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = p.color;
        ctx.fill();
        ctx.shadowBlur = 0;

        if (p.p >= 1) packets.splice(idx, 1);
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
  }, [industries]);

  return (
    <section ref={containerRef} className="py-16 md:py-24 lg:py-40 bg-background relative overflow-hidden border-t border-white/5">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-primary/[0.02] blur-[150px] pointer-events-none" />
      
      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        <div className="mb-12 md:mb-20 lg:mb-24">
          <div className="flex items-center gap-3 text-primary mb-4">
            <div className="p-2 bg-primary/10 rounded-xl border border-primary/20">
              <Network className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <span className="font-bold uppercase tracking-[0.4em] text-[8px] sm:text-xs">Industry Solution Mesh</span>
          </div>
          <h2 className="text-4xl sm:text-6xl lg:text-[7.5rem] font-editorial tracking-tighter uppercase mb-6 sm:mb-8 leading-[0.85] lg:leading-none">
            {displayTitle} <span className="text-primary">{displayAccent}</span>
          </h2>
          <p className="text-xs sm:text-base lg:text-xl text-muted-foreground max-w-2xl leading-relaxed font-light">
            {displaySubtitle}
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-8 lg:gap-16 items-stretch">
          <div className="lg:col-span-7 relative h-[400px] sm:h-[500px] md:h-[650px] rounded-[2rem] sm:rounded-[3.5rem] border border-white/5 bg-[#030406] overflow-hidden shadow-2xl group">
             {loading ? (
                <div className="w-full h-full flex flex-col items-center justify-center gap-4">
                   <Loader2 className="w-12 h-12 animate-spin text-primary/30" />
                   <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">Scanning_Registry...</p>
                </div>
             ) : (
                <>
                  <canvas ref={canvasRef} className="w-full h-full opacity-90 transition-opacity duration-1000" />
                  <div className="absolute top-6 left-6 p-4 bg-background/60 backdrop-blur-xl border border-white/10 rounded-2xl">
                     <span className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest font-bold">V8_Planetary_Scale</span>
                     <p className="text-lg font-headline font-bold text-primary">PROPAGATING_SOLUTIONS</p>
                  </div>
                </>
             )}
          </div>
          
          <div className="lg:col-span-5 flex flex-col gap-4 max-h-[500px] sm:max-h-[650px] overflow-y-auto pr-4 custom-scrollbar">
            {industries.length > 0 ? industries.map((ind: any) => {
              const Icon = ICON_MAP[ind.icon] || Globe;
              return (
                <div key={ind.id} className="group p-6 sm:p-8 bg-secondary/10 border border-white/5 rounded-2xl sm:rounded-[2rem] hover:border-primary/40 hover:bg-primary/[0.02] transition-all duration-500 flex flex-col justify-center relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                    <Icon className="w-12 h-12 text-primary" />
                  </div>
                  <div className="flex items-center gap-4 mb-4">
                     <div className="p-3 bg-background border border-white/10 rounded-xl group-hover:scale-110 transition-transform duration-500">
                       <Icon className="w-6 h-6 text-primary" />
                     </div>
                     <h4 className="text-xl sm:text-2xl font-headline font-bold text-white group-hover:text-primary transition-colors uppercase tracking-tight">{ind.name}</h4>
                  </div>
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed font-light">{ind.challenge}</p>
                  <div className="mt-4 flex items-center gap-2">
                    <div className="w-1 h-1 rounded-full bg-green-500 animate-pulse" />
                    <span className="text-[8px] font-mono text-muted-foreground uppercase tracking-widest">Active_Kernel_Node</span>
                  </div>
                </div>
              );
            }) : !loading && (
              <div className="flex flex-col items-center justify-center h-full border border-dashed border-white/10 rounded-[2.5rem] p-12 text-center bg-secondary/5">
                <Zap className="w-12 h-12 text-muted-foreground/20 mb-4" />
                <p className="text-muted-foreground text-sm font-light italic">No active industry kernels detected. Please initialize the mesh via the Admin Terminal.</p>
              </div>
            )}
          </div>
        </div>
      </div>
      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar { width: 3px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(20, 102, 204, 0.3); border-radius: 10px; }
      `}</style>
    </section>
  );
}
