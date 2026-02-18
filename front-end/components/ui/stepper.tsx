"use client";

import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle } from "lucide-react";
import React from "react";

export interface StepItem {
  id: string | number;
  label: string;
  title: string;
  description?: string;
}

export type StepStatus = "completed" | "active" | "future";

type StepperSize = "sm" | "md" | "lg" | "xl";

interface StepperProps {
  steps: StepItem[];
  currentStepIndex: number;
  stepStatuses?: StepStatus[];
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
    label: "text-xs",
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
  stepStatuses,
  size = "md",
  showDescription = true,
  onStepClick,
  className 
}) => {
  const config = SIZE_CONFIGS[size];

  return (
    <div className={cn("w-full relative", className)}>
      {/* Absolute Connector Background Line */}
      <div className={cn("absolute left-0 right-0 h-[2px] bg-muted rounded-full", config.connectorTop)} 
           style={{ left: `${100 / (steps.length * 2)}%`, right: `${100 / (steps.length * 2)}%` }} />

      <div className="flex items-start justify-between relative">
        {steps.map((step, i) => {
          // Determine status: either from stepStatuses prop or inferred from currentStepIndex
          const status = stepStatuses ? stepStatuses[i] : 
                        (i < currentStepIndex ? "completed" : i === currentStepIndex ? "active" : "future");
          
          const isCompleted = status === "completed";
          const isActive = status === "active";
          const isViewing = i === currentStepIndex;
          const isLast = i === steps.length - 1;
          
          // A step is clickable if it's completed or active, but NOT if we're already viewing it
          const isClickable = onStepClick !== undefined && !isViewing && (isCompleted || isActive);
          const isFuture = status === "future";

          return (
            <div 
              key={step.id} 
              className="flex flex-col items-center flex-1 relative z-10 group"
              onClick={() => isClickable && onStepClick?.(i)}
            >
              {/* Dot Wrapper */}
              <div className="relative flex items-center justify-center">
                {/* Heartbeat Animation for "Viewing" Dot (lub-dub + pause) */}
                {isViewing && (
                  <motion.div
                    animate={{
                      scale: [1, 1.5, 1, 1.35, 1],
                      opacity: [0.6, 0.12, 0.6, 0.15, 0.6],
                    }}
                    transition={{
                      duration: 1.4,
                      repeat: Infinity,
                      times: [0, 0.12, 0.26, 0.38, 0.52],
                      ease: "easeOut",
                    }}
                    className={cn(
                      "absolute rounded-full pointer-events-none",
                      isCompleted ? "bg-success/30" : (isActive || isViewing) ? "bg-primary/25" : "bg-muted",
                      config.dot
                    )}
                  />
                )}

                {/* Main Dot */}
                <motion.div 
                  initial={false}
                  className={cn(
                    "rounded-full flex items-center justify-center font-bold border transition-all duration-500",
                    config.dot,
                    isCompleted 
                      ? "bg-success border-success text-white" : 
                    (isActive || isViewing)
                      ? "bg-primary border-primary text-white" : 
                      "bg-background border-border text-muted-foreground",
                    isViewing ? "cursor-default" : isClickable ? "cursor-pointer" : "cursor-not-allowed bg-muted",
                    isViewing && (isCompleted ? "ring-4 ring-success/20" : "ring-4 ring-primary/20")
                  )}
                >
                  <AnimatePresence mode="wait">
                    {isCompleted ? (
                      <motion.div
                        key="check"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0 }}
                        transition={{ type: "spring", stiffness: 300, damping: 20 }}
                      >
                        <CheckCircle size={config.icon} strokeWidth={2.5} />
                      </motion.div>
                    ) : (
                      <motion.span key="number" className={config.number}>{i + 1}</motion.span>
                    )}
                  </AnimatePresence>
                </motion.div>
              </div>

              {/* Progress Connector - Moved outside dot wrapper to span full column width */}
              {!isLast && (
                <div className={cn("absolute left-1/2 w-full h-[2px] -z-10", config.connectorTop)}>
                  <motion.div 
                    initial={false}
                    animate={{ width: isCompleted ? "100%" : "0%" }}
                    className="h-full bg-success transition-all duration-700"
                  />
                </div>
              )}

              {/* Text Content */}
              <div className="text-center mt-3 space-y-0.5 px-1 max-w-full overflow-hidden">
                {/* Title */}
                <h3 className={cn(
                  "font-bold transition-all duration-500 truncate",
                  config.title,
                  isCompleted ? "text-success" : 
                  (isActive || isViewing) ? "text-primary" : 
                  "text-muted-foreground",
                  isViewing && "scale-105 origin-center"
                )}>
                  {step.title}
                </h3>
                {/* Label */}
                <span className={cn(
                  "block text-muted-foreground font-medium truncate transition-colors duration-500",
                  config.label,
                  isCompleted ? "text-success" : 
                  (isActive || isViewing) ? "text-primary" : 
                  "text-muted-foreground",
                  isViewing && "scale-105 origin-center"
                )}>
                  {step.label}
                </span>
                
                {/* Description */}
                {isViewing && showDescription && step.description && (
                  <motion.p 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className={cn(
                      "text-xs font-medium italic max-w-[140px] mx-auto hidden lg:block mt-1.5 transition-colors duration-500",
                      isCompleted ? "text-success" :
                      (isActive || isViewing) ? "text-primary" :
                      "text-muted-foreground"
                    )}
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
