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
  Binary,
  Star,
  Orbit,
  MousePointer2,
  Smartphone,
  Layout,
  Terminal,
  Server,
  Workflow,
  Sparkles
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
      
      // BATCH 2: Technical Expansion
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
      
      // BATCH 3: Real View Imagery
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

// =========================================================================
// HELPER COMPONENTS: BATCH 1 (1-16)
// =========================================================================

function LiquidGlassBlob({ speed, scale }: { speed: number, scale: number }) {
  return (
    <motion.div 
      className="w-72 h-72 bg-gradient-to-br from-primary/40 to-apn-cyan/20 backdrop-blur-3xl border border-white/20 shadow-2xl"
      animate={{
        borderRadius: [
          "40% 60% 70% 30% / 40% 50% 60% 50%",
          "60% 40% 30% 70% / 50% 60% 40% 50%",
          "40% 60% 70% 30% / 40% 50% 60% 50%"
        ],
        rotate: 360
      }}
      transition={{ duration: 20 / speed, repeat: Infinity, ease: "linear" }}
    />
  );
}

function SpiralParticleHelix({ speed, intensity }: { speed: number, intensity: number }) {
  const particles = Array.from({ length: 40 });
  return (
    <div className="relative w-80 h-80">
      {particles.map((_, i) => {
        const angle = (i / 40) * Math.PI * 8;
        return (
          <motion.div
            key={i}
            className={cn("absolute w-1.5 h-1.5 rounded-full", i % 2 === 0 ? "bg-apn-cyan" : "bg-apn-lime")}
            animate={{
              y: [200, -200],
              x: [Math.cos(angle) * 80, Math.cos(angle + Math.PI) * 80],
              scale: [0.5, 1.2, 0.5],
              opacity: [0, 1, 0]
            }}
            transition={{ duration: 5 / speed, repeat: Infinity, delay: i * 0.1, ease: "linear" }}
          />
        );
      })}
    </div>
  );
}

function APNOrbitRings({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-96 h-96 flex items-center justify-center">
       {[1, 2, 3].map((i) => (
         <motion.div
          key={i}
          className="absolute border border-primary/20 rounded-full"
          style={{ width: i * 100, height: i * 100 }}
          animate={{ rotate: i % 2 === 0 ? 360 : -360 }}
          transition={{ duration: (10 + i * 5) / speed, repeat: Infinity, ease: "linear" }}
         >
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-2 h-2 bg-apn-cyan rounded-full shadow-[0_0_10px_cyan]" />
         </motion.div>
       ))}
       <BrandVisual />
    </div>
  );
}

function DigitalNetworkMesh({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden opacity-40">
       <svg className="w-full h-full">
          {Array.from({ length: 8 }).map((_, i) => (
            <motion.line
              key={i}
              x1="10%" y1={10 + i * 10 + "%"}
              x2="90%" y2={90 - i * 10 + "%"}
              stroke="hsl(var(--apn-cyan))"
              strokeWidth="0.5"
              animate={{ strokeDashoffset: [1000, 0] }}
              transition={{ duration: 10 / speed, repeat: Infinity, ease: "linear" }}
              strokeDasharray="10 10"
            />
          ))}
       </svg>
    </div>
  );
}

function FloatingTechParticles({ speed, scale }: { speed: number, scale: number }) {
  const particles = useMemo(() => Array.from({ length: 20 }).map(() => ({
    x: Math.random() * 400 - 200,
    y: Math.random() * 400 - 200,
    size: Math.random() * 3 + 1,
    delay: Math.random() * 5
  })), []);

  return (
    <div className="relative w-96 h-96">
       {particles.map((p, i) => (
         <motion.div
          key={i}
          className={cn("absolute rounded-full", i % 2 === 0 ? "bg-apn-cyan" : "bg-apn-lime")}
          style={{ width: p.size, height: p.size, left: '50%', top: '50%' }}
          animate={{ x: [p.x, p.x + 50, p.x], y: [p.y, p.y - 50, p.y], opacity: [0.2, 0.8, 0.2] }}
          transition={{ duration: 10 / speed, repeat: Infinity, delay: p.delay }}
         />
       ))}
    </div>
  );
}

