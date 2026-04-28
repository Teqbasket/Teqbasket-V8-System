"use client";

import { useEffect, useRef } from "react";

interface CanvasIconProps {
  type: "web" | "cloud" | "ai" | "design" | "security" | "mobile";
  color?: string;
}

export function CanvasServiceIcon({ type, color = "hsl(var(--primary))" }: CanvasIconProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = 100;
    canvas.height = 100;
    let frame = 0;

    const draw = () => {
      frame++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.lineWidth = 2;
      ctx.strokeStyle = color;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      const center = 50;
      const time = frame * 0.05;

      if (type === "web") {
        // Animated Braces { }
        const pulse = Math.sin(time) * 5;
        ctx.beginPath();
        // Left brace
        ctx.moveTo(35 - pulse, 30);
        ctx.lineTo(25 - pulse, 30);
        ctx.lineTo(25 - pulse, 45);
        ctx.lineTo(20 - pulse, 50);
        ctx.lineTo(25 - pulse, 55);
        ctx.lineTo(25 - pulse, 70);
        ctx.lineTo(35 - pulse, 70);
        // Right brace
        ctx.moveTo(65 + pulse, 30);
        ctx.lineTo(75 + pulse, 30);
        ctx.lineTo(75 + pulse, 45);
        ctx.lineTo(80 + pulse, 50);
        ctx.lineTo(75 + pulse, 55);
        ctx.lineTo(75 + pulse, 70);
        ctx.lineTo(65 + pulse, 70);
        ctx.stroke();
        
        // Slash
        ctx.beginPath();
        ctx.moveTo(40, 75);
        ctx.lineTo(60, 25);
        ctx.globalAlpha = 0.5 + Math.sin(time * 2) * 0.5;
        ctx.stroke();
      }

      if (type === "cloud") {
        // Floating nodes
        for (let i = 0; i < 5; i++) {
          const x = center + Math.cos(time + i) * 20;
          const y = center + Math.sin(time * 0.8 + i * 2) * 15;
          ctx.beginPath();
          ctx.arc(x, y, 4, 0, Math.PI * 2);
          ctx.fillStyle = color;
          ctx.fill();
          
          ctx.beginPath();
          ctx.moveTo(center, center);
          ctx.lineTo(x, y);
          ctx.globalAlpha = 0.2;
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.arc(center, center, 8, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (type === "ai") {
        // Pulsing neural node
        const radius = 10 + Math.sin(time * 2) * 4;
        ctx.beginPath();
        ctx.arc(center, center, radius, 0, Math.PI * 2);
        ctx.stroke();
        
        for (let i = 0; i < 8; i++) {
          const angle = (i / 8) * Math.PI * 2 + time * 0.5;
          const x = center + Math.cos(angle) * 30;
          const y = center + Math.sin(angle) * 30;
          ctx.beginPath();
          ctx.moveTo(center + Math.cos(angle) * radius, center + Math.sin(angle) * radius);
          ctx.lineTo(x, y);
          ctx.globalAlpha = 0.4;
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(x, y, 2, 0, Math.PI * 2);
          ctx.fillStyle = color;
          ctx.fill();
        }
      }

      if (type === "design") {
        // Rotating golden ratio spiral-ish
        ctx.beginPath();
        for (let i = 0; i < 100; i++) {
          const r = i * 0.4;
          const a = i * 0.3 + time;
          const x = center + Math.cos(a) * r;
          const y = center + Math.sin(a) * r;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.globalAlpha = 0.6;
        ctx.stroke();
      }

      if (type === "security") {
        // Radar scan
        ctx.beginPath();
        ctx.arc(center, center, 35, 0, Math.PI * 2);
        ctx.globalAlpha = 0.2;
        ctx.stroke();
        
        ctx.beginPath();
        const angle = time;
        ctx.moveTo(center, center);
        ctx.lineTo(center + Math.cos(angle) * 35, center + Math.sin(angle) * 35);
        ctx.globalAlpha = 1;
        ctx.stroke();
        
        ctx.beginPath();
        ctx.arc(center, center, 5, 0, Math.PI * 2);
        ctx.fill();
      }

      if (type === "mobile") {
        // Pulsing device frame
        const w = 30 + Math.sin(time) * 2;
        const h = 50 + Math.sin(time) * 2;
        ctx.beginPath();
        ctx.roundRect(center - w / 2, center - h / 2, w, h, 5);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.arc(center, center + h / 2 - 8, 3, 0, Math.PI * 2);
        ctx.stroke();
        
        // Animated screen lines
        ctx.globalAlpha = 0.4;
        ctx.beginPath();
        ctx.moveTo(center - w / 2 + 5, center - h / 2 + 10);
        ctx.lineTo(center + w / 2 - 5, center - h / 2 + 10);
        ctx.moveTo(center - w / 2 + 5, center - h / 2 + 20);
        ctx.lineTo(center + w / 2 - 15, center - h / 2 + 20);
        ctx.stroke();
      }

      requestAnimationFrame(draw);
    };

    const animation = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animation);
  }, [type, color]);

  return (
    <canvas 
      ref={canvasRef} 
      className="w-20 h-20" 
      style={{ filter: 'drop-shadow(0 0 10px rgba(20, 102, 204, 0.3))' }}
    />
  );
}
