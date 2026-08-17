'use client';

import React from 'react';
import { Rocket, Users, Headset, Trophy } from 'lucide-react';

/**
 * APN Operational Telemetry Bar
 * Precision metrics with optimized vertical spacing.
 */
export function StatsBar() {
  const stats = [
    { label: 'PROJECTS DELIVERED', value: '100+', icon: Rocket },
    { label: 'HAPPY CLIENTS', value: '50+', icon: Users },
    { label: 'TECHNICAL SUPPORT', value: '24/7', icon: Headset },
    { label: 'CLIENT SATISFACTION', value: '100%', icon: Trophy },
  ];

  return (
    <div className="max-w-7xl mx-auto px-6 py-20 border-t border-white/5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-12 md:gap-16">
        {stats.map((stat, i) => (
          <div key={i} className="flex items-center gap-6 group">
            <div className="w-14 h-14 rounded-2xl bg-primary/5 border border-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform shadow-inner">
              <stat.icon className="w-7 h-7 text-primary" />
            </div>
            <div className="space-y-1">
              <p className="text-3xl md:text-4xl font-black tracking-tighter text-primary leading-none">
                {stat.value}
              </p>
              <p className="text-[9px] md:text-[10px] font-black text-muted-foreground uppercase tracking-widest leading-none mt-1 opacity-80">
                {stat.label}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