function NeonEnergyWaves({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-full h-full flex items-center justify-center opacity-30">
       {[0.5, 1, 1.5].map((d, i) => (
         <motion.div
          key={i}
          className="absolute inset-0 border-t-2 border-apn-cyan rounded-[50%]"
          animate={{ rotate: 360, scale: [0.8, 1.1, 0.8], opacity: [0.2, 0.6, 0.2] }}
          transition={{ duration: 15 / speed, repeat: Infinity, delay: i * 2 }}
         />
       ))}
    </div>
  );
}

function GlassOrb({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-80 h-80">
       <motion.div 
        className="w-full h-full rounded-full bg-primary/10 backdrop-blur-xl border border-white/20 shadow-2xl flex items-center justify-center overflow-hidden"
        animate={{ y: [0, -20, 0] }}
        transition={{ duration: 6 / speed, repeat: Infinity, ease: "easeInOut" }}
       >
          <div className="absolute inset-0 bg-gradient-to-tr from-apn-cyan/10 to-transparent" />
          <BrandVisual />
       </motion.div>
    </div>
  );
}

function LightTrails({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-full h-full overflow-hidden opacity-20">
       {[1, 2, 3, 4].map(i => (
         <motion.div
          key={i}
          className="absolute h-px w-[800px] bg-gradient-to-r from-transparent via-apn-cyan to-transparent"
          style={{ top: i * 20 + '%', left: '-20%' }}
          animate={{ x: ['-100%', '200%'] }}
          transition={{ duration: (8 / i) / speed, repeat: Infinity, ease: "linear" }}
         />
       ))}
    </div>
  );
}

function RotatingHalo({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-96 h-96 flex items-center justify-center">
       <motion.div
        className="absolute w-full h-full rounded-full border-4 border-dashed border-primary/20"
        animate={{ rotate: 360 }}
        transition={{ duration: 40 / speed, repeat: Infinity, ease: "linear" }}
       />
       <BrandVisual />
    </div>
  );
}

function DigitalCubeFlow({ speed, scale }: { speed: number, scale: number }) {
  const cubes = Array.from({ length: 12 });
  return (
    <div className="relative w-80 h-80">
       {cubes.map((_, i) => (
         <motion.div
          key={i}
          className="absolute w-4 h-4 bg-primary/20 border border-primary/40 rounded-sm"
          style={{ left: (i * 20) + 'px', top: (i * 15) + 'px' }}
          animate={{ 
            y: [0, -100, 0], 
            rotate: 360,
            opacity: [0, 0.6, 0]
          }}
          transition={{ duration: 8 / speed, repeat: Infinity, delay: i * 0.5 }}
         />
       ))}
    </div>
  );
}

function AIPulseCore({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-80 h-80 flex items-center justify-center">
       <motion.div
        className="absolute inset-0 rounded-full bg-primary/5 border border-primary/20"
        animate={{ scale: [1, 1.2, 1], opacity: [0.1, 0.4, 0.1] }}
        transition={{ duration: 4 / speed, repeat: Infinity, ease: "easeInOut" }}
       />
       <BrandVisual />
    </div>
  );
}

function NetworkNodeOrbit({ speed, scale }: { speed: number, scale: number }) {
  const orbits = [120, 180, 240];
  return (
    <div className="relative w-full h-full flex items-center justify-center">
       {orbits.map((r, i) => (
         <motion.div
          key={i}
          className="absolute border border-white/5 rounded-full"
          style={{ width: r, height: r }}
          animate={{ rotate: i % 2 === 0 ? 360 : -360 }}
          transition={{ duration: (20 + i * 5) / speed, repeat: Infinity, ease: "linear" }}
         >
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-apn-lime" />
         </motion.div>
       ))}
       <BrandVisual />
    </div>
  );
}

function CyberRibbon({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-full h-full flex items-center justify-center opacity-40">
       <motion.svg viewBox="0 0 800 200" className="w-full">
          <motion.path
            d="M0,100 C100,50 200,150 300,100 C400,50 500,150 600,100 C700,50 800,150 900,100"
            fill="none"
            stroke="hsl(var(--apn-cyan))"
            strokeWidth="2"
            animate={{ strokeDashoffset: [1000, 0] }}
            transition={{ duration: 10 / speed, repeat: Infinity, ease: "linear" }}
            strokeDasharray="20 40"
          />
       </motion.svg>
    </div>
  );
}

