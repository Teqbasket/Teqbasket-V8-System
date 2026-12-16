'use client';

import React, { useRef, useState } from 'react';
import { animate, motion, type AnimationPlaybackControls } from 'framer-motion';
import { Rocket, Users, Headset, Trophy } from 'lucide-react';
import { cn } from '@/lib/utils';

/** Responsive APN statistics bar with hover/focus count-up animation. */
const stats = [
  {
    label: 'Projects Delivered',
    target: 100,
    suffix: '+',
    icon: Rocket,
    accent: 'bg-apn-lime',
    iconColor: 'text-apn-lime',
  },
  {
    label: 'Happy Clients',
    target: 50,
    suffix: '+',
    icon: Users,
    accent: 'bg-apn-cyan',
    iconColor: 'text-apn-cyan',
  },
  {
    label: 'Technical Support',
    target: 24,
    suffix: '/7',
    icon: Headset,
    accent: 'bg-apn-lime',
    iconColor: 'text-apn-cyan',
  },
  {
    label: 'Client Satisfaction',
    target: 100,
    suffix: '%',
    icon: Trophy,
    accent: 'bg-apn-cyan',
    iconColor: 'text-apn-yellow',
  },
];

function AnimatedStat({ stat }: { stat: (typeof stats)[number] }) {
  const [count, setCount] = useState(stat.target);
  const animationRef = useRef<AnimationPlaybackControls | null>(null);

  const startCount = () => {
    animationRef.current?.stop();
    setCount(1);
    animationRef.current = animate(1, stat.target, {
      duration: 1.25,
      ease: 'easeOut',
      onUpdate: (value) => setCount(Math.round(value)),
    });
  };

  return (
    <motion.div
      tabIndex={0}
      aria-label={`${stat.label}: ${stat.target}${stat.suffix}`}
      onHoverStart={startCount}
      onFocus={startCount}
      whileHover={{ y: -2, backgroundColor: 'rgba(13, 175, 190, 0.035)' }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className="group flex min-h-[88px] cursor-default items-center justify-center gap-3 px-3 py-3 outline-none transition-colors focus-visible:bg-apn-cyan/[0.04] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-apn-cyan/30 sm:gap-3.5 sm:px-5 lg:min-h-[96px] lg:justify-start lg:px-6"
    >
      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#082A52]/[0.08] bg-[#F4F8FB] transition-all duration-300 group-hover:border-apn-cyan/25 group-hover:bg-apn-cyan/[0.07] dark:border-white/10 dark:bg-white/[0.04] dark:group-hover:bg-apn-cyan/10 sm:h-11 sm:w-11">
        <stat.icon className={cn('h-5 w-5 transition-transform duration-300 group-hover:scale-110', stat.iconColor)} strokeWidth={2} aria-hidden="true" />
      </div>

      <div className="min-w-0 text-left">
        <p className="whitespace-nowrap text-[1.75rem] font-black leading-none tracking-[-0.055em] text-[#082A52] dark:text-white sm:text-[2rem]">
          {count}{stat.suffix}
        </p>
        <div className={cn('mt-2 h-[3px] w-8 rounded-full transition-all duration-300 group-hover:w-12', stat.accent)} />
        <p className="mt-2 text-[9px] font-extrabold uppercase leading-tight tracking-[0.12em] text-slate-500 dark:text-slate-300 sm:text-[10px] sm:tracking-[0.15em]">
          {stat.label}
        </p>
      </div>
    </motion.div>
  );
}

export function StatsBar() {
  return (
    <section className="w-full px-5 py-3 sm:px-6">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="mx-auto max-w-7xl overflow-hidden rounded-[16px] border border-[#082A52]/15 bg-white/95 shadow-[0_12px_34px_rgba(8,42,82,0.08)] backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/70"
      >
        <div className="grid grid-cols-2 items-stretch lg:grid-cols-4">
          {stats.map((stat, index) => {
            const mobileRight = index === 0 || index === 2;
            const desktopRight = index < 3;
            const mobileBottom = index < 2;

            return (
              <div
                key={stat.label}
                className={cn(
                  mobileRight
                    ? desktopRight ? 'border-r border-border/60 lg:border-r' : 'border-r border-border/60 lg:border-r-0'
                    : desktopRight ? 'lg:border-r lg:border-border/60' : 'lg:border-r-0',
                  mobileBottom ? 'border-b border-border/60 lg:border-b-0' : ''
                )}
              >
                <AnimatedStat stat={stat} />
              </div>
            );
          })}
        </div>
      </motion.div>
    </section>
  );
}
