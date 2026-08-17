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
  Users,
  Search,
  Target,
  ArrowDown,
  ShieldCheck,
  Radio,
  Monitor,
  Box,
  Binary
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
      case 'DIGITAL_CUBE_FLOW': return <DigitalCubeFlow speed={speed} scale={intensity} />;
      case 'AI_PULSE_CORE': return <AIPulseCore speed={speed} scale={intensity} />;
      case 'NETWORK_NODE_ORBIT': return <NetworkNodeOrbit speed={speed} scale={intensity} />;
      case 'CYBER_RIBBON': return <CyberRibbon speed={speed} scale={intensity} />;
      case 'ENERGY_RING_STACK': return <EnergyRingStack speed={speed} scale={intensity} />;
      case 'PIXEL_STREAM': return <PixelStream speed={speed} scale={intensity} />;
      
      // NEW PRESETS 16-35
      case 'GLOBAL_CONNECT': return <GlobalConnect speed={speed} scale={intensity} />;
      case 'DIGITAL_SENTINEL': return <DigitalSentinel speed={speed} scale={intensity} />;
      case 'QUANTUM_ORBIT': return <QuantumOrbit speed={speed} scale={intensity} />;
      case 'MATRIX_GRID': return <MatrixGrid speed={speed} scale={intensity} />;
      case 'STAR_STREAKS': return <StarStreaks speed={speed} scale={intensity} />;
      case 'PULSE_RADAR': return <PulseRadar speed={speed} scale={intensity} />;
      case 'FLOATING_LAYERS': return <FloatingLayers speed={speed} scale={intensity} />;
      case 'HEX_SHIELD': return <HexShield speed={speed} scale={intensity} />;
      case 'DATA_RAIN': return <DataRain speed={speed} scale={intensity} />;
      case 'LIQUID_METAL': return <LiquidMetal speed={speed} scale={intensity} />;
      case 'GEOMETRIC_CORE': return <GeometricCore speed={speed} scale={intensity} />;
      case 'WAVE_INTERFERENCE': return <WaveInterference speed={speed} scale={intensity} />;
      case 'ENGINE_V8': return <EngineV8 speed={speed} scale={intensity} />;
      case 'SATELLITE_SWARM': return <SatelliteSwarm speed={speed} scale={intensity} />;
      case 'FIBER_OPTIC': return <FiberOptic speed={speed} scale={intensity} />;
      case 'CIRCUIT_PATH': return <CircuitPath speed={speed} scale={intensity} />;
      case 'HOLOGRAM_HUD': return <HologramHud speed={speed} scale={intensity} />;
      case 'SONAR_SCAN': return <SonarScan speed={speed} scale={intensity} />;
      case 'PARTICLE_STORM': return <ParticleStorm speed={speed} scale={intensity} />;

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
          <motion.path
            d="M100,0 Q180,150 100,300 Q20,450 100,600"
            fill="none"
            stroke="hsl(var(--apn-cyan))"
            strokeWidth="3"
            strokeDasharray="1, 8"
            strokeLinecap="round"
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
            animate={{ strokeDashoffset: [0, 100] }}
            transition={{ duration: 10 / speed, repeat: Infinity, ease: "linear" }}
          />
        </svg>
      </motion.div>
    </div>
  );
}

/**
 * PRESET 03: APN ORBIT RINGS
 */
