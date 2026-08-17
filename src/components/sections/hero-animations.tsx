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
      
      // NEW PRESETS 36-40
      case 'NEURAL_DATA_SPHERE': return <NeuralDataSphere speed={speed} scale={intensity} />;
      case 'KINETIC_TECH_DOME': return <KineticTechDome speed={speed} scale={intensity} />;
      case 'ORBITAL_CIRCUIT_NODE': return <OrbitalCircuitNode speed={speed} scale={intensity} />;
      case 'SYNAPTIC_ARRAY_MESH': return <SynapticArrayMesh speed={speed} scale={intensity} />;
      case 'GLOBAL_TELEMETRY_ORB': return <GlobalTelemetryOrb speed={speed} scale={intensity} />;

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

// ... (previous helper components 01-35 OMITTED for brevity as they are unchanged)

/**
 * PRESET 36: NEURAL DATA SPHERE (Inspired by provided imagery)
 */
function NeuralDataSphere({ speed, scale }: { speed: number, scale: number }) {
  const points = useMemo(() => {
    const list = [];
    const count = 150;
    const radius = 180;
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const r = radius * Math.sqrt(Math.random());
      list.push({
        x: Math.cos(angle) * r,
        y: Math.sin(angle) * r,
        size: Math.random() * 2 + 1,
        color: Math.random() > 0.8 ? 'hsl(var(--apn-lime))' : 'hsl(var(--apn-cyan))',
        delay: Math.random() * 2
      });
    }
    return list;
  }, []);

  return (
    <div className="relative w-96 h-96 flex items-center justify-center">
      <motion.div
        className="absolute inset-0 bg-primary/5 blur-[80px] rounded-full"
        animate={{ opacity: [0.2, 0.4, 0.2] }}
        transition={{ duration: 8 / speed, repeat: Infinity }}
      />
      <motion.svg 
        viewBox="-200 -200 400 400" 
        className="w-full h-full overflow-visible"
        animate={{ rotate: 360 }}
        transition={{ duration: 40 / speed, repeat: Infinity, ease: "linear" }}
      >
         {points.map((p, i) => (
           <motion.circle
            key={i}
            cx={p.x}
            cy={p.y}
            r={p.size}
            fill={p.color}
            animate={{ opacity: [0.2, 1, 0.2], scale: [1, 1.2, 1] }}
            transition={{ duration: 3 / speed, repeat: Infinity, delay: p.delay }}
           />
         ))}
         {/* Subtle connection arcs */}
         <path d="M-150,0 A150,150 0 0,1 150,0" fill="none" stroke="hsl(var(--apn-cyan))" strokeWidth="0.5" strokeOpacity="0.1" />
         <path d="M0,-150 A150,150 0 0,1 0,150" fill="none" stroke="hsl(var(--apn-lime))" strokeWidth="0.5" strokeOpacity="0.1" />
      </motion.svg>
    </div>
  );
}

/**
 * PRESET 37: KINETIC TECH DOME
 */
function KineticTechDome({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-80 h-80 flex items-center justify-center perspective-1000">
       <motion.div
        className="w-full h-full relative"
        animate={{ rotateY: 360 }}
        transition={{ duration: 25 / speed, repeat: Infinity, ease: "linear" }}
       >
          <svg viewBox="0 0 100 100" className="w-full h-full opacity-60">
             <circle cx="50" cy="50" r="48" fill="none" stroke="hsl(var(--apn-cyan))" strokeWidth="0.2" strokeDasharray="1 3" />
             {Array.from({ length: 12 }).map((_, i) => {
               const angle = (i / 12) * Math.PI * 2;
               const x = 50 + Math.cos(angle) * 48;
               const y = 50 + Math.sin(angle) * 48;
               return (
                 <motion.circle 
                  key={i} cx={x} cy={y} r="1.5" 
                  fill={i % 3 === 0 ? "hsl(var(--apn-lime))" : "hsl(var(--apn-cyan))"} 
                  animate={{ opacity: [0.3, 1, 0.3] }} 
                  transition={{ duration: 2 / speed, repeat: Infinity, delay: i * 0.1 }} 
                 />
               );
             })}
          </svg>
       </motion.div>
       <div className="absolute inset-0 flex items-center justify-center scale-50">
          <BrandVisual />
       </div>
    </div>
  );
}

/**
 * PRESET 38: ORBITAL CIRCUIT NODE
 */
function OrbitalCircuitNode({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-80 h-80">
       {[100, 160, 220].map((r, i) => (
         <motion.div
          key={i}
          className="absolute inset-0 flex items-center justify-center"
          animate={{ rotate: i % 2 === 0 ? 360 : -360 }}
          transition={{ duration: (30 + i * 10) / speed, repeat: Infinity, ease: "linear" }}
         >
            <div className="relative border border-primary/10 rounded-full" style={{ width: r, height: r }}>
               <motion.div
                className={cn("absolute top-0 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full", i % 2 === 0 ? "bg-apn-lime shadow-[0_0_10px_rgba(var(--apn-lime),0.5)]" : "bg-apn-cyan shadow-[0_0_10px_rgba(var(--apn-cyan),0.5)]")}
                animate={{ scale: [1, 1.3, 1] }}
                transition={{ duration: 1 / speed, repeat: Infinity }}
               />
            </div>
         </motion.div>
       ))}
       <div className="absolute inset-0 flex items-center justify-center">
          <Zap className="w-8 h-8 text-primary/30" />
       </div>
    </div>
  );
}

/**
 * PRESET 39: SYNAPTIC ARRAY MESH
 */
function SynapticArrayMesh({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
       <div className="grid grid-cols-8 gap-4 opacity-20">
          {Array.from({ length: 64 }).map((_, i) => (
            <motion.div
              key={i}
              className="w-2 h-2 rounded-full bg-primary"
              animate={{
                opacity: [0.1, 1, 0.1],
                scale: [1, 1.5, 1],
                backgroundColor: i % 7 === 0 ? 'hsl(var(--apn-lime))' : 'hsl(var(--apn-cyan))'
              }}
              transition={{
                duration: (4 + Math.random() * 4) / speed,
                repeat: Infinity,
                delay: Math.random() * 10
              }}
            />
          ))}
       </div>
    </div>
  );
}

/**
 * PRESET 40: GLOBAL TELEMETRY ORB
 */
function GlobalTelemetryOrb({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-80 h-80 flex items-center justify-center">
       <motion.div
        className="absolute inset-0 rounded-full border-2 border-primary/10"
        animate={{ rotate: 360 }}
        transition={{ duration: 60 / speed, repeat: Infinity, ease: "linear" }}
       >
          <Globe className="w-full h-full text-primary/10" />
       </motion.div>
       <motion.div
        className="relative z-10 p-12 glass-card rounded-[4rem] border-primary/20 shadow-2xl"
        animate={{ scale: [1, 1.05, 1] }}
        transition={{ duration: 5 / speed, repeat: Infinity, ease: "easeInOut" }}
       >
          <Target className="w-16 h-16 text-primary" />
       </motion.div>
       {Array.from({ length: 4 }).map((_, i) => (
         <motion.div
          key={i}
          className="absolute w-[2px] h-20 bg-gradient-to-t from-apn-lime to-transparent"
          style={{ rotate: i * 90, originY: '140px' }}
          animate={{ height: ['40px', '80px', '40px'], opacity: [0.2, 0.8, 0.2] }}
          transition={{ duration: (2 + i) / speed, repeat: Infinity, ease: "easeInOut" }}
         />
       ))}
    </div>
  );
}