function EnergyRingStack({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-80 h-80 flex flex-col items-center justify-center gap-2">
       {[1, 2, 3, 4].map(i => (
         <motion.div
          key={i}
          className="w-48 h-2 border-2 border-primary/20 rounded-full"
          animate={{ scale: [1, 1.1, 1], opacity: [0.2, 0.8, 0.2] }}
          transition={{ duration: 3 / speed, repeat: Infinity, delay: i * 0.4 }}
         />
       ))}
    </div>
  );
}

function PixelStream({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="grid grid-cols-10 gap-2 opacity-20">
       {Array.from({ length: 50 }).map((_, i) => (
         <motion.div
          key={i}
          className="w-4 h-4 bg-apn-cyan rounded-sm"
          animate={{ opacity: [0, 1, 0] }}
          transition={{ duration: 2 / speed, repeat: Infinity, delay: Math.random() * 5 }}
         />
       ))}
    </div>
  );
}

// =========================================================================
// HELPER COMPONENTS: BATCH 2 (17-35)
// =========================================================================

function GlobalConnect({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-80 h-80 flex items-center justify-center">
       <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 60 / speed, repeat: Infinity, ease: "linear" }}
       >
          <Globe className="w-64 h-64 text-primary/20" />
       </motion.div>
       <div className="absolute inset-0">
          {Array.from({ length: 5 }).map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-2 h-2 bg-apn-lime rounded-full"
              style={{ left: Math.random() * 100 + '%', top: Math.random() * 100 + '%' }}
              animate={{ opacity: [0, 1, 0], scale: [0, 1.5, 0] }}
              transition={{ duration: 3 / speed, repeat: Infinity, delay: i * 0.5 }}
            />
          ))}
       </div>
    </div>
  );
}

function DigitalSentinel({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-96 h-96 flex items-center justify-center">
       {[0, 90, 180, 270].map((deg) => (
         <motion.div
          key={deg}
          className="absolute w-32 h-2 bg-primary/20 rounded-full"
          style={{ rotate: deg, transformOrigin: 'center left' }}
          animate={{ scaleX: [1, 1.2, 1], opacity: [0.3, 0.8, 0.3] }}
          transition={{ duration: 4 / speed, repeat: Infinity }}
         />
       ))}
       <BrandVisual />
    </div>
  );
}

function QuantumOrbit({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-96 h-96 flex items-center justify-center">
       {[45, -45, 90].map((deg, i) => (
         <motion.div
          key={i}
          className="absolute border-2 border-apn-cyan/20 rounded-full"
          style={{ width: 300, height: 100, rotate: deg }}
          animate={{ rotate: deg + 360 }}
          transition={{ duration: (15 + i * 5) / speed, repeat: Infinity, ease: "linear" }}
         >
            <div className="w-3 h-3 bg-apn-lime rounded-full absolute top-0 left-1/2" />
         </motion.div>
       ))}
       <div className="scale-75"><BrandVisual /></div>
    </div>
  );
}

function MatrixGrid({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
       <motion.div 
        className="grid grid-cols-12 gap-1 opacity-10"
        animate={{ y: [0, -40, 0] }}
        transition={{ duration: 20 / speed, repeat: Infinity, ease: "linear" }}
       >
          {Array.from({ length: 144 }).map((_, i) => (
            <div key={i} className="w-8 h-8 border border-primary/20" />
          ))}
       </motion.div>
    </div>
  );
}

function StarStreaks({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-full h-full overflow-hidden">
       {Array.from({ length: 30 }).map((_, i) => (
         <motion.div
          key={i}
          className="absolute w-20 h-0.5 bg-gradient-to-r from-transparent via-apn-cyan to-transparent"
          style={{ top: Math.random() * 100 + '%', left: '-10%' }}
          animate={{ x: ['0vw', '120vw'] }}
          transition={{ duration: (Math.random() * 3 + 1) / speed, repeat: Infinity, ease: "linear", delay: Math.random() * 5 }}
         />
       ))}
    </div>
  );
}

