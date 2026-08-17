
'use client';

import React, { useRef, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { BrandVisual } from './brand-visual';
import type { HeroAnimationPreset } from '@/types/domain';

/**
 * APN HIGH-FIDELITY CANVAS ENGINE
 * 
 * Orchestrates real-time technical visual nodes using hardware-accelerated 2D/3D projections.
 * Brand Triad: Navy (#082A52), Cyan (#0DAFBE), Lime (#8BBF3F)
 */

interface HeroAnimationProps {
  preset: HeroAnimationPreset;
  speed?: number;
  intensity?: number;
  className?: string;
}

// Technical Color Mesh
const COLORS = {
  navy: '#082a52',
  cyan: '#0dafbe',
  lime: '#8bbf3f',
  white: '#ffffff',
  accent: '#1e3a8a'
};

export function HeroAnimation({ preset, speed = 1, intensity = 1, className }: HeroAnimationProps) {
  if (preset === 'BRAND_VISUAL') return <div className={className}><BrandVisual /></div>;

  return (
    <div className={cn("relative w-full h-full min-h-[500px] flex items-center justify-center overflow-visible", className)}>
      <AnimatePresence mode="wait">
        <motion.div
          key={preset}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.1 }}
          transition={{ duration: 0.8, ease: "circOut" }}
          className="w-full h-full"
        >
          <TechnicalCanvasEngine preset={preset} speed={speed} intensity={intensity} />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

// =========================================================================
// THE CORE CANVAS ENGINE
// =========================================================================

function TechnicalCanvasEngine({ preset, speed, intensity }: { preset: string, speed: number, intensity: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef<number>(0);
  const startTime = useRef<number>(Date.now());

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      if (parent) {
        width = parent.clientWidth;
        height = parent.clientHeight;
        const dpr = window.devicePixelRatio || 1;
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
        ctx.scale(dpr, dpr);
      }
    };

    window.addEventListener('resize', resize);
    resize();

    // --- SHARED PARTICLE MESHES ---
    const particles: any[] = [];
    const initParticles = (count: number) => {
      particles.length = 0;
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 2 * speed,
          vy: (Math.random() - 0.5) * 2 * speed,
          size: Math.random() * 2 + 1,
          life: Math.random(),
          angle: Math.random() * Math.PI * 2,
          radius: Math.random() * 150 + 50
        });
      }
    };

    if (['DIGITAL_NETWORK_MESH', 'FLOATING_TECH_PARTICLES', 'COSMIC_DUST', 'PARTICLE_STORM', 'NEURAL_DATA_SPHERE'].includes(preset)) {
      initParticles(preset === 'COSMIC_DUST' ? 200 : preset === 'PARTICLE_STORM' ? 300 : 80);
    }

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      const elapsed = (Date.now() - startTime.current) / 1000;
      const t = elapsed * speed;

      // PRESET ROUTING MESH
      switch (preset) {
        case 'NEURAL_DATA_SPHERE':
          drawNeuralSphere(ctx, width, height, t, intensity, particles);
          break;
        case 'GLOBAL_TELEMETRY_ORB':
          drawTelemetryOrb(ctx, width, height, t, intensity);
          break;
        case 'DIGITAL_NETWORK_MESH':
          drawNetworkMesh(ctx, width, height, t, intensity, particles);
          break;
        case 'V8_ENGINE_CORE':
          drawV8Engine(ctx, width, height, t, intensity);
          break;
        case 'QUANTUM_ORBIT':
          drawQuantumOrbit(ctx, width, height, t, intensity);
          break;
        case 'LIQUID_BLOB':
          drawLiquidBlob(ctx, width, height, t, intensity);
          break;
        case 'SPIRAL_PARTICLE_HELIX':
          drawHelix(ctx, width, height, t, intensity);
          break;
        case 'MATRIX_GRID':
          drawMatrixGrid(ctx, width, height, t, intensity);
          break;
        case 'DATA_RAIN':
          drawDataRain(ctx, width, height, t, intensity, particles);
          break;
        case 'GLOBAL_CONNECT':
          drawGlobalConnect(ctx, width, height, t, intensity);
          break;
        case 'SYNAPTIC_ARRAY_MESH':
          drawSynapticMesh(ctx, width, height, t, intensity, particles);
          break;
        case 'KINETIC_TECH_DOME':
          drawTechDome(ctx, width, height, t, intensity);
          break;
        case 'ORBITAL_CIRCUIT_NODE':
          drawCircuitOrbit(ctx, width, height, t, intensity);
          break;
        case 'HEX_SHIELD':
          drawHexShield(ctx, width, height, t, intensity);
          break;
        case 'STAR_STREAKS':
          drawStarStreaks(ctx, width, height, t, intensity, particles);
          break;
        case 'PULSE_RADAR':
          drawPulseRadar(ctx, width, height, t, intensity);
          break;
        case 'CYBER_RIBBON':
          drawCyberRibbon(ctx, width, height, t, intensity);
          break;
        case 'PIXEL_STREAM':
          drawPixelStream(ctx, width, height, t, intensity, particles);
          break;
        case 'ENGINE_V8':
          drawEngineV8(ctx, width, height, t, intensity);
          break;
        case 'HOLOGRAM_HUD':
          drawHologramHud(ctx, width, height, t, intensity);
          break;
        default:
          drawGenericMesh(ctx, width, height, t);
      }

      frameRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(frameRef.current);
      window.removeEventListener('resize', resize);
    };
  }, [preset, speed, intensity]);

  return <canvas ref={canvasRef} className="w-full h-full" />;
}

