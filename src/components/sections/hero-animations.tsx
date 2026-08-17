'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { 
  Zap, 
  Globe, 
  Shield, 
  Code, 
  Database, 
  Cpu, 
  Layers,
  Share2,
  Activity,
  Bot,
  Users
} from 'lucide-react';
import { BrandVisual } from './brand-visual';
import type { HeroAnimationPreset } from '@/types/domain';

interface HeroAnimationProps {
  preset: HeroAnimationPreset;
  speed?: number;
  intensity?: number;
  className?: string;
}

export function HeroAnimation({ preset, speed = 1, intensity = 1, className }: HeroAnimationProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const renderPreset = () => {
    switch (preset) {
      case 'BRAND_VISUAL': return <BrandVisual />;
      case 'LIQUID_BLOB': return <LiquidGlassBlob speed={speed} scale={intensity} />;
      case 'SPIRAL_PARTICLE_HELIX': return <SpiralParticleHelix speed={speed} intensity={intensity} />;
      case 'APN_ORBIT_RINGS': return <APNOrbitRings speed={speed} scale={intensity} />;
      case 'DIGITAL_NETWORK_MESH': return <DigitalNetworkMesh speed={speed} scale={intensity} />;
      case 'FLOATING_TECH_PARTICLES': return <FloatingTechParticles speed={speed} scale={intensity} />;
      case 'NEON_ENERGY_WAVES': return <NeonEnergyWaves speed={speed} scale={intensity} />;
      case 'GLASS_ORB': return <GlassOrb speed={speed} scale={intensity} />;
      case 'LIGHT_TRAILS': return <LightTrails speed={speed} scale={intensity} />;
      case 'ROTATING_HALO': return <RotatingHalo speed={speed} scale={intensity} />;
      case 'ORBITAL_VORTEX': return <OrbitalVortex speed={speed} scale={intensity} />;
      case 'NEURAL_MESH': return <NeuralMesh speed={speed} scale={intensity} />;
      case 'CYBER_GRID': return <CyberGrid speed={speed} scale={intensity} />;
      case 'ORBITAL_SYNCH': return <OrbitalSynch speed={speed} scale={intensity} />;
      case 'DATA_ASCENT': return <DataAscent speed={speed} scale={intensity} />;
      case 'V8_ENGINE': return <V8Engine speed={speed} scale={intensity} />;
      case 'PRISM_SHIFT': return <PrismShift speed={speed} scale={intensity} />;
      case 'RADAR_OVERSIGHT': return <RadarOversight speed={speed} scale={intensity} />;
      case 'HEX_FLOW': return <HexFlow speed={speed} scale={intensity} />;
      case 'COSMIC_DUST': return <CosmicDust speed={speed} scale={intensity} />;
      case 'DIGITAL_CUBE_FLOW': return <DigitalCubeFlow speed={speed} scale={intensity} />;
      case 'AI_PULSE_CORE': return <AIPulseCore speed={speed} scale={intensity} />;
      case 'NETWORK_NODE_ORBIT': return <NetworkNodeOrbit speed={speed} scale={intensity} />;
      default: return <BrandVisual />;
    }
  };

  return (
    <div className={cn("relative w-full h-full min-h-[400px] flex items-center justify-center overflow-visible", className)}>
      <motion.div 
        className="w-full h-full flex items-center justify-center"
        animate={{ scale: intensity }}
        transition={{ duration: 0.5 }}
      >
        {renderPreset()}
      </motion.div>
    </div>
  );
}

/**
 * PRESET 01: LIQUID GLASS BLOB
 */
function LiquidGlassBlob({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-64 h-64 sm:w-80 sm:h-80 md:w-96 md:h-96 flex items-center justify-center">
      <motion.div
        className="absolute inset-0 bg-apn-cyan/15 blur-[60px] md:blur-[100px] rounded-full"
        animate={{ 
          scale: [1, 1.15, 1],
          opacity: [0.3, 0.5, 0.3]
        }}
        transition={{ duration: 12 / speed, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className={cn(
          "relative w-full h-full overflow-hidden shadow-2xl",
          "bg-[#05162d]/90 dark:bg-slate-950/80",
          "border border-white/20 hover:border-apn-cyan/40 transition-colors duration-700",
          "before:absolute before:inset-0 before:bg-gradient-to-br before:from-apn-navy before:to-transparent before:opacity-60",
          "after:absolute after:inset-0 after:bg-[radial-gradient(circle_at_20%_20%,rgba(141,198,63,0.15),transparent_40%)]"
        )}
        animate={{
          borderRadius: [
            "40% 60% 70% 30% / 40% 50% 60% 50%",
            "60% 40% 30% 70% / 50% 60% 40% 50%",
            "40% 60% 70% 30% / 40% 50% 60% 50%"
          ],
          rotate: [0, 5, -5, 0]
        }}
        transition={{ 
          duration: 25 / speed, 
          repeat: Infinity, 
          ease: "easeInOut" 
        }}
      >
        <div className="absolute inset-0 border-4 border-apn-cyan/30 rounded-[inherit] blur-sm pointer-events-none" />
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent skew-x-[-25deg] pointer-events-none"
          animate={{ x: ['-250%', '250%'] }}
          transition={{ duration: 10 / speed, repeat: Infinity, ease: "easeInOut", repeatDelay: 2 }}
        />
        <div className="absolute top-1/4 left-1/4 w-4 h-4 bg-apn-lime rounded-full blur-xl opacity-30 animate-pulse" />
        <div className="absolute bottom-1/3 right-1/4 w-6 h-6 bg-apn-cyan rounded-full blur-2xl opacity-20 animate-pulse delay-700" />
      </motion.div>
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 40 / speed, repeat: Infinity, ease: "linear" }}
        className="absolute w-[110%] h-[110%] rounded-full border border-primary/10 border-dashed opacity-40 pointer-events-none"
      />
    </div>
  );
}

