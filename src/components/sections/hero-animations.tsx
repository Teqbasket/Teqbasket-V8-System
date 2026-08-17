'use client';

import React, { useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { BrandVisual } from './brand-visual';
import type { HeroAnimationPreset } from '@/types/domain';

/**
 * APN HIGH-FIDELITY CANVAS ENGINE v8.0
 * 
 * Orchestrates real-time technical visual nodes using hardware-accelerated 2D/3D projections.
 * Optimized for "Real View" aesthetics with high-density particle meshes.
 * 
 * Brand Triad: Navy (#082A52), Cyan (#0DAFBE), Lime (#8BBF3F)
 */

interface HeroAnimationProps {
  preset: HeroAnimationPreset;
  speed?: number;
  intensity?: number;
  className?: string;
}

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

    const ctx = canvas.getContext('2d', { alpha: true });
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
          z: (Math.random() - 0.5) * 400,
          vx: (Math.random() - 0.5) * 1.5 * speed,
          vy: (Math.random() - 0.5) * 1.5 * speed,
          vz: (Math.random() - 0.5) * 1.5 * speed,
          size: Math.random() * 2 + 1,
          baseSize: Math.random() * 2 + 1,
          life: Math.random(),
          opacity: Math.random() * 0.5 + 0.2,
          angle: Math.random() * Math.PI * 2,
          radius: Math.random() * 150 + 50,
          color: Math.random() > 0.1 ? COLORS.cyan : COLORS.lime
        });
      }
    };

    // Preset-specific counts
    const densityMap: Record<string, number> = {
      'NEURAL_DATA_SPHERE': 400,
      'GLOBAL_TELEMETRY_ORB': 150,
      'DIGITAL_NETWORK_MESH': 120,
      'PARTICLE_STORM': 500,
      'COSMIC_DUST': 800,
      'DATA_RAIN': 150,
      'MATRIX_GRID': 0, // Procedural grid
      'STAR_STREAKS': 80,
    };

    initParticles(densityMap[preset] ?? 100);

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
        case 'SONAR_SCAN':
          drawSonarScan(ctx, width, height, t, intensity);
          break;
        case 'PARTICLE_STORM':
          drawParticleStorm(ctx, width, height, t, intensity, particles);
          break;
        case 'COSMIC_DUST':
          drawCosmicDust(ctx, width, height, t, intensity, particles);
          break;
        case 'FIBER_OPTIC':
          drawFiberOptic(ctx, width, height, t, intensity);
          break;
        case 'CIRCUIT_PATH':
          drawCircuitPath(ctx, width, height, t, intensity);
          break;
        case 'APN_ORBIT_RINGS':
          drawOrbitRings(ctx, width, height, t, intensity);
          break;
        case 'FLOATING_TECH_PARTICLES':
          drawFloatingParticles(ctx, width, height, t, intensity, particles);
          break;
        case 'NEON_ENERGY_WAVES':
          drawEnergyWaves(ctx, width, height, t, intensity);
          break;
        case 'GLASS_ORB':
          drawGlassOrb(ctx, width, height, t, intensity);
          break;
        case 'LIGHT_TRAILS':
          drawLightTrails(ctx, width, height, t, intensity);
          break;
        case 'ROTATING_HALO':
          drawRotatingHalo(ctx, width, height, t, intensity);
          break;
        case 'DIGITAL_CUBE_FLOW':
          drawCubeFlow(ctx, width, height, t, intensity, particles);
          break;
        case 'AI_PULSE_CORE':
          drawPulseCore(ctx, width, height, t, intensity);
          break;
        case 'NETWORK_NODE_ORBIT':
          drawNetworkOrbit(ctx, width, height, t, intensity);
          break;
        case 'ENERGY_RING_STACK':
          drawRingStack(ctx, width, height, t, intensity);
          break;
        case 'DIGITAL_SENTINEL':
          drawDigitalSentinel(ctx, width, height, t, intensity);
          break;
        default:
          drawGenericFallback(ctx, width, height, t);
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

