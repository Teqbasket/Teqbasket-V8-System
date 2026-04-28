"use client";

import { useEffect, useRef } from "react";

export function NeuralNetwork() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const layers = [4, 6, 6, 4];
    const nodes: { x: number; y: number; layer: number; pulse: number }[] = [];
    const connections: { from: number; to: number; weight: number }[] = [];

    const init = () => {
      canvas.width = 400;
      canvas.height = 300;
      nodes.length = 0;
      connections.length = 0;

      const layerSpacing = canvas.width / (layers.length + 1);
      
      layers.forEach((count, i) => {
        const x = layerSpacing * (i + 1);
        const nodeSpacing = canvas.height / (count + 1);
        for (let j = 0; j < count; j++) {
          nodes.push({ x, y: nodeSpacing * (j + 1), layer: i, pulse: 0 });
        }
      });

      nodes.forEach((node, i) => {
        nodes.forEach((other, j) => {
          if (other.layer === node.layer + 1) {
            connections.push({ from: i, to: j, weight: Math.random() });
          }
        });
      });
    };

    let frame = 0;
    const animate = () => {
      frame++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      connections.forEach(conn => {
        const from = nodes[conn.from];
        const to = nodes[conn.to];
        const active = (frame + conn.from * 10) % 100 < 20;
        
        ctx.beginPath();
        ctx.moveTo(from.x, from.y);
        ctx.lineTo(to.x, to.y);
        ctx.strokeStyle = active ? `rgba(190, 90, 50, ${conn.weight})` : `rgba(255, 255, 255, 0.05)`;
        ctx.lineWidth = active ? 2 : 1;
        ctx.stroke();
      });

      nodes.forEach((node, i) => {
        const active = (frame + i * 10) % 100 < 20;
        ctx.beginPath();
        ctx.arc(node.x, node.y, 4, 0, Math.PI * 2);
        ctx.fillStyle = active ? "hsl(190, 90%, 50%)" : "rgba(255, 255, 255, 0.2)";
        ctx.fill();
        if (active) {
          ctx.beginPath();
          ctx.arc(node.x, node.y, 8, 0, Math.PI * 2);
          ctx.strokeStyle = "rgba(190, 90, 50, 0.3)";
          ctx.stroke();
        }
      });

      requestAnimationFrame(animate);
    };

    init();
    animate();
  }, []);

  return <canvas ref={canvasRef} className="w-full h-full opacity-60" />;
}
