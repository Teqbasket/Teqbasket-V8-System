'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { 
  Zap, 
  Globe, 
  Shield, 
  Code, 
  Database, 
  Cpu, 
  Layers 
} from 'lucide-react';

export type HeroAnimationPreset = 
  | 'NEURAL_MESH'
  | 'LIQUID_BLOB'
  | 'CYBER_GRID'
  | 'ORBITAL_SYNCH'
  | 'DATA_ASCENT'
  | 'V8_ENGINE'
  | 'PRISM_SHIFT'
  | 'RADAR_OVERSIGHT'
  | 'HEX_FLOW'
  | 'COSMIC_DUST'
  | 'ORBITAL_VORTEX';

interface HeroAnimationProps {
  preset: HeroAnimationPreset;
  speed?: number;
  scale?: number;
  className?: string;
}

export function HeroAnimation({ preset, speed = 1, scale = 1, className }: HeroAnimationProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const renderPreset = () => {
    switch (preset) {
      case 'ORBITAL_VORTEX': return <OrbitalVortex speed={speed} scale={scale} />;
      case 'NEURAL_MESH': return <NeuralMesh speed={speed} scale={scale} />;
      case 'LIQUID_BLOB': return <LiquidBlob speed={speed} scale={scale} />;
      case 'CYBER_GRID': return <CyberGrid speed={speed} scale={scale} />;
      case 'ORBITAL_SYNCH': return <OrbitalSynch speed={speed} scale={scale} />;
      case 'DATA_ASCENT': return <DataAscent speed={speed} scale={scale} />;
      case 'V8_ENGINE': return <V8Engine speed={speed} scale={scale} />;
      case 'PRISM_SHIFT': return <PrismShift speed={speed} scale={scale} />;
      case 'RADAR_OVERSIGHT': return <RadarOversight speed={speed} scale={scale} />;
      case 'HEX_FLOW': return <HexFlow speed={speed} scale={scale} />;
      case 'COSMIC_DUST': return <CosmicDust speed={speed} scale={scale} />;
      default: return <OrbitalVortex speed={speed} scale={scale} />;
    }
  };

  return (
    <div className={cn("relative w-full h-full min-h-[400px] flex items-center justify-center overflow-visible", className)}>
      <motion.div 
        className="w-full h-full flex items-center justify-center"
        animate={{ scale }}
        transition={{ duration: 0.5 }}
      >
        {renderPreset()}
      </motion.div>
    </div>
  );
}

function OrbitalVortex({ speed, scale }: { speed: number, scale: number }) {
  const icons = [
    { Icon: Zap, color: 'text-apn-lime', x: 220, y: -180 },
    { Icon: Code, color: 'text-apn-cyan', x: -180, y: -120 },
    { Icon: Globe, color: 'text-green-500', x: 200, y: 0 },
    { Icon: Database, color: 'text-apn-cyan', x: -150, y: 150 },
    { Icon: Shield, color: 'text-apn-lime', x: 180, y: 180 },
    { Icon: Cpu, color: 'text-apn-lime', x: 50, y: 280 },
  ];

  return (
    <div className="relative w-full h-full flex items-center justify-center scale-75 md:scale-100">
      {/* Vortex Spiral Svg */}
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
        <motion.ellipse
          cx="300" cy="300" rx="150" ry="250"
          stroke="hsl(var(--apn-cyan))"
          strokeWidth="1"
          strokeOpacity="0.2"
          fill="none"
          animate={{ rotate: -360 }}
          transition={{ duration: 30 / speed, repeat: Infinity, ease: "linear" }}
        />
      </svg>

      {/* Floating Sentinel Icons */}
      {icons.map((item, i) => (
        <motion.div
          key={i}
          className={cn(
            "absolute p-4 glass-card border-white/10 rounded-2xl shadow-2xl",
            item.color
          )}
          initial={{ x: item.x, y: item.y }}
          animate={{ 
            y: [item.y, item.y - 20, item.y],
            rotate: [0, 5, -5, 0]
          }}
          transition={{ 
            duration: (4 + i) / speed, 
            repeat: Infinity, 
            ease: "easeInOut",
            delay: i * 0.2
          }}
        >
          <item.Icon className="w-6 h-6" />
        </motion.div>
      ))}

      {/* Pulse Core */}
      <div className="w-1 h-1 bg-white rounded-full shadow-[0_0_100px_40px_rgba(13,175,190,0.2)]" />
    </div>
  );
}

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
          animate={{
            x: [p.x, (Math.random() * 100) + "%", (Math.random() * 100) + "%"],
            y: [p.y, (Math.random() * 100) + "%", (Math.random() * 100) + "%"],
          }}
          transition={{ duration: p.d, repeat: Infinity, ease: "linear" }}
        />
      ))}
    </div>
  );
}

function LiquidBlob({ speed, scale }: { speed: number, scale: number }) {
  return (
    <motion.div
      className="w-48 h-48 sm:w-72 sm:h-72 bg-gradient-to-tr from-apn-navy/40 via-apn-cyan/30 to-apn-lime/20 rounded-full blur-3xl"
      animate={{
        scale: [1 * scale, 1.2 * scale, 0.9 * scale, 1 * scale],
        borderRadius: ["40% 60% 60% 40% / 40% 40% 60% 60%", "60% 40% 40% 60% / 60% 60% 40% 40%", "40% 60% 60% 40% / 40% 40% 60% 60%"]
      }}
      transition={{ duration: 15 / speed, repeat: Infinity, ease: "easeInOut" }}
    />
  );
}

