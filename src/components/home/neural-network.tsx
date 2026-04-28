"use client";

import { useEffect, useRef } from "react";

export function NeuralNetwork() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let frame = 0;
    let animationFrameId: number;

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
      width = canvas.width = rect?.width || 400;
      height = canvas.height = rect?.height || 400;
      
      blocks.length = 0;
      lines.length = 0;

      // Initialize blocks (representing UI sections)
      for (let i = 0; i < 8; i++) {
        blocks.push({
          x: Math.random() * (width - 100) + 50,
          y: Math.random() * (height - 100) + 50,
          w: Math.random() * 80 + 40,
          h: Math.random() * 40 + 20,
          opacity: 0,
          speed: Math.random() * 0.02 + 0.01,
          delay: Math.random() * 100,
        });
      }

      // Initialize lines (representing structure/layout flow)
      for (let i = 0; i < 12; i++) {
        lines.push({
          x1: Math.random() * width,
          y1: Math.random() * height,
          x2: Math.random() * width,
          y2: Math.random() * height,
          progress: 0,
          speed: Math.random() * 0.01 + 0.005,
        });
      }
    };

    const draw = () => {
      frame++;
      ctx.clearRect(0, 0, width, height);
      ctx.lineWidth = 1;

      // Draw Grid Background
      ctx.strokeStyle = "rgba(255, 255, 255, 0.03)";
      for (let i = 0; i < width; i += 20) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, height);
        ctx.stroke();
      }
      for (let i = 0; i < height; i += 20) {
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(width, i);
        ctx.stroke();
      }

      // Draw Structural Lines
      lines.forEach((line) => {
        line.progress += line.speed;
        if (line.progress > 1) {
          line.progress = 0;
          line.x1 = Math.random() * width;
          line.y1 = Math.random() * height;
          line.x2 = Math.random() * width;
          line.y2 = Math.random() * height;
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

        ctx.strokeStyle = `rgba(190, 90, 50, ${block.opacity * 0.3})`;
        ctx.fillStyle = `rgba(190, 90, 50, ${block.opacity * 0.05})`;
        
        // Draw main block
        ctx.beginPath();
        ctx.roundRect(block.x, block.y, block.w, block.h, 4);
        ctx.fill();
        ctx.stroke();

        // Draw "code" lines inside blocks
        const lineCount = 3;
        const lineGap = block.h / (lineCount + 1);
        ctx.beginPath();
        ctx.strokeStyle = `rgba(190, 90, 50, ${block.opacity * 0.15})`;
        for (let i = 1; i <= lineCount; i++) {
          ctx.moveTo(block.x + 10, block.y + i * lineGap);
          ctx.lineTo(block.x + block.w - 10, block.y + i * lineGap);
        }
        ctx.stroke();
      });

      // Draw dynamic "loading" tags
      ctx.font = "10px monospace";
      ctx.fillStyle = "rgba(190, 90, 50, 0.4)";
      if (frame % 60 < 30) {
        ctx.fillText("<section />", 20, height - 20);
        ctx.fillText("<v8_mesh />", width - 80, 30);
      }

      animationFrameId = requestAnimationFrame(draw);
    };

    init();
    draw();

    window.addEventListener('resize', init);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', init);
    };
  }, []);

  return <canvas ref={canvasRef} className="w-full h-full opacity-60" />;
}
