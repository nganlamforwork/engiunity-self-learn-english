"use client";

import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { Lock, LucideIcon, MoveRight } from "lucide-react";
import Link from "next/link";

interface PracticeModeCardProps {
  title: string;
  description: string;
  href?: string;
  tags?: string[];
  icon?: LucideIcon;
  mode?: "active" | "coming_soon";
  variant?: "primary" | "info" | "orange" | "secondary" | "success" | "purple";
  className?: string;
}

export const PracticeModeCard = ({
  title,
  description,
  href = "#",
  tags = [],
  icon: Icon,
  mode = "active",
  variant = "primary",
  className,
}: PracticeModeCardProps) => {
  const isActive = mode === "active";
  
  const textClasses = {
    primary: "text-primary",
    info: "text-info",
    orange: "text-orange",
    secondary: "text-indigo-600 dark:text-indigo-400",
    success: "text-success",
    purple: "text-purple",
  };

  const bgSubtleClasses = {
    primary: "bg-primary-subtle",
    info: "bg-info-subtle",
    orange: "bg-orange-subtle",
    secondary: "bg-indigo-500/10",
    success: "bg-success-subtle",
    purple: "bg-purple-subtle",
  };

  const bgClasses = {
    primary: "bg-primary",
    info: "bg-info",
    orange: "bg-orange",
    secondary: "bg-indigo-600",
    success: "bg-success",
    purple: "bg-purple",
  };

  const borderClasses = {
    primary: "border-primary",
    info: "border-info",
    orange: "border-orange",
    secondary: "border-indigo-500",
    success: "border-success",
    purple: "border-purple",
  };

  const shadowClasses = {
    primary: "shadow-primary/30",
    info: "shadow-info/30",
    orange: "shadow-orange/30",
    secondary: "shadow-indigo-500/30",
    success: "shadow-success/30",
    purple: "shadow-purple/30",
  };

  const cardContent = (
    <>
      {/* Animated Background Circle - z-0 to stay behind content */}
      {isActive && (
        <div 
          className={cn(
             "absolute top-0 right-0 w-32 h-32 rounded-full -mr-16 -mt-16 group-hover:scale-[1.8] transition-transform duration-500 z-0",
             bgSubtleClasses[variant]
          )} 
        />
      )}
      
      {/* Header Section: Title & Action Button */}
      <div className="relative z-10 flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          {Icon && (
            <div className={cn(
              "p-2.5 rounded-xl transition-colors",
              isActive 
                ? cn(bgSubtleClasses[variant], textClasses[variant]) 
                : "bg-muted text-muted-foreground"
            )}>
              <Icon className="w-5 h-5" />
            </div>
          )}
          <h2 className={cn(
            "text-2xl font-bold tracking-tight transition-colors",
            isActive 
              ? "bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent" 
              : "text-muted-foreground"
          )}>
            {title}
          </h2>
        </div>

        {/* Action Button / Lock Icon - z-20 to stay on top of the circle */}
        <div className="relative z-20">
          {isActive ? (
             <div className={cn(
               "p-2.5 rounded-full text-white shadow-lg transition-all duration-300 group-hover:scale-110",
               bgClasses[variant],
               shadowClasses[variant]
             )}>
               <MoveRight className="w-5 h-5" />
             </div>
          ) : (
            <div className="p-2.5 rounded-full bg-muted text-muted-foreground shadow-inner">
               <Lock className="w-5 h-5" />
            </div>
          )}
        </div>
      </div>
      
      {/* Description */}
      <p className={cn(
        "relative z-10 text-muted-foreground leading-relaxed transition-opacity text-sm",
        isActive ? "max-w-[90%]" : "max-w-[80%]"
      )}>
        {description}
      </p>

      {/* Tags Section */}
      {tags.length > 0 && (
        <div className="relative z-10 mt-auto flex flex-wrap gap-2 pt-4">
          {tags.map((tag) => (
            <span 
              key={tag}
              className={cn(
                "px-3 py-1 rounded-full text-xs border transition-all duration-300 font-medium",
                isActive 
                  ? cn(
                      bgSubtleClasses[variant],
                      "border-opacity-20",
                      textClasses[variant],
                      `border-${variant}-subtle`,
                      "group-hover:border-opacity-100"
                    )
                  : "bg-muted text-muted-foreground border-transparent opacity-60"
              )}
            >
              {tag}
            </span>
          ))}
        </div>
      )}
    </>
  );

  const cardClasses = cn(
    "group relative flex flex-col gap-4 p-8 rounded-2xl border transition-all duration-300 overflow-hidden h-full",
    isActive 
      ? cn(
          "bg-card hover:bg-accent/50 hover:shadow-xl",
          `hover:border-${variant === 'primary' ? 'primary' : variant}/50`,
          variant === 'secondary' && 'hover:border-indigo-500/50'
        ) 
      : "bg-muted opacity-60 cursor-not-allowed",
    className
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="h-full"
    >
      {isActive ? (
        <Link href={href} className={cardClasses}>
          {cardContent}
        </Link>
      ) : (
        <div className={cardClasses}>
          {cardContent}
        </div>
      )}
    </motion.div>
  );
};