function PulseRadar({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-96 h-96 flex items-center justify-center">
       {[0, 1, 2].map(i => (
         <motion.div
          key={i}
          className="absolute rounded-full border border-primary/30"
          animate={{ scale: [0, 2], opacity: [1, 0] }}
          transition={{ duration: 4 / speed, repeat: Infinity, delay: i * 1.3 }}
         />
       ))}
       <Target className="w-12 h-12 text-primary/40" />
    </div>
  );
}

function FloatingLayers({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-96 h-96 flex items-center justify-center">
       {[1, 2, 3].map(i => (
         <motion.div
          key={i}
          className="absolute w-64 h-64 bg-primary/5 border border-white/10 backdrop-blur-sm rounded-[3rem]"
          style={{ zIndex: i }}
          animate={{ y: [i * 20, i * 20 - 40, i * 20], rotate: [0, 5, 0] }}
          transition={{ duration: (6 + i) / speed, repeat: Infinity }}
         />
       ))}
    </div>
  );
}

function HexShield({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-80 h-80 flex items-center justify-center opacity-20">
       <svg viewBox="0 0 100 100" className="w-full h-full">
          <motion.path
            d="M50 5 L90 25 L90 75 L50 95 L10 75 L10 25 Z"
            fill="none"
            stroke="hsl(var(--apn-cyan))"
            strokeWidth="0.5"
            animate={{ strokeDashoffset: [0, 240] }}
            transition={{ duration: 10 / speed, repeat: Infinity, ease: "linear" }}
            strokeDasharray="10 20"
          />
       </svg>
       <div className="absolute inset-0 flex items-center justify-center"><ShieldCheck className="w-24 h-24 text-primary" /></div>
    </div>
  );
}

function DataRain({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="flex gap-4 opacity-30">
       {Array.from({ length: 15 }).map((_, i) => (
         <motion.div
          key={i}
          className="w-0.5 h-32 bg-gradient-to-b from-apn-cyan via-apn-lime to-transparent"
          animate={{ y: ['-100%', '200%'] }}
          transition={{ duration: (2 + Math.random() * 3) / speed, repeat: Infinity, delay: Math.random() * 5 }}
         />
       ))}
    </div>
  );
}

function LiquidMetal({ speed, scale }: { speed: number, scale: number }) {
  return (
    <motion.div
      className="w-80 h-80 bg-gradient-to-tr from-slate-200/40 to-white/60 backdrop-blur-3xl shadow-3xl"
      animate={{
        borderRadius: ["30% 70% 70% 30% / 30% 30% 70% 70%", "70% 30% 30% 70% / 70% 70% 30% 30%"],
        rotate: [0, 360]
      }}
      transition={{ duration: 12 / speed, repeat: Infinity, ease: "easeInOut" }}
    />
  );
}

function GeometricCore({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-80 h-80 flex items-center justify-center">
       <motion.div
        animate={{ rotateY: 360, rotateX: 360 }}
        transition={{ duration: 10 / speed, repeat: Infinity, ease: "linear" }}
       >
          <Box className="w-48 h-48 text-primary/30" strokeWidth={0.5} />
       </motion.div>
    </div>
  );
}

function WaveInterference({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-full h-full flex flex-col justify-center gap-8 opacity-20">
       {[1, 2, 3].map(i => (
         <motion.div
          key={i}
          className="h-1 bg-primary/40 rounded-full"
          animate={{ scaleX: [0.8, 1.2, 0.8], opacity: [0.3, 1, 0.3] }}
          transition={{ duration: (3 + i) / speed, repeat: Infinity }}
         />
       ))}
    </div>
  );
}

function EngineV8({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-96 h-96 flex items-center justify-center">
       <motion.div
        className="w-64 h-64 bg-primary/5 rounded-[4rem] border-4 border-primary/20 flex items-center justify-center"
        animate={{ scale: [1, 1.05, 1] }}
        transition={{ duration: 0.5 / speed, repeat: Infinity }}
       >
          <Cpu className="w-32 h-32 text-primary" />
       </motion.div>
       {Array.from({ length: 8 }).map((_, i) => (
         <motion.div
          key={i}
          className="absolute w-4 h-4 bg-apn-lime rounded-full"
          style={{ rotate: i * 45, originY: '140px' }}
          animate={{ opacity: [0, 1, 0] }}
          transition={{ duration: 0.5 / speed, repeat: Infinity, delay: i * 0.06 }}
         />
       ))}
    </div>
  );
}

