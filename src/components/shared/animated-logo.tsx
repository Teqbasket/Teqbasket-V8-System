"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

interface AnimatedLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
}

export function AnimatedLogo({ className, size = "md" }: AnimatedLogoProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const dimensions = {
    sm: 32,
    md: 48,
    lg: 64,
  }[size];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const scale = window.devicePixelRatio || 1;
    canvas.width = dimensions * scale;
    canvas.height = dimensions * scale;
    ctx.scale(scale, scale);

    let frame = 0;
    let animId: number;

    const draw = () => {
      frame++;
      ctx.clearRect(0, 0, dimensions, dimensions);
      const cx = dimensions / 2;
      const cy = dimensions / 2;
      const time = frame * 0.02;

      // Pulse scaling
      const pulse = Math.sin(time * 2) * 2;
      const baseRadius = (dimensions * 0.35) + pulse;

      // Draw Outer Hexagon
      ctx.beginPath();
      ctx.lineWidth = dimensions * 0.05;
      ctx.strokeStyle = "rgba(20, 102, 204, 0.4)";
      for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2 + time * 0.5;
        const x = cx + Math.cos(angle) * baseRadius;
        const y = cy + Math.sin(angle) * baseRadius;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.stroke();

      // Draw Inner V8 Kernel
      ctx.beginPath();
      ctx.lineWidth = dimensions * 0.08;
      ctx.strokeStyle = "#1466CC";
      ctx.shadowBlur = 10;
      ctx.shadowColor = "#1466CC";
      
      // Stylized "V"
      const vSize = dimensions * 0.2;
      ctx.moveTo(cx - vSize, cy - vSize * 0.5);
      ctx.lineTo(cx, cy + vSize);
      ctx.lineTo(cx + vSize, cy - vSize * 0.5);
      ctx.stroke();

      // Pulsing "8" or core
      ctx.beginPath();
      ctx.arc(cx, cy - vSize * 0.2, dimensions * 0.08, 0, Math.PI * 2);
      ctx.fillStyle = "#0CD1F7";
      ctx.fill();
      
      // Draw Neural Pathways (Circuits)
      ctx.lineWidth = 1;
      ctx.strokeStyle = "rgba(12, 209, 247, 0.3)";
      ctx.setLineDash([4, 8]);
      for (let i = 0; i < 3; i++) {
        const angle = (i / 3) * Math.PI * 2 - time;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(angle) * (dimensions * 0.45), cy + Math.sin(angle) * (dimensions * 0.45));
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.shadowBlur = 0;

      animId = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(animId);
  }, [dimensions]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: dimensions, height: dimensions }}
      className={cn("shrink-0", className)}
    />
  );
}
