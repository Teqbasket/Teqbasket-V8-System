"use client";

import { useEffect, useRef } from "react";

export function ParticleBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cacheCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false }); // Performance optimization for Opaque background
    if (!ctx) return;

    let particles: Particle[] = [];
    const particleCount = 40; // Reduced count for better performance
    const proximity = 100; 
    let isVisible = true;
    let animId: number;

    const colors = ["#0CD1F7", "#6366f1", "#1466CC"];

    class Particle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      radius: number;
      color: string;

      constructor(w: number, h: number) {
        this.x = Math.random() * w;
        this.y = Math.random() * h;
        this.vx = (Math.random() - 0.5) * 0.3;
        this.vy = (Math.random() - 0.5) * 0.3;
        this.radius = Math.random() * 1.2 + 0.5;
        this.color = colors[Math.floor(Math.random() * colors.length)];
      }

      update(w: number, h: number) {
        this.x += this.vx;
        this.y += this.vy;
        if (this.x < 0 || this.x > w) this.vx *= -1;
        if (this.y < 0 || this.y > h) this.vy *= -1;
      }

      draw() {
        if (!ctx) return;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.globalAlpha = 0.15;
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    }

    const preRenderGrid = (w: number, h: number) => {
      const cache = document.createElement("canvas");
      cache.width = w;
      cache.height = h;
      const cctx = cache.getContext("2d");
      if (!cctx) return null;

      cctx.beginPath();
      cctx.strokeStyle = "rgba(255, 255, 255, 0.015)";
      cctx.lineWidth = 0.5;
      const size = 60;
      const h_spacing = size * Math.sqrt(3);
      const v_spacing = size * 1.5;

      for (let row = 0; row < h / v_spacing + 1; row++) {
        for (let col = 0; row % 2 === 0 ? col < w / h_spacing + 1 : col < w / h_spacing + 2; col++) {
          const x = col * h_spacing + (row % 2 === 0 ? 0 : h_spacing / 2);
          const y = row * v_spacing;
          cctx.moveTo(x + size * Math.cos(Math.PI / 6), y + size * Math.sin(Math.PI / 6));
          for (let i = 1; i < 6; i++) {
            const angle = (Math.PI / 3) * i + Math.PI / 6;
            cctx.lineTo(x + size * Math.cos(angle), y + size * Math.sin(angle));
          }
          cctx.closePath();
        }
      }
      cctx.stroke();
      return cache;
    };

    const init = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      cacheCanvasRef.current = preRenderGrid(canvas.width, canvas.height);
      particles = [];
      for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle(canvas.width, canvas.height));
      }
    };

    const animate = () => {
      if (!isVisible) {
        animId = requestAnimationFrame(animate);
        return;
      }

      ctx.fillStyle = "#020305"; // Draw solid background instead of clear for Opaque opt
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      if (cacheCanvasRef.current) {
        ctx.drawImage(cacheCanvasRef.current, 0, 0);
      }

      for (let i = 0; i < particles.length; i++) {
        particles[i].update(canvas.width, canvas.height);
        particles[i].draw();
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = dx * dx + dy * dy; // Use squared distance to avoid Math.sqrt
          if (dist < proximity * proximity) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(255, 255, 255, ${0.03 * (1 - Math.sqrt(dist) / proximity)})`;
            ctx.stroke();
          }
        }
      }
      animId = requestAnimationFrame(animate);
    };

    init();
    animate();

    const handleResize = () => init();
    window.addEventListener("resize", handleResize);
    
    const handleVisibility = () => { 
      isVisible = document.visibilityState === 'visible'; 
    };
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("visibilitychange", handleVisibility);
      cancelAnimationFrame(animId);
    };
  }, []);

  return <canvas ref={canvasRef} className="fixed inset-0 -z-20 pointer-events-none" />;
}
