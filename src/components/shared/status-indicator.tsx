
import * as React from "react"
import { cn } from "@/lib/utils"

export type StatusType = 'success' | 'warning' | 'error' | 'info' | 'pending';

interface StatusIndicatorProps {
  status: StatusType;
  label: string;
  className?: string;
  showDot?: boolean;
}

const statusConfig: Record<StatusType, { color: string; bg: string }> = {
  success: { color: 'bg-green-500', bg: 'bg-green-500/10' },
  warning: { color: 'bg-orange-500', bg: 'bg-orange-500/10' },
  error: { color: 'bg-destructive', bg: 'bg-destructive/10' },
  info: { color: 'bg-primary', bg: 'bg-primary/10' },
  pending: { color: 'bg-muted-foreground', bg: 'bg-muted/10' },
};

export function StatusIndicator({ status, label, className, showDot = true }: StatusIndicatorProps) {
  const config = statusConfig[status];
  
  return (
    <div 
      className={cn("inline-flex items-center gap-2 px-3 py-1 rounded-full border border-border/10", config.bg, className)}
      role="status"
      aria-label={`Status: ${label}`}
    >
      {showDot && (
        <span 
          className={cn("h-1.5 w-1.5 rounded-full shrink-0", config.color, status === 'pending' ? '' : 'animate-pulse')} 
          aria-hidden="true"
        />
      )}
      <span className="text-[10px] font-black uppercase tracking-widest text-foreground opacity-80">
        {label}
      </span>
    </div>
  );
}