function APNOrbitRings({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-full h-full flex items-center justify-center">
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
      <div className="relative z-10 scale-[0.75]">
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
    { x: 100, y: 100, active: true }, { x: 300, y: 150, active: false }, 
    { x: 500, y: 120, active: true }, { x: 200, y: 350, active: false }, 
    { x: 450, y: 400, active: true }, { x: 150, y: 550, active: false }
  ], []);

  return (
    <div className="relative w-full h-full">
      <svg viewBox="0 0 600 600" className="w-full h-full">
        {nodes.map((n, i) => nodes.slice(i + 1).map((m, j) => (
          <motion.line
            key={`${i}-${j}`}
            x1={n.x} y1={n.y} x2={m.x} y2={m.y}
            stroke="hsl(var(--apn-cyan))"
            strokeWidth="0.5"
            strokeOpacity="0.2"
          />
        )))}
        {nodes.map((n, i) => (
          <motion.circle
            key={i} cx={n.x} cy={n.y} r={n.active ? 4 : 2}
            fill={n.active ? "hsl(var(--apn-lime))" : "hsl(var(--apn-cyan))"}
            animate={n.active ? { opacity: [0.4, 1, 0.4] } : {}}
            transition={{ duration: 2 / speed, repeat: Infinity }}
          />
        ))}
      </svg>
    </div>
  );
}

/**
 * PRESET 05: FLOATING TECH PARTICLES
 */
function FloatingTechParticles({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-full h-full">
      {Array.from({ length: 20 }).map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-1 h-1 bg-primary/40 rounded-full"
          style={{ 
            left: `${Math.random() * 100}%`, 
            top: `${Math.random() * 100}%` 
          }}
          animate={{ 
            y: [0, -100, 0],
            opacity: [0, 1, 0],
            scale: [1, 1.5, 1]
          }}
          transition={{ 
            duration: (10 + Math.random() * 10) / speed, 
            repeat: Infinity,
            delay: Math.random() * 5
          }}
        />
      ))}
    </div>
  );
}

/**
 * PRESET 06: NEON ENERGY WAVES
 */
function NeonEnergyWaves({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-full h-full">
      <svg viewBox="0 0 800 400" className="w-full h-full">
        <motion.path
          d="M0,200 Q200,100 400,200 T800,200"
          fill="none"
          stroke="hsl(var(--apn-cyan))"
          strokeWidth="2"
          animate={{ d: ["M0,200 Q200,150 400,200 T800,200", "M0,200 Q200,50 400,200 T800,200", "M0,200 Q200,150 400,200 T800,200"] }}
          transition={{ duration: 10 / speed, repeat: Infinity }}
        />
        <motion.path
          d="M0,220 Q200,120 400,220 T800,220"
          fill="none"
          stroke="hsl(var(--apn-lime))"
          strokeWidth="1"
          strokeOpacity="0.5"
          animate={{ d: ["M0,220 Q200,170 400,220 T800,220", "M0,220 Q200,70 400,220 T800,220", "M0,220 Q200,170 400,220 T800,220"] }}
          transition={{ duration: 12 / speed, repeat: Infinity, delay: 1 }}
        />
      </svg>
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
        className="w-full h-full rounded-full glass-card bg-primary/10 border-white/20 backdrop-blur-md shadow-2xl relative overflow-hidden"
        animate={{ y: [0, -15, 0] }}
        transition={{ duration: 6 / speed, repeat: Infinity, ease: "easeInOut" }}
      >
        <div className="absolute inset-0 bg-gradient-to-tr from-apn-navy/40 to-transparent" />
        <div className="relative z-10 flex items-center justify-center h-full scale-[0.7]">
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
    <div className="relative w-full h-full overflow-hidden opacity-30">
      {Array.from({ length: 5 }).map((_, i) => (
        <motion.div
          key={i}
          className="absolute h-[2px] bg-gradient-to-r from-transparent via-primary to-transparent w-full"
          style={{ top: `${20 * i}%` }}
          animate={{ x: ['-100%', '100%'] }}
          transition={{ duration: (4 + i) / speed, repeat: Infinity, ease: "linear", delay: i }}
        />
      ))}
    </div>
  );
}

/**
 * PRESET 09: ROTATING HALO
 */
function RotatingHalo({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-72 h-72 flex items-center justify-center">
      <motion.div
        className="absolute inset-0 rounded-full border-4 border-dashed border-primary/20"
        animate={{ rotate: 360 }}
        transition={{ duration: 40 / speed, repeat: Infinity, ease: "linear" }}
      />
      <motion.div
        className="absolute inset-4 rounded-full border-2 border-apn-lime/30"
        animate={{ rotate: -360 }}
        transition={{ duration: 60 / speed, repeat: Infinity, ease: "linear" }}
      />
      <div className="relative z-10 scale-75">
        <BrandVisual />
      </div>
    </div>
  );
}

