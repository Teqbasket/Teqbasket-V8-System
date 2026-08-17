import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-black uppercase tracking-widest transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 select-none",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-primary/10 text-primary dark:bg-primary/30 dark:text-primary-foreground",
        secondary:
          "border-transparent bg-secondary/50 text-secondary-foreground backdrop-blur-md",
        destructive:
          "border-transparent bg-destructive text-destructive-foreground shadow-lg shadow-destructive/20",
        outline: "text-foreground border-border/50 bg-background/50",
        success: "border-transparent bg-success text-success-foreground shadow-lg shadow-success/20",
        warning: "border-transparent bg-warning text-warning-foreground shadow-lg shadow-warning/20",
        info: "border-transparent bg-info text-info-foreground shadow-lg shadow-info/20",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}

export { Badge, badgeVariants }