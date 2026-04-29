"use client";

import { useEffect, useRef, useMemo } from "react";
import { useFirestore, useDoc } from "@/firebase";
import { doc } from "firebase/firestore";
import { Globe, Zap, Cpu, ShieldCheck } from "lucide-react";

export function PlanetaryInfrastructure() {
  const db = useFirestore();
  const settingsRef = useMemo(() => db ? doc(db, "settings", "homepage") : null, [db]);
  const { data: settings } = useDoc(settingsRef);

  const canvasRef = useRef<HTMLCanvasElement>(null);

  const displayTitle = settings?.infraTitle || "Neural";
  const displayAccent = settings?.infraAccent || "Infrastructure";
  const displaySubtitle = settings?.infraSubtitle || "A high-performance mesh of self-assembling UI kernels and adaptive layouts, built on high-concurrency V8 runtimes for planetary scale.";

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let frame = 0;
    let animId: number;
    const dots: { x: number; y: number; z: number; size: number }[] = [];
    const dotCount = 450;
    const radius = 220;

    // Initialize 3D points on a sphere
    for (let i = 0; i < dotCount; i++) {
      const phi = Math.acos(-1 + (2 * i) / dotCount);
      const theta = Math.sqrt(dotCount * Math.PI) * phi;
      dots.push({
        x: radius * Math.cos(theta) * Math.sin(phi),
        y: radius * Math.sin(theta) * Math.sin(phi),
        z: radius * Math.cos(phi),
        size: Math.random() * 1.5 + 0.5
      });
    }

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

      const rotX = frame * 0.005;
      const rotY = frame * 0.008;

      // Draw Connections (Faint Mesh)
      ctx.beginPath();
      ctx.strokeStyle = "rgba(20, 102, 204, 0.05)";
      ctx.lineWidth = 0.5;

      const projected: { x: number; y: number; z: number; size: number }[] = [];

      dots.forEach((dot) => {
        // Rotate Y
        let x1 = dot.x * Math.cos(rotY) - dot.z * Math.sin(rotY);
        let z1 = dot.x * Math.sin(rotY) + dot.z * Math.cos(rotY);
        // Rotate X
        let y2 = dot.y * Math.cos(rotX) - z1 * Math.sin(rotX);
        let z2 = dot.y * Math.sin(rotX) + z1 * Math.cos(rotX);

        const perspective = 800 / (800 - z2);
        projected.push({
          x: cx + x1 * perspective,
          y: cy + y2 * perspective,
          z: z2,
          size: dot.size * perspective
        });
      });

      // Draw active data pulses
      projected.forEach((p, i) => {
        if (p.z < 0) return; // Cull back of sphere

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(12, 209, 247, ${0.1 + (p.z + radius) / (2 * radius)})`;
        ctx.fill();

        // Pulsing data signals between random nodes
        if (i % 40 === 0) {
          const targetIdx = (i + 15) % projected.length;
          const target = projected[targetIdx];
          if (target.z > 0) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.quadraticCurveTo(cx, cy, target.x, target.y);
            ctx.strokeStyle = `rgba(20, 102, 204, ${0.05 * (p.z + radius) / (2 * radius)})`;
            ctx.stroke();
            
            // Traveling packet
            const packetProg = (frame * 0.02 + i * 0.01) % 1;
            const ppx = p.x + (target.x - p.x) * packetProg;
            const ppy = p.y + (target.y - p.y) * packetProg;
            ctx.beginPath();
            ctx.arc(ppx, ppy, 1.5, 0, Math.PI * 2);
            ctx.fillStyle = "#fff";
            ctx.shadowBlur = 10;
            ctx.shadowColor = "cyan";
            ctx.fill();
            ctx.shadowBlur = 0;
          }
        }
      });

      // Central Hub Core
      const coreSize = 60 + Math.sin(frame * 0.05) * 5;
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreSize * 2);
      grad.addColorStop(0, "rgba(20, 102, 204, 0.15)");
      grad.addColorStop(1, "transparent");
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(cx, cy, coreSize * 2, 0, Math.PI * 2); ctx.fill();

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
    <section className="py-24 lg:py-40 bg-background relative overflow-hidden border-t border-white/5">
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
            <div className="absolute inset-0 bg-primary/5 blur-[150px] rounded-full" />
            <canvas ref={canvasRef} className="w-full h-full relative z-10" />
            
            <div className="absolute bottom-4 left-4 p-4 bg-background/80 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">V8_MESH_ACTIVE</span>
              </div>
              <p className="text-sm font-bold text-primary">PLANETARY_SYNC: OK</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
