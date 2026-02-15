"use client";

import { cn } from "@/lib/utils";
import { useTheme } from "next-themes";
import { Milestone } from "./cefr-circular-progress";

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface CEFRLinearProgressProps {
  value: number;
  max?: number;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
  milestones?: Milestone[];
  showMilestones?: boolean;
}

const sizes = {
  sm: { height: "h-2", dotSize: "w-1 h-1" },
  md: { height: "h-3", dotSize: "w-1.5 h-1.5" },
  lg: { height: "h-4", dotSize: "w-2 h-2" },
  xl: { height: "h-6", dotSize: "w-3 h-3" },
};

export function CEFRLinearProgress({
  value,
  max = 9,
  size = "md",
  className,
  milestones = [],
  showMilestones = true,
}: CEFRLinearProgressProps) {
  const { resolvedTheme } = useTheme();
  // Ensure we handle custom tailwind classes for 1.25
  const sizeConfig = sizes[size];
  const height = sizeConfig.height;
  const dotSize = sizeConfig.dotSize;
  
  // Normalize percentage for the progress bar
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);

  // Find active color based on milestone and theme
  const getActiveColor = () => {
    if (milestones.length === 0) return "bg-primary";
    const sorted = [...milestones].sort((a, b) => b.value - a.value);
    const active = sorted.find((m) => value >= m.value);
    const m = active || sorted[sorted.length - 1];
    return (resolvedTheme === 'dark' && m.darkColor) ? m.darkColor : m.color;
  };

  const activeColor = getActiveColor();

  return (
    <TooltipProvider delayDuration={0}>
      <div className={cn("relative w-full flex flex-col gap-3", className)}>
        {/* Labels for XL size */}
        {size === "xl" && milestones.length > 0 && (
          <div className="relative h-6 w-full mb-1">
            {milestones.map((m, idx) => {
              const mPercentage = (m.value / max) * 100;
              const isReached = value >= m.value;
              const mColor = (resolvedTheme === 'dark' && m.darkColor) ? m.darkColor : m.color;
              
              return (
                <div
                  key={`label-${idx}`}
                  className="absolute"
                  style={{ left: `${mPercentage}%`, transform: 'translateX(-50%)' }}
                >
                  <span 
                    className={cn(
                      "text-xs font-bold rounded-full px-2 h-6 flex items-center justify-center border transition-all duration-700 whitespace-nowrap",
                      isReached ? "bg-background shadow-lg" : "bg-muted text-muted-foreground"
                    )}
                    style={isReached ? { color: mColor, borderColor: `${mColor}40` } : {}}
                  >
                    {m.label}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        <div className={cn("relative w-full flex items-center", height)}>
          {/* Background Track - Matched with Circular Progress */}
          <div className="absolute inset-0 bg-muted transition-colors rounded-full" />
          
          {/* Milestone Markers */}
          {showMilestones && milestones.length > 0 && milestones.map((m, idx) => {
            const mPercentage = (m.value / max) * 100;
            const isReached = value >= m.value;
            
            const marker = (
              <div
                key={`marker-${idx}`}
                className="absolute flex items-center justify-center z-10"
                style={{ left: `${mPercentage}%`, transform: 'translateX(-50%)' }}
              >
                {/* Hitbox - Invisible larger area for easier hover */}
                <div className="absolute w-6 h-6 rounded-full cursor-help" />
                
                {/* Visual Dot */}
                <div
                  className={cn(
                    "rounded-full transition-all duration-500",
                    dotSize,
                    isReached ? "bg-white shadow-sm ring-1 ring-black/5" : "bg-muted-foreground"
                  )}
                />
              </div>
            );

            if (size !== "xl") {
              const mColor = (resolvedTheme === 'dark' && m.darkColor) ? m.darkColor : m.color;
              return (
                <Tooltip key={`marker-tooltip-${idx}`}>
                  <TooltipTrigger asChild>
                    {marker}
                  </TooltipTrigger>
                  <TooltipContent 
                    side="top" 
                    className="py-1 px-2 bg-background/95 backdrop-blur-sm shadow-md"
                    style={{ borderColor: `${mColor}40` }}
                  >
                    <p className="text-[10px] font-bold" style={{ color: mColor }}>{m.label}</p>
                  </TooltipContent>
                </Tooltip>
              );
            }

            return marker;
          })}

          {/* Progress Fill */}
          <div
            className="h-full rounded-full transition-all duration-700 ease-in-out relative z-0"
            style={{ 
              width: `${percentage}%`, 
              backgroundColor: activeColor,
              boxShadow: resolvedTheme === 'dark' ? `0 0 12px ${activeColor}50` : 'none'
            }}
          />
        </div>
      </div>
    </TooltipProvider>
  );
}
