"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { LucideIcon, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface PageHeaderProps {
  title: React.ReactNode;
  description?: React.ReactNode;
  backHref?: string;
  backIcon?: LucideIcon;
  showBack?: boolean;
  icon?: LucideIcon;
  className?: string;
  children?: React.ReactNode;
}

export const PageHeader = ({
  title,
  description,
  backHref,
  backIcon: BackIcon = ArrowLeft,
  showBack = true,
  icon: Icon,
  className,
  children
}: PageHeaderProps) => {
  const router = useRouter();

  const handleBack = () => {
    if (backHref) {
      router.push(backHref);
    } else {
      router.back();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className={cn("relative flex items-start justify-between gap-6 py-2", className)}
    >
      <div className="flex items-start gap-4">
        {showBack ? (
          <Button
            variant="ghost"
            size="icon"
            onClick={handleBack}
            className="mt-0.5 h-10 w-10 rounded-xl bg-secondary/30 hover:bg-secondary/50 text-muted-foreground hover:text-primary transition-all duration-300 border border-border/50"
          >
            <BackIcon size={20} />
          </Button>
        ) : Icon ? (
          <div className="mt-0.5 flex h-16 w-16 items-center justify-center rounded-xl bg-primary/10 text-primary border border-primary/20">
            <Icon size={36} />
          </div>
        ) : null}
        
        <div className="space-y-1 relative">
          
          <h2 className="text-2xl md:text-3xl font-black font-raleway tracking-tight italic leading-tight">
            <span className="bg-clip-text text-transparent bg-gradient-to-br from-brand-primary to-brand-primary/50 dark:from-white dark:to-zinc-500 capitalize">
              {title}
            </span>
          </h2>
          
          {description && (
            <p className="text-sm md:text-base text-muted-foreground font-medium max-w-3xl leading-relaxed">
              {description}
            </p>
          )}
        </div>
      </div>

      {children && (
        <div className="flex items-center gap-3">
            {children}
        </div>
      )}

      {/* Decorative colored glow in background - subtle */}
      <div className="absolute top-0 left-0 w-64 h-64 bg-primary/5 blur-[100px] rounded-full pointer-events-none -z-10" />
    </motion.div>
  );
};
