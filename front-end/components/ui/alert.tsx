import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { AlertCircle, AlertTriangle, CheckCircle, Info, ShieldAlert, Zap, Shield } from "lucide-react"

import { cn } from "@/lib/utils"

const alertVariants = cva(
  "relative w-full rounded-lg border px-4 py-3 text-sm [&>svg+div]:translate-y-[-3px] [&>svg]:absolute [&>svg]:left-4 [&>svg]:top-3 [&>svg]:text-foreground [&>svg~*]:pl-7",
  {
    variants: {
      variant: {
        default: "bg-background text-foreground",
        destructive:
          "border-destructive/50 text-destructive dark:border-destructive [&>svg]:text-destructive bg-destructive/5",
        warning: 
          "border-warning/50 text-warning bg-warning/10 [&>svg]:text-warning",
        success:
          "border-success/50 text-success bg-success/10 [&>svg]:text-success",
        info:
          "border-info/50 text-info bg-info/10 [&>svg]:text-info",
        brandPrimary:
          "border-brand-primary/50 text-brand-primary bg-brand-primary/5 [&>svg]:text-brand-primary",
        brandSecondary:
          "border-brand-secondary/50 text-brand-secondary bg-brand-secondary/5 [&>svg]:text-brand-secondary",
        brandAccent:
          "border-brand-accent/50 text-brand-accent bg-brand-accent/5 [&>svg]:text-brand-accent",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

const Alert = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & VariantProps<typeof alertVariants>
>(({ className, variant, children, ...props }, ref) => {
  const Icon = React.useMemo(() => {
    switch (variant) {
      case "destructive":
        return AlertCircle;
      case "warning":
        return ShieldAlert; // Asking for 'warning' usually implies attention, ShieldAlert matches the user's previous usage context
      case "success":
        return CheckCircle;
      case "info":
        return Info;
      case "brandPrimary":
        return Shield;
      case "brandSecondary":
        return Info;
      case "brandAccent":
        return Zap;
      default:
        return null;
    }
  }, [variant]);

  return (
    <div
      ref={ref}
      role="alert"
      className={cn(alertVariants({ variant }), className)}
      {...props}
    >
      {Icon && <Icon className="h-4 w-4" />}
      {children}
    </div>
  )
})
Alert.displayName = "Alert"

const AlertTitle = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h5
    ref={ref}
    className={cn("mb-1 font-medium leading-none tracking-tight", className)}
    {...props}
  />
))
AlertTitle.displayName = "AlertTitle"

const AlertDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("text-sm [&_p]:leading-relaxed", className)}
    {...props}
  />
))
AlertDescription.displayName = "AlertDescription"

export { Alert, AlertTitle, AlertDescription }