/**
 * PRESET 10: DIGITAL CUBE FLOW
 */
function DigitalCubeFlow({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-full h-full">
      {Array.from({ length: 15 }).map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-8 h-8 border border-primary/20 bg-primary/5 rounded-lg flex items-center justify-center"
          style={{ left: `${Math.random() * 80}%`, top: `${Math.random() * 80}%` }}
          animate={{ 
            y: [0, -50, 0],
            rotate: [0, 90, 180],
            opacity: [0.2, 0.6, 0.2]
          }}
          transition={{ duration: (8 + i) / speed, repeat: Infinity }}
        >
          <Code className="w-3 h-3 text-primary/40" />
        </motion.div>
      ))}
    </div>
  );
}

/**
 * PRESET 11: AI PULSE CORE
 */
function AIPulseCore({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-64 h-64 flex items-center justify-center">
      <motion.div
        className="absolute inset-0 rounded-full bg-primary/5 border border-primary/20 shadow-[0_0_50px_rgba(var(--primary),0.2)]"
        animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
        transition={{ duration: 4 / speed, repeat: Infinity }}
      />
      <div className="relative z-10 scale-75">
        <BrandVisual />
      </div>
    </div>
  );
}

/**
 * PRESET 12: NETWORK NODE ORBIT
 */
function NetworkNodeOrbit({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-72 h-72">
      <motion.div
        className="absolute inset-0 rounded-full border border-border"
        animate={{ rotate: 360 }}
        transition={{ duration: 30 / speed, repeat: Infinity, ease: "linear" }}
      >
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-4 h-4 bg-primary rounded-full shadow-lg shadow-primary/40" />
      </motion.div>
      <div className="absolute inset-0 flex items-center justify-center">
         <Cpu className="w-12 h-12 text-primary opacity-20" />
      </div>
    </div>
  );
}

/**
 * PRESET 13: CYBER RIBBON
 */
function CyberRibbon({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-full h-[200px] flex items-center justify-center overflow-hidden">
      <motion.div
        className="w-[120%] h-full bg-gradient-to-r from-transparent via-primary/20 to-transparent skew-y-[-10deg]"
        animate={{ x: ['-50%', '50%'] }}
        transition={{ duration: 15 / speed, repeat: Infinity, ease: "easeInOut" }}
      />
    </div>
  );
}

/**
 * PRESET 14: ENERGY RING STACK
 */
function EnergyRingStack({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="flex flex-col items-center gap-2">
      {[1, 2, 3].map(i => (
        <motion.div
          key={i}
          className="w-48 h-2 bg-primary/20 rounded-full border border-primary/40"
          animate={{ scaleX: [1, 1.2, 1], opacity: [0.3, 0.8, 0.3] }}
          transition={{ duration: (2 + i) / speed, repeat: Infinity }}
        />
      ))}
    </div>
  );
}

/**
 * PRESET 15: PIXEL STREAM
 */
function PixelStream({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-full h-[300px] flex flex-wrap gap-1 p-8 opacity-20">
      {Array.from({ length: 100 }).map((_, i) => (
        <motion.div
          key={i}
          className="w-2 h-2 bg-primary"
          animate={{ opacity: [0.1, 0.8, 0.1] }}
          transition={{ duration: 2 / speed, repeat: Infinity, delay: Math.random() * 5 }}
        />
      ))}
    </div>
  );
}

/**
 * PRESET 16: GLOBAL CONNECT (Globe Mesh)
 */
