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
      low: "bg-background/20 backdrop-blur-sm",
      medium: "bg-background/40 backdrop-blur-md",
      high: "bg-background/60 backdrop-blur-xl",
    };

    const accentMap = {
      none: "border-border/30",
      cyan: "border-accent/30 shadow-[0_0_20px_rgba(var(--apn-cyan),0.05)]",
      lime: "border-success/30 shadow-[0_0_20px_rgba(var(--apn-lime),0.05)]",
      navy: "border-primary/30 shadow-[0_0_20px_rgba(var(--apn-navy),0.05)]",
    };

    return (
      <div
        ref={ref}
        className={cn(
          "rounded-[2rem] border transition-all duration-500",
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
        "p-6 md:p-8 shadow-2xl hover:scale-[1.01] hover:bg-background/50",
        "shadow-[0_20px_40px_-15px_rgba(0,0,0,0.1)] dark:shadow-[0_20px_40px_-15px_rgba(0,0,0,0.5)]",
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
        "bg-card/30 backdrop-blur-2xl border-r border-border/30 shadow-xl",
        "motion-reduce:backdrop-blur-none",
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
        "sticky top-0 z-[100] w-full bg-background/70 backdrop-blur-xl border-b border-border/50 px-6 py-4",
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
        "inline-flex items-center justify-center rounded-2xl px-6 py-3",
        "bg-white/5 dark:bg-white/5 border border-white/10 dark:border-white/10 backdrop-blur-md",
        "text-sm font-black uppercase tracking-widest",
        "hover:bg-primary hover:text-primary-foreground hover:border-primary",
        "active:scale-[0.98] transition-all duration-300 shadow-xl",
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
        "w-full rounded-2xl border border-border/30 bg-background/30 backdrop-blur-md px-6 py-3",
        "text-sm font-medium placeholder:text-muted-foreground/50",
        "focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/40",
        "transition-all duration-300",
        className
      )}
      {...props}
    />
  )
);
GlassInput.displayName = "GlassInput";