function CyberGrid({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-full h-full [perspective:1000px] flex items-center justify-center">
      <motion.div 
        className="absolute w-[200%] h-[200%] opacity-20"
        style={{
          backgroundImage: `linear-gradient(to right, hsl(var(--apn-cyan)) 1px, transparent 1px), linear-gradient(to bottom, hsl(var(--apn-cyan)) 1px, transparent 1px)`,
          backgroundSize: '50px 50px',
          rotateX: 60
        }}
        animate={{ y: [0, -50] }}
        transition={{ duration: 3 / speed, repeat: Infinity, ease: "linear" }}
      />
    </div>
  );
}

function OrbitalSynch({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-full h-full flex items-center justify-center">
      {[1, 2, 3].map((i) => (
        <motion.div
          key={i}
          className="absolute rounded-full border border-primary/20"
          style={{ width: i * 80, height: i * 80 }}
          animate={{ rotate: i % 2 === 0 ? 360 : -360 }}
          transition={{ duration: (12 + i * 4) / speed, repeat: Infinity, ease: "linear" }}
        >
          <div className={cn(
            "absolute top-0 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full",
            i === 1 ? "bg-apn-cyan" : i === 2 ? "bg-apn-lime" : "bg-apn-navy"
          )} />
        </motion.div>
      ))}
    </div>
  );
}

function DataAscent({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-full h-full">
      {Array.from({ length: 20 }).map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-1 h-4 bg-gradient-to-t from-transparent to-apn-cyan/40 rounded-full"
          initial={{ x: `${Math.random() * 100}%`, y: "110%", opacity: 0 }}
          animate={{ y: "-20%", opacity: [0, 1, 0] }}
          transition={{ duration: (4 + Math.random() * 4) / speed, repeat: Infinity, delay: Math.random() * 5, ease: "linear" }}
        />
      ))}
    </div>
  );
}

function V8Engine({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-full h-full flex items-center justify-center">
      <motion.div 
        className="w-48 h-48 sm:w-64 sm:h-64 border-8 border-dashed border-primary/10 rounded-full flex items-center justify-center"
        animate={{ rotate: 360 }}
        transition={{ duration: 20 / speed, repeat: Infinity, ease: "linear" }}
      >
        <Zap className="w-12 h-12 text-apn-lime opacity-40" />
      </motion.div>
    </div>
  );
}

function PrismShift({ speed, scale }: { speed: number, scale: number }) {
  return (
    <motion.div
      className="absolute inset-0 blur-[120px]"
      animate={{
        background: [
          "radial-gradient(circle, hsla(var(--apn-navy), 0.3) 0%, transparent 70%)",
          "radial-gradient(circle, hsla(var(--apn-cyan), 0.3) 0%, transparent 70%)",
          "radial-gradient(circle, hsla(var(--apn-lime), 0.3) 0%, transparent 70%)",
          "radial-gradient(circle, hsla(var(--apn-navy), 0.3) 0%, transparent 70%)",
        ]
      }}
      transition={{ duration: 8 / speed, repeat: Infinity, ease: "easeInOut" }}
    />
  );
}

function RadarOversight({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-full h-full flex items-center justify-center">
      <div className="absolute w-64 h-64 sm:w-80 sm:h-80 border border-primary/20 rounded-full" />
      <motion.div 
        className="absolute w-[400px] h-[400px] bg-gradient-to-tr from-apn-cyan/20 to-transparent rounded-full origin-center"
        style={{ clipPath: 'polygon(50% 50%, 100% 0, 100% 100%)' }}
        animate={{ rotate: 360 }}
        transition={{ duration: 4 / speed, repeat: Infinity, ease: "linear" }}
      />
    </div>
  );
}

function HexFlow({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="absolute inset-0 opacity-10"
      style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M30 0l25.98 15v30L30 60 4.02 45V15z' fill-opacity='0.1' fill='%230DAFBE'/%3E%3C/svg%3E")`,
        backgroundSize: '80px 80px'
      }}
    >
      <motion.div 
        className="w-full h-full bg-gradient-to-b from-transparent via-apn-lime/40 to-transparent"
        animate={{ y: ['-100%', '100%'] }}
        transition={{ duration: 15 / speed, repeat: Infinity, ease: "linear" }}
      />
    </div>
  );
}

function CosmicDust({ speed, scale }: { speed: number, scale: number }) {
  return (
    <div className="relative w-full h-full overflow-hidden">
      {Array.from({ length: 50 }).map((_, i) => (
        <motion.div
          key={i}
          className="absolute bg-apn-cyan/30 rounded-full"
          style={{ 
            width: Math.random() * 3, 
            height: Math.random() * 3,
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
          }}
          animate={{ scale: [1, 2, 1], opacity: [0.1, 0.4, 0.1] }}
          transition={{ duration: (2 + Math.random() * 3) / speed, repeat: Infinity, delay: Math.random() * 5 }}
        />
      ))}
    </div>
  );
}