/**
 * PRESET 02: SPIRAL PARTICLE HELIX
 */
function SpiralParticleHelix({ speed, intensity }: { speed: number, intensity: number }) {
  return (
    <div className="relative w-full h-[500px] flex items-center justify-center perspective-1000">
      <motion.div 
        className="absolute w-[300px] h-[400px] bg-apn-navy/20 blur-[100px] rounded-full"
        animate={{ opacity: [0.2, 0.4, 0.2] }}
        transition={{ duration: 5 / speed, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="relative w-64 h-full"
        animate={{ rotateY: 360 }}
        transition={{ duration: 15 / speed, repeat: Infinity, ease: "linear" }}
      >
        <svg viewBox="0 0 200 600" className="w-full h-full overflow-visible">
          <defs>
            <filter id="particle-glow">
              <feGaussianBlur stdDeviation="2" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>
          <motion.path
            d="M100,0 Q180,150 100,300 Q20,450 100,600"
            fill="none"
            stroke="hsl(var(--apn-cyan))"
            strokeWidth="3"
            strokeDasharray="1, 8"
            strokeLinecap="round"
            filter="url(#particle-glow)"
            animate={{ strokeDashoffset: [0, -100] }}
            transition={{ duration: 10 / speed, repeat: Infinity, ease: "linear" }}
          />
          <motion.path
            d="M100,0 Q20,150 100,300 Q180,450 100,600"
            fill="none"
            stroke="hsl(var(--apn-lime))"
            strokeWidth="3"
            strokeDasharray="1, 8"
            strokeLinecap="round"
            filter="url(#particle-glow)"
            animate={{ strokeDashoffset: [0, 100] }}
            transition={{ duration: 10 / speed, repeat: Infinity, ease: "linear" }}
          />
          <circle cx="100" cy="300" r="4" fill="hsl(var(--apn-cyan))" className="opacity-40 animate-pulse" />
        </svg>
      </motion.div>
      <div className="absolute inset-0 pointer-events-none">
        {Array.from({ length: 12 }).map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-white/40 rounded-full"
            initial={{ 
              x: `${40 + Math.random() * 20}%`, 
              y: `${Math.random() * 100}%` 
            }}
            animate={{ 
              y: ['0%', '-20%'], 
              opacity: [0, 1, 0],
              scale: [0.5, 1.2, 0.5]
            }}
            transition={{ 
              duration: (3 + Math.random() * 4) / speed, 
              repeat: Infinity, 
              delay: Math.random() * 5,
              ease: "linear" 
            }}
          />
        ))}
      </div>
    </div>
  );
}

/**
 * PRESET 03: APN ORBIT RINGS
 */
function APNOrbitRings({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-full h-full flex items-center justify-center">
      <motion.div
        className="absolute w-[400px] h-[400px] bg-apn-navy/10 dark:bg-apn-navy/20 blur-[100px] rounded-full"
        animate={{ opacity: [0.2, 0.4, 0.2], scale: [0.9, 1.1, 0.9] }}
        transition={{ duration: 8 / speed, repeat: Infinity, ease: "easeInOut" }}
      />
      {[1, 2, 3].map((i) => (
        <motion.div
          key={i}
          className="absolute rounded-full border border-primary/20"
          style={{ 
            width: 180 + (i * 60), 
            height: 180 + (i * 60),
            borderColor: i % 2 === 0 ? 'hsla(var(--apn-lime), 0.15)' : 'hsla(var(--apn-cyan), 0.15)'
          }}
          animate={{ rotate: i % 2 === 0 ? 360 : -360 }}
          transition={{ duration: (20 + i * 8) / speed, repeat: Infinity, ease: "linear" }}
        >
          <div className={cn(
            "absolute top-0 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full shadow-[0_0_15px_rgba(255,255,255,0.4)]",
            i % 2 === 0 ? "bg-apn-lime" : "bg-apn-cyan"
          )} />
        </motion.div>
      ))}
      {Array.from({ length: 15 }).map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-1 h-1 bg-white/20 rounded-full"
          initial={{ 
            x: (Math.random() - 0.5) * 500, 
            y: (Math.random() - 0.5) * 500 
          }}
          animate={{ 
            opacity: [0, 0.6, 0],
            scale: [0.5, 1.2, 0.5]
          }}
          transition={{ 
            duration: (4 + Math.random() * 6) / speed, 
            repeat: Infinity, 
            delay: Math.random() * 12,
            ease: "easeInOut" 
          }}
        />
      ))}
      <div className="relative z-10 scale-[0.75] sm:scale-[0.85]">
        <BrandVisual />
      </div>
    </div>
  );
}

