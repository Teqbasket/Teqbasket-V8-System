import * as React from "react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"

/**
 * APN Standardized Status Indicator
 * Maps semantic technical states to theme-aware badge variants.
 * Hardened with clinical fallbacks for malformed status nodes.
 */

export type StatusType = 'success' | 'warning' | 'error' | 'info' | 'pending' | 'processing';

interface StatusIndicatorProps {
  status: string | StatusType;
  label?: string;
  className?: string;
  showDot?: boolean;
}

const statusMapping: Record<string, { variant: "success" | "warning" | "destructive" | "info" | "secondary", dotColor: string }> = {
  // SUCCESS NODES
  ACTIVE: { variant: "success", dotColor: "bg-green-500" },
  ONLINE: { variant: "success", dotColor: "bg-green-500" },
  COMPLETED: { variant: "success", dotColor: "bg-green-500" },
  APPROVED: { variant: "success", dotColor: "bg-green-500" },
  PAID: { variant: "success", dotColor: "bg-green-500" },
  STABILIZED: { variant: "success", dotColor: "bg-green-500" },
  SUCCESS: { variant: "success", dotColor: "bg-green-500" },
  CONVERTED: { variant: "success", dotColor: "bg-green-500" },
  UP: { variant: "success", dotColor: "bg-green-500" },

  // WARNING NODES
  WARNING: { variant: "warning", dotColor: "bg-orange-500" },
  PARTIALLY_PAID: { variant: "warning", dotColor: "bg-orange-500" },
  ON_HOLD: { variant: "warning", dotColor: "bg-orange-500" },
  PENDING_REVIEW: { variant: "warning", dotColor: "bg-orange-500" },
  PENDING_APPROVAL: { variant: "warning", dotColor: "bg-orange-500" },
  REFUNDED: { variant: "warning", dotColor: "bg-orange-500" },
  CHANGES_REQUESTED: { variant: "warning", dotColor: "bg-orange-500" },
  UNDER_REVIEW: { variant: "warning", dotColor: "bg-orange-500" },
  DEGRADED: { variant: "warning", dotColor: "bg-orange-500" },
  REACHABLE: { variant: "warning", dotColor: "bg-orange-500" },

  // ERROR NODES
  INACTIVE: { variant: "destructive", dotColor: "bg-red-500" },
  OFFLINE: { variant: "secondary", dotColor: "bg-muted-foreground" },
  FAILED: { variant: "destructive", dotColor: "bg-red-500" },
  CANCELLED: { variant: "destructive", dotColor: "bg-red-500" },
  VOID: { variant: "destructive", dotColor: "bg-red-500" },
  OVERDUE: { variant: "destructive", dotColor: "bg-red-500" },
  ERROR: { variant: "destructive", dotColor: "bg-red-500" },
  REJECTED: { variant: "destructive", dotColor: "bg-red-500" },
  DECLINED: { variant: "destructive", dotColor: "bg-red-500" },
  DOWN: { variant: "destructive", dotColor: "bg-red-500" },

  // INFO / PROCESSING NODES
  PROCESSING: { variant: "info", dotColor: "bg-cyan-500" },
  SENDING: { variant: "info", dotColor: "bg-cyan-500" },
  VIEWED: { variant: "info", dotColor: "bg-cyan-500" },
  SENT: { variant: "info", dotColor: "bg-cyan-500" },
  INFO: { variant: "info", dotColor: "bg-cyan-500" },
  PUBLISHED: { variant: "info", dotColor: "bg-cyan-500" },
  READY: { variant: "info", dotColor: "bg-cyan-500" },
  QUOTED: { variant: "info", dotColor: "bg-cyan-500" },

  // PENDING / DRAFT NODES
  PENDING: { variant: "secondary", dotColor: "bg-muted-foreground" },
  DRAFT: { variant: "secondary", dotColor: "bg-muted-foreground" },
  TODO: { variant: "secondary", dotColor: "bg-muted-foreground" },
  PLANNED: { variant: "secondary", dotColor: "bg-muted-foreground" },
  SUBMITTED: { variant: "secondary", dotColor: "bg-muted-foreground" },
};

export function StatusIndicator({ status, label, className, showDot = true }: StatusIndicatorProps) {
  const safeStatus = (status || 'PENDING').toString().toUpperCase();
  const safeLabel = label || safeStatus;
  const config = statusMapping[safeStatus] || { variant: "secondary", dotColor: "bg-muted-foreground" };
  
  return (
    <Badge 
      variant={config.variant} 
      className={cn("gap-2 px-3 py-1 font-black", className)}
    >
      {showDot && (
        <span 
          className={cn(
            "h-1.5 w-1.5 rounded-full shrink-0", 
            config.dotColor, 
            (config.variant !== 'secondary' || ['ONLINE', 'PROCESSING', 'PENDING_REVIEW', 'PENDING_APPROVAL', 'UNDER_REVIEW', 'DOWN', 'DEGRADED', 'REACHABLE'].includes(safeStatus)) ? 'animate-pulse' : ''
          )} 
          aria-hidden="true"
        />
      )}
      <span className="uppercase tracking-tighter">{safeLabel}</span>
    </Badge>
  );
}
