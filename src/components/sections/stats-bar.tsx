'use client';

import React from 'react';
import { Rocket, Users, Headset, Trophy } from 'lucide-react';

/**
 * APN Operational Telemetry Bar
 * Precision metrics with optimized high-density vertical spacing.
 */
export function StatsBar() {
  const stats = [
    { label: 'PROJECTS DELIVERED', value: '100+', icon: Rocket },
    { label: 'HAPPY CLIENTS', value: '50+', icon: Users },
    { label: 'TECHNICAL SUPPORT', value: '24/7', icon: Headset },
    { label: 'CLIENT SATISFACTION', value: '100%', icon: Trophy },
  ];

  return (
    <div className="max-w-7xl mx-auto px-6 py-6 border-t border-white/5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 md:gap-12">
        {stats.map((stat, i) => (
          <div key={i} className="flex items-center gap-4 group">
            <div className="w-10 h-10 rounded-xl bg-primary/5 border border-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform shadow-inner shrink-0">
              <stat.icon className="w-5 h-5 text-primary" />
            </div>
            <div className="space-y-0.5">
              <p className="text-xl md:text-2xl font-black tracking-tighter text-primary leading-none">
                {stat.value}
              </p>
              <p className="text-[8px] md:text-[9px] font-black text-muted-foreground uppercase tracking-widest leading-none opacity-80">
                {stat.label}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
