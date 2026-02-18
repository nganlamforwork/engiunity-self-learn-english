"use client";

import { cn } from "@/lib/utils";
import { useTheme } from "next-themes";
import React from "react";

export interface Milestone {
  value: number;
  color: string;
  darkColor?: string;
  label?: string;
}

interface CircularProgressProps {
  value: number;
  max?: number;
  size?: "sm" | "md" | "lg" | "xl";
  strokeWidth?: number;
  showTrack?: boolean;
  milestones?: Milestone[];
  showMilestoneLabels?: boolean;
  children?: React.ReactNode;
  className?: string;
}

const sizes = {
  sm: { dimension: 40, strokeWidth: 4, fontSize: "text-xs" },
  md: { dimension: 80, strokeWidth: 6, fontSize: "text-xs" },
  lg: { dimension: 120, strokeWidth: 8, fontSize: "text-base" },
  xl: { dimension: 200, strokeWidth: 12, fontSize: "text-xl" },
};

export const CEFR_MILESTONES: Milestone[] = [
  { value: 1.0, color: "#06b6d4", darkColor: "#0891b2", label: "A1" }, // Beginner (Cyan 600)
  { value: 3.0, color: "#3b82f6", darkColor: "#2563eb", label: "A2" }, // Elementary (Blue 600)
  { value: 4.0, color: "#f59e0b", darkColor: "#d97706", label: "B1" }, // Intermediate (Amber 600)
  { value: 5.5, color: "#f97316", darkColor: "#ea580c", label: "B2" }, // Upper Intermediate (Orange 600)
  { value: 7.0, color: "#10b981", darkColor: "#059669", label: "C1" }, // Advanced (Emerald 600)
  { value: 8.5, color: "#f43f5e", darkColor: "#e11d48", label: "C2" }, // Proficiency (Rose 600)
];

export function CircularProgress({
  value,
  max = 100,
  size = "md",
  strokeWidth: customStrokeWidth,
  showTrack = true,
  milestones = [],
  showMilestoneLabels = true,
  children,
  className,
}: CircularProgressProps) {
  const { dimension, strokeWidth: defaultStrokeWidth } = sizes[size];
  const strokeWidth = customStrokeWidth ?? defaultStrokeWidth;
  
  // Extra padding for XL size to accommodate labels outside the circle
  const labelPadding = size === "xl" ? 48 : 0;
  const radius = (dimension - strokeWidth - labelPadding) / 2;
  const center = dimension / 2;
  const circumference = 2 * Math.PI * radius;
  
  // Normalize percentage
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);
  const offset = circumference - (percentage / 100) * circumference;

  const { resolvedTheme } = useTheme();

  // Find active color based on milestone and theme
  const getActiveColor = () => {
    if (milestones.length === 0) return "currentColor";
    const sorted = [...milestones].sort((a, b) => b.value - a.value);
    const active = sorted.find((m) => value >= m.value);
    const m = active || sorted[sorted.length - 1];
    return (resolvedTheme === 'dark' && m.darkColor) ? m.darkColor : m.color;
  };

  const activeColor = getActiveColor();

  return (
    <div
      className={cn("relative inline-flex items-center justify-center", className)}
      style={{ width: dimension, height: dimension }}
    >
      <svg
        className="overflow-visible"
        width={dimension}
        height={dimension}
        viewBox={`0 0 ${dimension} ${dimension}`}
      >
        {/* Enhanced Background Track */}
        {showTrack && (
          <>
            {/* Outer subtle glow/glow-track */}
            <circle
              className="text-muted transition-colors"
              stroke="currentColor"
              strokeWidth={strokeWidth}
              fill="transparent"
              r={radius}
              cx={center}
              cy={center}
            />
            {/* Main background track (the gray line representing incomplete part) */}
            <circle
              className="text-muted transition-colors"
              stroke="currentColor"
              strokeWidth={strokeWidth}
              fill="transparent"
              r={radius}
              cx={center}
              cy={center}
            />
          </>
        )}

        {/* Progress bar circle - Starts from top (-90deg) */}
        <circle
          stroke={activeColor}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          fill="transparent"
          r={radius}
          cx={center}
          cy={center}
          transform={`rotate(-90 ${center} ${center})`}
          className="transition-all duration-1000 ease-in-out"
        />

        {/* Milestones markers & labels (Rendered after progress to stay on top) */}
        {milestones.length > 0 && milestones.map((m, idx) => {
            const mPercentage = (m.value / max) * 100;
            const angle = (mPercentage / 100) * 360 - 90;
            const rad = (angle * Math.PI) / 180;
            
            const isReached = value >= m.value;

            // Marker Dots
            if (size !== "sm" && size !== "md") {
                const dotPosRadius = isReached ? (radius) : radius; 
                const mx = center + dotPosRadius * Math.cos(rad);
                const my = center + dotPosRadius * Math.sin(rad);
                
                const dotRadius = isReached ? 2.5 : 2;

                return (
                    <g key={`marker-${idx}`} className="transition-all duration-500">
                      {/* Active/Reached highlight dot - White on top of colored line */}
                      {isReached && (
                        <circle 
                            cx={mx} cy={my}
                            r={dotRadius}
                            fill="white"
                            className="shadow-sm filter drop-shadow-[0_0_2px_rgba(255,255,255,0.8)]"
                        />
                      )}
                      
                      {/* Subtle track marker (only for unreached) */}
                      {!isReached && (
                        <circle 
                            cx={mx} cy={my}
                            r={dotRadius}
                            fill="currentColor"
                            className="text-muted-foreground"
                        />
                      )}
                    </g>
                );
            }
            return null;
        })}

        {/* Labels - Clean, minimalist style */}
        {size === "xl" && showMilestoneLabels && milestones.length > 0 && milestones.map((m, idx) => {
            const mPercentage = (m.value / max) * 100;
            const angle = (mPercentage / 100) * 360 - 90;
            const rad = (angle * Math.PI) / 180;
            const isReached = value >= m.value;

            const labelRadius = radius + strokeWidth + 16;
            const lx = center + labelRadius * Math.cos(rad);
            const ly = center + labelRadius * Math.sin(rad);
            
            return (
              <foreignObject
                key={`label-${idx}`}
                x={lx - 12}
                y={ly - 10}
                width="24"
                height="20"
                className="overflow-visible"
              >
                <div className="flex items-center justify-center h-full w-full">
                  <span className={cn(
                    "text-xs font-bold rounded-full px-1.5 h-5 flex items-center justify-center border transition-all duration-700",
                    isReached ? "bg-background shadow-lg" : "bg-muted text-muted-foreground"
                  )}
                  style={isReached ? { 
                    color: (resolvedTheme === 'dark' && m.darkColor) ? m.darkColor : m.color, 
                    borderColor: `${(resolvedTheme === 'dark' && m.darkColor) ? m.darkColor : m.color}40` 
                  } : {}}
                  >
                    {m.label}
                  </span>
                </div>
              </foreignObject>
            );
        })}
      </svg>
      
      {/* Central Label */}
      {children && (
        <div className="absolute inset-0 flex items-center justify-center">
          {children}
        </div>
      )}
    </div>
  );
}
