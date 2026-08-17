'use client';

import * as React from 'react';
import { useState, useEffect } from 'react';
import { Moon, Sun, Laptop } from 'lucide-react';
import { useTheme } from 'next-themes';
import { cn } from '@/lib/utils';

/**
 * APN Professional Theme Orchestrator
 * High-fidelity segmented control for Light, Dark, and System modes.
 */
export function ThemeToggle() {
  const { setTheme, theme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // Avoid hydration mismatch by waiting until mounted on the client
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="flex items-center gap-1 p-1 bg-secondary/30 rounded-2xl border border-border/50 backdrop-blur-sm w-[130px] h-[42px] opacity-0" />
    );
  }

  return (
    <div className="flex items-center gap-1 p-1 bg-secondary/30 rounded-2xl border border-border/50 backdrop-blur-sm shadow-inner transition-all duration-500">
      <button
        onClick={() => setTheme('light')}
        className={cn(
          "p-2 rounded-xl transition-all duration-300 group relative",
          theme === 'light' 
            ? "bg-background text-primary shadow-lg scale-105" 
            : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
        )}
        aria-label="Light Mode"
        title="Light Mode"
      >
        <Sun className="w-4 h-4" />
      </button>
      <button
        onClick={() => setTheme('dark')}
        className={cn(
          "p-2 rounded-xl transition-all duration-300 group relative",
          theme === 'dark' 
            ? "bg-background text-primary shadow-lg scale-105" 
            : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
        )}
        aria-label="Dark Mode"
        title="Dark Mode"
      >
        <Moon className="w-4 h-4" />
      </button>
      <button
        onClick={() => setTheme('system')}
        className={cn(
          "p-2 rounded-xl transition-all duration-300 group relative",
          theme === 'system' 
            ? "bg-background text-primary shadow-lg scale-105" 
            : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
        )}
        aria-label="System Preference"
        title="System Synchronized"
      >
        <Laptop className="w-4 h-4" />
      </button>
    </div>
  );
}
