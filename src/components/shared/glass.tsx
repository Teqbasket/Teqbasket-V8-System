'use client';

import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * APN Liquid-Glass Surface
 * Foundational atmospheric container for the Business OS.
 */
interface GlassProps extends React.HTMLAttributes<HTMLDivElement> {
  intensity?: 'low' | 'medium' | 'high';
  accent?: 'none' | 'cyan' | 'lime' | 'navy';
}

export const GlassSurface = React.forwardRef<HTMLDivElement, GlassProps>(
  ({ className, intensity = 'medium', accent = 'none', ...props }, ref) => {
    const intensityMap = {
      low: "bg-background/25 backdrop-blur-sm",
      medium: "bg-background/45 backdrop-blur-md",
      high: "bg-background/65 backdrop-blur-xl",
    };

    const accentMap = {
      none: "border-border/40",
      cyan: "border-accent/40 shadow-[0_0_25px_rgba(var(--apn-cyan),0.08)]",
      lime: "border-success/40 shadow-[0_0_25px_rgba(var(--apn-lime),0.08)]",
      navy: "border-primary/40 shadow-[0_0_25px_rgba(var(--apn-navy),0.08)]",
    };

    return (
      <div
        ref={ref}
        className={cn(
          "rounded-[2.5rem] border transition-all duration-500",
          intensityMap[intensity],
          accentMap[accent],
          className
        )}
        {...props}
      />
    );
  }
);
GlassSurface.displayName = "GlassSurface";

/**
 * APN Glass Card
 * Atmospheric card primitive with interactive scaling.
 */
export const GlassCard = React.forwardRef<HTMLDivElement, GlassProps>(
  ({ className, intensity = 'medium', accent = 'none', ...props }, ref) => (
    <GlassSurface
      ref={ref}
      intensity={intensity}
      accent={accent}
      className={cn(
        "p-6 md:p-10 shadow-2xl hover:scale-[1.015] hover:bg-background/55 active:scale-[0.995]",
        "shadow-[0_30px_60px_-15px_rgba(0,0,0,0.12)] dark:shadow-[0_30px_60px_-15px_rgba(0,0,0,0.6)]",
        className
      )}
      {...props}
    />
  )
);
GlassCard.displayName = "GlassCard";

/**
 * APN Glass Panel
 * Optimized for sidebars and fixed command nodes.
 */
export const GlassPanel = React.forwardRef<HTMLDivElement, GlassProps>(
  ({ className, intensity = 'high', ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "bg-card/40 backdrop-blur-3xl border-r border-border/40 shadow-2xl",
        "motion-reduce:backdrop-blur-none transition-all duration-500",
        className
      )}
      {...props}
    />
  )
);
GlassPanel.displayName = "GlassPanel";

/**
 * APN Glass Nav
 * Fixed navigation container with high-fidelity transparency.
 */
export const GlassNav = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <header
      ref={ref}
      className={cn(
        "sticky top-0 z-[100] w-full bg-background/75 backdrop-blur-2xl border-b border-border/40 px-6 py-5",
        "motion-reduce:backdrop-blur-none transition-all duration-300",
        className
      )}
      {...props}
    />
  )
);
GlassNav.displayName = "GlassNav";

/**
 * APN Glass Button
 * Atmospheric action node.
 */
export const GlassButton = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement>>(
  ({ className, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(
        "inline-flex items-center justify-center rounded-2xl px-8 py-4",
        "bg-white/10 dark:bg-white/10 border border-white/20 dark:border-white/20 backdrop-blur-xl",
        "text-xs font-black uppercase tracking-[0.2em]",
        "hover:bg-primary hover:text-primary-foreground hover:border-primary hover:shadow-primary/30",
        "active:scale-[0.96] transition-all duration-500 shadow-2xl",
        className
      )}
      {...props}
    />
  )
);
GlassButton.displayName = "GlassButton";

/**
 * APN Glass Input
 * Atmospheric form entry node.
 */
export const GlassInput = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        "w-full rounded-2xl border-2 border-border/40 bg-background/40 backdrop-blur-xl px-6 py-4",
        "text-sm font-bold placeholder:text-muted-foreground/40",
        "focus:outline-none focus:ring-4 focus:ring-primary/15 focus:border-primary/50",
        "transition-all duration-500 shadow-inner",
        className
      )}
      {...props}
    />
  )
);
GlassInput.displayName = "GlassInput";