function drawNeuralSphere(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number, points: any[]) {
  const cx = w / 2;
  const cy = h / 2;
  const radius = 200 * intensity;

  ctx.save();
  points.forEach((p, i) => {
    // 3D Rotation with depth
    const angleX = t * 0.15 + (i * 0.1);
    const angleY = t * 0.25 + (i * 0.2);
    
    const x = Math.cos(angleX) * Math.sin(angleY) * radius;
    const y = Math.sin(angleX) * Math.sin(angleY) * radius;
    const z = Math.cos(angleY) * radius;

    const perspective = 500 / (500 + z);
    const px = cx + x * perspective;
    const py = cy + y * perspective;
    const opacity = (z + radius) / (2 * radius);

    ctx.beginPath();
    ctx.arc(px, py, 2 * perspective, 0, Math.PI * 2);
    ctx.fillStyle = i % 15 === 0 ? COLORS.lime : COLORS.cyan;
    ctx.globalAlpha = opacity * 0.8;
    ctx.fill();

    if (i % 25 === 0) {
      ctx.shadowBlur = 15;
      ctx.shadowColor = ctx.fillStyle as string;
      ctx.fill();
    }
    
    // Web connections
    if (i < 50) {
       const p2 = points[(i + 1) % points.length];
       ctx.beginPath();
       ctx.moveTo(px, py);
       ctx.lineTo(cx, cy);
       ctx.strokeStyle = COLORS.cyan;
       ctx.lineWidth = 0.5 * perspective;
       ctx.globalAlpha = opacity * 0.1;
       ctx.stroke();
    }
  });
  ctx.restore();
}

function drawTelemetryOrb(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number) {
  const cx = w / 2;
  const cy = h / 2;
  const r = 180 * intensity;

  ctx.save();
  // Glow background
  const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 1.8);
  glow.addColorStop(0, `${COLORS.cyan}11`);
  glow.addColorStop(1, 'transparent');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = `${COLORS.cyan}44`;
  ctx.lineWidth = 1;

  // Longitudinal arcs
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI + t * 0.2;
    const curR = r * Math.sin(angle);
    ctx.beginPath();
    ctx.ellipse(cx, cy, Math.abs(curR), r, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Latitudinal ellipses
  for (let i = 1; i < 6; i++) {
    const y = cy - r + (r * 2 * (i / 6));
    const curR = Math.sqrt(Math.max(0, r * r - Math.pow(y - cy, 2)));
    ctx.beginPath();
    ctx.ellipse(cx, y, curR, curR * 0.2, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Beacons
  for (let i = 0; i < 12; i++) {
    const ang = t * 0.8 + i;
    const bx = cx + Math.cos(ang) * r * 0.9;
    const by = cy + Math.sin(ang * 0.4) * r * 0.9;
    ctx.beginPath();
    ctx.arc(bx, by, 3, 0, Math.PI * 2);
    ctx.fillStyle = Math.sin(t * 4 + i) > 0 ? COLORS.lime : COLORS.cyan;
    ctx.shadowBlur = 10;
    ctx.shadowColor = ctx.fillStyle as string;
    ctx.fill();
  }
  ctx.restore();
}

function drawNetworkMesh(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number, points: any[]) {
  ctx.save();
  points.forEach((p, i) => {
    p.x += p.vx * intensity;
    p.y += p.vy * intensity;

    if (p.x < 0 || p.x > w) p.vx *= -1;
    if (p.y < 0 || p.y > h) p.vy *= -1;

    ctx.beginPath();
    ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
    ctx.fillStyle = COLORS.cyan;
    ctx.globalAlpha = 0.6;
    ctx.fill();

    for (let j = i + 1; j < points.length; j++) {
      const p2 = points[j];
      const dx = p.x - p2.x;
      const dy = p.y - p2.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < 150 * intensity) {
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.strokeStyle = COLORS.cyan;
        ctx.lineWidth = 0.8;
        ctx.globalAlpha = (1 - dist / (150 * intensity)) * 0.4;
        ctx.stroke();
      }
    }
  });
  ctx.restore();
}

function drawV8Engine(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number) {
  const cx = w / 2;
  const cy = h / 2;
  ctx.save();
  
  // Pulse factor
  const p = 1 + Math.sin(t * 6) * 0.05;
  const r = 120 * intensity * p;

  // Inner Core
  const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
  grad.addColorStop(0, COLORS.cyan);
  grad.addColorStop(1, 'transparent');
  ctx.fillStyle = grad;
  ctx.globalAlpha = 0.2;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 2, 0, Math.PI * 2);
  ctx.fill();

  // Mechanical Rings
  for (let i = 0; i < 6; i++) {
    const curR = (80 + i * 25) * intensity;
    ctx.lineWidth = 2;
    ctx.strokeStyle = i % 2 === 0 ? COLORS.cyan : COLORS.lime;
    ctx.beginPath();
    ctx.arc(cx, cy, curR, t * (i % 2 ? 1 : -1) + i, t * (i % 2 ? 1 : -1) + i + Math.PI * 0.7);
    ctx.stroke();
    
    // Inner small detail nodes
    const nodeAngle = -t * 2 + i;
    const nx = cx + Math.cos(nodeAngle) * curR;
    const ny = cy + Math.sin(nodeAngle) * curR;
    ctx.fillStyle = COLORS.white;
    ctx.globalAlpha = 0.8;
    ctx.fillRect(nx - 2, ny - 2, 4, 4);
  }
  ctx.restore();
}

