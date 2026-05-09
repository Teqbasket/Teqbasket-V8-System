"use client";

import { useEffect, useRef } from "react";

export function NeuralNetwork() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let frame = 0;
    let animationFrameId: number;
    let isIntersecting = false;

    const observer = new IntersectionObserver(([entry]) => {
      isIntersecting = entry.isIntersecting;
    }, { threshold: 0.1 });

    if (canvas.parentElement) observer.observe(canvas.parentElement);

    const blocks: {
      x: number;
      y: number;
      w: number;
      h: number;
      opacity: number;
      speed: number;
      delay: number;
    }[] = [];

    const lines: {
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      progress: number;
      speed: number;
    }[] = [];

    const init = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      width = canvas.width = (rect?.width || 400) * (window.devicePixelRatio || 1);
      height = canvas.height = (rect?.height || 400) * (window.devicePixelRatio || 1);
      ctx.scale(window.devicePixelRatio || 1, window.devicePixelRatio || 1);
      
      const logicW = rect?.width || 400;
      const logicH = rect?.height || 400;

      blocks.length = 0;
      lines.length = 0;

      for (let i = 0; i < 6; i++) {
        blocks.push({
          x: Math.random() * (logicW - 100) + 50,
          y: Math.random() * (logicH - 100) + 50,
          w: Math.random() * 60 + 40,
          h: Math.random() * 30 + 20,
          opacity: 0,
          speed: Math.random() * 0.01 + 0.005,
          delay: Math.random() * 100,
        });
      }

      for (let i = 0; i < 8; i++) {
        lines.push({
          x1: Math.random() * logicW,
          y1: Math.random() * logicH,
          x2: Math.random() * logicW,
          y2: Math.random() * logicH,
          progress: 0,
          speed: Math.random() * 0.008 + 0.002,
        });
      }
    };

    const draw = () => {
      if (!isIntersecting) {
        animationFrameId = requestAnimationFrame(draw);
        return;
      }

      frame++;
      const logicW = canvas.width / (window.devicePixelRatio || 1);
      const logicH = canvas.height / (window.devicePixelRatio || 1);
      ctx.clearRect(0, 0, logicW, logicH);
      ctx.lineWidth = 1;

      // Draw Grid Background
      ctx.strokeStyle = "rgba(255, 255, 255, 0.02)";
      for (let i = 0; i < logicW; i += 40) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, logicH); ctx.stroke();
      }
      for (let i = 0; i < logicH; i += 40) {
        ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(logicW, i); ctx.stroke();
      }

      // Draw Structural Lines
      lines.forEach((line) => {
        line.progress += line.speed;
        if (line.progress > 1) {
          line.progress = 0;
          line.x1 = Math.random() * logicW;
          line.y1 = Math.random() * logicH;
          line.x2 = Math.random() * logicW;
          line.y2 = Math.random() * logicH;
        }

        ctx.beginPath();
        ctx.strokeStyle = `rgba(20, 102, 204, ${0.1 * (1 - line.progress)})`;
        ctx.moveTo(line.x1, line.y1);
        ctx.lineTo(
          line.x1 + (line.x2 - line.x1) * line.progress,
          line.y1 + (line.y2 - line.y1) * line.progress
        );
        ctx.stroke();
      });

      // Draw UI Blocks
      blocks.forEach((block) => {
        if (frame > block.delay) {
          block.opacity += block.speed;
          if (block.opacity > 1) block.opacity = 0;
        }

        ctx.strokeStyle = `rgba(190, 90, 50, ${block.opacity * 0.2})`;
        ctx.fillStyle = `rgba(190, 90, 50, ${block.opacity * 0.03})`;
        
        ctx.beginPath();
        ctx.roundRect(block.x, block.y, block.w, block.h, 4);
        ctx.fill();
        ctx.stroke();
      });

      animationFrameId = requestAnimationFrame(draw);
    };

    init();
    draw();

    const handleResize = () => init();
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      observer.disconnect();
    };
  }, []);

  return <canvas ref={canvasRef} className="w-full h-full opacity-60" />;
}
