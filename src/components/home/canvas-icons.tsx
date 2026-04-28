"use client";

import { useEffect, useRef } from "react";

interface CanvasIconProps {
  type: "web" | "cloud" | "ai" | "design" | "security" | "mobile" | "cms" | "erp" | "seo" | "database" | "layout" | "inquiry" | "analysis" | "strategy" | "execution" | "deployment" | "zap" | "crm" | "api" | "interface" | "terminal" | "git" | "compiler" | "ops" | "react" | "nextjs" | "firebase" | "gemini" | "github" | "cloudflare" | "aws" | "vscode" | "docker" | "vercel";
  color?: string;
}

export function CanvasServiceIcon({ type, color = "hsl(var(--primary))" }: CanvasIconProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = 120;
    canvas.height = 120;
    let frame = 0;

    const draw = () => {
      frame++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Setup Neon Glow
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = color;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.shadowBlur = 15;
      ctx.shadowColor = color;

      const center = 60;
      const time = frame * 0.05;

      if (type === "web" || type === "interface") {
        const pulse = Math.sin(time) * 5;
        ctx.beginPath();
        ctx.moveTo(40 - pulse, 35);
        ctx.lineTo(30 - pulse, 35);
        ctx.lineTo(30 - pulse, 55);
        ctx.lineTo(25 - pulse, 60);
        ctx.lineTo(30 - pulse, 65);
        ctx.lineTo(30 - pulse, 85);
        ctx.lineTo(40 - pulse, 85);
        ctx.moveTo(80 + pulse, 35);
        ctx.lineTo(90 + pulse, 35);
        ctx.lineTo(90 + pulse, 55);
        ctx.lineTo(95 + pulse, 60);
        ctx.lineTo(90 + pulse, 65);
        ctx.lineTo(90 + pulse, 85);
        ctx.lineTo(80 + pulse, 85);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(50, 90);
        ctx.lineTo(70, 30);
        ctx.globalAlpha = 0.6 + Math.sin(time * 2) * 0.4;
        ctx.stroke();
      }

      if (type === "cloud") {
        for (let i = 0; i < 5; i++) {
          const x = center + Math.cos(time + i) * 25;
          const y = center + Math.sin(time * 0.8 + i * 2) * 20;
          ctx.beginPath();
          ctx.arc(x, y, 5, 0, Math.PI * 2);
          ctx.fillStyle = color;
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(center, center);
          ctx.lineTo(x, y);
          ctx.globalAlpha = 0.3;
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.arc(center, center, 10, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (type === "ai" || type === "analysis") {
        const radius = 12 + Math.sin(time * 2) * 5;
        ctx.beginPath();
        ctx.arc(center, center, radius, 0, Math.PI * 2);
        ctx.stroke();
        for (let i = 0; i < 8; i++) {
          const angle = (i / 8) * Math.PI * 2 + time * 0.5;
          const x = center + Math.cos(angle) * 35;
          const y = center + Math.sin(angle) * 35;
          ctx.beginPath();
          ctx.moveTo(center + Math.cos(angle) * radius, center + Math.sin(angle) * radius);
          ctx.lineTo(x, y);
          ctx.globalAlpha = 0.5;
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(x, y, 3, 0, Math.PI * 2);
          ctx.fillStyle = color;
          ctx.fill();
        }
      }

      if (type === "design" || type === "layout") {
        ctx.beginPath();
        for (let i = 0; i < 70; i++) {
          const r = i * 0.7;
          const a = i * 0.3 + time;
          const x = center + Math.cos(a) * r;
          const y = center + Math.sin(a) * r;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.globalAlpha = 0.8;
        ctx.stroke();
      }

      if (type === "security") {
        ctx.beginPath();
        ctx.arc(center, center, 40, 0, Math.PI * 2);
        ctx.globalAlpha = 0.3;
        ctx.stroke();
        ctx.beginPath();
        const angle = time;
        ctx.moveTo(center, center);
        ctx.lineTo(center + Math.cos(angle) * 40, center + Math.sin(angle) * 40);
        ctx.globalAlpha = 1;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(center, center, 7, 0, Math.PI * 2);
        ctx.fill();
      }

      if (type === "mobile") {
        const w = 35 + Math.sin(time) * 3;
        const h = 60 + Math.sin(time) * 3;
        ctx.beginPath();
        ctx.roundRect(center - w / 2, center - h / 2, w, h, 6);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(center, center + h / 2 - 10, 4, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (type === "cms") {
        const offset = Math.sin(time) * 12;
        ctx.globalAlpha = 0.7;
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.roundRect(center - 30, center - 30 + (i * 20) - offset/2, 60, 12, 3);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.moveTo(center - 35, center - 40);
        ctx.lineTo(center + 35, center - 40);
        ctx.stroke();
      }

      if (type === "erp" || type === "strategy" || type === "crm") {
        ctx.beginPath();
        ctx.arc(center, center, 18, 0, Math.PI * 2);
        ctx.stroke();
        for (let i = 0; i < 6; i++) {
          const angle = (i / 6) * Math.PI * 2 + time * 0.3;
          const x = center + Math.cos(angle) * 40;
          const y = center + Math.sin(angle) * 40;
          ctx.beginPath();
          ctx.moveTo(center + Math.cos(angle) * 18, center + Math.sin(angle) * 18);
          ctx.lineTo(x, y);
          ctx.globalAlpha = 0.4;
          ctx.stroke();
          ctx.beginPath();
          ctx.rect(x - 6, y - 6, 12, 12);
          ctx.globalAlpha = 0.9;
          ctx.stroke();
        }
      }

      if (type === "seo" || type === "inquiry") {
        ctx.beginPath();
        ctx.moveTo(30, 85);
        for (let i = 0; i < 5; i++) {
          const x = 30 + i * 15;
          const y = 85 - (i * 12) - (Math.sin(time + i) * 6);
          ctx.lineTo(x, y);
        }
        ctx.stroke();
        const scale = 1 + Math.sin(time) * 0.15;
        ctx.beginPath();
        ctx.arc(center + 15, center - 15, 15 * scale, 0, Math.PI * 2);
        ctx.stroke();
        ctx.moveTo(center + 25, center);
        ctx.lineTo(center + 40, center + 15);
        ctx.stroke();
      }

      if (type === "database") {
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          const y = center - 25 + (i * 25);
          ctx.ellipse(center, y, 35, 12, 0, 0, Math.PI * 2);
          ctx.stroke();
          if (i < 2) {
             ctx.moveTo(center - 35, y);
             ctx.lineTo(center - 35, y + 25);
             ctx.moveTo(center + 35, y);
             ctx.lineTo(center + 35, y + 25);
             ctx.stroke();
          }
        }
      }

      if (type === "api") {
        ctx.beginPath();
        ctx.arc(center, center, 25, 0, Math.PI * 2);
        ctx.stroke();
        for (let i = 0; i < 2; i++) {
          const sign = i === 0 ? -1 : 1;
          ctx.beginPath();
          ctx.moveTo(center + (sign * 35), center - 15);
          ctx.lineTo(center + (sign * 45), center);
          ctx.lineTo(center + (sign * 35), center + 15);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.moveTo(center - 20, center);
        ctx.lineTo(center + 20, center);
        ctx.globalAlpha = 0.6 + Math.sin(time * 3) * 0.4;
        ctx.stroke();
      }

      if (type === "execution" || type === "zap") {
        const pulse = Math.sin(time * 2) * 6;
        ctx.beginPath();
        ctx.moveTo(60 + pulse, 20);
        ctx.lineTo(45 + pulse, 60);
        ctx.lineTo(65 + pulse, 60);
        ctx.lineTo(60 + pulse, 100);
        ctx.lineTo(75 + pulse, 60);
        ctx.lineTo(55 + pulse, 60);
        ctx.closePath();
        ctx.stroke();
        ctx.globalAlpha = 0.4;
        ctx.fill();
      }

      if (type === "deployment") {
        for (let i = 0; i < 3; i++) {
          const r = ((time * 18 + i * 25) % 70);
          ctx.beginPath();
          ctx.arc(center, center, r, 0, Math.PI * 2);
          ctx.globalAlpha = 1 - (r / 70);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.arc(center, center, 6, 0, Math.PI * 2);
        ctx.fill();
      }

      if (type === "terminal") {
        ctx.beginPath();
        ctx.moveTo(25, 40);
        ctx.lineTo(45, 60);
        ctx.lineTo(25, 80);
        ctx.stroke();
        const cursorAlpha = Math.floor((time * 2) % 2);
        if (cursorAlpha === 1) {
          ctx.beginPath();
          ctx.moveTo(50, 80);
          ctx.lineTo(75, 80);
          ctx.stroke();
        }
      }

      if (type === "git" || type === "github") {
        const d = 25;
        const pts = [
          { x: center, y: center - d },
          { x: center - d, y: center + d },
          { x: center + d, y: center + d },
        ];
        pts.forEach(p => {
          ctx.beginPath();
          ctx.arc(p.x, p.y, 8, 0, Math.PI * 2);
          ctx.stroke();
        });
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y + 8);
        ctx.lineTo(pts[1].x, pts[1].y - 8);
        ctx.moveTo(pts[0].x, pts[0].y + 8);
        ctx.lineTo(pts[2].x, pts[2].y - 8);
        ctx.globalAlpha = 0.5 + Math.sin(time) * 0.3;
        ctx.stroke();
      }

      if (type === "compiler") {
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2 + time;
          const x = center + Math.cos(a) * 35;
          const y = center + Math.sin(a) * 35;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.stroke();
        const innerScale = 0.5 + Math.sin(time * 2) * 0.2;
        ctx.beginPath();
        ctx.arc(center, center, 15 * innerScale, 0, Math.PI * 2);
        ctx.fill();
      }

      if (type === "ops") {
        ctx.beginPath();
        ctx.moveTo(20, 60);
        for (let i = 0; i < 80; i++) {
          const x = 20 + i;
          const y = 60 + Math.sin(i * 0.2 + time * 2) * 15 * (Math.exp(-Math.pow(i - 40, 2) / 400));
          ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      if (type === "react") {
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          const angle = (i * Math.PI) / 3 + time * 0.5;
          ctx.ellipse(center, center, 12, 40, angle, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(center, center, 5, 0, Math.PI * 2);
        ctx.fill();
      }

      if (type === "nextjs") {
        ctx.beginPath();
        ctx.arc(center, center, 35, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(center - 15, center + 15);
        ctx.lineTo(center + 15, center - 15);
        ctx.lineTo(center + 15, center + 15);
        ctx.globalAlpha = 0.6;
        ctx.stroke();
      }

      if (type === "firebase") {
        ctx.beginPath();
        ctx.moveTo(center, center - 35);
        ctx.lineTo(center - 30, center + 10);
        ctx.lineTo(center, center + 25);
        ctx.lineTo(center + 30, center + 10);
        ctx.closePath();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(center, center - 10);
        ctx.lineTo(center - 15, center + 20);
        ctx.lineTo(center + 15, center + 20);
        ctx.closePath();
        ctx.fill();
      }

      if (type === "gemini") {
        for (let i = 0; i < 3; i++) {
          const x = center + Math.cos(time + i * 2) * 20;
          const y = center + Math.sin(time * 0.7 + i * 3) * 20;
          const size = 10 + Math.sin(time * 2) * 5;
          ctx.beginPath();
          for (let j = 0; j < 4; j++) {
             const angle = (j * Math.PI) / 2;
             ctx.moveTo(x, y);
             ctx.lineTo(x + Math.cos(angle) * size, y + Math.sin(angle) * size);
          }
          ctx.stroke();
        }
      }

      if (type === "cloudflare") {
        const offset = Math.sin(time) * 5;
        ctx.beginPath();
        ctx.moveTo(center - 40, center + 10 + offset);
        ctx.bezierCurveTo(center - 40, center - 20 + offset, center - 20, center - 30 + offset, center, center - 20 + offset);
        ctx.bezierCurveTo(center + 20, center - 40 + offset, center + 45, center - 20 + offset, center + 40, center + 10 + offset);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(center - 25, center + 15);
        ctx.lineTo(center + 25, center + 15);
        ctx.globalAlpha = 0.4;
        ctx.stroke();
      }

      if (type === "aws") {
        ctx.beginPath();
        ctx.moveTo(center - 30, center - 20);
        ctx.lineTo(center + 30, center - 20);
        ctx.lineTo(center, center + 20);
        ctx.closePath();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(center - 35, center + 25);
        ctx.quadraticCurveTo(center, center + 40 + Math.sin(time)*5, center + 35, center + 25);
        ctx.stroke();
      }

      if (type === "vscode") {
        const pulse = Math.sin(time) * 3;
        ctx.beginPath();
        ctx.moveTo(center - 30, center - 30);
        ctx.lineTo(center + 30, center);
        ctx.lineTo(center - 30, center + 30);
        ctx.lineTo(center - 10, center);
        ctx.closePath();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(center + 30, center, 5 + pulse, 0, Math.PI * 2);
        ctx.fill();
      }

      if (type === "docker") {
        const size = 15;
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.rect(center - 25 + (i * 20), center - 10 + Math.sin(time + i) * 5, size, size);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.moveTo(center - 40, center + 25);
        ctx.quadraticCurveTo(center, center + 35, center + 40, center + 25);
        ctx.stroke();
      }

      if (type === "vercel") {
        const rot = time * 0.2;
        ctx.beginPath();
        ctx.moveTo(center + Math.cos(rot) * 35, center + Math.sin(rot) * 35);
        ctx.lineTo(center + Math.cos(rot + (2 * Math.PI / 3)) * 35, center + Math.sin(rot + (2 * Math.PI / 3)) * 35);
        ctx.lineTo(center + Math.cos(rot + (4 * Math.PI / 3)) * 35, center + Math.sin(rot + (4 * Math.PI / 3)) * 35);
        ctx.closePath();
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
      className="w-20 h-20 md:w-24 md:h-24 transition-transform duration-500 hover:scale-110" 
      style={{ 
        filter: `drop-shadow(0 0 15px ${color.replace('hsl', 'hsla').replace(')', ', 0.4)')})` 
      }}
    />
  );
}