/**
 * PRESET 04: DIGITAL NETWORK MESH
 */
function DigitalNetworkMesh({ speed, scale }: { speed: number, scale: number }) {
  const nodes = useMemo(() => [
    { id: 1, x: 100, y: 100, isActive: false },
    { id: 2, x: 300, y: 150, isActive: true },
    { id: 3, x: 500, y: 120, isActive: false },
    { id: 4, x: 200, y: 350, isActive: false },
    { id: 5, x: 450, y: 400, isActive: true },
    { id: 6, x: 150, y: 550, isActive: false },
    { id: 7, x: 550, y: 500, isActive: false },
    { id: 8, x: 350, y: 580, isActive: false },
    { id: 9, x: 50, y: 300, isActive: false },
    { id: 10, x: 550, y: 250, isActive: false },
  ], []);

  const connections = useMemo(() => {
    const lines = [];
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dx = nodes[i].x - nodes[j].x;
        const dy = nodes[i].y - nodes[j].y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance < 280) {
          lines.push({ i, j, opacity: 1 - distance / 280 });
        }
      }
    }
    return lines;
  }, [nodes]);

  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-visible">
       <motion.div
        className="absolute w-[450px] h-[450px] bg-apn-navy/10 blur-[120px] rounded-full"
        animate={{ opacity: [0.1, 0.25, 0.1] }}
        transition={{ duration: 10 / speed, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.svg 
        viewBox="0 0 600 600" 
        className="w-full h-full overflow-visible"
        animate={{
          y: [0, -15, 0],
          rotateX: [0, 5, 0],
          rotateY: [0, -5, 0]
        }}
        transition={{ duration: 15 / speed, repeat: Infinity, ease: "easeInOut" }}
      >
        {connections.map((line, idx) => (
          <motion.line
            key={idx}
            x1={nodes[line.i].x}
            y1={nodes[line.i].y}
            x2={nodes[line.j].x}
            y2={nodes[line.j].y}
            stroke="hsl(var(--apn-cyan))"
            strokeWidth="0.5"
            strokeOpacity={line.opacity * 0.3}
            animate={{ strokeDashoffset: [0, -20] }}
            transition={{ duration: 5 / speed, repeat: Infinity, ease: "linear" }}
            style={{ strokeDasharray: '4, 10' }}
          />
        ))}
        {nodes.map((node) => (
          <g key={node.id}>
            {node.isActive && (
              <motion.circle
                cx={node.x}
                cy={node.y}
                r="12"
                fill="hsl(var(--apn-lime))"
                fillOpacity="0.1"
                animate={{ r: [12, 24, 12], opacity: [0.1, 0.3, 0.1] }}
                transition={{ duration: 4 / speed, repeat: Infinity, ease: "easeInOut" }}
              />
            )}
            <motion.circle
              cx={node.x}
              cy={node.y}
              r={node.isActive ? 4 : 2}
              fill={node.isActive ? "hsl(var(--apn-lime))" : "hsl(var(--apn-cyan))"}
              className={cn(node.isActive ? "shadow-[0_0_15px_rgba(var(--apn-lime),0.5)]" : "opacity-60")}
              animate={node.isActive ? { scale: [1, 1.3, 1] } : {}}
              transition={{ duration: 2 / speed, repeat: Infinity }}
            />
          </g>
        ))}
      </motion.svg>
    </div>
  );
}

/**
 * PRESET 05: FLOATING TECH PARTICLES
 */