// =========================================================================
// REAL-VIEW DRAWING DEFS
// =========================================================================

/**
 * 3D NEURAL SPHERE
 */
function drawNeuralSphere(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number, points: any[]) {
  const cx = w / 2;
  const cy = h / 2;
  const radius = 180 * intensity;

  ctx.save();
  points.forEach((p, i) => {
    // 3D Rotation Math
    const angleX = t * 0.2 + (i * 0.1);
    const angleY = t * 0.3 + (i * 0.2);
    
    let x = Math.cos(angleX) * Math.sin(angleY) * radius;
    let y = Math.sin(angleX) * Math.sin(angleY) * radius;
    let z = Math.cos(angleY) * radius;

    // Projection
    const perspective = 400 / (400 + z);
    const px = cx + x * perspective;
    const py = cy + y * perspective;
    const opacity = (z + radius) / (2 * radius);

    ctx.beginPath();
    ctx.arc(px, py, 1.5 * perspective, 0, Math.PI * 2);
    ctx.fillStyle = i % 5 === 0 ? COLORS.lime : COLORS.cyan;
    ctx.globalAlpha = opacity * 0.8;
    ctx.fill();

    // Random Synaptic Connections
    if (i % 12 === 0) {
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(px, py);
      ctx.strokeStyle = COLORS.cyan;
      ctx.lineWidth = 0.5;
      ctx.globalAlpha = opacity * 0.1;
      ctx.stroke();
    }
  });
  ctx.restore();
}

/**
 * GLOBAL TELEMETRY ORB
 */