function GlobalConnect({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-72 h-72 md:w-96 md:h-96 flex items-center justify-center">
      <motion.div
        className="absolute inset-0 bg-primary/10 blur-[80px] rounded-full"
        animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
        transition={{ duration: 10 / speed, repeat: Infinity }}
      />
      <motion.div
        className="w-full h-full relative"
        animate={{ rotate: 360 }}
        transition={{ duration: 60 / speed, repeat: Infinity, ease: "linear" }}
      >
        <Globe className="w-full h-full text-primary/40" />
        <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full opacity-60">
           <circle cx="50" cy="50" r="48" fill="none" stroke="hsl(var(--apn-cyan))" strokeWidth="0.1" strokeDasharray="2 4" />
           {Array.from({ length: 8 }).map((_, i) => {
             const angle = (i / 8) * Math.PI * 2;
             const x = 50 + Math.cos(angle) * 48;
             const y = 50 + Math.sin(angle) * 48;
             return <motion.circle key={i} cx={x} cy={y} r="0.5" fill="hsl(var(--apn-lime))" animate={{ opacity: [0.2, 1, 0.2] }} transition={{ duration: 2 / speed, repeat: Infinity, delay: i * 0.2 }} />;
           })}
        </svg>
      </motion.div>
    </div>
  );
}

/**
 * PRESET 17: DIGITAL SENTINEL (Hand Interface)
 */
function DigitalSentinel({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center">
       <motion.div
        className="relative z-10 p-12 glass-card rounded-[3rem] border-primary/20 shadow-2xl"
        animate={{ y: [0, -10, 0] }}
        transition={{ duration: 5 / speed, repeat: Infinity, ease: "easeInOut" }}
       >
          <BrandVisual />
       </motion.div>
       <div className="absolute inset-0 flex items-center justify-center opacity-30">
          {Array.from({ length: 6 }).map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-[2px] bg-gradient-to-t from-primary to-transparent"
              style={{ 
                height: '40%', 
                left: `${20 + i * 12}%`,
                bottom: 0,
                transformOrigin: 'bottom'
              }}
              animate={{ 
                height: ['30%', '50%', '30%'],
                rotate: [(i-3) * 5, (i-3) * 8, (i-3) * 5]
              }}
              transition={{ duration: (4 + i) / speed, repeat: Infinity, ease: "easeInOut" }}
            />
          ))}
       </div>
    </div>
  );
}

/**
 * PRESET 18: QUANTUM ORBIT (Multi-axis Rings)
 */
function QuantumOrbit({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-80 h-80 flex items-center justify-center perspective-1000">
       {[0, 45, 90, 135].map((angle, i) => (
         <motion.div
          key={i}
          className="absolute w-full h-full rounded-full border border-primary/20"
          style={{ rotateX: angle, rotateY: angle }}
          animate={{ rotateZ: 360 }}
          transition={{ duration: (20 + i * 5) / speed, repeat: Infinity, ease: "linear" }}
         >
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-2 h-2 bg-apn-cyan rounded-full shadow-[0_0_15px_rgba(var(--apn-cyan),0.5)]" />
         </motion.div>
       ))}
       <div className="relative z-10 scale-50">
          <BrandVisual />
       </div>
    </div>
  );
}

/**
 * PRESET 19: MATRIX GRID (Flowing Perspective)
 */
function MatrixGrid({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-full h-full overflow-hidden perspective-1000 bg-black/10 rounded-[3rem]">
       <motion.div
        className="absolute inset-x-0 top-0 bottom-0 origin-top bg-[linear-gradient(to_right,rgba(8,42,82,0.1)_1px,transparent_1px),linear-gradient(to_bottom,rgba(8,42,82,0.1)_1px,transparent_1px)] bg-[size:40px_40px]"
        style={{ rotateX: '60deg' }}
        animate={{ backgroundPositionY: [0, 40] }}
        transition={{ duration: 2 / speed, repeat: Infinity, ease: "linear" }}
       />
       <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
    </div>
  );
}

/**
 * PRESET 20: STAR STREAKS (FTL Data)
 */