function SatelliteSwarm({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-full h-full">
       {Array.from({ length: 10 }).map((_, i) => (
         <motion.div
          key={i}
          className="absolute w-2 h-2 bg-apn-cyan rounded-full"
          animate={{
            x: [Math.random() * 400, Math.random() * 400],
            y: [Math.random() * 400, Math.random() * 400],
            opacity: [0, 1, 0]
          }}
          transition={{ duration: (4 + Math.random() * 4) / speed, repeat: Infinity }}
         />
       ))}
    </div>
  );
}

function FiberOptic({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-full h-full overflow-hidden opacity-30">
       <svg className="w-full h-full">
          <motion.path
            d="M0,50 Q200,0 400,100 T800,50"
            fill="none" stroke="hsl(var(--apn-cyan))" strokeWidth="2"
            animate={{ strokeDashoffset: [2000, 0] }}
            transition={{ duration: 15 / speed, repeat: Infinity, ease: "linear" }}
            strokeDasharray="50 150"
          />
       </svg>
    </div>
  );
}

function CircuitPath({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-80 h-80 opacity-20">
       <svg viewBox="0 0 100 100" className="w-full h-full">
          <motion.path
            d="M10,10 L90,10 L90,90 L10,90 Z"
            fill="none" stroke="hsl(var(--apn-lime))" strokeWidth="1"
            animate={{ strokeDashoffset: [400, 0] }}
            transition={{ duration: 5 / speed, repeat: Infinity, ease: "linear" }}
            strokeDasharray="40 60"
          />
          <rect x="40" y="40" width="20" height="20" fill="hsl(var(--apn-navy))" stroke="hsl(var(--apn-cyan))" />
       </svg>
    </div>
  );
}

function HologramHud({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-80 h-80 flex items-center justify-center font-mono text-[8px] text-apn-cyan opacity-40">
       <motion.div
        className="p-8 border-2 border-apn-cyan rounded-full flex flex-col items-center gap-2"
        animate={{ opacity: [0.4, 1, 0.4] }}
        transition={{ duration: 2 / speed, repeat: Infinity }}
       >
          <p>SYSTEM_SYNC: ACTIVE</p>
          <div className="w-32 h-1 bg-apn-cyan/20 overflow-hidden">
             <motion.div className="h-full bg-apn-cyan" animate={{ x: ['-100%', '100%'] }} transition={{ duration: 3 / speed, repeat: Infinity }} />
          </div>
          <p>LOAD_V8_KERNEL</p>
       </motion.div>
    </div>
  );
}

function SonarScan({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-80 h-80 rounded-full border border-primary/20 overflow-hidden">
       <motion.div
        className="absolute top-1/2 left-1/2 w-[200%] h-1 bg-gradient-to-r from-apn-cyan to-transparent"
        style={{ transformOrigin: 'center left', top: '50%', left: '50%' }}
        animate={{ rotate: 360 }}
        transition={{ duration: 4 / speed, repeat: Infinity, ease: "linear" }}
       />
       <div className="absolute inset-0 flex items-center justify-center opacity-10"><Activity className="w-32 h-32" /></div>
    </div>
  );
}

function ParticleStorm({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
       {Array.from({ length: 60 }).map((_, i) => (
         <motion.div
          key={i}
          className="absolute w-1 h-1 bg-white rounded-full"
          animate={{ x: [0, Math.random() * 800 - 400], y: [0, Math.random() * 800 - 400], opacity: [1, 0] }}
          transition={{ duration: 2 / speed, repeat: Infinity, delay: Math.random() * 2 }}
         />
       ))}
    </div>
  );
}

// =========================================================================
// HELPER COMPONENTS: BATCH 3 (36-40) - REAL VIEW IMAGERY
// =========================================================================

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
         <path d="M-150,0 A150,150 0 0,1 150,0" fill="none" stroke="hsl(var(--apn-cyan))" strokeWidth="0.5" strokeOpacity="0.1" />
         <path d="M0,-150 A150,150 0 0,1 0,150" fill="none" stroke="hsl(var(--apn-lime))" strokeWidth="0.5" strokeOpacity="0.1" />
      </motion.svg>
    </div>
  );
}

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
