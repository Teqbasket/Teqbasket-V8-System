import * as React from "react"
import { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export function EmptyState({ 
  icon: Icon, 
  title, 
  description, 
  actionLabel, 
  onAction,
  className 
}: EmptyStateProps) {
  return (
    <div className={cn(
      "flex flex-col items-center justify-center p-12 text-center glass-card border-dashed border-2 border-border/30 rounded-[2.5rem]",
      className
    )}>
      <div className="w-20 h-20 bg-primary/5 rounded-[2rem] flex items-center justify-center mb-6 border border-primary/10">
        <Icon className="w-10 h-10 text-primary/40" />
      </div>
      <h3 className="text-2xl font-black tracking-tight mb-2">{title}</h3>
      <p className="text-muted-foreground font-medium max-w-sm mb-8 leading-relaxed">
        {description}
      </p>
      {actionLabel && onAction && (
        <Button onClick={onAction} variant="default" className="shadow-2xl">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