function StarStreaks({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-full h-full overflow-hidden flex items-center justify-center">
       {Array.from({ length: 40 }).map((_, i) => (
         <motion.div
          key={i}
          className="absolute h-[1px] bg-primary"
          style={{ 
            width: `${Math.random() * 100 + 50}px`,
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            opacity: Math.random() * 0.5
          }}
          animate={{ x: ['100vw', '-200vw'] }}
          transition={{ duration: (1 + Math.random() * 2) / speed, repeat: Infinity, ease: "linear", delay: Math.random() * 5 }}
         />
       ))}
    </div>
  );
}

/**
 * PRESET 21: PULSE RADAR
 */
function PulseRadar({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-80 h-80 flex items-center justify-center">
       {Array.from({ length: 4 }).map((_, i) => (
         <motion.div
          key={i}
          className="absolute rounded-full border border-primary/30"
          initial={{ width: 0, height: 0, opacity: 1 }}
          animate={{ width: 320, height: 320, opacity: 0 }}
          transition={{ duration: 4 / speed, repeat: Infinity, delay: i * 1, ease: "easeOut" }}
         />
       ))}
       <Target className="w-12 h-12 text-primary/40" />
    </div>
  );
}

/**
 * PRESET 22: FLOATING LAYERS (3D Sheets)
 */
function FloatingLayers({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-full h-full flex items-center justify-center perspective-1000">
       {[0, 1, 2].map(i => (
         <motion.div
          key={i}
          className="absolute w-64 h-48 bg-primary/5 border border-primary/20 rounded-3xl backdrop-blur-sm"
          animate={{ 
            z: [i * -50, i * -50 + 20, i * -50],
            rotateX: [15, 25, 15],
            rotateY: [-10, 10, -10],
            opacity: [0.3, 0.6, 0.3]
          }}
          transition={{ duration: (6 + i * 2) / speed, repeat: Infinity, ease: "easeInOut" }}
         />
       ))}
    </div>
  );
}

/**
 * PRESET 23: HEX SHIELD
 */
function HexShield({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-80 h-80 flex items-center justify-center">
       <svg viewBox="0 0 100 100" className="w-full h-full opacity-20">
          <pattern id="hex" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
             <path d="M5 0L10 2.5V7.5L5 10L0 7.5V2.5L5 0Z" fill="none" stroke="currentColor" strokeWidth="0.2" className="text-primary" />
          </pattern>
          <motion.circle 
            cx="50" cy="50" r="48" 
            fill="url(#hex)" 
            animate={{ rotate: 360 }}
            transition={{ duration: 60 / speed, repeat: Infinity, ease: "linear" }}
          />
       </svg>
       <div className="absolute inset-0 flex items-center justify-center scale-75">
          <BrandVisual />
       </div>
    </div>
  );
}

/**
 * PRESET 24: DATA RAIN
 */
function DataRain({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-full h-full overflow-hidden flex justify-around opacity-40">
       {Array.from({ length: 20 }).map((_, i) => (
         <motion.div
          key={i}
          className="w-1 bg-gradient-to-b from-primary/80 to-transparent rounded-full"
          style={{ height: `${Math.random() * 100 + 50}px` }}
          animate={{ y: ['-200%', '800%'] }}
          transition={{ duration: (2 + Math.random() * 3) / speed, repeat: Infinity, ease: "linear", delay: Math.random() * 5 }}
         />
       ))}
    </div>
  );
}

/**
 * PRESET 25: LIQUID METAL
 */
function LiquidMetal({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-72 h-72 flex items-center justify-center">
       <motion.div
        className="w-full h-full bg-[#05162d] shadow-2xl border-4 border-white/20"
        animate={{
          borderRadius: ["40% 60% 70% 30% / 40% 50% 60% 50%", "60% 40% 30% 70% / 50% 60% 40% 50%"],
          scale: [1, 1.05, 1],
          rotate: [0, 5, 0]
        }}
        transition={{ duration: 8 / speed, repeat: Infinity, ease: "easeInOut" }}
       >
          <div className="absolute inset-0 bg-gradient-to-tr from-apn-cyan/20 via-white/5 to-white/20 pointer-events-none" />
       </motion.div>
    </div>
  );
}