function FloatingTechParticles({ speed, scale }: { speed: number, scale: number }) {
  const particles = useMemo(() => Array.from({ length: 20 }).map((_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 4 + 2,
    duration: (8 + Math.random() * 12) / speed,
    delay: Math.random() * 5,
    color: i % 2 === 0 ? 'hsl(var(--apn-cyan))' : 'hsl(var(--apn-lime))',
    type: i % 3 === 0 ? 'cross' : 'dot'
  })), [speed]);

  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-visible select-none">
       <motion.div
        className="absolute w-[450px] h-[450px] bg-apn-navy/10 blur-[120px] rounded-full"
        animate={{ 
          opacity: [0.1, 0.25, 0.1],
          scale: [0.8, 1.1, 0.8]
        }}
        transition={{ duration: 15 / speed, repeat: Infinity, ease: "easeInOut" }}
      />
      <div className="relative w-full h-full">
        {particles.map((p) => (
          <motion.div
            key={p.id}
            className="absolute"
            style={{ 
              left: `${p.x}%`, 
              top: `${p.y}%`,
              width: p.size,
              height: p.size
            }}
            animate={{
              x: [0, (Math.random() - 0.5) * 60, 0],
              y: [0, (Math.random() - 0.5) * 60, 0],
              opacity: [0, 0.4, 0],
              scale: [0.5, 1, 0.5]
            }}
            transition={{
              duration: p.duration,
              repeat: Infinity,
              delay: p.delay,
              ease: "easeInOut"
            }}
          >
            {p.type === 'cross' ? (
              <div className="w-full h-full relative">
                <div className="absolute inset-0 m-auto w-full h-[1px]" style={{ backgroundColor: p.color }} />
                <div className="absolute inset-0 m-auto h-full w-[1px]" style={{ backgroundColor: p.color }} />
              </div>
            ) : (
              <div className="w-full h-full rounded-full" style={{ backgroundColor: p.color }} />
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
}

/**
 * PRESET 06: NEON ENERGY WAVES
 */
function NeonEnergyWaves({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-visible">
      <motion.div
        className="absolute w-[500px] h-[500px] bg-apn-navy/15 blur-[120px] rounded-full"
        animate={{ opacity: [0.15, 0.3, 0.15] }}
        transition={{ duration: 8 / speed, repeat: Infinity, ease: "easeInOut" }}
      />
      <div className="relative w-full h-full">
        {[
          { color: 'hsl(var(--apn-cyan))', delay: 0, opacity: 0.4, width: 2 },
          { color: 'hsl(var(--apn-lime))', delay: 2, opacity: 0.3, width: 1.5 },
          { color: 'hsl(var(--apn-cyan))', delay: 4, opacity: 0.2, width: 1 },
        ].map((wave, i) => (
          <motion.svg
            key={i}
            viewBox="0 0 800 400"
            className="absolute inset-0 w-full h-full preserve-3d"
            initial={{ x: -100 }}
            animate={{ 
              x: [-100, 100, -100],
              y: [0, 20 * (i + 1), 0],
              rotateZ: [0, 2 * (i + 1), 0]
            }}
            transition={{ 
              duration: (15 + i * 5) / speed, 
              repeat: Infinity, 
              ease: "easeInOut",
              delay: wave.delay
            }}
          >
            <path
              d="M0,200 Q200,100 400,200 T800,200"
              fill="none"
              stroke={wave.color}
              strokeWidth={wave.width}
              strokeOpacity={wave.opacity}
              strokeLinecap="round"
            />
          </motion.svg>
        ))}
      </div>
    </div>
  );
}

/**
 * PRESET 07: GLASS ORB
 */
function GlassOrb({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-64 h-64 sm:w-80 sm:h-80 md:w-96 md:h-96 flex items-center justify-center">
      <motion.div
        className="absolute inset-0 bg-apn-navy/20 blur-[80px] rounded-full"
        animate={{ 
          opacity: [0.2, 0.4, 0.2], 
          scale: [0.9, 1.1, 0.9] 
        }}
        transition={{ duration: 10 / speed, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className={cn(
          "relative w-full h-full rounded-full shadow-2xl overflow-hidden",
          "bg-[#05162d]/40 backdrop-blur-md",
          "border border-white/20 border-t-white/40 border-b-apn-lime/20",
          "flex items-center justify-center"
        )}
        animate={{
          y: [0, -10, 0],
          rotate: [0, 2, -2, 0]
        }}
        transition={{ duration: 6 / speed, repeat: Infinity, ease: "easeInOut" }}
      >
        <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-white/10 pointer-events-none" />
        <div className="absolute top-[15%] left-[15%] w-[30%] h-[30%] bg-apn-cyan/20 blur-2xl rounded-full" />
        <div className="absolute bottom-[20%] right-[20%] w-[20%] h-[20%] bg-apn-cyan/10 blur-xl rounded-full" />
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-[-25deg]"
          animate={{ x: ['-200%', '200%'] }}
          transition={{ duration: 8 / speed, repeat: Infinity, ease: "easeInOut", repeatDelay: 3 }}
        />
        <div className="relative z-20 scale-75 sm:scale-90 transition-transform duration-700">
           <BrandVisual />
        </div>
      </motion.div>
    </div>
  );
}

/**
 * PRESET 08: LIGHT TRAILS
 */
function LightTrails({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-visible">
       {/* 🌌 Atmospheric Depth Glow */}
       <motion.div
        className="absolute w-[500px] h-[500px] bg-apn-navy/20 blur-[120px] rounded-full"
        animate={{ opacity: [0.1, 0.3, 0.1] }}
        transition={{ duration: 10 / speed, repeat: Infinity, ease: "easeInOut" }}
      />

      <motion.svg 
        viewBox="0 0 800 600" 
        className="w-full h-full overflow-visible opacity-60"
        initial={{ rotate: 0 }}
        animate={{ rotate: [0, 5, -5, 0] }}
        transition={{ duration: 20 / speed, repeat: Infinity, ease: "easeInOut" }}
      >
        <defs>
          <filter id="glow-cyan" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="8" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
          <filter id="glow-lime" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Trail 1: Cyan Primary */}
        <motion.path
          d="M100,500 C200,100 600,100 700,500"
          fill="none"
          stroke="hsl(var(--apn-cyan))"
          strokeWidth="2"
          strokeLinecap="round"
          filter="url(#glow-cyan)"
          animate={{ 
            strokeDasharray: ["0, 1000", "1000, 0"],
            strokeDashoffset: [1000, 0] 
          }}
          transition={{ duration: 4 / speed, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* Trail 2: Lime Secondary */}
        <motion.path
          d="M700,100 C600,500 200,500 100,100"
          fill="none"
          stroke="hsl(var(--apn-lime))"
          strokeWidth="2"
          strokeLinecap="round"
          filter="url(#glow-lime)"
          animate={{ 
            strokeDasharray: ["0, 1000", "1000, 0"],
            strokeDashoffset: [-1000, 0] 
          }}
          transition={{ duration: 5 / speed, repeat: Infinity, ease: "easeInOut", delay: 1 }}
        />
        
        {/* Subtle Tertiary Connectors */}
        <motion.path
          d="M300,300 L500,300"
          fill="none"
          stroke="white"
          strokeWidth="0.5"
          strokeOpacity="0.2"
          animate={{ opacity: [0, 0.4, 0] }}
          transition={{ duration: 3 / speed, repeat: Infinity, ease: "easeInOut" }}
        />
      </motion.svg>
    </div>
  );
}

/**
 * PRESET 09: ROTATING HALO
 */
function RotatingHalo({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-visible">
       {/* 🌌 Atmospheric Core Glow */}
       <motion.div
        className="absolute w-[300px] h-[300px] bg-apn-navy/30 blur-[100px] rounded-full"
        animate={{ opacity: [0.2, 0.4, 0.2] }}
        transition={{ duration: 8 / speed, repeat: Infinity, ease: "easeInOut" }}
      />
      
      <motion.div
        className="relative w-72 h-72 md:w-96 md:h-96"
        animate={{ rotate: 360 }}
        transition={{ duration: 60 / speed, repeat: Infinity, ease: "linear" }}
      >
        <svg viewBox="0 0 100 100" className="w-full h-full overflow-visible">
          <defs>
            <filter id="halo-glow" x="-20%" y="-20%" width="140%" height="140%">
               <feGaussianBlur stdDeviation="1.5" result="blur" />
               <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Main Cyan Outer Ring */}
          <circle 
            cx="50" cy="50" r="48" 
            fill="none" 
            stroke="hsl(var(--apn-cyan))" 
            strokeWidth="0.5" 
            strokeOpacity="0.4" 
            className="drop-shadow-[0_0_5px_rgba(var(--apn-cyan),0.3)]"
          />
          
          {/* Lime Highlight Segments - Large */}
          <circle 
            cx="50" cy="50" r="48" 
            fill="none" 
            stroke="hsl(var(--apn-lime))" 
            strokeWidth="1.2" 
            strokeDasharray="20 80" 
            strokeLinecap="round"
            filter="url(#halo-glow)"
          />

          {/* Lime Highlight Segments - Small Counter-Flow */}
          <circle 
            cx="50" cy="50" r="48" 
            fill="none" 
            stroke="hsl(var(--apn-lime))" 
            strokeWidth="1" 
            strokeDasharray="5 95" 
            strokeLinecap="round"
            filter="url(#halo-glow)"
          />

          {/* Technical Inner Pulse */}
          <motion.circle 
            cx="50" cy="50" r="40" 
            fill="none" 
            stroke="hsl(var(--apn-cyan))" 
            strokeWidth="0.2" 
            strokeOpacity="0.15" 
            strokeDasharray="1 3"
            animate={{ rotate: -360 }}
            transition={{ duration: 30 / speed, repeat: Infinity, ease: "linear" }}
            style={{ originX: '50px', originY: '50px' }}
          />
        </svg>
      </motion.div>

      {/* Identity Core Node Overlay (Subtle) */}
      <div className="absolute inset-0 flex items-center justify-center opacity-10 pointer-events-none scale-50">
        <Cpu className="w-16 h-16 text-primary" />
      </div>
    </div>
  );
}

/**
 * PRESET 10: DIGITAL CUBE FLOW
 */
function DigitalCubeFlow({ speed, scale }: { speed: number, scale: number }) {
  const cubes = useMemo(() => Array.from({ length: 15 }).map((_, i) => ({
    id: i,
    x: (Math.random() - 0.5) * 400,
    y: (Math.random() - 0.5) * 400,
    z: (Math.random() - 0.5) * 400,
    size: Math.random() * 20 + 10,
    duration: (6 + Math.random() * 8) / speed,
    delay: Math.random() * 4,
    color: i % 3 === 0 ? 'hsl(var(--apn-navy))' : i % 3 === 1 ? 'hsl(var(--apn-cyan))' : 'hsl(var(--apn-lime))'
  })), [speed]);

  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-visible perspective-1000">
      <motion.div
        className="absolute w-[400px] h-[400px] bg-apn-navy/10 blur-[100px] rounded-full"
        animate={{ opacity: [0.1, 0.3, 0.1] }}
        transition={{ duration: 8 / speed, repeat: Infinity, ease: "easeInOut" }}
      />
      <div className="relative w-full h-full preserve-3d">
        {cubes.map((cube) => (
          <motion.div
            key={cube.id}
            className="absolute shadow-2xl border border-white/10"
            style={{ 
              width: cube.size, 
              height: cube.size,
              backgroundColor: cube.color,
              opacity: 0.4
            }}
            initial={{ x: cube.x, y: cube.y, z: cube.z }}
            animate={{
              x: [cube.x, cube.x + 50, cube.x - 50, cube.x],
              y: [cube.y, cube.y - 100, cube.y + 50, cube.y],
              z: [cube.z, cube.z + 100, cube.z],
              rotateX: [0, 90, 180, 270, 360],
              rotateY: [0, 360],
              opacity: [0, 0.6, 0.2, 0.6, 0],
              scale: [0.8, 1.2, 0.8]
            }}
            transition={{
              duration: cube.duration,
              repeat: Infinity,
              delay: cube.delay,
              ease: "easeInOut"
            }}
          />
        ))}
      </div>
    </div>
  );
}

/**
 * PRESET 11: AI PULSE CORE
 */
function AIPulseCore({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-visible">
      {/* 🌌 Outer Navy Glow */}
      <motion.div
        className="absolute w-[400px] h-[400px] bg-apn-navy/20 blur-[120px] rounded-full"
        animate={{ opacity: [0.2, 0.4, 0.2], scale: [0.9, 1.1, 0.9] }}
        transition={{ duration: 8 / speed, repeat: Infinity, ease: "easeInOut" }}
      />
      
      {/* 🌿 Lime Energy Ring */}
      <motion.div
        className="absolute w-64 h-64 md:w-80 md:h-80 rounded-full border-2 border-dashed border-apn-lime/30"
        animate={{ rotate: 360 }}
        transition={{ duration: 30 / speed, repeat: Infinity, ease: "linear" }}
      />

      {/* 💎 Cyan Breathing Pulse */}
      <motion.div
        className="absolute w-48 h-48 md:w-60 md:h-60 rounded-full bg-apn-cyan/5 border border-apn-cyan/20 shadow-[0_0_50px_rgba(var(--apn-cyan),0.2)]"
        animate={{ scale: [1, 1.1, 1], opacity: [0.3, 0.6, 0.3] }}
        transition={{ duration: 4 / speed, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* 🛡️ Core Identity Node */}
      <div className="relative z-10 scale-75 md:scale-90 transition-transform duration-700">
        <BrandVisual />
      </div>
    </div>
  );
}

/**
 * PRESET 12: NETWORK NODE ORBIT
 */
function NetworkNodeOrbit({ speed, scale }: { speed: number, scale: number }) {
  const orbits = [
    { radius: 100, nodes: 3, speedMult: 1, color: 'hsl(var(--apn-cyan))' },
    { radius: 180, nodes: 4, speedMult: -0.6, color: 'hsl(var(--apn-lime))' },
    { radius: 260, nodes: 3, speedMult: 0.4, color: 'hsl(var(--apn-cyan))' },
  ];

  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-visible">
       {/* 🌌 Atmospheric Foundation */}
       <motion.div
        className="absolute w-[500px] h-[500px] bg-apn-navy/20 blur-[120px] rounded-full"
        animate={{ opacity: [0.15, 0.35, 0.15], scale: [0.9, 1.1, 0.9] }}
        transition={{ duration: 10 / speed, repeat: Infinity, ease: "easeInOut" }}
      />

      <svg viewBox="0 0 600 600" className="w-full h-full overflow-visible">
        <defs>
          <filter id="node-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {orbits.map((orbit, oIdx) => (
          <g key={oIdx}>
            {/* Orbit Path */}
            <circle 
              cx="300" cy="300" r={orbit.radius} 
              fill="none" 
              stroke="white" 
              strokeWidth="0.5" 
              strokeOpacity="0.05" 
              strokeDasharray="4 8"
            />
            
            {/* Orbiting Group */}
            <motion.g
              animate={{ rotate: orbit.speedMult > 0 ? 360 : -360 }}
              transition={{ duration: (40 / speed) / Math.abs(orbit.speedMult), repeat: Infinity, ease: "linear" }}
              style={{ originX: '300px', originY: '300px' }}
            >
              {Array.from({ length: orbit.nodes }).map((_, nIdx) => {
                const angle = (nIdx / orbit.nodes) * Math.PI * 2;
                const x = 300 + Math.cos(angle) * orbit.radius;
                const y = 300 + Math.sin(angle) * orbit.radius;
                
                return (
                  <g key={nIdx}>
                    {/* Subtle Connector to Center */}
                    <line 
                      x1="300" y1="300" 
                      x2={x} y2={y} 
                      stroke={orbit.color} 
                      strokeWidth="0.5" 
                      strokeOpacity="0.1" 
                    />
                    
                    {/* The Technical Node */}
                    <motion.circle
                      cx={x} cy={y} r="5"
                      fill={orbit.color}
                      filter="url(#node-glow)"
                      animate={{ scale: [1, 1.2, 1], opacity: [0.6, 1, 0.6] }}
                      transition={{ duration: 3 / speed, repeat: Infinity, delay: nIdx * 0.5 }}
                    />
                  </g>
                );
              })}
            </motion.g>
          </g>
        ))}

        {/* Central Core Sentinel */}
        <motion.circle 
          cx="300" cy="300" r="10" 
          fill="hsl(var(--apn-navy))" 
          stroke="hsl(var(--apn-cyan))" 
          strokeWidth="1"
          animate={{ strokeWidth: [1, 3, 1], opacity: [0.4, 0.8, 0.4] }}
          transition={{ duration: 4 / speed, repeat: Infinity, ease: "easeInOut" }}
        />
      </svg>
    </div>
  );
}

/**
 * PRESET: ORBITAL VORTEX
 */
function OrbitalVortex({ speed, scale }: { speed: number, scale: number }) {
  const icons = [
    { Icon: Zap, color: 'text-apn-lime', x: 220, y: -180 },
    { Icon: Code, color: 'text-apn-cyan', x: -180, y: -120 },
    { Icon: Globe, color: 'text-apn-cyan', x: 200, y: 0 },
    { Icon: Database, color: 'text-apn-cyan', x: -150, y: 150 },
    { Icon: Shield, color: 'text-apn-lime', x: 180, y: 180 },
    { Icon: Cpu, color: 'text-apn-lime', x: 50, y: 280 },
  ];

  return (
    <div className="relative w-full h-full flex items-center justify-center scale-75 md:scale-100">
      <svg width="600" height="600" viewBox="0 0 600 600" className="absolute opacity-40">
        <defs>
          <linearGradient id="vortex-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="hsl(var(--apn-cyan))" />
            <stop offset="100%" stopColor="hsl(var(--apn-lime))" />
          </linearGradient>
        </defs>
        <motion.path
          d="M300,300 C300,100 100,200 100,300 C100,450 300,500 300,300 C300,150 450,100 500,300 C500,450 350,550 300,300"
          stroke="url(#vortex-grad)"
          strokeWidth="2"
          fill="none"
          strokeDasharray="5, 10"
          animate={{ rotate: 360, scale: [1, 1.1, 1] }}
          transition={{ duration: 20 / speed, repeat: Infinity, ease: "linear" }}
        />
      </svg>
      {icons.map((item, i) => (
        <motion.div
          key={i}
          className={cn("absolute p-4 glass-card border-white/10 rounded-2xl shadow-2xl", item.color)}
          initial={{ x: item.x, y: item.y }}
          animate={{ y: [item.y, item.y - 20, item.y], rotate: [0, 5, -5, 0] }}
          transition={{ duration: (4 + i) / speed, repeat: Infinity, ease: "easeInOut", delay: i * 0.2 }}
        >
          <item.Icon className="w-6 h-6" />
        </motion.div>
      ))}
    </div>
  );
}

/**
 * PRESET: NEURAL MESH
 */
function NeuralMesh({ speed, scale }: { speed: number, scale: number }) {
  const [points, setPoints] = useState<{x: string, y: string, d: number}[]>([]);
  useEffect(() => {
    const count = 15;
    setPoints(Array.from({ length: count }).map(() => ({
      x: Math.random() * 100 + "%",
      y: Math.random() * 100 + "%",
      d: (15 / speed) + Math.random() * 10
    })));
  }, [speed]);
  return (
    <div className="relative w-full h-full opacity-60">
      {points.map((p, i) => (
        <motion.div
          key={i}
          className="absolute w-1.5 h-1.5 bg-primary/40 rounded-full"
          initial={{ x: p.x, y: p.y }}
          animate={{ x: [p.x, (Math.random() * 100) + "%", (Math.random() * 100) + "%"], y: [p.y, (Math.random() * 100) + "%", (Math.random() * 100) + "%"] }}
          transition={{ duration: p.d, repeat: Infinity, ease: "linear" }}
        />
      ))}
    </div>
  );
}

/**
 * PRESET: CYBER GRID
 */
function CyberGrid({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-full h-full [perspective:1000px] flex items-center justify-center">
      <motion.div className="absolute w-[200%] h-[200%] opacity-20" style={{ backgroundImage: `linear-gradient(to right, hsl(var(--apn-cyan)) 1px, transparent 1px), linear-gradient(to bottom, hsl(var(--apn-cyan)) 1px, transparent 1px)`, backgroundSize: '50px 50px', rotateX: 60 }} animate={{ y: [0, -50] }} transition={{ duration: 3 / speed, repeat: Infinity, ease: "linear" }} />
    </div>
  );
}

/**
 * PRESET: ORBITAL SYNCH
 */
function OrbitalSynch({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-full h-full flex items-center justify-center">
      {[1, 2, 3].map((i) => (
        <motion.div key={i} className="absolute rounded-full border border-primary/20" style={{ width: i * 80, height: i * 80 }} animate={{ rotate: i % 2 === 0 ? 360 : -360 }} transition={{ duration: (12 + i * 4) / speed, repeat: Infinity, ease: "linear" }}><div className={cn("absolute top-0 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full", i === 1 ? "bg-apn-cyan" : i === 2 ? "bg-apn-lime" : "bg-apn-navy")} /></motion.div>
      ))}
    </div>
  );
}

/**
 * PRESET: DATA ASCENT
 */
function DataAscent({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-full h-full">{Array.from({ length: 20 }).map((_, i) => (<motion.div key={i} className="absolute w-1 h-4 bg-gradient-to-t from-transparent to-apn-cyan/40 rounded-full" initial={{ x: `${Math.random() * 100}%`, y: "110%", opacity: 0 }} animate={{ y: "-20%", opacity: [0, 1, 0] }} transition={{ duration: (4 + Math.random() * 4) / speed, repeat: Infinity, delay: Math.random() * 5, ease: "linear" }} />))}</div>
  );
}

/**
 * PRESET: V8 ENGINE
 */
function V8Engine({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-full h-full flex items-center justify-center"><motion.div className="w-48 h-48 sm:w-64 sm:h-64 border-8 border-dashed border-primary/10 rounded-full flex items-center justify-center" animate={{ rotate: 360 }} transition={{ duration: 20 / speed, repeat: Infinity, ease: "linear" }}><Zap className="w-12 h-12 text-apn-lime opacity-40" /></motion.div></div>
  );
}

/**
 * PRESET: PRISM SHIFT
 */
function PrismShift({ speed, scale }: { speed: number, scale: number }) {
  return (<motion.div className="absolute inset-0 blur-[120px]" animate={{ background: ["radial-gradient(circle, hsla(var(--apn-navy), 0.3) 0%, transparent 70%)", "radial-gradient(circle, hsla(var(--apn-cyan), 0.3) 0%, transparent 70%)", "radial-gradient(circle, hsla(var(--apn-lime), 0.3) 0%, transparent 70%)", "radial-gradient(circle, hsla(var(--apn-navy), 0.3) 0%, transparent 70%)"] }} transition={{ duration: 8 / speed, repeat: Infinity, ease: "easeInOut" }} />);
}

/**
 * PRESET: RADAR OVERSIGHT
 */
function RadarOversight({ speed, scale }: { speed: number, scale: number }) {
  return (<div className="relative w-full h-full flex items-center justify-center"><div className="absolute w-64 h-64 sm:w-80 sm:h-80 border border-primary/20 rounded-full" /><motion.div className="absolute w-[400px] h-[400px] bg-gradient-to-tr from-apn-cyan/20 to-transparent rounded-full origin-center" style={{ clipPath: 'polygon(50% 50%, 100% 0, 100% 100%)' }} animate={{ rotate: 360 }} transition={{ duration: 4 / speed, repeat: Infinity, ease: "linear" }} /></div>);
}

/**
 * PRESET: HEX FLOW
 */
function HexFlow({ speed, scale }: { speed: number, scale: number }) {
  return (<div className="absolute inset-0 opacity-10" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M30 0l25.98 15v30L30 60 4.02 45V15z' fill-opacity='0.1' fill='%230DAFBE'/%3E%3C/svg%3E")`, backgroundSize: '80px 80px' }}><motion.div className="w-full h-full bg-gradient-to-b from-transparent via-apn-lime/40 to-transparent" animate={{ y: ['-100%', '100%'] }} transition={{ duration: 15 / speed, repeat: Infinity, ease: "linear" }} /></div>);
}

/**
 * PRESET: COSMIC DUST
 */
function CosmicDust({ speed, scale }: { speed: number, scale: number }) {
  return (<div className="relative w-full h-full overflow-hidden">{Array.from({ length: 50 }).map((_, i) => (<motion.div key={i} className="absolute bg-apn-cyan/30 rounded-full" style={{ width: Math.random() * 3, height: Math.random() * 3, left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%` }} animate={{ scale: [1, 2, 1], opacity: [0.1, 0.4, 0.1] }} transition={{ duration: (2 + Math.random() * 3) / speed, repeat: Infinity, delay: Math.random() * 5 }} />))}</div>);
}