function drawTelemetryOrb(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number) {
  const cx = w / 2;
  const cy = h / 2;
  const r = 160 * intensity;

  ctx.save();
  
  // Atmosphere Glow
  const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 1.5);
  glow.addColorStop(0, `${COLORS.cyan}22`);
  glow.addColorStop(1, 'transparent');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // Longitudinal Lines
  ctx.strokeStyle = `${COLORS.cyan}33`;
  ctx.lineWidth = 1;
  for (let i = 0; i < 8; i++) {
    ctx.beginPath();
    const curR = r * Math.sin((i / 8) * Math.PI + t);
    ctx.ellipse(cx, cy, Math.abs(curR), r, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Latitude Lines
  for (let i = 0; i < 6; i++) {
    const y = cy - r + (r * 2 * (i / 5));
    const curR = Math.sqrt(r * r - Math.pow(y - cy, 2));
    ctx.beginPath();
    ctx.ellipse(cx, y, curR, curR * 0.2, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Blinking Beacons
  for (let i = 0; i < 10; i++) {
    const ang = t + i;
    const bx = cx + Math.cos(ang) * r * 0.8;
    const by = cy + Math.sin(ang * 0.5) * r * 0.8;
    ctx.beginPath();
    ctx.arc(bx, by, 2, 0, Math.PI * 2);
    ctx.fillStyle = Math.sin(t * 5 + i) > 0 ? COLORS.lime : COLORS.cyan;
    ctx.shadowBlur = 10;
    ctx.shadowColor = ctx.fillStyle;
    ctx.fill();
  }

  ctx.restore();
}

/**
 * PLEXUS NETWORK MESH
 */
function drawNetworkMesh(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number, particles: any[]) {
  ctx.save();
  particles.forEach((p, i) => {
    p.x += p.vx;
    p.y += p.vy;

    if (p.x < 0 || p.x > w) p.vx *= -1;
    if (p.y < 0 || p.y > h) p.vy *= -1;

    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fillStyle = COLORS.cyan;
    ctx.globalAlpha = 0.5;
    ctx.fill();

    // Plexus Connections
    for (let j = i + 1; j < particles.length; j++) {
      const p2 = particles[j];
      const dx = p.x - p2.x;
      const dy = p.y - p2.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < 120 * intensity) {
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.strokeStyle = COLORS.cyan;
        ctx.lineWidth = 0.5;
        ctx.globalAlpha = 1 - (dist / (120 * intensity));
        ctx.stroke();
      }
    }
  });
  ctx.restore();
}

/**
 * V8 ENGINE CORE
 */
function drawV8Engine(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number) {
  const cx = w / 2;
  const cy = h / 2;

  ctx.save();
  // Pulsing Core
  const pulse = 1 + Math.sin(t * 4) * 0.05;
  const coreSize = 100 * intensity * pulse;

  const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreSize);
  grad.addColorStop(0, COLORS.cyan);
  grad.addColorStop(1, 'transparent');
  ctx.fillStyle = grad;
  ctx.globalAlpha = 0.2;
  ctx.beginPath();
  ctx.arc(cx, cy, coreSize * 1.5, 0, Math.PI * 2);
  ctx.fill();

  // Energy Rings
  for (let i = 0; i < 4; i++) {
    const r = (80 + i * 40) * intensity;
    ctx.beginPath();
    ctx.arc(cx, cy, r, t + i, t + i + Math.PI * 0.5);
    ctx.strokeStyle = i % 2 === 0 ? COLORS.cyan : COLORS.lime;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.stroke();
    
    // Counter rotation
    ctx.beginPath();
    ctx.arc(cx, cy, r + 5, -t * 1.5 - i, -t * 1.5 - i + Math.PI * 0.3);
    ctx.strokeStyle = i % 2 === 0 ? COLORS.lime : COLORS.cyan;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * QUANTUM ORBIT
 */
function drawQuantumOrbit(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number) {
  const cx = w / 2;
  const cy = h / 2;
  
  ctx.save();
  for (let i = 0; i < 3; i++) {
    const rx = 150 + i * 40;
    const ry = 60 + i * 20;
    const rot = (t * 0.5) + (i * Math.PI / 3);

    ctx.translate(cx, cy);
    ctx.rotate(rot);
    
    ctx.beginPath();
    ctx.ellipse(0, 0, rx * intensity, ry * intensity, i * 45, 0, Math.PI * 2);
    ctx.strokeStyle = `${COLORS.cyan}${i === 0 ? '66' : '22'}`;
    ctx.stroke();

    // Quantum Node
    const nodeT = t * (1.5 + i * 0.5);
    const nx = Math.cos(nodeT) * rx * intensity;
    const ny = Math.sin(nodeT) * ry * intensity;
    
    ctx.beginPath();
    ctx.arc(nx, ny, 3, 0, Math.PI * 2);
    ctx.fillStyle = i === 1 ? COLORS.lime : COLORS.cyan;
    ctx.shadowBlur = 15;
    ctx.shadowColor = ctx.fillStyle;
    ctx.fill();
    
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }
  ctx.restore();
}

/**
 * LIQUID BLOB
 */
function drawLiquidBlob(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number) {
  const cx = w / 2;
  const cy = h / 2;
  const baseR = 140 * intensity;

  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < Math.PI * 2; i += 0.1) {
    const offset = Math.sin(i * 3 + t * 2) * 20 + Math.cos(i * 5 - t) * 15;
    const r = baseR + offset;
    const x = cx + Math.cos(i) * r;
    const y = cy + Math.sin(i) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  
  const grad = ctx.createLinearGradient(cx - baseR, cy - baseR, cx + baseR, cy + baseR);
  grad.addColorStop(0, COLORS.navy);
  grad.addColorStop(0.5, COLORS.cyan);
  grad.addColorStop(1, COLORS.lime);
  ctx.fillStyle = grad;
  ctx.globalAlpha = 0.6;
  ctx.fill();
  ctx.strokeStyle = COLORS.white;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
}

/**
 * SPIRAL HELIX
 */
function drawHelix(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number) {
  const cx = w / 2;
  const cy = h / 2;

  ctx.save();
  for (let i = 0; i < 100; i++) {
    const angle = i * 0.2 + t * 2;
    const y = (i - 50) * 4;
    const x = Math.cos(angle) * 80 * intensity;
    const z = Math.sin(angle) * 80 * intensity;
    
    const perspective = 300 / (300 + z);
    const px = cx + x * perspective;
    const py = cy + y * perspective;
    
    ctx.beginPath();
    ctx.arc(px, py, 2 * perspective, 0, Math.PI * 2);
    ctx.fillStyle = i % 2 === 0 ? COLORS.cyan : COLORS.lime;
    ctx.globalAlpha = (z + 80) / 160;
    ctx.fill();
  }
  ctx.restore();
}

/**
 * MATRIX GRID
 */
function drawMatrixGrid(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number) {
  ctx.save();
  ctx.strokeStyle = `${COLORS.cyan}11`;
  ctx.lineWidth = 0.5;

  const gridSize = 40 * intensity;
  const offset = (t * 20) % gridSize;

  for (let x = offset; x < w; x += gridSize) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = offset; y < h; y += gridSize) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // Highlight occasional nodes
  ctx.fillStyle = COLORS.cyan;
  for (let i = 0; i < 10; i++) {
     const rx = Math.floor(Math.random() * (w / gridSize)) * gridSize + offset;
     const ry = Math.floor(Math.random() * (h / gridSize)) * gridSize + offset;
     ctx.globalAlpha = Math.random() * 0.3;
     ctx.fillRect(rx - 2, ry - 2, 4, 4);
  }
  ctx.restore();
}

/**
 * DATA RAIN
 */
function drawDataRain(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number, drops: any[]) {
  ctx.save();
  ctx.fillStyle = COLORS.cyan;
  ctx.font = '10px monospace';
  
  drops.forEach((d, i) => {
    d.y += (2 + Math.random() * 4) * intensity;
    if (d.y > h) d.y = -20;
    
    const char = Math.random() > 0.5 ? '1' : '0';
    ctx.globalAlpha = 0.4;
    ctx.fillText(char, d.x, d.y);
    
    // Trail
    const grad = ctx.createLinearGradient(d.x, d.y - 40, d.x, d.y);
    grad.addColorStop(0, 'transparent');
    grad.addColorStop(1, `${COLORS.cyan}44`);
    ctx.fillStyle = grad;
    ctx.fillRect(d.x, d.y - 40, 1, 40);
  });
  ctx.restore();
}

/**
 * GLOBAL CONNECT
 */
function drawGlobalConnect(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number) {
  const cx = w / 2;
  const cy = h / 2;
  const r = 180 * intensity;

  ctx.save();
  // Earth Outline
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.strokeStyle = `${COLORS.cyan}22`;
  ctx.stroke();

  // Arcs
  for (let i = 0; i < 5; i++) {
    const ang = t * 0.5 + i;
    ctx.beginPath();
    ctx.ellipse(cx, cy, r, r * 0.3, ang, 0, Math.PI, false);
    ctx.strokeStyle = i % 2 === 0 ? COLORS.cyan : COLORS.lime;
    ctx.globalAlpha = 0.2;
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * SYNAPTIC MESH
 */
function drawSynapticMesh(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number, points: any[]) {
  ctx.save();
  points.forEach((p, i) => {
    const flicker = Math.sin(t * 3 + i) * 0.5 + 0.5;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * (1 + flicker * 0.5), 0, Math.PI * 2);
    ctx.fillStyle = i % 10 === 0 ? COLORS.lime : COLORS.cyan;
    ctx.globalAlpha = 0.2 + flicker * 0.3;
    ctx.fill();
    
    if (flicker > 0.8 && i % 5 === 0) {
      ctx.shadowBlur = 15;
      ctx.shadowColor = COLORS.lime;
      ctx.fill();
    }
  });
  ctx.restore();
}

/**
 * TECH DOME
 */
function drawTechDome(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number) {
  const cx = w / 2;
  const cy = h / 2;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(t * 0.2);

  for (let i = 0; i < 12; i++) {
    const r = (100 + i * 15) * intensity;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 1.5, false);
    ctx.strokeStyle = i % 3 === 0 ? COLORS.lime : COLORS.cyan;
    ctx.globalAlpha = 0.1;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * CIRCUIT ORBIT
 */
function drawCircuitOrbit(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number) {
  const cx = w / 2;
  const cy = h / 2;
  ctx.save();
  for (let i = 0; i < 4; i++) {
    const r = (120 + i * 30) * intensity;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = `${COLORS.cyan}11`;
    ctx.stroke();

    const ang = t * (1 - i * 0.1);
    const x = cx + Math.cos(ang) * r;
    const y = cy + Math.sin(ang) * r;

    ctx.fillStyle = i === 1 ? COLORS.lime : COLORS.cyan;
    ctx.beginPath();
    ctx.rect(x - 4, y - 4, 8, 8);
    ctx.fill();
    
    // Connector line to core
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(x, y);
    ctx.strokeStyle = ctx.fillStyle;
    ctx.globalAlpha = 0.05;
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * HEX SHIELD
 */
function drawHexShield(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number) {
  const cx = w / 2;
  const cy = h / 2;
  const size = 20 * intensity;

  ctx.save();
  ctx.strokeStyle = `${COLORS.cyan}22`;
  for (let i = -5; i < 5; i++) {
    for (let j = -5; j < 5; j++) {
      const x = cx + i * size * 1.75;
      const y = cy + j * size * 2 + (i % 2 ? size : 0);
      
      const dist = Math.sqrt(Math.pow(x - cx, 2) + Math.pow(y - cy, 2));
      const active = Math.sin(dist * 0.01 - t * 3) > 0.8;
      
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const ang = (k * Math.PI) / 3;
        const hx = x + Math.cos(ang) * size;
        const hy = y + Math.sin(ang) * size;
        if (k === 0) ctx.moveTo(hx, hy);
        else ctx.lineTo(hx, hy);
      }
      ctx.closePath();
      ctx.globalAlpha = active ? 0.6 : 0.1;
      if (active) {
        ctx.fillStyle = COLORS.cyan;
        ctx.fill();
      }
      ctx.stroke();
    }
  }
  ctx.restore();
}

/**
 * STAR STREAKS
 */
function drawStarStreaks(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number, stars: any[]) {
  ctx.save();
  stars.forEach(s => {
    s.x += s.vx * 10 * intensity;
    if (s.x > w) s.x = -100;
    
    const grad = ctx.createLinearGradient(s.x, s.y, s.x + 100, s.y);
    grad.addColorStop(0, 'transparent');
    grad.addColorStop(1, COLORS.cyan);
    ctx.strokeStyle = grad;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(s.x, s.y);
    ctx.lineTo(s.x + 80, s.y);
    ctx.stroke();
  });
  ctx.restore();
}

/**
 * PULSE RADAR
 */
function drawPulseRadar(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number) {
  const cx = w / 2;
  const cy = h / 2;
  ctx.save();
  
  const sweep = (t * 2) % (Math.PI * 2);
  
  // Sweep
  const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, 250 * intensity);
  grad.addColorStop(0, 'transparent');
  grad.addColorStop(1, `${COLORS.cyan}22`);
  
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.arc(cx, cy, 250 * intensity, sweep, sweep + 0.5);
  ctx.fillStyle = COLORS.cyan;
  ctx.globalAlpha = 0.2;
  ctx.fill();

  // Circles
  ctx.strokeStyle = `${COLORS.cyan}33`;
  for (let i = 1; i <= 4; i++) {
    ctx.beginPath();
    ctx.arc(cx, cy, i * 60 * intensity, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * CYBER RIBBON
 */
function drawCyberRibbon(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, h / 2);
  for (let x = 0; x < w; x += 10) {
    const y = h / 2 + Math.sin(x * 0.01 + t) * 50 * intensity + Math.cos(x * 0.005 - t * 0.5) * 30;
    ctx.lineTo(x, y);
  }
  ctx.strokeStyle = COLORS.cyan;
  ctx.lineWidth = 4;
  ctx.shadowBlur = 20;
  ctx.shadowColor = COLORS.cyan;
  ctx.stroke();
  
  // Ribbon 2
  ctx.beginPath();
  ctx.moveTo(0, h / 2);
  for (let x = 0; x < w; x += 10) {
    const y = h / 2 + Math.cos(x * 0.012 + t * 0.8) * 40 * intensity;
    ctx.lineTo(x, y);
  }
  ctx.strokeStyle = COLORS.lime;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

/**
 * PIXEL STREAM
 */
function drawPixelStream(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number, pixels: any[]) {
  ctx.save();
  pixels.forEach((p, i) => {
    p.y -= (1 + Math.random()) * speed * 2;
    if (p.y < -10) {
      p.y = h + 10;
      p.x = Math.random() * w;
    }
    
    ctx.fillStyle = i % 8 === 0 ? COLORS.lime : COLORS.cyan;
    ctx.globalAlpha = 0.3;
    ctx.fillRect(p.x, p.y, 4, 4);
    
    if (i % 20 === 0) {
      ctx.shadowBlur = 10;
      ctx.shadowColor = ctx.fillStyle;
      ctx.fillRect(p.x, p.y, 6, 6);
    }
  });
  ctx.restore();
}

/**
 * ENGINE V8 PULSE
 */
function drawEngineV8(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number) {
  const cx = w / 2;
  const cy = h / 2;
  ctx.save();
  
  // Central Core
  const pulse = Math.sin(t * 8) * 0.1 + 1;
  ctx.beginPath();
  ctx.arc(cx, cy, 60 * intensity * pulse, 0, Math.PI * 2);
  ctx.fillStyle = COLORS.cyan;
  ctx.globalAlpha = 0.2;
  ctx.fill();
  
  // Pistons/Cylinders
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2 + t;
    const r = (100 + Math.sin(t * 10 + i) * 20) * intensity;
    const x = cx + Math.cos(ang) * r;
    const y = cy + Math.sin(ang) * r;
    
    ctx.beginPath();
    ctx.rect(x - 10, y - 10, 20, 20);
    ctx.strokeStyle = COLORS.lime;
    ctx.lineWidth = 2;
    ctx.stroke();
    
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(x, y);
    ctx.strokeStyle = `${COLORS.cyan}22`;
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * HOLOGRAM HUD
 */
function drawHologramHud(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number) {
  const cx = w / 2;
  const cy = h / 2;
  ctx.save();
  ctx.strokeStyle = COLORS.cyan;
  ctx.fillStyle = COLORS.cyan;
  ctx.font = '8px monospace';
  ctx.globalAlpha = 0.4;

  // Bracket Corners
  const sz = 200 * intensity;
  const bracket = 20;
  
  // TL
  ctx.beginPath(); ctx.moveTo(cx - sz, cy - sz + bracket); ctx.lineTo(cx - sz, cy - sz); ctx.lineTo(cx - sz + bracket, cy - sz); ctx.stroke();
  // TR
  ctx.beginPath(); ctx.moveTo(cx + sz, cy - sz + bracket); ctx.lineTo(cx + sz, cy - sz); ctx.lineTo(cx + sz - bracket, cy - sz); ctx.stroke();
  // BL
  ctx.beginPath(); ctx.moveTo(cx - sz, cy + sz - bracket); ctx.lineTo(cx - sz, cy + sz); ctx.lineTo(cx - sz + bracket, cy + sz); ctx.stroke();
  // BR
  ctx.beginPath(); ctx.moveTo(cx + sz, cy + sz - bracket); ctx.lineTo(cx + sz, cy + sz); ctx.lineTo(cx + sz - bracket, cy + sz); ctx.stroke();

  // Scanning Line
  const scanY = cy - sz + ((t * 100) % (sz * 2));
  ctx.beginPath();
  ctx.moveTo(cx - sz, scanY);
  ctx.lineTo(cx + sz, scanY);
  ctx.strokeStyle = `${COLORS.lime}44`;
  ctx.stroke();

  ctx.fillText('SYSTEM_SYNC: ACTIVE', cx - sz + 10, cy - sz + 15);
  ctx.fillText('V8_KERNEL_STABLE', cx - sz + 10, cy - sz + 25);
  ctx.restore();
}

/**
 * GENERIC FALLBACK MESH
 */
function drawGenericMesh(ctx: CanvasRenderingContext2D, w: number, h: number, t: number) {
  ctx.save();
  ctx.globalAlpha = 0.1;
  ctx.strokeStyle = COLORS.cyan;
  ctx.beginPath();
  ctx.arc(w / 2, h / 2, 100 + Math.sin(t) * 20, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

