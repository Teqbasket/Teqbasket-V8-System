"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

interface AnimatedLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
  showText?: boolean;
}

const GLYPHS = "0123456789ABCDEF<>[]{}+=-*#%$@!";

export function AnimatedLogo({ className, size = "md", showText = true }: AnimatedLogoProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [primaryText, setPrimaryText] = useState("TEQBASKET");
  const [accentText, setAccentText] = useState("SOLUTIONS");
  const [isHovered, setIsHovering] = useState(false);

  const dimensions = {
    sm: 32,
    md: 48,
    lg: 64,
  }[size];

  const textSize = {
    sm: "text-base",
    md: "text-2xl",
    lg: "text-4xl",
  }[size];

  // Letter Decoding Effect
  useEffect(() => {
    const targetPrimary = "TEQBASKET";
    const targetAccent = "SOLUTIONS";
    let iterations = 0;
    
    const interval = setInterval(() => {
      setPrimaryText(prev => 
        targetPrimary.split("").map((char, index) => {
          if (index < iterations) return targetPrimary[index];
          return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        }).join("")
      );

      setAccentText(prev => 
        targetAccent.split("").map((char, index) => {
          if (index < iterations) return targetAccent[index];
          return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        }).join("")
      );

      if (iterations >= Math.max(targetPrimary.length, targetAccent.length)) {
        clearInterval(interval);
      }
      
      iterations += 1/3;
    }, 40);

    return () => clearInterval(interval);
  }, [isHovered]);

  // Canvas Icon Animation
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

      const pulse = Math.sin(time * 2) * 2;
      const baseRadius = (dimensions * 0.35) + pulse;

      // Pulse Hexagon Outer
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

      // V8 Core
      ctx.beginPath();
      ctx.lineWidth = dimensions * 0.08;
      ctx.strokeStyle = "#1466CC";
      ctx.shadowBlur = 10;
      ctx.shadowColor = "#1466CC";
      
      const vSize = dimensions * 0.2;
      ctx.moveTo(cx - vSize, cy - vSize * 0.5);
      ctx.lineTo(cx, cy + vSize);
      ctx.lineTo(cx + vSize, cy - vSize * 0.5);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy - vSize * 0.2, dimensions * 0.08, 0, Math.PI * 2);
      ctx.fillStyle = "#0CD1F7";
      ctx.fill();
      
      // Data signals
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
    <div 
      className={cn("flex items-center gap-3 group cursor-pointer", className)}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
    >
      <div className="p-1 md:p-1.5 bg-primary/10 rounded-xl group-hover:scale-110 transition-all duration-500 shadow-xl border border-primary/20">
        <canvas
          ref={canvasRef}
          style={{ width: dimensions, height: dimensions }}
          className="shrink-0"
        />
      </div>
      
      {showText && (
        <div className={cn("font-headline font-bold tracking-tighter uppercase flex flex-col sm:flex-row sm:gap-2 leading-none", textSize)}>
          <span className="text-white transition-all duration-500 group-hover:text-primary">
            {primaryText}
          </span>
          <span className="text-accent transition-all duration-500 group-hover:text-white">
            {accentText}
          </span>
        </div>
      )}
    </div>
  );
}