/**
 * PRESET 26: GEOMETRIC CORE
 */
function GeometricCore({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-64 h-64 flex items-center justify-center perspective-1000">
       <motion.div
        className="w-48 h-48 border-2 border-primary/40 bg-primary/5 rounded-2xl"
        animate={{ rotateX: 360, rotateY: 360 }}
        transition={{ duration: 20 / speed, repeat: Infinity, ease: "linear" }}
       />
       <motion.div
        className="absolute w-32 h-32 border border-apn-lime/40 bg-apn-lime/5 rounded-full"
        animate={{ rotateX: -360, rotateY: -360 }}
        transition={{ duration: 15 / speed, repeat: Infinity, ease: "linear" }}
       />
    </div>
  );
}

/**
 * PRESET 27: WAVE INTERFERENCE
 */
function WaveInterference({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-full h-full opacity-50">
       <svg viewBox="0 0 800 400" className="w-full h-full">
          {Array.from({ length: 4 }).map((_, i) => (
            <motion.path
              key={i}
              d="M0,200 C200,100 400,300 800,200"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.5"
              className="text-primary"
              animate={{ d: ["M0,200 C200,100 400,300 800,200", "M0,200 C200,300 400,100 800,200", "M0,200 C200,100 400,300 800,200"] }}
              transition={{ duration: (8 + i * 2) / speed, repeat: Infinity, ease: "easeInOut" }}
            />
          ))}
       </svg>
    </div>
  );
}

/**
 * PRESET 28: ENGINE V8
 */
function EngineV8({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-80 h-80 flex items-center justify-center">
       <motion.div
        className="w-40 h-40 bg-primary/20 rounded-full flex items-center justify-center border-4 border-primary/40 shadow-[0_0_80px_rgba(var(--primary),0.3)]"
        animate={{ scale: [1, 1.1, 1] }}
        transition={{ duration: 1 / speed, repeat: Infinity }}
       >
          <Cpu className="w-16 h-16 text-primary" />
       </motion.div>
       {Array.from({ length: 8 }).map((_, i) => (
         <motion.div
          key={i}
          className="absolute w-2 h-16 bg-primary/40 rounded-full"
          style={{ rotate: i * 45, originY: '140px' }}
          animate={{ opacity: [0.3, 1, 0.3], height: ['64px', '80px', '64px'] }}
          transition={{ duration: 0.5 / speed, repeat: Infinity, delay: i * 0.1 }}
         />
       ))}
    </div>
  );
}

/**
 * PRESET 29: SATELLITE SWARM
 */
function SatelliteSwarm({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-full h-full flex items-center justify-center">
       {Array.from({ length: 30 }).map((_, i) => (
         <motion.div
          key={i}
          className="absolute w-1.5 h-1.5 bg-apn-cyan rounded-full shadow-[0_0_10px_rgba(var(--apn-cyan),0.8)]"
          animate={{
            rotate: [0, 360],
            scale: [1, 1.5, 1],
          }}
          style={{ originX: '200px', originY: '200px', left: '50%', top: '50%', x: '-100px', y: '-100px' }}
          transition={{ duration: (2 + Math.random() * 5) / speed, repeat: Infinity, ease: "linear", delay: Math.random() * 5 }}
         />
       ))}
    </div>
  );
}

/**
 * PRESET 30: COSMIC DUST
 */
