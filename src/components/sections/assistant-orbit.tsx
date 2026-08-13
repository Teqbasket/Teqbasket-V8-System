'use client';

import React, { useMemo } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { 
  Cpu, 
  Zap, 
  Shield, 
  Globe, 
  Layout, 
  Database, 
  Smartphone, 
  Code, 
  Binary, 
  Cloud, 
  Layers, 
  Wrench,
  Bot,
  ShieldCheck
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { AssistantOrbitConfig } from '@/types/domain';

const ICON_MAP: Record<string, any> = {
  Cpu, Zap, Shield, Globe, Layout, Database, Smartphone, Code, Binary, Cloud, Layers, Wrench, Bot
};

interface AssistantOrbitProps {
  config?: AssistantOrbitConfig | null;
  services: any[];
}

const DEFAULT_SVG = `
<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
  <path fill="#082A52" d="M44.7,-76.4C58.1,-69.2,69.2,-58.1,76.4,-44.7C83.6,-31.3,86.9,-15.7,85.2,-0.9C83.6,13.8,77,27.6,68.4,39.3C59.7,51,49.1,60.6,37.1,68.7C25.1,76.8,11.7,83.4,-2.4,87.6C-16.5,91.8,-31.2,93.6,-44.3,88.7C-57.5,83.8,-69.1,72.2,-77.3,59.1C-85.5,46.1,-90.3,31.5,-92.1,16.5C-93.9,1.5,-92.7,-14.1,-86.4,-27.9C-80.1,-41.7,-68.8,-53.7,-55.8,-61.2C-42.8,-68.8,-28.1,-71.9,-13.7,-70.6C0.7,-69.3,15.1,-63.5,28.6,-57.8C42.1,-52.1,54.7,-46.5,63.1,-37.6" transform="translate(100 100)" />
</svg>
`;

export function AssistantOrbit({ config, services }: AssistantOrbitProps) {
  const isVisible = config?.isVisible ?? true;
  const orbitSpeed = config?.orbitSpeed ?? 1;
  const assistantSize = config?.assistantSize ?? 1;
  const orbitRadius = config?.orbitRadius ?? 280;

  if (!isVisible) return null;

  // Prepare active orbit items
  const orbitItems = useMemo(() => {
    return services
      .filter(s => s.status === 'published' || s.isActive)
      .slice(0, 12);
  }, [services]);

  return (
    <section className="py-32 relative overflow-hidden flex flex-col items-center">
      <div className="max-w-7xl mx-auto px-6 text-center space-y-4 mb-20 z-10">
         <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/5 border border-primary/10 text-[9px] font-black text-primary uppercase tracking-[0.3em]">
            <Bot className="w-3 h-3" /> APN Core Intelligence
         </div>
         <h2 className="text-4xl md:text-6xl font-black tracking-tighter text-gradient leading-none">
            {config?.title || "Your Technical Ally."}
         </h2>
         <p className="text-muted-foreground font-medium max-w-xl mx-auto">
            {config?.subtitle || "Orchestrating a planetary mesh of elite services to stabilize your digital empire."}
         </p>
      </div>

      <div className="relative w-full h-[600px] flex items-center justify-center">
        {/* Background Radial Glow */}
        <div className="absolute inset-0 bg-primary/5 rounded-full blur-[120px] scale-75 opacity-40 -z-10" />

        {/* --- ORBITAL RINGS --- */}
        <div className="absolute border border-primary/10 rounded-full" style={{ width: orbitRadius * 2, height: orbitRadius * 2 }} />
        <div className="absolute border border-primary/5 rounded-full" style={{ width: (orbitRadius - 80) * 2, height: (orbitRadius - 80) * 2 }} />

        {/* --- CENTER ASSISTANT NODE --- */}
        <motion.div 
          className="relative z-20"
          style={{ scale: assistantSize }}
          animate={{ y: [0, -15, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        >
          <div className="w-48 h-48 md:w-64 md:h-64 rounded-[4rem] bg-background/40 backdrop-blur-3xl border border-primary/20 shadow-2xl flex items-center justify-center overflow-hidden p-8">
            {config?.assistantSvg ? (
              <div 
                className="w-full h-full text-primary"
                dangerouslySetInnerHTML={{ __html: config.assistantSvg }} 
              />
            ) : config?.fallbackImageUrl ? (
              <Image 
                src={config.fallbackImageUrl} 
                alt="APN Assistant" 
                width={300} 
                height={300} 
                className="object-contain" 
              />
            ) : (
              <Cpu className="w-24 h-24 text-primary opacity-20" />
            )}
          </div>
          
          {/* Status HUD around assistant */}
          <div className="absolute -top-4 -right-4 p-3 glass-card border-accent/40 rounded-2xl shadow-xl shadow-accent/20">
             <Zap className="w-5 h-5 text-accent animate-pulse" />
          </div>
        </motion.div>

        {/* --- ORBITING SERVICE NODES --- */}
        {orbitItems.map((service, index) => {
          const angle = (index / orbitItems.length) * Math.PI * 2;
          const IconComp = ICON_MAP[service.icon] || Cpu;
          
          return (
            <motion.div
              key={service.id}
              className="absolute z-10"
              animate={{
                rotate: 360,
              }}
              transition={{
                duration: 40 / orbitSpeed,
                repeat: Infinity,
                ease: "linear",
              }}
              style={{
                width: 0,
                height: 0,
                left: '50%',
                top: '50%',
              }}
            >
              <motion.div
                className="absolute -translate-x-1/2 -translate-y-1/2"
                style={{
                  left: Math.cos(angle) * orbitRadius,
                  top: Math.sin(angle) * orbitRadius,
                }}
                // Re-counter rotation for icons to keep them upright
                animate={{ rotate: -360 }}
                transition={{
                  duration: 40 / orbitSpeed,
                  repeat: Infinity,
                  ease: "linear",
                }}
              >
                <div className="group relative flex flex-col items-center gap-3">
                  <div className="w-14 h-14 rounded-2xl bg-background/80 backdrop-blur-xl border border-primary/10 flex items-center justify-center shadow-xl group-hover:scale-125 group-hover:border-primary/40 group-hover:bg-primary transition-all duration-500 cursor-pointer">
                    <IconComp className="w-6 h-6 text-primary group-hover:text-white transition-colors" />
                    
                    {/* Pulsing glow mesh */}
                    <div className="absolute inset-0 bg-primary/20 blur-xl opacity-0 group-hover:opacity-100 rounded-full transition-opacity -z-10" />
                  </div>
                  
                  {/* Tooltip Label */}
                  <div className="absolute -bottom-10 opacity-0 group-hover:opacity-100 transition-all pointer-events-none whitespace-nowrap">
                     <div className="px-4 py-1.5 bg-background/90 border border-primary/20 rounded-full shadow-2xl backdrop-blur-md">
                        <span className="text-[9px] font-black uppercase tracking-widest text-primary">
                          {service.title}
                        </span>
                     </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          );
        })}
      </div>

      <div className="mt-20 flex items-center gap-3 opacity-30 select-none">
         <ShieldCheck className="w-4 h-4" />
         <span className="text-[8px] font-black uppercase tracking-[0.5em]">Neural Orbit Mesh • APN OS-V8-K</span>
      </div>
    </section>
  );
}
