'use client';

import React, { useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { BrandVisual } from './brand-visual';
import type { HeroAnimationPreset } from '@/types/domain';

/**
 * APN HIGH-FIDELITY CANVAS ENGINE v9.0 - ZERO-LATENCY MOUNT
 * 
 * Recalibrated to implement immediate projection without blank space.
 * Removed AnimatePresence to prevent transition delay flicker.
 * Optimized initial frame rendering.
 */

interface HeroAnimationProps {
  preset: HeroAnimationPreset;
  speed?: number;
  intensity?: number;
  resolutionScale?: number;
  orbitLogos?: Array<{ id: string; name: string; url: string }>;
  className?: string;
  customCode?: string;
}

type OrbitLogo = { id: string; name: string; url: string };

const COLORS = {
  navy: '#082a52',
  cyan: '#0dafbe',
  lime: '#8bbf3f',
  white: '#ffffff',
  accent: '#1e3a8a'
};

export function HeroAnimation({ preset, speed = 1, intensity = 1, resolutionScale = 1, orbitLogos = [], className, customCode }: HeroAnimationProps) {
  if (preset === 'BRAND_VISUAL') return <div className={className}><BrandVisual /></div>;

  return (
    <div className={cn("relative w-full h-full flex items-center justify-center overflow-visible", className)}>
       <TechnicalCanvasEngine preset={preset} speed={speed} intensity={intensity} resolutionScale={resolutionScale} orbitLogos={orbitLogos} customCode={customCode} />
    </div>
  );
}

// =========================================================================
// THE CORE CANVAS ENGINE
// =========================================================================

function TechnicalCanvasEngine({ preset, speed, intensity, resolutionScale, orbitLogos, customCode }: { preset: string, speed: number, intensity: number, resolutionScale: number, orbitLogos: OrbitLogo[], customCode?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const logoImagesRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const frameRef = useRef<number>(0);
  const startTime = useRef<number>(Date.now());

  useEffect(() => {
    const imageMap = new Map<string, HTMLImageElement>();
    const urls = orbitLogos.map((logo) => logo.url).filter((url): url is string => Boolean(url));
    Array.from(new Set(urls)).forEach((url) => {
      const image = new Image();
      image.src = url;
      imageMap.set(url, image);
    });
    logoImagesRef.current = imageMap;
    return () => imageMap.clear();
  }, [orbitLogos]);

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
        // Render extra backing pixels when CSS scales the animation up, so
        // the larger artwork stays sharp instead of stretching a small bitmap.
        const dpr = Math.min(5, (window.devicePixelRatio || 1) * Math.max(1, resolutionScale));
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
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

      // Shared APN technology treatment for the other built-in presets.
      // Keep the completed world orb as-is; style every other preset consistently.
      const useApnTechFrame = preset !== 'GLOBAL_TELEMETRY_ORB';
      if (useApnTechFrame) drawApnTechBackdrop(ctx, width, height, t, intensity);

      switch (preset) {
        case 'CUSTOM_CANVAS':
          drawCustomCanvas(ctx, width, height, t, intensity, customCode || '');
          break;
        case 'NEURAL_DATA_SPHERE':
          drawNeuralSphere(ctx, width, height, t, intensity, particles);
          break;
        case 'GLOBAL_TELEMETRY_ORB':
          drawTelemetryOrb(ctx, width, height, t, intensity, orbitLogos, logoImagesRef.current);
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

      if (useApnTechFrame) drawApnTechOverlay(ctx, width, height, t, intensity);

      frameRef.current = requestAnimationFrame(render);
    };

    // Immediate first frame render
    render();

    return () => {
      cancelAnimationFrame(frameRef.current);
      window.removeEventListener('resize', resize);
    };
  }, [preset, speed, intensity, resolutionScale, orbitLogos, customCode]);

  return <canvas ref={canvasRef} className="w-full h-full" />;
}

// =========================================================================
// CUSTOM CODE DRAWER
// =========================================================================

