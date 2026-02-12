"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { CheckCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export interface StepItem {
  id: string | number;
  label: string;
  title: string;
  description?: string;
}

type StepperSize = "sm" | "md" | "lg" | "xl";

interface StepperProps {
  steps: StepItem[];
  currentStepIndex: number;
  size?: StepperSize;
  showDescription?: boolean;
  onStepClick?: (index: number) => void;
  className?: string;
}

const SIZE_CONFIGS = {
  sm: {
    dot: "h-8 w-8",
    number: "text-xs",
    title: "text-sm",
    label: "text-[11px]",
    icon: 16,
    connectorTop: "top-4",
  },
  md: {
    dot: "h-10 w-10",
    number: "text-sm",
    title: "text-base",
    label: "text-sm",
    icon: 20,
    connectorTop: "top-5",
  },
  lg: {
    dot: "h-12 w-12",
    number: "text-base",
    title: "text-lg",
    label: "text-base",
    icon: 24,
    connectorTop: "top-6",
  },
  xl: {
    dot: "h-14 w-14",
    number: "text-lg",
    title: "text-xl",
    label: "text-lg",
    icon: 28,
    connectorTop: "top-7",
  }
};

export const Stepper: React.FC<StepperProps> = ({ 
  steps, 
  currentStepIndex, 
  size = "md",
  showDescription = true,
  onStepClick,
  className 
}) => {
  const config = SIZE_CONFIGS[size];

  return (
    <div className={cn("w-full relative", className)}>
      {/* Absolute Connector Background Line */}
      <div className={cn("absolute left-0 right-0 h-[2px] bg-muted/40 rounded-full", config.connectorTop)} 
           style={{ left: `${100 / (steps.length * 2)}%`, right: `${100 / (steps.length * 2)}%` }} />

      <div className="flex items-start justify-between relative">
        {steps.map((step, i) => {
          const isActive = i === currentStepIndex;
          const isPast = i < currentStepIndex;
          const isLast = i === steps.length - 1;
          const isClickable = i <= currentStepIndex || (onStepClick !== undefined);

          return (
            <div 
              key={step.id} 
              className="flex flex-col items-center flex-1 relative z-10 group"
              onClick={() => isClickable && onStepClick?.(i)}
            >
              {/* Dot Wrapper */}
              <div className="relative flex items-center justify-center">
                {/* Heartbeat Animation for Active Dot */}
                {isActive && (
                  <motion.div
                    animate={{
                      scale: [1, 1.4, 1],
                      opacity: [0.5, 0, 0.5],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    className={cn("absolute rounded-full bg-primary/20", config.dot)}
                  />
                )}

                {/* Main Dot */}
                <motion.div 
                  initial={false}
                  className={cn(
                    "rounded-full flex items-center justify-center font-black border transition-all duration-500 shadow-sm cursor-pointer",
                    config.dot,
                    isActive ? "border-primary text-primary shadow-4xl shadow-primary/20" : 
                    isPast ? "border-emerald-500 text-white" : "border-border text-muted-foreground/60",
                    !isClickable && "cursor-not-allowed opacity-50"
                  )}
                >
                  <AnimatePresence mode="wait">
                    {isPast ? (
                      <motion.div
                        key="check"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0 }}
                        transition={{ type: "spring", stiffness: 300, damping: 20 }}
                      >
                        <CheckCircle size={config.icon} strokeWidth={3} />
                      </motion.div>
                    ) : (
                      <motion.span key="number" className={config.number}>{i + 1}</motion.span>
                    )}
                  </AnimatePresence>
                </motion.div>
                
                {/* Progress Connector (Internal to dot spacing concept) */}
                {!isLast && (
                  <div className={cn("absolute left-1/2 w-full h-[2px] -z-10", config.connectorTop)}>
                    <motion.div 
                      initial={{ width: "0%" }}
                      animate={{ width: isPast ? "100%" : "0%" }}
                      className="h-full bg-emerald-500"
                      transition={{ duration: 0.8 }}
                    />
                  </div>
                )}
              </div>

              {/* Text Content */}
              <div className="text-center mt-3 space-y-0.5 px-1 max-w-full overflow-hidden">
                <h3 className={cn(
                  "font-black transition-colors duration-500 truncate ",
                  config.title,
                  isActive ? "text-primary transition-all scale-105 origin-center" : isPast ? "text-emerald-600" : "text-muted-foreground/40"
                )}>
                  {step.title}
                </h3>
                <span className={cn(
                  "block opacity-70 font-medium truncate",
                  config.label,
                  isActive ? "text-primary/80" : "text-muted-foreground/60"
                )}>
                  {step.label}
                </span>
                
                {isActive && showDescription && step.description && (
                  <motion.p 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="text-xs text-muted-foreground font-medium italic  max-w-[140px] mx-auto hidden lg:block mt-1.5"
                  >
                    {step.description}
                  </motion.p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
