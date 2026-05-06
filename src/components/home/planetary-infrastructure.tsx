"use client";

import { useEffect, useRef, useState } from "react";
import { useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc } from "firebase/firestore";
import { Globe, Cpu, ShieldCheck } from "lucide-react";

export function PlanetaryInfrastructure() {
  const db = useFirestore();
  const settingsRef = useMemoFirebase(() => db ? doc(db, "settings", "homepage") : null, [db]);
  const { data: settings } = useDoc(settingsRef);
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const displayTitle = settings?.infraTitle || "Planetary";
  const displayAccent = settings?.infraAccent || "Infrastructure";
  const displaySubtitle = settings?.infraSubtitle || "A high-performance mesh of self-assembling UI kernels and adaptive layouts, built on high-concurrency V8 runtimes for planetary scale.";

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let frame = 0;
    let animId: number;
    let isIntersecting = false;
    const dots: { x: number; y: number; z: number; size: number }[] = [];
    const dotCount = 200; // Optimized count
    const radius = 220;

    for (let i = 0; i < dotCount; i++) {
      const phi = Math.acos(-1 + (2 * i) / dotCount);
      const theta = Math.sqrt(dotCount * Math.PI) * phi;
      dots.push({
        x: radius * Math.cos(theta) * Math.sin(phi),
        y: radius * Math.sin(theta) * Math.sin(phi),
        z: radius * Math.cos(phi),
        size: Math.random() * 1.2 + 0.5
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

      const rotX = frame * 0.003;
      const rotY = frame * 0.005;
      const projected: any[] = [];

      dots.forEach((dot) => {
        let x1 = dot.x * Math.cos(rotY) - dot.z * Math.sin(rotY);
        let z1 = dot.x * Math.sin(rotY) + dot.z * Math.cos(rotY);
        let y2 = dot.y * Math.cos(rotX) - z1 * Math.sin(rotX);
        let z2 = dot.y * Math.sin(rotX) + z1 * Math.cos(rotX);
        const perspective = 800 / (800 - z2);
        projected.push({ x: cx + x1 * perspective, y: cy + y2 * perspective, z: z2, size: dot.size * perspective });
      });

      projected.forEach((p, i) => {
        if (p.z < 0) return;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(12, 209, 247, ${0.1 + (p.z + radius) / (2 * radius)})`;
        ctx.fill();
      });

      const coreSize = 60 + Math.sin(frame * 0.05) * 5;
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreSize * 1.5);
      grad.addColorStop(0, "rgba(20, 102, 204, 0.1)");
      grad.addColorStop(1, "transparent");
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(cx, cy, coreSize * 1.5, 0, Math.PI * 2); ctx.fill();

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
  }, []);

  return (
    <section ref={containerRef} className="py-24 lg:py-40 bg-background relative overflow-hidden border-t border-white/5">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <div className="flex items-center gap-3 text-primary mb-6">
              <Globe className="w-6 h-6 animate-pulse" />
              <span className="font-bold uppercase tracking-[0.4em] text-xs">Planetary Reach</span>
            </div>
            <h2 className="text-5xl lg:text-8xl font-editorial tracking-tighter uppercase mb-8 leading-[0.9]">
              {displayTitle} <span className="text-primary">{displayAccent}</span>
            </h2>
            <p className="text-lg lg:text-xl text-muted-foreground mb-12 leading-relaxed font-light">
              {displaySubtitle}
            </p>
            <div className="grid grid-cols-2 gap-6">
              <div className="p-6 bg-secondary/10 border border-white/5 rounded-2xl group hover:border-primary/40 transition-all">
                <Cpu className="w-8 h-8 text-primary mb-4" />
                <h4 className="font-headline font-bold text-lg mb-1">Edge Nodes</h4>
                <p className="text-xs text-muted-foreground uppercase tracking-widest">140+ Regions</p>
              </div>
              <div className="p-6 bg-secondary/10 border border-white/5 rounded-2xl group hover:border-accent/40 transition-all">
                <ShieldCheck className="w-8 h-8 text-accent mb-4" />
                <h4 className="font-headline font-bold text-lg mb-1">Secure Flow</h4>
                <p className="text-xs text-muted-foreground uppercase tracking-widest">Zero-Trust Mesh</p>
              </div>
            </div>
          </div>
          <div className="relative aspect-square w-full max-w-[600px] mx-auto">
            <canvas ref={canvasRef} className="w-full h-full relative z-10" />
          </div>
        </div>
      </div>
    </section>
  );
}
