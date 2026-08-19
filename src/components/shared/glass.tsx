'use client';

import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * APN Liquid-Glass Design System Primitives
 * 
 * Foundational components architected for the Business OS atmospheric mesh.
 * Implements clinical translucency, soft blurs, and glossy reflections.
 */

interface GlassProps extends React.HTMLAttributes<HTMLDivElement> {
  intensity?: 'low' | 'medium' | 'high';
  accent?: 'none' | 'cyan' | 'lime' | 'navy';
}

/**
 * GlassSurface
 * Base primitive for all liquid-glass nodes.
 */
export const GlassSurface = React.forwardRef<HTMLDivElement, GlassProps>(
  ({ className, intensity = 'medium', accent = 'none', ...props }, ref) => {
    const intensityMap = {
      low: "bg-background/20 backdrop-blur-md",
      medium: "bg-background/40 backdrop-blur-2xl border-white/5 dark:border-white/10", 
      high: "bg-background/60 backdrop-blur-3xl border-white/10 dark:border-white/15", 
    };

    const accentMap = {
      none: "border-border shadow-[0_20px_50px_rgba(0,0,0,0.03)] dark:shadow-[0_40px_100px_rgba(0,0,0,0.6)]",
      cyan: "border-accent/30 shadow-[0_0_40px_rgba(var(--apn-cyan),0.08)]",
      lime: "border-success/30 shadow-[0_0_40px_rgba(var(--apn-lime),0.08)]",
      navy: "border-primary/30 shadow-[0_0_40px_rgba(var(--apn-navy),0.08)]",
    };

    return (
      <div
        ref={ref}
        className={cn(
          "rounded-[3rem] border transition-all duration-700",
          "motion-reduce:transition-none motion-reduce:backdrop-blur-none",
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
 * GlassCard
 * Optimized for dashboard telemetry and content items.
 */
export const GlassCard = React.forwardRef<HTMLDivElement, GlassProps>(
  ({ className, intensity = 'medium', accent = 'none', ...props }, ref) => (
    <GlassSurface
      ref={ref}
      intensity={intensity}
      accent={accent}
      className={cn(
        "p-8 md:p-12 shadow-2xl hover:shadow-3xl hover:border-primary/40 transition-all duration-700 relative overflow-hidden",
        "before:absolute before:inset-0 before:bg-gradient-to-br before:from-white/5 before:to-transparent before:pointer-events-none before:opacity-0 hover:before:opacity-100 before:transition-opacity",
        className
      )}
      {...props}
    />
  )
);
GlassCard.displayName = "GlassCard";

/**
 * GlassPanel
 * High-intensity surface for sidebars and command panels.
 */
export const GlassPanel = React.forwardRef<HTMLDivElement, GlassProps>(
  ({ className, intensity = 'high', ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "bg-card/40 dark:bg-black/40 backdrop-blur-3xl border-r border-border/50 shadow-2xl",
        "motion-reduce:backdrop-blur-none transition-all duration-500",
        className
      )}
      {...props}
    />
  )
);
GlassPanel.displayName = "GlassPanel";

/**
 * GlassNav
 * Fixed top/navigation surface with maximum fidelity.
 */
export const GlassNav = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <header
      ref={ref}
      className={cn(
        "sticky top-0 z-[100] w-full bg-background/60 backdrop-blur-2xl border-b border-border/40 px-6 py-5",
        "motion-reduce:backdrop-blur-none transition-all duration-500",
        "before:absolute before:inset-x-0 before:top-0 before:h-px before:bg-gradient-to-r before:from-transparent before:via-white/20 before:to-transparent",
        className
      )}
      {...props}
    />
  )
);
GlassNav.displayName = "GlassNav";

/**
 * GlassButton
 * High-fidelity interactive action node.
 */
export const GlassButton = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement>>(
  ({ className, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(
        "inline-flex items-center justify-center rounded-2xl px-8 py-4",
        "bg-white/5 dark:bg-white/5 border-2 border-white/10 dark:border-white/10 backdrop-blur-xl",
        "text-[10px] font-black uppercase tracking-[0.2em] text-foreground",
        "hover:bg-primary hover:text-primary-foreground hover:border-primary hover:shadow-2xl hover:shadow-primary/30",
        "active:scale-[0.97] transition-all duration-500 shadow-xl",
        "motion-reduce:transition-none motion-reduce:backdrop-blur-none",
        "relative overflow-hidden before:absolute before:inset-0 before:bg-gradient-to-tr before:from-white/10 before:to-transparent before:opacity-0 hover:before:opacity-100 before:transition-opacity",
        className
      )}
      {...props}
    />
  )
);
GlassButton.displayName = "GlassButton";