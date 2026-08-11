'use client';

import * as React from 'react';
import { Moon, Sun, Laptop } from 'lucide-react';
import { useTheme } from 'next-themes';
import { cn } from '@/lib/utils';

export function ThemeToggle() {
  const { setTheme, theme } = useTheme();

  return (
    <div className="flex items-center gap-1 p-1 bg-secondary/30 rounded-2xl border border-border/50 backdrop-blur-sm">
      <button
        onClick={() => setTheme('light')}
        className={cn(
          "p-2 rounded-xl transition-all duration-300 group",
          theme === 'light' ? "bg-background text-primary shadow-lg" : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
        )}
        title="Light Mode"
      >
        <Sun className="w-4 h-4" />
      </button>
      <button
        onClick={() => setTheme('dark')}
        className={cn(
          "p-2 rounded-xl transition-all duration-300 group",
          theme === 'dark' ? "bg-background text-primary shadow-lg" : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
        )}
        title="Dark Mode"
      >
        <Moon className="w-4 h-4" />
      </button>
      <button
        onClick={() => setTheme('system')}
        className={cn(
          "p-2 rounded-xl transition-all duration-300 group",
          theme === 'system' ? "bg-background text-primary shadow-lg" : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
        )}
        title="System Synchronized"
      >
        <Laptop className="w-4 h-4" />
      </button>
    </div>
  );
}
