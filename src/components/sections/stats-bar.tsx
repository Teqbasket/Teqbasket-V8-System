
'use client';

import React from 'react';
import { Rocket, Users, Headset, Trophy } from 'lucide-react';

/**
 * APN Operational Telemetry Bar
 */
export function StatsBar() {
  const stats = [
    { label: 'PROJECTS DELIVERED', value: '100+', icon: Rocket },
    { label: 'HAPPY CLIENTS', value: '50+', icon: Users },
    { label: 'TECHNICAL SUPPORT', value: '24/7', icon: Headset },
    { label: 'CLIENT SATISFACTION', value: '100%', icon: Trophy },
  ];

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 border-t border-white/5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 md:gap-12">
        {stats.map((stat, i) => (
          <div key={i} className="flex items-center gap-4 group">
            <div className="w-12 h-12 rounded-xl bg-primary/5 border border-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform">
              <stat.icon className="w-6 h-6 text-primary" />
            </div>
            <div>
              <p className="text-2xl md:text-3xl font-black tracking-tighter text-primary">
                {stat.value}
              </p>
              <p className="text-[8px] md:text-[9px] font-black text-muted-foreground uppercase tracking-widest leading-none mt-1">
                {stat.label}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
