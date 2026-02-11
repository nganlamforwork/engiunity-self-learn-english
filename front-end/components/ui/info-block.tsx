import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"

const infoBlockVariants = cva(
  "rounded-xl border transition-all w-full",
  {
    variants: {
      variant: {
        default: "bg-muted/30 border-border/50",
        primary: "bg-primary/5 border-primary/20",
        success: "bg-success/5 border-success/20",
        warning: "bg-warning/5 border-warning/20",
        info: "bg-info/5 border-info/20",
        destructive: "bg-destructive/5 border-destructive/20",
      },
      size: {
        xs: "p-2 space-y-1",
        sm: "p-3 space-y-1.5",
        md: "p-4 space-y-2",
        lg: "p-6 space-y-3",
      }
    },
    defaultVariants: {
      variant: "default",
      size: "sm",
    }
  }
)

const titleVariants = cva(
  "flex items-center gap-2",
  {
    variants: {
      variant: {
        default: "text-foreground/70",
        primary: "text-primary",
        success: "text-success",
        warning: "text-warning",
        info: "text-info",
        destructive: "text-destructive",
      },
      size: {
        xs: "text-[10px] [&>svg]:h-3 [&>svg]:w-3",
        sm: "text-xs [&>svg]:h-3.5 [&>svg]:w-3.5",
        md: "text-sm [&>svg]:h-4 [&>svg]:w-4",
        lg: "text-base [&>svg]:h-5 [&>svg]:w-5",
      }
    },
    defaultVariants: {
      variant: "default",
      size: "sm",
    }
  }
)

const descriptionVariants = cva(
  "leading-relaxed",
  {
    variants: {
      size: {
        xs: "text-[10px]",
        sm: "text-xs",
        md: "text-sm",
        lg: "text-base",
      }
    },
    defaultVariants: {
      size: "sm",
    }
  }
)

export interface InfoBlockProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof infoBlockVariants> {
  title?: string
  icon?: LucideIcon
}

const InfoBlock = React.forwardRef<HTMLDivElement, InfoBlockProps>(
  ({ className, variant, size, title, icon: Icon, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(infoBlockVariants({ variant, size }), className)}
        {...props}
      >
        {(title || Icon) && (
          <div className={cn(titleVariants({ variant, size }))}>
            {Icon && <Icon />}
            {title && <span className="font-bold uppercase">{title}</span>}
          </div>
        )}
        <div className={cn("text-muted-foreground", descriptionVariants({ size }))}>
          {children}
        </div>
      </div>
    )
  }
)
InfoBlock.displayName = "InfoBlock"

export { InfoBlock }