function drawQuantumOrbit(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number) {
  const cx = w / 2;
  const cy = h / 2;
  ctx.save();
  for (let i = 0; i < 4; i++) {
    const rx = (160 + i * 40) * intensity;
    const ry = (70 + i * 20) * intensity;
    const rot = t * 0.4 + (i * Math.PI / 4);

    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, i * 45 * (Math.PI / 180), 0, Math.PI * 2);
    ctx.strokeStyle = `${COLORS.cyan}${i === 0 ? '88' : '22'}`;
    ctx.stroke();

    // The Quantum Node
    const nodeT = t * (2 + i * 0.3);
    const nx = Math.cos(nodeT) * rx;
    const ny = Math.sin(nodeT) * ry;
    ctx.beginPath();
    ctx.arc(nx, ny, 4, 0, Math.PI * 2);
    ctx.fillStyle = i === 1 ? COLORS.lime : COLORS.cyan;
    ctx.shadowBlur = 20;
    ctx.shadowColor = ctx.fillStyle as string;
    ctx.fill();
    
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }
  ctx.restore();
}

function drawMatrixGrid(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number) {
  ctx.save();
  ctx.strokeStyle = `${COLORS.cyan}22`;
  ctx.lineWidth = 1;
  const step = 60 * intensity;
  const offset = (t * 40) % step;

  // Vertical Perspective Lines
  for (let x = -width; x < width * 2; x += step) {
    ctx.beginPath();
    ctx.moveTo(x + offset, 0);
    ctx.lineTo(w / 2 + (x - w / 2) * 4, h);
    ctx.stroke();
  }
  
  // Horizontal Flow
  for (let y = offset; y < h; y += step * 0.5) {
    ctx.globalAlpha = (y / h) * 0.2;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // Floating Data Nodes
  for (let i = 0; i < 15; i++) {
    const rx = Math.random() * w;
    const ry = (Math.random() * h + t * 100) % h;
    ctx.fillStyle = COLORS.cyan;
    ctx.globalAlpha = 0.3;
    ctx.fillRect(rx, ry, 3, 3);
  }
  ctx.restore();
}

function drawDataRain(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number, drops: any[]) {
  ctx.save();
  ctx.fillStyle = COLORS.cyan;
  ctx.font = 'bold 12px monospace';
  
  drops.forEach((d) => {
    d.y += (3 + Math.random() * 5) * intensity;
    if (d.y > h) d.y = -50;
    
    const char = Math.random() > 0.5 ? '1' : '0';
    ctx.globalAlpha = 0.5;
    ctx.fillText(char, d.x, d.y);
    
    // Trail effect
    const grad = ctx.createLinearGradient(d.x, d.y - 60, d.x, d.y);
    grad.addColorStop(0, 'transparent');
    grad.addColorStop(1, `${COLORS.cyan}33`);
    ctx.fillStyle = grad;
    ctx.fillRect(d.x, d.y - 60, 2, 60);
  });
  ctx.restore();
}

function drawHexShield(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number) {
  const cx = w / 2;
  const cy = h / 2;
  const size = 35 * intensity;

  ctx.save();
  ctx.strokeStyle = `${COLORS.cyan}22`;
  for (let i = -6; i < 6; i++) {
    for (let j = -6; j < 6; j++) {
      const x = cx + i * size * 1.75;
      const y = cy + j * size * 2 + (i % 2 ? size : 0);
      
      const dist = Math.sqrt(Math.pow(x - cx, 2) + Math.pow(y - cy, 2));
      const pulse = Math.sin(dist * 0.01 - t * 4);
      
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const ang = (k * Math.PI) / 3;
        ctx.lineTo(x + Math.cos(ang) * size, y + Math.sin(ang) * size);
      }
      ctx.closePath();
      
      if (pulse > 0.8) {
        ctx.fillStyle = `${COLORS.cyan}33`;
        ctx.fill();
        ctx.strokeStyle = `${COLORS.cyan}aa`;
      } else {
        ctx.strokeStyle = `${COLORS.cyan}11`;
      }
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawStarStreaks(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number, stars: any[]) {
  ctx.save();
  stars.forEach(s => {
    s.x += s.vx * 15 * intensity;
    if (s.x > w + 100) s.x = -200;
    
    const grad = ctx.createLinearGradient(s.x, s.y, s.x + 150, s.y);
    grad.addColorStop(0, 'transparent');
    grad.addColorStop(1, COLORS.cyan);
    
    ctx.strokeStyle = grad;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(s.x, s.y);
    ctx.lineTo(s.x + 120, s.y);
    ctx.stroke();
    
    // Leading sparkle
    ctx.fillStyle = COLORS.white;
    ctx.beginPath();
    ctx.arc(s.x + 120, s.y, 2, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

function drawPulseRadar(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number) {
  const cx = w / 2;
  const cy = h / 2;
  ctx.save();
  
  const sweep = (t * 2.5) % (Math.PI * 2);
  const r = 280 * intensity;

  // Radar Circles
  ctx.strokeStyle = `${COLORS.cyan}22`;
  for (let i = 1; i <= 4; i++) {
    ctx.beginPath();
    ctx.arc(cx, cy, (r / 4) * i, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Sweep Cone
  const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
  grad.addColorStop(0, 'transparent');
  grad.addColorStop(1, `${COLORS.cyan}33`);
  
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.arc(cx, cy, r, sweep, sweep + 0.6);
  ctx.fillStyle = grad;
  ctx.fill();

  // Targets
  for (let i = 0; i < 5; i++) {
    const ang = i * 2 + 1;
    const tx = cx + Math.cos(ang) * r * 0.6;
    const ty = cy + Math.sin(ang) * r * 0.6;
    const distToSweep = Math.abs(ang - sweep % (Math.PI * 2));
    
    if (distToSweep < 0.5) {
      ctx.fillStyle = COLORS.lime;
      ctx.shadowBlur = 15;
      ctx.shadowColor = COLORS.lime;
      ctx.beginPath();
      ctx.arc(tx, ty, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawCyberRibbon(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number) {
  ctx.save();
  const points = 40;
  const step = w / points;

  // Layered Ribbon Effect
  for (let l = 0; l < 3; l++) {
    ctx.beginPath();
    ctx.moveTo(0, h / 2);
    for (let i = 0; i <= points; i++) {
      const x = i * step;
      const wave = Math.sin(x * 0.005 + t + l) * 60 * intensity;
      const noise = Math.cos(x * 0.01 - t * 0.5) * 20;
      ctx.lineTo(x, h / 2 + wave + noise);
    }
    
    ctx.strokeStyle = l === 0 ? COLORS.cyan : l === 1 ? COLORS.lime : COLORS.navy;
    ctx.lineWidth = 10 - l * 3;
    ctx.globalAlpha = 0.4;
    ctx.stroke();
  }
  ctx.restore();
}

function drawPixelStream(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number, pixels: any[]) {
  ctx.save();
  pixels.forEach((p, i) => {
    p.y -= (2 + Math.random() * 3) * intensity;
    if (p.y < -20) {
      p.y = h + 20;
      p.x = Math.random() * w;
    }
    
    ctx.fillStyle = i % 12 === 0 ? COLORS.lime : COLORS.cyan;
    ctx.globalAlpha = p.opacity;
    const sz = p.baseSize * (1 + Math.sin(t + i) * 0.5);
    ctx.fillRect(p.x, p.y, sz, sz);
    
    if (i % 30 === 0) {
      ctx.shadowBlur = 10;
      ctx.shadowColor = ctx.fillStyle as string;
      ctx.fillRect(p.x - 2, p.y - 2, sz + 4, sz + 4);
    }
  });
  ctx.restore();
}

function drawEngineV8(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number) {
  const cx = w / 2;
  const cy = h / 2;
  ctx.save();
  
  const pulse = Math.sin(t * 10) * 0.1 + 1;
  
  // Pistons logic
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2 + t * 0.5;
    const pistonDist = (110 + Math.sin(t * 12 + i) * 25) * intensity;
    const x = cx + Math.cos(angle) * pistonDist;
    const y = cy + Math.sin(angle) * pistonDist;
    
    // Piston
    ctx.fillStyle = COLORS.cyan;
    ctx.beginPath();
    ctx.roundRect(x - 15, y - 15, 30, 30, 8);
    ctx.fill();
    
    // Connection rod
    ctx.strokeStyle = `${COLORS.cyan}33`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(x, y);
    ctx.stroke();
  }
  
  // Core mesh
  ctx.beginPath();
  ctx.arc(cx, cy, 60 * intensity * pulse, 0, Math.PI * 2);
  ctx.fillStyle = COLORS.lime;
  ctx.globalAlpha = 0.3;
  ctx.fill();
  ctx.restore();
}

function drawHologramHud(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number) {
  const cx = w / 2;
  const cy = h / 2;
  const size = 220 * intensity;
  
  ctx.save();
  ctx.strokeStyle = COLORS.cyan;
  ctx.lineWidth = 1;
  ctx.globalAlpha = 0.5;

  // Brackets
  const b = 30;
  ctx.beginPath();
  ctx.moveTo(cx - size, cy - size + b); ctx.lineTo(cx - size, cy - size); ctx.lineTo(cx - size + b, cy - size);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx + size, cy - size + b); ctx.lineTo(cx + size, cy - size); ctx.lineTo(cx + size - b, cy - size);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - size, cy + size - b); ctx.lineTo(cx - size, cy + size); ctx.lineTo(cx - size + b, cy + size);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx + size, cy + size - b); ctx.lineTo(cx + size, cy + size); ctx.lineTo(cx + size - b, cy + size);
  ctx.stroke();

  // Scanning bar
  const sy = cy - size + ((t * 150) % (size * 2));
  const scanGrad = ctx.createLinearGradient(cx - size, sy, cx + size, sy);
  scanGrad.addColorStop(0, 'transparent');
  scanGrad.addColorStop(0.5, COLORS.lime);
  scanGrad.addColorStop(1, 'transparent');
  ctx.strokeStyle = scanGrad;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - size, sy); ctx.lineTo(cx + size, sy);
  ctx.stroke();

  // HUD Text Simulation
  ctx.fillStyle = COLORS.cyan;
  ctx.font = '9px monospace';
  ctx.fillText('SYSTEM_STABILIZED: TRUE', cx - size + 10, cy - size + 20);
  ctx.fillText('KERNEL_V8: ACTIVE', cx - size + 10, cy - size + 35);
  ctx.fillText('LATENCY: 42MS', cx + size - 80, cy + size - 15);
  ctx.restore();
}

function drawSonarScan(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number) {
  const cx = w / 2;
  const cy = h / 2;
  ctx.save();
  for (let i = 0; i < 5; i++) {
    const pulseT = (t + i * 0.8) % 4;
    const r = pulseT * 100 * intensity;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = COLORS.cyan;
    ctx.globalAlpha = Math.max(0, 1 - pulseT / 4) * 0.4;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();
}

function drawParticleStorm(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number, points: any[]) {
  ctx.save();
  points.forEach((p) => {
    // Turbulent motion
    p.vx += Math.sin(p.y * 0.01 + t) * 0.1;
    p.vy += Math.cos(p.x * 0.01 + t) * 0.1;
    p.x += p.vx * intensity;
    p.y += p.vy * intensity;

    if (p.x < -50) p.x = w + 50;
    if (p.x > w + 50) p.x = -50;
    if (p.y < -50) p.y = h + 50;
    if (p.y > h + 50) p.y = -50;

    ctx.fillStyle = p.color;
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

function drawCosmicDust(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number, points: any[]) {
  ctx.save();
  points.forEach(p => {
    p.x += p.vx * 0.5 * intensity;
    p.y += p.vy * 0.5 * intensity;
    if (p.x < 0) p.x = w;
    if (p.x > w) p.x = 0;
    if (p.y < 0) p.y = h;
    if (p.y > h) p.y = 0;
    
    ctx.fillStyle = COLORS.white;
    ctx.globalAlpha = Math.sin(t + p.x) * 0.2 + 0.3;
    ctx.fillRect(p.x, p.y, 1, 1);
  });
  ctx.restore();
}

function drawFiberOptic(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number) {
  const cx = w / 2;
  const cy = h / 2;
  ctx.save();
  for (let i = 0; i < 15; i++) {
    const angle = (i / 15) * Math.PI * 2 + t * 0.1;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    const cp1x = cx + Math.cos(angle) * 150 * intensity;
    const cp1y = cy + Math.sin(angle * 2) * 150 * intensity;
    const tx = cx + Math.cos(angle + t * 0.5) * 300;
    const ty = cy + Math.sin(angle + t * 0.5) * 300;
    ctx.quadraticCurveTo(cp1x, cp1y, tx, ty);
    
    ctx.strokeStyle = i % 2 ? COLORS.cyan : COLORS.lime;
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.2;
    ctx.stroke();
    
    // Light pulse
    const pulsePos = (t * 0.5 + i * 0.1) % 1;
    const px = cx + (tx - cx) * pulsePos;
    const py = cy + (ty - cy) * pulsePos;
    ctx.fillStyle = ctx.strokeStyle;
    ctx.globalAlpha = 0.8;
    ctx.beginPath();
    ctx.arc(px, py, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawCircuitPath(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number) {
  ctx.save();
  ctx.strokeStyle = `${COLORS.cyan}22`;
  const size = 50 * intensity;
  for (let x = 0; x < w; x += size) {
    for (let y = 0; y < h; y += size) {
      if (Math.random() > 0.8) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + size, y);
        ctx.lineTo(x + size, y + size);
        ctx.stroke();
        
        // Pulse
        if (Math.sin(t * 2 + x) > 0.9) {
           ctx.fillStyle = COLORS.lime;
           ctx.fillRect(x + size - 2, y + size - 2, 4, 4);
        }
      }
    }
  }
  ctx.restore();
}

function drawOrbitRings(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number) {
  const cx = w / 2;
  const cy = h / 2;
  ctx.save();
  for (let i = 0; i < 5; i++) {
     const r = (100 + i * 40) * intensity;
     ctx.beginPath();
     ctx.arc(cx, cy, r, 0, Math.PI * 2);
     ctx.strokeStyle = `${COLORS.cyan}22`;
     ctx.stroke();

     const ang = t * (1 - i * 0.15);
     const nx = cx + Math.cos(ang) * r;
     const ny = cy + Math.sin(ang) * r;
     ctx.fillStyle = i % 2 ? COLORS.lime : COLORS.cyan;
     ctx.beginPath();
     ctx.arc(nx, ny, 4, 0, Math.PI * 2);
     ctx.fill();
     ctx.shadowBlur = 15;
     ctx.shadowColor = ctx.fillStyle as string;
     ctx.fill();
  }
  ctx.restore();
}

function drawFloatingParticles(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number, points: any[]) {
  ctx.save();
  points.forEach(p => {
    p.y -= 1 * intensity;
    if (p.y < -20) p.y = h + 20;
    p.x += Math.sin(t + p.y * 0.01) * 0.5;
    
    ctx.fillStyle = p.color;
    ctx.globalAlpha = p.opacity;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

function drawEnergyWaves(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number) {
  ctx.save();
  for (let j = 0; j < 3; j++) {
    ctx.beginPath();
    ctx.moveTo(0, h / 2);
    for (let i = 0; i < w; i += 10) {
      const y = h / 2 + Math.sin(i * 0.005 + t + j) * 80 * intensity;
      ctx.lineTo(i, y);
    }
    ctx.strokeStyle = j === 0 ? COLORS.cyan : COLORS.lime;
    ctx.lineWidth = 4;
    ctx.globalAlpha = 0.3;
    ctx.stroke();
  }
  ctx.restore();
}

function drawGlassOrb(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number) {
  const cx = w / 2;
  const cy = h / 2;
  const r = 200 * intensity;
  ctx.save();
  
  const grad = ctx.createRadialGradient(cx - r/3, cy - r/3, 0, cx, cy, r);
  grad.addColorStop(0, `${COLORS.white}44`);
  grad.addColorStop(0.5, `${COLORS.cyan}22`);
  grad.addColorStop(1, `${COLORS.navy}aa`);
  
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  
  ctx.strokeStyle = `${COLORS.white}44`;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

function drawLightTrails(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number) {
  ctx.save();
  for (let i = 0; i < 8; i++) {
    const x = (t * 200 + i * 200) % (w + 400) - 200;
    const y = h/2 + Math.sin(t + i) * 100;
    const grad = ctx.createLinearGradient(x - 200, y, x, y);
    grad.addColorStop(0, 'transparent');
    grad.addColorStop(1, i % 2 ? COLORS.cyan : COLORS.lime);
    ctx.strokeStyle = grad;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x - 200, y);
    ctx.lineTo(x, y);
    ctx.stroke();
  }
  ctx.restore();
}

function drawRotatingHalo(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number) {
  const cx = w / 2;
  const cy = h / 2;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(t * 0.2);
  for (let i = 0; i < 3; i++) {
    const r = (150 + i * 30) * intensity;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 1.5);
    ctx.strokeStyle = i % 2 ? COLORS.lime : COLORS.cyan;
    ctx.lineWidth = 3;
    ctx.globalAlpha = 0.4;
    ctx.stroke();
  }
  ctx.restore();
}

function drawCubeFlow(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number, points: any[]) {
  ctx.save();
  points.forEach((p, i) => {
    p.y -= 1.5 * intensity;
    if (p.y < -30) p.y = h + 30;
    ctx.fillStyle = p.color;
    ctx.globalAlpha = 0.4;
    ctx.fillRect(p.x, p.y, 10 * intensity, 10 * intensity);
    ctx.strokeStyle = COLORS.white;
    ctx.strokeRect(p.x, p.y, 10 * intensity, 10 * intensity);
  });
  ctx.restore();
}

function drawPulseCore(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number) {
  const cx = w / 2;
  const cy = h / 2;
  ctx.save();
  const pulse = Math.sin(t * 4) * 0.1 + 1;
  const r = 100 * intensity * pulse;
  const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
  grad.addColorStop(0, COLORS.cyan);
  grad.addColorStop(1, 'transparent');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawNetworkOrbit(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number) {
  const cx = w / 2;
  const cy = h / 2;
  ctx.save();
  for (let i = 0; i < 3; i++) {
    const r = (120 + i * 60) * intensity;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = `${COLORS.cyan}22`;
    ctx.stroke();
    
    for (let j = 0; j < 4; j++) {
       const ang = t * (0.5 + i * 0.2) + (j * Math.PI / 2);
       const nx = cx + Math.cos(ang) * r;
       const ny = cy + Math.sin(ang) * r;
       ctx.fillStyle = i % 2 ? COLORS.lime : COLORS.cyan;
       ctx.beginPath();
       ctx.arc(nx, ny, 5, 0, Math.PI * 2);
       ctx.fill();
    }
  }
  ctx.restore();
}

function drawRingStack(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number) {
  const cx = w / 2;
  const cy = h / 2;
  ctx.save();
  for (let i = 0; i < 8; i++) {
    const y = cy - 100 + i * 25 + Math.sin(t + i) * 10;
    const r = (100 - Math.abs(i - 4) * 10) * intensity;
    ctx.beginPath();
    ctx.ellipse(cx, y, r, r * 0.3, 0, 0, Math.PI * 2);
    ctx.strokeStyle = i % 2 ? COLORS.lime : COLORS.cyan;
    ctx.globalAlpha = 0.4;
    ctx.stroke();
  }
  ctx.restore();
}

function drawDigitalSentinel(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number) {
  const cx = w / 2;
  const cy = h / 2;
  ctx.save();
  for (let i = 0; i < 12; i++) {
     const ang = (i / 12) * Math.PI * 2 + t * 0.3;
     const r = (150 + Math.sin(t * 2 + i) * 30) * intensity;
     const x = cx + Math.cos(ang) * r;
     const y = cy + Math.sin(ang) * r;
     ctx.fillStyle = COLORS.cyan;
     ctx.fillRect(x - 5, y - 5, 10, 10);
     ctx.beginPath();
     ctx.moveTo(cx, cy);
     ctx.lineTo(x, y);
     ctx.strokeStyle = `${COLORS.cyan}11`;
     ctx.stroke();
  }
  ctx.restore();
}

function drawGenericFallback(ctx: CanvasRenderingContext2D, w: number, h: number, t: number) {
  ctx.save();
  ctx.fillStyle = COLORS.cyan;
  ctx.globalAlpha = 0.1;
  ctx.beginPath();
  ctx.arc(w / 2, h / 2, 100 + Math.sin(t) * 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