function CosmicDust({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-full h-full">
       {Array.from({ length: 150 }).map((_, i) => (
         <motion.div
          key={i}
          className="absolute w-[1px] h-[1px] bg-white"
          style={{ left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%` }}
          animate={{ opacity: [0, 0.8, 0] }}
          transition={{ duration: (3 + Math.random() * 5) / speed, repeat: Infinity, delay: Math.random() * 10 }}
         />
       ))}
    </div>
  );
}

/**
 * PRESET 31: FIBER OPTIC
 */
function FiberOptic({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-full h-full overflow-hidden opacity-40">
       <svg viewBox="0 0 800 600" className="w-full h-full">
          {Array.from({ length: 12 }).map((_, i) => (
            <motion.path
              key={i}
              d={`M${Math.random() * 800},0 Q${Math.random() * 800},300 ${Math.random() * 800},600`}
              fill="none"
              stroke="hsl(var(--apn-cyan))"
              strokeWidth="0.5"
              strokeDasharray="100 200"
              animate={{ strokeDashoffset: [0, -600] }}
              transition={{ duration: (5 + i) / speed, repeat: Infinity, ease: "linear" }}
            />
          ))}
       </svg>
    </div>
  );
}

/**
 * PRESET 32: CIRCUIT PATH
 */
function CircuitPath({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-full h-full opacity-30">
       <svg viewBox="0 0 400 400" className="w-full h-full">
          <motion.path
            d="M50,50 L150,50 L150,150 L250,150 L250,250"
            fill="none"
            stroke="hsl(var(--apn-lime))"
            strokeWidth="2"
            strokeDasharray="10 20"
            animate={{ strokeDashoffset: [0, -30] }}
            transition={{ duration: 1 / speed, repeat: Infinity, ease: "linear" }}
          />
          <motion.path
            d="M350,350 L250,350 L250,250 L150,250 L150,150"
            fill="none"
            stroke="hsl(var(--apn-cyan))"
            strokeWidth="2"
            strokeDasharray="10 20"
            animate={{ strokeDashoffset: [0, 30] }}
            transition={{ duration: 1.2 / speed, repeat: Infinity, ease: "linear" }}
          />
       </svg>
    </div>
  );
}

/**
 * PRESET 33: HOLOGRAM HUD
 */
function HologramHud({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-96 h-96 flex flex-col items-center justify-center gap-6 opacity-60">
       <div className="flex gap-4">
          <div className="w-20 h-2 bg-primary/20 rounded-full animate-pulse" />
          <div className="w-12 h-2 bg-apn-cyan/20 rounded-full animate-pulse delay-75" />
       </div>
       <div className="w-64 h-64 rounded-full border-4 border-primary/10 flex items-center justify-center relative">
          <motion.div 
            className="absolute inset-0 rounded-full border-t-4 border-primary/40"
            animate={{ rotate: 360 }}
            transition={{ duration: 10 / speed, repeat: Infinity, ease: "linear" }}
          />
          <Binary className="w-24 h-24 text-primary/30" />
       </div>
       <div className="text-[10px] font-mono text-primary/40 uppercase tracking-[0.5em]">SYSTEM ACCESS LEVEL 8</div>
    </div>
  );
}

/**
 * PRESET 34: SONAR SCAN
 */
function SonarScan({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-80 h-80 flex items-center justify-center">
       <div className="absolute inset-0 border border-primary/10 rounded-full" />
       <motion.div
        className="absolute inset-0 border-t-4 border-primary/60 rounded-full shadow-[0_0_30px_rgba(var(--primary),0.4)]"
        animate={{ rotate: 360 }}
        transition={{ duration: 4 / speed, repeat: Infinity, ease: "linear" }}
       />
       <Search className="w-16 h-16 text-primary/20" />
    </div>
  );
}

/**
 * PRESET 35: PARTICLE STORM
 */
function ParticleStorm({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
       {Array.from({ length: 100 }).map((_, i) => (
         <motion.div
          key={i}
          className="absolute w-1 h-1 bg-white/20 rounded-full"
          style={{ left: '50%', top: '50%' }}
          animate={{
            x: [(Math.random() - 0.5) * 800, (Math.random() - 0.5) * 800],
            y: [(Math.random() - 0.5) * 800, (Math.random() - 0.5) * 800],
            opacity: [0, 1, 0],
            scale: [0, 2, 0]
          }}
          transition={{ duration: (1 + Math.random() * 2) / speed, repeat: Infinity, delay: Math.random() * 5 }}
         />
       ))}
       <Zap className="w-24 h-24 text-primary animate-pulse" />
    </div>
  );
}
