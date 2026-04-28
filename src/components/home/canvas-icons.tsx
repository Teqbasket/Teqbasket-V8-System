"use client";

import { useEffect, useRef } from "react";

interface CanvasIconProps {
  type: "web" | "cloud" | "ai" | "design" | "security" | "mobile" | "cms" | "erp" | "seo" | "database" | "layout" | "inquiry" | "analysis" | "strategy" | "execution" | "deployment" | "zap" | "crm" | "api" | "interface";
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
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = color;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      const center = 50;
      const time = frame * 0.05;

      if (type === "web" || type === "interface") {
        const pulse = Math.sin(time) * 5;
        ctx.beginPath();
        ctx.moveTo(35 - pulse, 30);
        ctx.lineTo(25 - pulse, 30);
        ctx.lineTo(25 - pulse, 45);
        ctx.lineTo(20 - pulse, 50);
        ctx.lineTo(25 - pulse, 55);
        ctx.lineTo(25 - pulse, 70);
        ctx.lineTo(35 - pulse, 70);
        ctx.moveTo(65 + pulse, 30);
        ctx.lineTo(75 + pulse, 30);
        ctx.lineTo(75 + pulse, 45);
        ctx.lineTo(80 + pulse, 50);
        ctx.lineTo(75 + pulse, 55);
        ctx.lineTo(75 + pulse, 70);
        ctx.lineTo(65 + pulse, 70);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(40, 75);
        ctx.lineTo(60, 25);
        ctx.globalAlpha = 0.5 + Math.sin(time * 2) * 0.5;
        ctx.stroke();
      }

      if (type === "cloud") {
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

      if (type === "ai" || type === "analysis") {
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

      if (type === "design" || type === "layout") {
        ctx.beginPath();
        for (let i = 0; i < 60; i++) {
          const r = i * 0.6;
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
        const w = 30 + Math.sin(time) * 2;
        const h = 50 + Math.sin(time) * 2;
        ctx.beginPath();
        ctx.roundRect(center - w / 2, center - h / 2, w, h, 5);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(center, center + h / 2 - 8, 3, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (type === "cms") {
        const offset = Math.sin(time) * 10;
        ctx.globalAlpha = 0.6;
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.roundRect(center - 25, center - 25 + (i * 15) - offset/2, 50, 10, 2);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.moveTo(center - 30, center - 35);
        ctx.lineTo(center + 30, center - 35);
        ctx.stroke();
      }

      if (type === "erp" || type === "strategy" || type === "crm") {
        ctx.beginPath();
        ctx.arc(center, center, 15, 0, Math.PI * 2);
        ctx.stroke();
        for (let i = 0; i < 6; i++) {
          const angle = (i / 6) * Math.PI * 2 + time * 0.3;
          const x = center + Math.cos(angle) * 35;
          const y = center + Math.sin(angle) * 35;
          ctx.beginPath();
          ctx.moveTo(center + Math.cos(angle) * 15, center + Math.sin(angle) * 15);
          ctx.lineTo(x, y);
          ctx.globalAlpha = 0.3;
          ctx.stroke();
          ctx.beginPath();
          ctx.rect(x - 5, y - 5, 10, 10);
          ctx.globalAlpha = 0.8;
          ctx.stroke();
        }
      }

      if (type === "seo" || type === "inquiry") {
        ctx.beginPath();
        ctx.moveTo(25, 75);
        for (let i = 0; i < 5; i++) {
          const x = 25 + i * 12.5;
          const y = 75 - (i * 10) - (Math.sin(time + i) * 5);
          ctx.lineTo(x, y);
        }
        ctx.stroke();
        const scale = 1 + Math.sin(time) * 0.1;
        ctx.beginPath();
        ctx.arc(center + 10, center - 10, 12 * scale, 0, Math.PI * 2);
        ctx.stroke();
        ctx.moveTo(center + 20, center);
        ctx.lineTo(center + 30, center + 10);
        ctx.stroke();
      }

      if (type === "database") {
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          const y = center - 20 + (i * 20);
          ctx.ellipse(center, y, 30, 10, 0, 0, Math.PI * 2);
          ctx.stroke();
          if (i < 2) {
             ctx.moveTo(center - 30, y);
             ctx.lineTo(center - 30, y + 20);
             ctx.moveTo(center + 30, y);
             ctx.lineTo(center + 30, y + 20);
             ctx.stroke();
          }
        }
      }

      if (type === "api") {
        ctx.beginPath();
        ctx.arc(center, center, 20, 0, Math.PI * 2);
        ctx.stroke();
        for (let i = 0; i < 2; i++) {
          const sign = i === 0 ? -1 : 1;
          ctx.beginPath();
          ctx.moveTo(center + (sign * 30), center - 10);
          ctx.lineTo(center + (sign * 40), center);
          ctx.lineTo(center + (sign * 30), center + 10);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.moveTo(center - 15, center);
        ctx.lineTo(center + 15, center);
        ctx.globalAlpha = 0.5 + Math.sin(time * 3) * 0.5;
        ctx.stroke();
      }

      if (type === "execution" || type === "zap") {
        const pulse = Math.sin(time * 2) * 5;
        ctx.beginPath();
        ctx.moveTo(50 + pulse, 15);
        ctx.lineTo(35 + pulse, 50);
        ctx.lineTo(55 + pulse, 50);
        ctx.lineTo(50 + pulse, 85);
        ctx.lineTo(65 + pulse, 50);
        ctx.lineTo(45 + pulse, 50);
        ctx.closePath();
        ctx.stroke();
        ctx.globalAlpha = 0.3;
        ctx.fill();
      }

      if (type === "deployment") {
        for (let i = 0; i < 3; i++) {
          const r = ((time * 15 + i * 20) % 60);
          ctx.beginPath();
          ctx.arc(center, center, r, 0, Math.PI * 2);
          ctx.globalAlpha = 1 - (r / 60);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.arc(center, center, 5, 0, Math.PI * 2);
        ctx.fill();
      }

      requestAnimationFrame(draw);
    };

    const animation = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animation);
  }, [type, color]);

  return (
    <canvas 
      ref={canvasRef} 
      className="w-16 h-16 md:w-20 md:h-20" 
      style={{ filter: 'drop-shadow(0 0 10px rgba(20, 102, 204, 0.2))' }}
    />
  );
}
