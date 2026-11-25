'use client';

import React, { useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { BrandVisual } from './brand-visual';
import type { HeroAnimationPreset } from '@/types/domain';

/**
 * APN HIGH-FIDELITY CANVAS ENGINE v8.9 - ITEM FOCUS RECALIBRATION
 * 
 * Recalibrated to implement the "Item-Only" visual mesh.
 * Removed all internal background fills and atmospheric glows from individual drawing nodes.
 * Refined the Global Telemetry Orb to strictly match high-fidelity technical references.
 * FIXED: Missing drawLiquidBlob function resolution.
 */

interface HeroAnimationProps {
  preset: HeroAnimationPreset;
  speed?: number;
  intensity?: number;
  className?: string;
  customCode?: string;
}

const COLORS = {
  navy: '#082a52',
  cyan: '#0dafbe',
  lime: '#8bbf3f',
  white: '#ffffff',
  accent: '#1e3a8a'
};

export function HeroAnimation({ preset, speed = 1, intensity = 1, className, customCode }: HeroAnimationProps) {
  if (preset === 'BRAND_VISUAL') return <div className={className}><BrandVisual /></div>;

  return (
    <div className={cn("relative w-full h-full flex items-center justify-center overflow-visible", className)}>
      <AnimatePresence mode="wait">
        <motion.div
          key={preset}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.1 }}
          transition={{ duration: 0.8, ease: "circOut" }}
          className="w-full h-full"
        >
          <TechnicalCanvasEngine preset={preset} speed={speed} intensity={intensity} customCode={customCode} />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

// =========================================================================
// THE CORE CANVAS ENGINE
// =========================================================================

function TechnicalCanvasEngine({ preset, speed, intensity, customCode }: { preset: string, speed: number, intensity: number, customCode?: string }) {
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

    const densityMap: Record<string, number> = {
      'NEURAL_DATA_SPHERE': 400,
      'GLOBAL_TELEMETRY_ORB': 150,
      'DIGITAL_NETWORK_MESH': 120,
      'PARTICLE_STORM': 500,
      'COSMIC_DUST': 800,
      'DATA_RAIN': 150,
      'STAR_STREAKS': 80,
      'CUSTOM_CANVAS': 100
    };

    initParticles(densityMap[preset] ?? 100);

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      const elapsed = (Date.now() - startTime.current) / 1000;
      const t = elapsed * speed;

      switch (preset) {
        case 'CUSTOM_CANVAS':
          drawCustomCanvas(ctx, width, height, t, intensity, customCode || '');
          break;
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
  }, [preset, speed, intensity, customCode]);

  return <canvas ref={canvasRef} className="w-full h-full" />;
}

// =========================================================================
// CUSTOM CODE DRAWER
// =========================================================================

function drawCustomCanvas(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number, code: string) {
  try {
    if (!code) {
      ctx.fillStyle = COLORS.cyan;
      ctx.font = '10px monospace';
      ctx.fillText('Awaiting Custom Payload...', 20, 30);
      return;
    }
    const drawFn = new Function('ctx', 'w', 'h', 't', 'intensity', 'COLORS', code);
    drawFn(ctx, w, h, t, intensity, COLORS);
  } catch (e: any) {
    ctx.fillStyle = '#ff0000';
    ctx.font = '9px monospace';
    ctx.fillText(`EXECUTION_ERROR: ${e.message}`, 10, 20);
  }
}

// =========================================================================
// REAL-VIEW DRAWING DEFS - REFINED FOR FIDELITY & ITEM-FOCUS
// =========================================================================