/** Subtle branded circuit grid placed behind the non-orb built-in animations. */
function drawApnTechBackdrop(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number) {
  ctx.save();
  ctx.globalAlpha = 1;

  const cx = w / 2;
  const cy = h / 2;
  const radius = Math.min(w, h) * 0.52;
  const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
  glow.addColorStop(0, 'rgba(13, 175, 190, 0.10)');
  glow.addColorStop(0.62, 'rgba(8, 42, 82, 0.035)');
  glow.addColorStop(1, 'rgba(8, 42, 82, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  const gridStep = Math.max(30, Math.min(54, Math.round(Math.min(w, h) / 8)));
  ctx.lineWidth = 0.55;
  ctx.strokeStyle = 'rgba(13, 175, 190, 0.055)';
  ctx.beginPath();
  for (let x = (cx % gridStep); x < w; x += gridStep) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
  }
  for (let y = (cy % gridStep); y < h; y += gridStep) {
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
  }
  ctx.stroke();

  // Faint rotating scan arc behind the chosen animation.
  ctx.translate(cx, cy);
  ctx.rotate(t * 0.035);
  ctx.strokeStyle = 'rgba(13, 175, 190, 0.07)';
  ctx.lineWidth = 0.8;
  ctx.setLineDash([3, 9]);
  ctx.beginPath();
  ctx.ellipse(0, 0, Math.min(w, h) * 0.37 * intensity, Math.min(w, h) * 0.15 * intensity, 0, -Math.PI * 0.8, Math.PI * 0.8);
  ctx.stroke();
  ctx.restore();
}

