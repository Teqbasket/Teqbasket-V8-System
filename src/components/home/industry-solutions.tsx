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
  AlertCircle
} from "lucide-react";

const ICON_MAP: Record<string, any> = {
  Activity, DollarSign, Truck, ShoppingBag, GraduationCap, Zap, Factory, Building, Bed, Play, Scale, Car, Sprout, Shield, Radio, Plane, Umbrella, Gamepad2, Users, Landmark, Globe
};

export function IndustrySolutions() {
  const db = useFirestore();
  const settingsRef = useMemoFirebase(() => db ? doc(db, "settings", "homepage") : null, [db]);
  const { data: settings } = useDoc(settingsRef);
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Simplified query to avoid manual index requirement in Firestore Console
  const industriesQuery = useMemoFirebase(() => {
    if (!db) return null;
    return collection(db, 'industries');
  }, [db]);

  const { data: rawIndustries, loading, error } = useCollection(industriesQuery);

  // Process data on client side for stability
  const industries = useMemo(() => {
    if (!rawIndustries) return [];
    return rawIndustries
      .filter((ind: any) => ind.status === 'Active')
      .sort((a: any, b: any) => (a.priority || 0) - (b.priority || 0));
  }, [rawIndustries]);

  const displayTitle = settings?.industryTitle || "Solving IT Challenges";
  const displayAccent = settings?.industryAccent || "Every Industry";
  const displaySubtitle = settings?.industrySubtitle || "We engineer specialized technical kernels for mission-critical operations across global industry verticals.";

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || industries.length === 0) return;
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

    const packets: { x: number; y: number; orbit: number; progress: number; speed: number; size: number }[] = [];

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
      ctx.strokeStyle = "rgba(20, 102, 204, 0.04)";
      ctx.lineWidth = 0.5;
      const step = 60;
      for (let x = (frame * 0.1) % step; x < w; x += step) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      }

      // Orbital Rings
      for (let i = 1; i <= 4; i++) {
        const orbitRadius = 70 * i;
        ctx.beginPath();
        ctx.setLineDash([2, 15]);
        ctx.arc(cx, cy, orbitRadius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(12, 209, 247, ${0.1 / i})`;
        ctx.stroke();
      }
      ctx.setLineDash([]);

      // Spawn Packets
      if (frame % 40 === 0 && industries.length > 0) {
        packets.push({
          x: cx,
          y: cy,
          orbit: Math.floor(Math.random() * industries.length),
          progress: 0,
          speed: 0.005 + Math.random() * 0.005,
          size: Math.random() * 2 + 1
        });
      }

      // Draw Industry Nodes & Connections
      industries.slice(0, 16).forEach((ind, i) => {
        const angle = (i / Math.min(industries.length, 16)) * Math.PI * 2 + frame * 0.0005;
        const orbitRadius = 160 + (i % 2) * 60;
        const px = cx + Math.cos(angle) * orbitRadius;
        const py = cy + Math.sin(angle) * orbitRadius;

        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(px, py);
        ctx.strokeStyle = `rgba(20, 102, 204, ${0.05 + Math.sin(frame * 0.02 + i) * 0.02})`;
        ctx.stroke();

        ctx.beginPath();
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(frame * 0.01 + i);
        ctx.rect(-4, -4, 8, 8);
        ctx.strokeStyle = i % 2 === 0 ? "hsl(216, 100%, 50%)" : "hsl(190, 100%, 50%)";
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
      });

      // Draw Packets
      packets.forEach((p, idx) => {
        p.progress += p.speed;
        const i = p.orbit % Math.min(industries.length, 16);
        const angle = (i / Math.min(industries.length, 16)) * Math.PI * 2 + frame * 0.0005;
        const orbitRadius = 160 + (i % 2) * 60;
        
        p.x = cx + (Math.cos(angle) * orbitRadius) * p.progress;
        p.y = cy + (Math.sin(angle) * orbitRadius) * p.progress;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = "white";
        ctx.shadowBlur = 10;
        ctx.shadowColor = "hsl(190, 100%, 50%)";
        ctx.fill();
        ctx.shadowBlur = 0;

        if (p.progress >= 1) packets.splice(idx, 1);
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

  if (error) {
    return (
      <section className="py-24 bg-background">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
          <p className="text-muted-foreground">Registry handshake failed. Check network link.</p>
        </div>
      </section>
    );
  }

  return (
    <section ref={containerRef} className="py-16 md:py-24 lg:py-40 bg-background relative overflow-hidden border-t border-white/5">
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
          <div className="lg:col-span-7 relative h-[400px] sm:h-[500px] md:h-[650px] rounded-[2rem] border border-white/5 bg-[#030406] overflow-hidden shadow-2xl">
             {loading ? (
                <div className="w-full h-full flex flex-col items-center justify-center gap-4">
                   <Loader2 className="w-12 h-12 animate-spin text-primary/30" />
                   <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">Scanning_Registry...</p>
                </div>
             ) : industries.length === 0 ? (
                <div className="w-full h-full flex flex-col items-center justify-center gap-4">
                   <Zap className="w-12 h-12 text-muted-foreground/20" />
                   <p className="text-sm text-muted-foreground italic">Registry Empty. Initializing nodes...</p>
                </div>
             ) : (
                <canvas ref={canvasRef} className="w-full h-full opacity-90" />
             )}
          </div>
          <div className="lg:col-span-5 flex flex-col gap-4 max-h-[500px] overflow-y-auto pr-4 custom-scrollbar">
            {industries.length > 0 ? industries.map((ind: any) => {
              const Icon = ICON_MAP[ind.icon] || Globe;
              return (
                <div key={ind.id} className="group p-6 bg-secondary/10 border border-white/5 rounded-2xl hover:border-primary/40 transition-all duration-500 flex flex-col justify-center">
                  <div className="flex items-center gap-4 mb-3">
                     <div className="p-2.5 bg-background border border-white/10 rounded-xl">
                       <Icon className="w-5 h-5 text-primary" />
                     </div>
                     <h4 className="text-xl font-headline font-bold text-white group-hover:text-primary transition-colors">{ind.name}</h4>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">{ind.challenge}</p>
                </div>
              );
            }) : !loading && (
              <div className="flex flex-col items-center justify-center h-full border border-dashed border-white/10 rounded-2xl p-10 text-center">
                <p className="text-sm text-muted-foreground">No active industry kernels detected in the primary mesh.</p>
              </div>
            )}
          </div>
        </div>
      </div>
      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(20, 102, 204, 0.2); border-radius: 10px; }
      `}</style>
    </section>
  );
}
