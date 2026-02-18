"use client";

import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import React from "react";

const premiumFeatureCardVariants = cva(
  "h-full transition-all duration-500 cursor-pointer group border-none shadow-sm hover:shadow-xl overflow-hidden relative active:shadow-inner",
  {
    variants: {
      variant: {
        default: "bg-secondary/10",
        blue: "bg-palette-blue/10",
        green: "bg-palette-green/10",
        red: "bg-palette-red/10",
        orange: "bg-palette-orange/10",
        pink: "bg-palette-pink/10",
        purple: "bg-purple-500/10",
        brandPrimary: "bg-brand-primary/10",
        brandSecondary: "bg-brand-secondary/10",
        brandAccent: "bg-brand-accent/10",
        destructive: "bg-destructive/10",
        success: "bg-success/10",
        warning: "bg-warning/10",
        info: "bg-info/10",
        primary: "bg-primary-subtle",
        amber: "bg-amber-500/10",
        slate: "bg-slate-500/10",
        error: "bg-red-500/10",
        sky: "bg-sky-500/10",
        cyan: "bg-cyan-500/10",
        yellow: "bg-yellow-500/10",
        brown: "bg-[#795548]/10",
        indigo: "bg-indigo-500/10",
        teal: "bg-teal-500/10",
        lime: "bg-lime-500/10",
        emerald: "bg-emerald-500/10",
        rose: "bg-rose-500/10",
        violet: "bg-violet-500/10",
        blueDark: "bg-blue-900/10",
        greenLight: "bg-green-300/10",
        greenDark: "bg-green-900/10",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

// Internal style mapping for sub-elements
interface InternalStyles {
  line: string;
  icon: string;
  title: string;
  gradient: string;
}

const getInternalStyles = (variant: string): InternalStyles => {
  const styles: Record<string, InternalStyles> = {
    primary: { line: "bg-primary", icon: "bg-primary text-primary-foreground", title: "group-hover:text-primary", gradient: "from-primary/45 via-primary/20 to-primary/5" },
    amber: { line: "bg-amber-500", icon: "bg-amber-500 text-amber-50", title: "group-hover:text-amber-700", gradient: "from-amber-500/45 via-amber-600/20 to-amber-600/5" },
    slate: { line: "bg-slate-500", icon: "bg-slate-500 text-white", title: "group-hover:text-slate-700", gradient: "from-slate-500/45 via-slate-600/20 to-slate-600/5" },
    error: { line: "bg-red-500", icon: "bg-red-500 text-white", title: "group-hover:text-red-700", gradient: "from-red-500/45 via-red-600/20 to-red-600/5" },
    sky: { line: "bg-sky-500", icon: "bg-sky-500 text-white", title: "group-hover:text-sky-700", gradient: "from-sky-500/45 via-sky-600/20 to-sky-600/5" },
    cyan: { line: "bg-cyan-500", icon: "bg-cyan-500 text-white", title: "group-hover:text-cyan-700", gradient: "from-cyan-500/45 via-cyan-600/20 to-cyan-600/5" },
    yellow: { line: "bg-yellow-500", icon: "bg-yellow-500 text-amber-950", title: "group-hover:text-yellow-700", gradient: "from-yellow-400/45 via-yellow-500/20 to-yellow-500/5" },
    brown: { line: "bg-[#795548]", icon: "bg-[#795548] text-white", title: "group-hover:text-[#5d4037]", gradient: "from-[#795548]/45 via-[#5d4037]/20 to-[#5d4037]/5" },
    indigo: { line: "bg-indigo-500", icon: "bg-indigo-500 text-white", title: "group-hover:text-indigo-700", gradient: "from-indigo-500/45 via-indigo-600/20 to-indigo-600/5" },
    teal: { line: "bg-teal-500", icon: "bg-teal-500 text-white", title: "group-hover:text-teal-700", gradient: "from-teal-500/45 via-teal-600/20 to-teal-600/5" },
    lime: { line: "bg-lime-500", icon: "bg-lime-500 text-lime-950", title: "group-hover:text-lime-700", gradient: "from-lime-400/45 via-lime-500/20 to-lime-500/5" },
    emerald: { line: "bg-emerald-500", icon: "bg-emerald-500 text-white", title: "group-hover:text-emerald-700", gradient: "from-emerald-500/45 via-emerald-600/20 to-emerald-600/5" },
    rose: { line: "bg-rose-500", icon: "bg-rose-500 text-white", title: "group-hover:text-rose-700", gradient: "from-rose-500/45 via-rose-600/20 to-rose-600/5" },
    violet: { line: "bg-violet-500", icon: "bg-violet-500 text-white", title: "group-hover:text-violet-700", gradient: "from-violet-500/45 via-violet-600/20 to-violet-600/5" },
    blueDark: { line: "bg-blue-900", icon: "bg-blue-900 text-white", title: "group-hover:text-blue-900", gradient: "from-blue-900/45 via-blue-950/25 to-blue-950/10" },
    greenLight: { line: "bg-green-300", icon: "bg-green-300 text-green-950", title: "group-hover:text-green-600", gradient: "from-green-200/60 via-green-300/35 to-green-300/10" },
    greenDark: { line: "bg-green-900", icon: "bg-green-900 text-white", title: "group-hover:text-green-900", gradient: "from-green-900/45 via-green-950/25 to-green-950/10" },
    blue: { line: "bg-palette-blue", icon: "bg-palette-blue text-palette-blue-foreground", title: "group-hover:text-blue-700", gradient: "from-palette-blue/45 via-palette-blue/20 to-palette-blue/5" },
    green: { line: "bg-palette-green", icon: "bg-palette-green text-palette-green-foreground", title: "group-hover:text-green-700", gradient: "from-palette-green/45 via-palette-green/20 to-palette-green/5" },
    red: { line: "bg-palette-red", icon: "bg-palette-red text-palette-red-foreground", title: "group-hover:text-red-700", gradient: "from-palette-red/45 via-palette-red/20 to-palette-red/5" },
    orange: { line: "bg-palette-orange", icon: "bg-palette-orange text-palette-orange-foreground", title: "group-hover:text-orange-700", gradient: "from-palette-orange/45 via-palette-orange/20 to-palette-orange/5" },
    pink: { line: "bg-palette-pink", icon: "bg-palette-pink text-palette-pink-foreground", title: "group-hover:text-pink-500", gradient: "from-palette-pink/45 via-palette-pink/20 to-palette-pink/5" },
    purple: { line: "bg-purple-500", icon: "bg-purple-500 text-white", title: "group-hover:text-purple-700", gradient: "from-purple-500/45 via-purple-600/20 to-purple-600/5" },
    brandPrimary: { line: "bg-brand-primary", icon: "bg-brand-primary text-brand-primary-foreground", title: "group-hover:text-brand-primary", gradient: "from-brand-primary/45 via-brand-primary/20 to-brand-primary/5" },
    brandSecondary: { line: "bg-brand-secondary", icon: "bg-brand-secondary text-brand-secondary-foreground", title: "group-hover:text-brand-secondary", gradient: "from-brand-secondary/45 via-brand-secondary/20 to-brand-secondary/5" },
    brandAccent: { line: "bg-brand-accent", icon: "bg-brand-accent text-brand-accent-foreground", title: "group-hover:text-brand-accent", gradient: "from-brand-accent/45 via-brand-accent/20 to-brand-accent/5" },
    success: { line: "bg-success", icon: "bg-success text-success-foreground", title: "group-hover:text-success", gradient: "from-success/45 via-success/20 to-success/5" },
    warning: { line: "bg-warning", icon: "bg-warning text-warning-foreground", title: "group-hover:text-warning", gradient: "from-warning/45 via-warning/20 to-warning/5" },
    info: { line: "bg-info", icon: "bg-info text-info-foreground", title: "group-hover:text-info", gradient: "from-info/45 via-info/20 to-info/5" },
    destructive: { line: "bg-destructive", icon: "bg-destructive text-destructive-foreground", title: "group-hover:text-destructive", gradient: "from-destructive/45 via-destructive/20 to-destructive/5" },
    default: { line: "bg-primary", icon: "bg-primary text-primary-foreground", title: "group-hover:text-primary", gradient: "from-primary/45 via-primary/20 to-primary/5" },
  };
  return styles[variant] || styles.default;
};

export interface PremiumFeatureCardProps extends VariantProps<typeof premiumFeatureCardVariants> {
  title: string;
  description: string;
  icon: React.ReactNode;
  href?: string;
  bgType?: 'solid' | 'gradient';
  descriptionLineClamp?: number;
  iconColor?: string;
  iconBg?: string;
  chips?: string[];
  size?: 'sm' | 'md' | 'lg';
  showArrowOnHover?: boolean;
  className?: string;
  index?: number;
  footer?: React.ReactNode;
}

export const PremiumFeatureCard = ({
  title,
  description,
  icon,
  href,
  variant = 'default',
  bgType = 'solid',
  descriptionLineClamp = 2,
  iconColor,
  iconBg,
  chips,
  size = 'md',
  showArrowOnHover = true,
  className,
  index = 0,
  footer,
}: PremiumFeatureCardProps) => {
  const styles = getInternalStyles(variant || 'default');
  
  const sizeConfig = {
    sm: {
      cardPadding: "p-4",
      iconPadding: "p-2.5",
      iconSize: "h-5 w-5",
      titleSize: "text-base",
      titleWeight: "font-bold",
      descSize: "text-xs",
      gap: "gap-4",
      iconRadius: "rounded-xl",
    },
    md: {
      cardPadding: "p-5",
      iconPadding: "p-3",
      iconSize: "h-6 w-6",
      titleSize: "text-lg",
      titleWeight: "font-extrabold",
      descSize: "text-sm",
      gap: "gap-5",
      iconRadius: "rounded-2xl",
    },
    lg: {
      cardPadding: "p-8",
      iconPadding: "p-5",
      iconSize: "h-9 w-9",
      titleSize: "text-2xl",
      titleWeight: "font-black",
      descSize: "text-base",
      gap: "gap-8",
      iconRadius: "rounded-[22px]",
    }
  };

  const config = sizeConfig[size];

  const CardWrapper = ({ children }: { children: React.ReactNode }) => {
    if (href) {
      return (
        <Link href={href} className="block h-full">
          {children}
        </Link>
      );
    }
    return <>{children}</>;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.1, duration: 0.4 }}
      whileHover={{ 
        scale: 1.02, 
        translateY: -5,
        zIndex: 50,
        transition: { duration: 0.2, ease: "easeOut" }
      }}
      whileTap={{ scale: 0.98 }}
      className={cn("h-full relative", className)}
    >
      <CardWrapper>
        <Card className={cn(
          "h-full transition-all duration-500 cursor-pointer group border-none shadow-sm hover:shadow-xl overflow-hidden relative active:shadow-inner bg-card",
          bgType === 'solid' && premiumFeatureCardVariants({ variant }),
          bgType === 'gradient' && styles.gradient && `bg-gradient-to-br ${styles.gradient}`,
          bgType === 'gradient' && 'border-none shadow-md'
        )}>
          {/* Mirror Shine Effect on Card */}
          <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-1000 pointer-events-none overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent w-full h-full -translate-x-full group-hover:translate-x-[200%] transition-transform duration-[1500ms] ease-in-out skew-x-[-20deg]" />
          </div>

          {/* Left Line Indicator (Hidden initially, appears on hover) */}
          <div className={cn(
            "absolute top-0 left-0 w-1 h-full transition-all duration-300 z-30", 
            styles.line,
            "opacity-0 group-hover:opacity-100 group-hover:w-1.5"
          )} />
          
          <CardContent className={cn("flex flex-col md:flex-row items-start md:items-center justify-between h-full", config.cardPadding, config.gap)}>
            <div className={cn("flex flex-col md:flex-row items-start md:items-center", config.gap)}>
              {/* Animated Icon Container */}
              <motion.div 
                className={cn(
                  "transition-all duration-300 group-hover:shadow-lg relative overflow-hidden shrink-0 z-20",
                  config.iconRadius,
                  styles.icon,
                  iconBg,
                  iconColor,
                  config.iconPadding
                )}
                whileHover={{ 
                  rotate: [0, -10, 10, -10, 0],
                  scale: 1.15,
                }}
                transition={{ duration: 0.5 }}
              >
                {/* Mirror effect inside icon */}
                <motion.div 
                  className="absolute inset-0 bg-white/30 -translate-x-full group-hover:translate-x-full transition-transform duration-700 skew-x-12"
                />
                <div className="relative z-10">
                  {React.isValidElement(icon) ? (
                    React.cloneElement(icon as any, { 
                      className: cn(config.iconSize, (icon.props as any)?.className) 
                    })
                  ) : (
                    icon
                  )}
                </div>
              </motion.div>
              
              <div className="flex flex-col space-y-2 relative z-20">
                <div className="space-y-1">
                  <h3 className={cn(
                    "tracking-tight font-raleway transition-colors", 
                    config.titleSize,
                    config.titleWeight,
                    styles.title
                  )}>
                    {title}
                  </h3>
                  <p className={cn(
                    "text-muted-foreground leading-relaxed font-medium group-hover:text-foreground transition-colors", 
                    config.descSize,
                    descriptionLineClamp > 0 && `line-clamp-${descriptionLineClamp}`
                  )}>
                    {description}
                  </p>
                </div>

                {chips && chips.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {chips.map((chip, i) => (
                      <span key={i} className="px-3 py-1 rounded-full bg-white dark:bg-black backdrop-blur-sm border border-white/50 text-xs font-bold uppercase text-muted-foreground shadow-sm">
                        {chip}
                      </span>
                    ))}
                  </div>
                )}

                {footer && (
                  <div className="pt-4 mt-2 border-t border-white/10 dark:border-white/5 italic text-xs text-muted-foreground/70 font-medium">
                    {footer}
                  </div>
                )}
              </div>
            </div>
            {showArrowOnHover && (
              <motion.div
                animate={showArrowOnHover ? {} : { x: [0, 5, 0] }}
                transition={showArrowOnHover ? {} : { 
                  repeat: Infinity, 
                duration: 1.5, 
                ease: "easeInOut",
                repeatDelay: 2
              }}
              className={cn(
                "hidden md:flex text-muted-foreground transition-all duration-500 relative z-20",
                showArrowOnHover ? "opacity-0 translate-x-4 group-hover:opacity-100 group-hover:translate-x-0" : "opacity-100",
                styles.title
              )}
            >
              <ArrowRight className={cn(size === 'lg' ? 'h-7 w-7' : 'h-5 w-5')} />
            </motion.div>
            )}
          </CardContent>

          {/* Background Decoration */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none z-0" />
        </Card>
      </CardWrapper>
    </motion.div>
  );
};