/** Lightweight HUD corners and a moving status trace for built-in tech presets. */
function drawApnTechOverlay(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number) {
  const inset = Math.max(12, Math.min(24, Math.min(w, h) * 0.045));
  const length = Math.max(12, Math.min(25, Math.min(w, h) * 0.055));
  const right = w - inset;
  const bottom = h - inset;

  ctx.save();
  ctx.globalAlpha = 1;
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(13, 175, 190, 0.34)';
  ctx.beginPath();
  // Four restrained circuit-style corner brackets.
  ctx.moveTo(inset, inset + length); ctx.lineTo(inset, inset); ctx.lineTo(inset + length, inset);
  ctx.moveTo(right - length, inset); ctx.lineTo(right, inset); ctx.lineTo(right, inset + length);
  ctx.moveTo(inset, bottom - length); ctx.lineTo(inset, bottom); ctx.lineTo(inset + length, bottom);
  ctx.moveTo(right - length, bottom); ctx.lineTo(right, bottom); ctx.lineTo(right, bottom - length);
  ctx.stroke();

  const traceY = bottom - Math.max(8, inset * 0.65);
  const traceWidth = Math.max(26, w * 0.18);
  const progress = (t * 0.18) % 1;
  const traceX = inset + (w - inset * 2 - traceWidth) * progress;
  ctx.strokeStyle = 'rgba(13, 175, 190, 0.2)';
  ctx.beginPath();
  ctx.moveTo(inset + length + 5, traceY);
  ctx.lineTo(right - length - 5, traceY);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(13, 175, 190, 0.78)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(traceX, traceY);
  ctx.lineTo(Math.min(right - length, traceX + traceWidth), traceY);
  ctx.stroke();

  // Small APN lime status pulse; intensity also controls its restrained glow.
  const pulse = 0.55 + (Math.sin(t * 2.4) + 1) * 0.2;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = COLORS.lime;
  ctx.shadowBlur = 7 * Math.max(0.5, intensity);
  ctx.shadowColor = COLORS.lime;
  ctx.beginPath();
  ctx.arc(right - length * 0.35, inset + length * 0.35, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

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

function drawTelemetryOrb(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, intensity: number, orbitLogos: OrbitLogo[], logoImages: Map<string, HTMLImageElement>) {
  const cx = w / 2;
  const cy = h / 2;
  const minDimension = Math.min(w, h);
  // Leave room for the orbiting technology and service badges around the Earth.
  const maxOrbitExtent = 2.05;
  const edgePadding = minDimension * 0.055;
  const maxFittedRadius = Math.max(1, (minDimension / 2 - edgePadding) / maxOrbitExtent);
  // Keep room above the default size so the Hero Editor scale control remains responsive.
  // Clamp only at the physical canvas fit limit to stop the globe/orbits being clipped.
  const preferredRadius = minDimension * 0.24 * Math.max(0.05, intensity);
  const r = Math.min(preferredRadius, maxFittedRadius);
  const rotation = t * 0.12;
  const continents = [
    // North America
    [[-0.91, -0.45], [-0.83, -0.64], [-0.68, -0.73], [-0.53, -0.69], [-0.43, -0.57], [-0.31, -0.53], [-0.28, -0.42], [-0.39, -0.34], [-0.43, -0.22], [-0.57, -0.18], [-0.63, -0.28], [-0.75, -0.29], [-0.84, -0.37]],
    // Central America
    [[-0.45, -0.16], [-0.34, -0.19], [-0.29, -0.26], [-0.23, -0.31], [-0.26, -0.37], [-0.34, -0.31]],
    // South America
    [[-0.43, -0.08], [-0.29, -0.08], [-0.22, 0.02], [-0.25, 0.16], [-0.31, 0.31], [-0.37, 0.48], [-0.42, 0.68], [-0.50, 0.53], [-0.55, 0.32], [-0.59, 0.12], [-0.53, -0.01]],
    // Greenland
    [[-0.62, -0.78], [-0.48, -0.83], [-0.39, -0.75], [-0.45, -0.65], [-0.57, -0.64]],
    // Europe and Asia
    [[-0.12, -0.56], [-0.06, -0.68], [0.10, -0.70], [0.20, -0.63], [0.31, -0.66], [0.40, -0.59], [0.54, -0.63], [0.67, -0.56], [0.82, -0.52], [0.91, -0.43], [0.87, -0.32], [0.77, -0.28], [0.72, -0.18], [0.59, -0.15], [0.52, -0.08], [0.40, -0.11], [0.31, -0.04], [0.23, -0.10], [0.16, -0.04], [0.07, -0.13], [-0.02, -0.12], [-0.10, -0.25], [-0.20, -0.31], [-0.18, -0.43]],
    // Africa
    [[-0.16, -0.12], [-0.03, -0.15], [0.10, -0.10], [0.17, 0.02], [0.13, 0.20], [0.07, 0.39], [-0.01, 0.56], [-0.12, 0.48], [-0.20, 0.29], [-0.25, 0.10], [-0.23, -0.02]],
    // India and Southeast Asia
    [[0.24, -0.05], [0.34, -0.11], [0.39, 0.00], [0.36, 0.14], [0.30, 0.23], [0.25, 0.10]],
    [[0.42, 0.01], [0.57, -0.02], [0.65, 0.08], [0.61, 0.18], [0.52, 0.16], [0.47, 0.10]],
    // Australia
    [[0.57, 0.38], [0.70, 0.34], [0.83, 0.40], [0.87, 0.51], [0.78, 0.61], [0.65, 0.60], [0.56, 0.50]],
    // Japan / island groups
    [[0.78, -0.11], [0.83, -0.15], [0.85, -0.08], [0.81, -0.03]],
  ];

  const pointInPolygon = (x: number, y: number, polygon: number[][]) => {
    let inside = false;
    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
      const [xi, yi] = polygon[i];
      const [xj, yj] = polygon[j];
      const crosses = (yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
      if (crosses) inside = !inside;
    }
    return inside;
  };

  ctx.save();
  ctx.globalAlpha = 1;

  // Soft cyan halo around the globe.
  const halo = ctx.createRadialGradient(cx, cy, r * 0.72, cx, cy, r * 1.3);
  halo.addColorStop(0, 'rgba(13, 175, 190, 0.16)');
  halo.addColorStop(0.62, 'rgba(13, 175, 190, 0.07)');
  halo.addColorStop(1, 'rgba(13, 175, 190, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 1.3, 0, Math.PI * 2);
  ctx.fill();

  // Deep teal sphere fill gives the cyan map and lime nodes clear contrast.
  const sphereFill = ctx.createRadialGradient(cx - r * 0.34, cy - r * 0.38, r * 0.05, cx, cy, r * 1.05);
  sphereFill.addColorStop(0, 'rgba(13, 175, 190, 0.24)');
  sphereFill.addColorStop(0.58, 'rgba(8, 54, 78, 0.94)');
  sphereFill.addColorStop(1, 'rgba(8, 42, 82, 0.98)');
  ctx.fillStyle = sphereFill;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();

  // Rotating longitude and latitude mesh.
  ctx.lineWidth = 0.8;
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI + rotation;
    const longitudeWidth = Math.max(1, Math.abs(Math.sin(angle)) * r);
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(49, 218, 225, 0.32)' : 'rgba(49, 218, 225, 0.18)';
    ctx.beginPath();
    ctx.ellipse(cx, cy, longitudeWidth, r, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  for (let i = 1; i < 14; i++) {
    const latitude = (i / 14) * 2 - 1;
    const yOffset = latitude * r;
    const latitudeWidth = Math.sqrt(Math.max(0, r * r - yOffset * yOffset));
    ctx.strokeStyle = i === 7 ? 'rgba(49, 218, 225, 0.34)' : 'rgba(49, 218, 225, 0.2)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + yOffset, latitudeWidth, Math.max(2, r * 0.035), 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Dotted world map. The longitude rotation makes the continents slowly travel across the globe.
  for (let mapY = -0.79; mapY <= 0.7; mapY += 0.035) {
    for (let mapX = -0.94; mapX <= 0.94; mapX += 0.035) {
      if (!continents.some((polygon) => pointInPolygon(mapX, mapY, polygon))) continue;

      const latitude = mapY * (Math.PI / 2);
      const longitude = mapX * Math.PI + rotation;
      const x = Math.cos(latitude) * Math.sin(longitude);
      const y = -Math.sin(latitude);
      const z = Math.cos(latitude) * Math.cos(longitude);
      if (z <= 0.04) continue;

      const px = cx + x * r;
      const py = cy + y * r;
      const depthAlpha = 0.42 + z * 0.48;
      const dotSize = 0.8 + z * 0.55;
      ctx.globalAlpha = depthAlpha;
      ctx.fillStyle = 'rgba(174, 250, 255, 0.96)';
      ctx.beginPath();
      ctx.arc(px, py, dotSize, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Moving cyan and lime telemetry points on the globe surface.
  for (let i = 0; i < 20; i++) {
    const latitude = -0.72 + ((i * 0.173) % 1.42);
    const longitude = rotation * 1.8 + i * (Math.PI * 2 / 20);
    const x = Math.cos(latitude) * Math.sin(longitude);
    const y = -Math.sin(latitude);
    const z = Math.cos(latitude) * Math.cos(longitude);
    if (z <= 0.02) continue;

    const px = cx + x * r;
    const py = cy + y * r;
    ctx.globalAlpha = 0.92;
    ctx.shadowBlur = 12;
    ctx.shadowColor = i % 4 === 0 ? COLORS.lime : COLORS.cyan;
    ctx.fillStyle = i % 4 === 0 ? COLORS.lime : COLORS.cyan;
    ctx.beginPath();
    ctx.arc(px, py, 2 + z * 1.2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  // Thin orbital paths and travelling signal nodes around the globe.
  const orbits = [
    { x: 1.48, y: 0.44, tilt: -0.28, color: COLORS.cyan, phase: 0.2 },
    { x: 1.38, y: 0.52, tilt: 0.55, color: COLORS.lime, phase: 2.1 },
    { x: 1.55, y: 0.35, tilt: 0.12, color: COLORS.cyan, phase: 4.2 },
  ];
  orbits.forEach((orbit, index) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(orbit.tilt + Math.sin(t * 0.16 + index) * 0.035);
    ctx.strokeStyle = index === 1 ? 'rgba(139, 191, 63, 0.72)' : 'rgba(13, 175, 190, 0.7)';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * orbit.x, r * orbit.y, 0, 0, Math.PI * 2);
    ctx.stroke();

    const pointAngle = t * 0.42 + orbit.phase;
    const nodeX = Math.cos(pointAngle) * r * orbit.x;
    const nodeY = Math.sin(pointAngle) * r * orbit.y;
    ctx.shadowBlur = 14;
    ctx.shadowColor = orbit.color;
    ctx.fillStyle = orbit.color;
    ctx.beginPath();
    ctx.arc(nodeX, nodeY, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  // Crisp outer edge and subtle highlight.
  ctx.globalAlpha = 1;
  ctx.shadowBlur = 15;
  ctx.shadowColor = 'rgba(13, 175, 190, 0.6)';
  ctx.strokeStyle = 'rgba(91, 235, 239, 0.72)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // APN services and tools move around the globe like the reference concept.
  drawOrbitalServiceBadges(ctx, cx, cy, r, t, orbitLogos, logoImages);
}

function drawOrbitalServiceBadges(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, t: number, clientLogos: OrbitLogo[], logoImages: Map<string, HTMLImageElement>) {
  const serviceBadges = [
    { mark: 'V', label: 'VERCEL', color: '#111827' },
    { mark: 'CF', label: 'CLOUDFLARE', color: '#f48120' },
    { mark: 'JS', label: 'NODE.JS', color: '#43853d' },
    { mark: 'R', label: 'REACT', color: '#149eca' },
    { mark: 'N', label: 'NEXT.JS', color: '#111827' },
    { mark: 'F', label: 'FIREBASE', color: '#f5a623' },
    { mark: 'W', label: 'WEBSITE', color: '#0f7895' },
    { mark: 'EC', label: 'E-COMMERCE', color: '#0a3157' },
    { mark: 'E', label: 'ERP', color: '#7157d9' },
    { mark: 'B', label: 'BOOKING', color: '#0e9fa6' },
    { mark: 'M', label: 'MOBILE APP', color: '#3274db' },
  ];
  const visibleServices = r < 110 ? 8 : serviceBadges.length;
  const visibleClients = clientLogos.slice(0, r < 110 ? 2 : 4).map((client) => ({
    mark: (client.name.trim()[0] || 'C').toUpperCase(),
    label: client.name.trim().toUpperCase(),
    color: '#0e9fa6',
    logoUrl: client.url,
  }));
  const badges = [
    ...serviceBadges.slice(0, 4),
    ...visibleClients,
    ...serviceBadges.slice(4, visibleServices),
  ];
  const rx = r * 1.66;
  const ry = r * 1.08;
  const tilt = -0.18;
  const cosTilt = Math.cos(tilt);
  const sinTilt = Math.sin(tilt);
  const approximateOrbitCircumference = Math.PI * (3 * (rx + ry) - Math.sqrt((3 * rx + ry) * (rx + 3 * ry)));
  const badgeW = Math.max(54, Math.min(94, approximateOrbitCircumference / badges.length * 0.83));
  const badgeH = Math.min(36, Math.max(29, r * 0.25));

  const positioned = badges.map((badge, index) => {
    const angle = (index / badges.length) * Math.PI * 2 + t * 0.105;
    const x = Math.cos(angle) * rx;
    const y = Math.sin(angle) * ry;
    return {
      ...badge,
      x: cx + x * cosTilt - y * sinTilt,
      y: cy + x * sinTilt + y * cosTilt,
      depth: (Math.sin(angle) + 1) / 2,
    };
  }).sort((a, b) => a.depth - b.depth);

  positioned.forEach((badge) => {
    const perspective = 0.82 + badge.depth * 0.18;
    const width = badgeW * perspective;
    const height = badgeH * perspective;
    ctx.save();
    ctx.globalAlpha = 0.7 + badge.depth * 0.3;
    ctx.shadowColor = 'rgba(8, 42, 82, 0.2)';
    ctx.shadowBlur = 10 * perspective;
    ctx.shadowOffsetY = 3 * perspective;

    roundedRectPath(ctx, badge.x - width / 2, badge.y - height / 2, width, height, height / 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(8, 42, 82, 0.13)';
    ctx.stroke();

    const iconRadius = height * 0.29;
    const iconX = badge.x - width / 2 + height * 0.55;
    const clientImage = 'logoUrl' in badge ? logoImages.get(badge.logoUrl) : undefined;
    if (clientImage?.complete && clientImage.naturalWidth > 0) {
      const imageWidth = height * 0.76;
      const imageHeight = height * 0.62;
      const containScale = Math.min(imageWidth / clientImage.naturalWidth, imageHeight / clientImage.naturalHeight);
      const drawWidth = clientImage.naturalWidth * containScale;
      const drawHeight = clientImage.naturalHeight * containScale;
      ctx.drawImage(clientImage, iconX - drawWidth / 2, badge.y - drawHeight / 2, drawWidth, drawHeight);
    } else {
      ctx.beginPath();
      ctx.arc(iconX, badge.y, iconRadius, 0, Math.PI * 2);
      ctx.fillStyle = badge.color;
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = `900 ${Math.max(6, height * (badge.mark.length > 1 ? 0.22 : 0.27))}px Arial, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(badge.mark, iconX, badge.y + 0.3);
    }

    ctx.fillStyle = '#0b2542';
    ctx.font = `800 ${Math.max(6.5, height * 0.24)}px Arial, sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillText(badge.label, iconX + iconRadius + height * 0.18, badge.y + 0.3, width * 0.68);
    ctx.restore();
  });
}

function roundedRectPath(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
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