function drawNeuralSphere(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number, points: any[]) {
  const cx = w / 2;
  const cy = h / 2;
  const radius = 220 * intensity;
  ctx.save();
  points.forEach((p, i) => {
    const angleX = t * 0.15 + (i * 0.1);
    const angleY = t * 0.25 + (i * 0.2);
    const x = Math.cos(angleX) * Math.sin(angleY) * radius;
    const y = Math.sin(angleX) * Math.sin(angleY) * radius;
    const z = Math.cos(angleY) * radius;
    const perspective = 600 / (600 + z);
    const px = cx + x * perspective;
    const py = cy + y * perspective;
    const opacity = (z + radius) / (2 * radius);
    ctx.beginPath();
    ctx.arc(px, py, 2.5 * perspective, 0, Math.PI * 2);
    ctx.fillStyle = i % 15 === 0 ? COLORS.lime : COLORS.cyan;
    ctx.globalAlpha = opacity * 0.9;
    ctx.fill();
    if (i % 25 === 0) {
      ctx.shadowBlur = 20;
      ctx.shadowColor = ctx.fillStyle as string;
      ctx.fill();
    }
  });
  ctx.restore();
}

function drawTelemetryOrb(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number) {
  const cx = w / 2;
  const cy = h / 2;
  const r = 200 * intensity;
  ctx.save();
  
  // NOTE: Atmosphere background glow removed to implement "Item-Focus" visual mesh.

  // High-Fidelity Vertical Lattice (Longitude)
  ctx.strokeStyle = `${COLORS.cyan}22`;
  ctx.lineWidth = 0.6;
  const lonCount = 12;
  for (let i = 0; i < lonCount; i++) {
    const angle = (i / lonCount) * Math.PI + t * 0.1;
    const curR = r * Math.sin(angle);
    ctx.beginPath();
    ctx.ellipse(cx, cy, Math.abs(curR), r, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Horizontal Mesh (Latitude)
  ctx.strokeStyle = `${COLORS.cyan}22`;
  const latCount = 14;
  for (let i = 1; i < latCount; i++) {
    const yRatio = (i / latCount) * 2 - 1;
    const yOffset = yRatio * r;
    const horizontalR = Math.sqrt(Math.sqrt(Math.pow(r, 2) - Math.pow(yOffset, 2)));
    ctx.beginPath();
    ctx.ellipse(cx, cy + yOffset, horizontalR, horizontalR * 0.1, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Dynamic Telemetry Nodes (Dots) - Strictly following user reference
  for (let i = 0; i < 20; i++) {
    // Distribute nodes mostly on top and center for technical aesthetic
    const lat = (i * 0.15) + (Math.PI * 0.1); 
    const lon = (t * 0.4) + i * (Math.PI * 2 / 20); 
    
    const x = Math.sin(lat) * Math.cos(lon) * r;
    const y = Math.cos(lat) * r;
    const z = Math.sin(lat) * Math.sin(lon) * r;
    
    const px = cx + x;
    const py = cy + y;
    
    // Only draw front half for realistic projection
    if (z > -20) {
      ctx.beginPath();
      ctx.arc(px, py, 3, 0, Math.PI * 2);
      ctx.fillStyle = i % 2 === 0 ? COLORS.lime : COLORS.cyan;
      ctx.globalAlpha = 0.9;
      ctx.fill();
    }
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
    ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2);
    ctx.fillStyle = COLORS.cyan;
    ctx.globalAlpha = 0.7;
    ctx.fill();
    for (let j = i + 1; j < points.length; j++) {
      const p2 = points[j];
      const dx = p.x - p2.x;
      const dy = p.y - p2.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 180 * intensity) {
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.strokeStyle = COLORS.cyan;
        ctx.lineWidth = 1;
        ctx.globalAlpha = (1 - dist / (180 * intensity)) * 0.5;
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
  const p = 1 + Math.sin(t * 8) * 0.08;
  const r = 140 * intensity * p;
  // NOTE: Background glow removed for Item-Focus mesh
  for (let i = 0; i < 8; i++) {
    const curR = (100 + i * 30) * intensity;
    ctx.lineWidth = 3;
    ctx.strokeStyle = i % 2 === 0 ? COLORS.cyan : COLORS.lime;
    ctx.beginPath();
    ctx.arc(cx, cy, curR, t * (i % 2 ? 1 : -1) + i, t * (i % 2 ? 1 : -1) + i + Math.PI * 0.8);
    ctx.stroke();
  }
  ctx.restore();
}

function drawQuantumOrbit(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number) {
  const cx = w / 2;
  const cy = h / 2;
  ctx.save();
  for (let i = 0; i < 5; i++) {
    const rx = (180 + i * 50) * intensity;
    const ry = (80 + i * 25) * intensity;
    const rot = t * 0.5 + (i * Math.PI / 5);
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, i * 36 * (Math.PI / 180), 0, Math.PI * 2);
    ctx.strokeStyle = `${COLORS.cyan}${i === 0 ? '99' : '33'}`;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    const nodeT = t * (2.5 + i * 0.4);
    const nx = Math.cos(nodeT) * rx;
    const ny = Math.sin(nodeT) * ry;
    ctx.beginPath();
    ctx.arc(nx, ny, 5, 0, Math.PI * 2);
    ctx.fillStyle = i % 2 === 0 ? COLORS.lime : COLORS.cyan;
    ctx.shadowBlur = 25;
    ctx.shadowColor = ctx.fillStyle as string;
    ctx.fill();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }
  ctx.restore();
}

function drawLiquidBlob(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number) {
  const cx = w / 2;
  const cy = h / 2;
  const r = 180 * intensity;
  
  ctx.save();
  ctx.beginPath();
  
  for (let i = 0; i < 360; i += 1) {
    const angle = i * Math.PI / 180;
    const noise = Math.sin(angle * 3 + t * 2) * 20 + Math.sin(angle * 5 - t * 3) * 15;
    const radius = r + noise;
    const x = cx + Math.cos(angle) * radius;
    const y = cy + Math.sin(angle) * radius;
    
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  
  ctx.closePath();
  ctx.strokeStyle = COLORS.cyan;
  ctx.lineWidth = 4;
  ctx.stroke();
  
  ctx.fillStyle = `${COLORS.cyan}11`;
  ctx.fill();
  ctx.restore();
}

function drawMatrixGrid(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number) {
  ctx.save();
  ctx.strokeStyle = `${COLORS.cyan}33`;
  ctx.lineWidth = 1.5;
  const step = 70 * intensity;
  const offset = (t * 50) % step;
  for (let x = -w; x < w * 2; x += step) {
    ctx.beginPath();
    ctx.moveTo(x + offset, 0);
    ctx.lineTo(w / 2 + (x - w / 2) * 5, h);
    ctx.stroke();
  }
  ctx.restore();
}

function drawDataRain(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number, drops: any[]) {
  ctx.save();
  ctx.fillStyle = COLORS.cyan;
  ctx.font = 'bold 14px monospace';
  drops.forEach((d) => {
    d.y += (4 + Math.random() * 6) * intensity;
    if (d.y > h) d.y = -60;
    const char = Math.random() > 0.4 ? '1' : '0';
    ctx.globalAlpha = 0.6;
    ctx.fillText(char, d.x, d.y);
  });
  ctx.restore();
}

function drawHexShield(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number) {
  const cx = w / 2;
  const cy = h / 2;
  const size = 45 * intensity;
  ctx.save();
  ctx.strokeStyle = `${COLORS.cyan}33`;
  for (let i = -7; i < 7; i++) {
    for (let j = -7; j < 7; j++) {
      const x = cx + i * size * 1.75;
      const y = cy + j * size * 2 + (i % 2 ? size : 0);
      const dist = Math.sqrt(Math.pow(x - cx, 2) + Math.pow(y - cy, 2));
      const pulse = Math.sin(dist * 0.008 - t * 5);
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const ang = (k * Math.PI) / 3;
        ctx.lineTo(x + Math.cos(ang) * size, y + Math.sin(ang) * size);
      }
      ctx.closePath();
      ctx.strokeStyle = pulse > 0.8 ? `${COLORS.cyan}ee` : `${COLORS.cyan}22`;
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawStarStreaks(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number, stars: any[]) {
  ctx.save();
  stars.forEach(s => {
    s.x += s.vx * 20 * intensity;
    if (s.x > w + 150) s.x = -250;
    const grad = ctx.createLinearGradient(s.x, s.y, s.x + 200, s.y);
    grad.addColorStop(0, 'transparent');
    grad.addColorStop(1, COLORS.cyan);
    ctx.strokeStyle = grad;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(s.x, s.y);
    ctx.lineTo(s.x + 180, s.y);
    ctx.stroke();
  });
  ctx.restore();
}

function drawPulseRadar(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number) {
  const cx = w / 2;
  const cy = h / 2;
  ctx.save();
  const sweep = (t * 3) % (Math.PI * 2);
  const r = 320 * intensity;
  ctx.strokeStyle = `${COLORS.cyan}33`;
  for (let i = 1; i <= 5; i++) {
    ctx.beginPath();
    ctx.arc(cx, cy, (r / 5) * i, 0, Math.PI * 2);
    ctx.stroke();
  }
  const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
  grad.addColorStop(0, 'transparent');
  grad.addColorStop(1, `${COLORS.cyan}44`);
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.arc(cx, cy, r, sweep, sweep + 0.8);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.restore();
}

function drawCyberRibbon(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number) {
  ctx.save();
  const points = 50;
  const step = w / points;
  for (let l = 0; l < 4; l++) {
    ctx.beginPath();
    ctx.moveTo(0, h / 2);
    for (let i = 0; i <= points; i++) {
      const x = i * step;
      const wave = Math.sin(x * 0.006 + t + l) * 80 * intensity;
      ctx.lineTo(x, h / 2 + wave);
    }
    ctx.strokeStyle = l === 0 ? COLORS.cyan : l === 1 ? COLORS.lime : l === 2 ? COLORS.navy : COLORS.white;
    ctx.lineWidth = 12 - l * 3;
    ctx.globalAlpha = 0.5;
    ctx.stroke();
  }
  ctx.restore();
}

function drawPixelStream(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number, pixels: any[]) {
  ctx.save();
  pixels.forEach((p, i) => {
    p.y -= (3 + Math.random() * 4) * intensity;
    if (p.y < -30) { p.y = h + 30; p.x = Math.random() * w; }
    ctx.fillStyle = i % 10 === 0 ? COLORS.lime : COLORS.cyan;
    ctx.globalAlpha = p.opacity;
    ctx.fillRect(p.x, p.y, p.baseSize * 1.5, p.baseSize * 1.5);
  });
  ctx.restore();
}

function drawEngineV8(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number) {
  const cx = w / 2;
  const cy = h / 2;
  ctx.save();
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2 + t * 0.6;
    const pistonDist = (120 + Math.sin(t * 15 + i) * 35) * intensity;
    const x = cx + Math.cos(angle) * pistonDist;
    const y = cy + Math.sin(angle) * pistonDist;
    ctx.fillStyle = COLORS.cyan;
    ctx.beginPath();
    ctx.arc(x, y, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = `${COLORS.cyan}55`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(x, y);
    ctx.stroke();
  }
  ctx.restore();
}

function drawHologramHud(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number) {
  const cx = w / 2;
  const cy = h / 2;
  const size = 250 * intensity;
  ctx.save();
  ctx.strokeStyle = COLORS.cyan;
  ctx.lineWidth = 1.5;
  ctx.globalAlpha = 0.6;
  const sy = cy - size + ((t * 180) % (size * 2));
  ctx.beginPath();
  ctx.moveTo(cx - size, sy); ctx.lineTo(cx + size, sy);
  ctx.stroke();
  ctx.restore();
}

function drawSonarScan(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number) {
  const cx = w / 2;
  const cy = h / 2;
  ctx.save();
  for (let i = 0; i < 6; i++) {
    const pulseT = (t + i * 1.0) % 5;
    const r = pulseT * 120 * intensity;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = COLORS.cyan;
    ctx.globalAlpha = Math.max(0, 1 - pulseT / 5) * 0.5;
    ctx.stroke();
  }
  ctx.restore();
}

function drawParticleStorm(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number, points: any[]) {
  ctx.save();
  points.forEach((p) => {
    p.x += p.vx * 1.5 * intensity;
    p.y += p.vy * 1.5 * intensity;
    if (p.x < 0) p.x = w; if (p.x > w) p.x = 0;
    if (p.y < 0) p.y = h; if (p.y > h) p.y = 0;
    ctx.fillStyle = p.color;
    ctx.globalAlpha = 0.6;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size * 1.2, 0, Math.PI * 2); ctx.fill();
  });
  ctx.restore();
}

function drawCosmicDust(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number, points: any[]) {
  ctx.save();
  points.forEach(p => {
    p.x += p.vx * 0.7 * intensity;
    p.y += p.vy * 0.7 * intensity;
    if (p.x < 0) p.x = w; if (p.y < 0) p.y = h;
    ctx.fillStyle = COLORS.white;
    ctx.globalAlpha = 0.4;
    ctx.fillRect(p.x, p.y, 1.5, 1.5);
  });
  ctx.restore();
}

function drawFiberOptic(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number) {
  const cx = w / 2;
  const cy = h / 2;
  ctx.save();
  for (let i = 0; i < 20; i++) {
    const angle = (i / 20) * Math.PI * 2 + t * 0.15;
    ctx.beginPath(); ctx.moveTo(cx, cy);
    const tx = cx + Math.cos(angle + t * 0.6) * 350;
    const ty = cy + Math.sin(angle + t * 0.6) * 350;
    ctx.lineTo(tx, ty);
    ctx.strokeStyle = i % 2 ? COLORS.cyan : COLORS.lime;
    ctx.globalAlpha = 0.3;
    ctx.stroke();
  }
  ctx.restore();
}

function drawCircuitPath(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number) {
  ctx.save(); ctx.strokeStyle = `${COLORS.cyan}33`;
  const size = 60 * intensity;
  for (let x = 0; x < w; x += size) {
    for (let y = 0; y < h; y += size) {
      if (Math.random() > 0.75) {
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + size, y); ctx.stroke();
      }
    }
  }
  ctx.restore();
}

function drawOrbitRings(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number) {
  const cx = w / 2; const cy = h / 2; ctx.save();
  for (let i = 0; i < 6; i++) {
     const r = (120 + i * 50) * intensity;
     ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.strokeStyle = `${COLORS.cyan}33`; ctx.stroke();
  }
  ctx.restore();
}

function drawFloatingParticles(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number, points: any[]) {
  ctx.save();
  points.forEach(p => {
    p.y -= 1.5 * intensity;
    if (p.y < -30) p.y = h + 30;
    ctx.fillStyle = p.color; ctx.globalAlpha = p.opacity;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size * 1.3, 0, Math.PI * 2); ctx.fill();
  });
  ctx.restore();
}

function drawEnergyWaves(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number) {
  ctx.save();
  for (let j = 0; j < 4; j++) {
    ctx.beginPath(); ctx.moveTo(0, h / 2);
    for (let i = 0; i < w; i += 12) {
      const y = h / 2 + Math.sin(i * 0.006 + t + j) * 100 * intensity;
      ctx.lineTo(i, y);
    }
    ctx.strokeStyle = j % 2 ? COLORS.cyan : COLORS.lime; ctx.globalAlpha = 0.4; ctx.stroke();
  }
  ctx.restore();
}

function drawGlassOrb(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number) {
  const cx = w / 2; const cy = h / 2; const r = 240 * intensity; ctx.save();
  const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
  grad.addColorStop(0, `${COLORS.cyan}33`); grad.addColorStop(1, `${COLORS.navy}bb`);
  ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawLightTrails(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number) {
  ctx.save();
  for (let i = 0; i < 10; i++) {
    const x = (t * 250 + i * 250) % (w + 500) - 250;
    const y = h/2 + Math.sin(t + i) * 120;
    ctx.strokeStyle = i % 2 ? COLORS.cyan : COLORS.lime; ctx.beginPath(); ctx.moveTo(x - 250, y); ctx.lineTo(x, y); ctx.stroke();
  }
  ctx.restore();
}

function drawRotatingHalo(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number) {
  const cx = w / 2; const cy = h / 2; ctx.save();
  ctx.translate(cx, cy); ctx.rotate(t * 0.25);
  for (let i = 0; i < 4; i++) {
    const r = (160 + i * 40) * intensity;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 1.6); ctx.strokeStyle = COLORS.cyan; ctx.lineWidth = 2; ctx.stroke();
  }
  ctx.restore();
}

function drawCubeFlow(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number, points: any[]) {
  ctx.save();
  points.forEach((p) => {
    p.y -= 2 * intensity; if (p.y < -40) p.y = h + 40;
    ctx.fillStyle = p.color; ctx.globalAlpha = 0.5; ctx.fillRect(p.x, p.y, 12 * intensity, 12 * intensity);
  });
  ctx.restore();
}

function drawPulseCore(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number) {
  const cx = w / 2; const cy = h / 2; ctx.save();
  const r = 120 * intensity * (1 + Math.sin(t * 5) * 0.15);
  ctx.fillStyle = COLORS.cyan; ctx.globalAlpha = 0.4; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawNetworkOrbit(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number) {
  const cx = w / 2; const cy = h / 2; ctx.save();
  for (let i = 0; i < 4; i++) {
    const r = (140 + i * 70) * intensity;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.strokeStyle = `${COLORS.cyan}33`; ctx.stroke();
  }
  ctx.restore();
}

function drawRingStack(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number) {
  const cx = w / 2; const cy = h / 2; ctx.save();
  for (let i = 0; i < 10; i++) {
    const y = cy - 120 + i * 30; const r = 120 * intensity;
    ctx.beginPath(); ctx.ellipse(cx, y, r, r * 0.35, 0, 0, Math.PI * 2); ctx.strokeStyle = COLORS.cyan; ctx.stroke();
  }
  ctx.restore();
}

function drawDigitalSentinel(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number) {
  const cx = w / 2; const cy = h / 2; ctx.save();
  for (let i = 0; i < 14; i++) {
     const ang = (i / 14) * Math.PI * 2 + t * 0.4; const r = 180 * intensity;
     const x = cx + Math.cos(ang) * r; const y = cy + Math.sin(ang) * r;
     ctx.fillStyle = COLORS.cyan; ctx.fillRect(x - 7, y - 7, 14, 14);
  }
  ctx.restore();
}

function drawSynapticMesh(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number, points: any[]) {
   ctx.save();
   points.forEach(p => {
      p.x += Math.sin(t + p.y) * 0.3;
      ctx.fillStyle = p.color; ctx.globalAlpha = 0.3; ctx.fillRect(p.x, p.y, 3, 3);
   });
   ctx.restore();
}

function drawHelix(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number) {
   const cx = w/2; ctx.save();
   for (let i = 0; i < 60; i++) {
      const y = (i * 12 + t * 60) % h;
      const x = cx + Math.sin(y * 0.012 + t) * 120 * intensity;
      ctx.fillStyle = COLORS.cyan; ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill();
   }
   ctx.restore();
}

function drawGlobalConnect(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number) {
   const cx = w/2; const cy = h/2; ctx.save();
   ctx.beginPath(); ctx.arc(cx, cy, 180 * intensity, 0, Math.PI * 2); ctx.strokeStyle = COLORS.cyan; ctx.lineWidth = 2; ctx.stroke();
   ctx.restore();
}

function drawTechDome(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number) {
   const cx = w/2; const cy = h/2; ctx.save();
   ctx.beginPath(); ctx.arc(cx, cy, 240 * intensity, Math.PI, Math.PI * 2); ctx.strokeStyle = COLORS.lime; ctx.lineWidth = 2; ctx.stroke();
   ctx.restore();
}

function drawCircuitOrbit(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number) {
   const cx = w/2; const cy = h/2; ctx.save();
   ctx.beginPath(); ctx.arc(cx, cy, 150 * intensity, 0, Math.PI * 2); ctx.strokeStyle = COLORS.cyan; ctx.setLineDash([12, 6]); ctx.lineWidth = 2; ctx.stroke();
   ctx.restore();
}

function drawGenericFallback(ctx: CanvasRenderingContext2D, w: number, h: number, t: number) {
  ctx.save(); ctx.fillStyle = COLORS.cyan; ctx.globalAlpha = 0.1; // Reduced alpha for fallback
  ctx.beginPath(); ctx.arc(w / 2, h / 2, 120 + Math.sin(t) * 25, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}