"use client";

import { cn } from '@/lib/utils';
import React from 'react';

interface LoadingBlockProps {
  /** Optional title text displayed below the loader */
  title?: string;
  /** Optional description text displayed below the title */
  description?: string;
  /** Size scale of the loader and text components */
  size?: 'sm' | 'md' | 'lg' | 'xl';
  /** Custom action buttons or links displayed at the bottom */
  actions?: React.ReactNode;
  /** 
   * 'block': Standard centered layout (default)
   * 'overlay': Absolute-positioned glassmorphism overlay covering the parent (requires relative parent)
   */
  variant?: 'block' | 'overlay';
  /** 
   * Vertical alignment within the container
   * 'start': Aligns to top with significant padding
   * 'center': Perfect vertical center
   * 'end': Aligns to bottom
   */
  align?: 'start' | 'center' | 'end';
  /** Additional CSS classes for the container */
  className?: string;
}

/**
 * A refined loading component featuring a custom-animated circular SVG loader.
 * Supports multiple sizes, vertical alignment, and an overlay variant with glassmorphism.
 */
export const LoadingBlock: React.FC<LoadingBlockProps> = ({
  title = 'Đang tải dữ liệu...',
  description,
  size = 'md',
  actions,
  variant = 'block',
  align = 'center',
  className,
}) => {
  const sizes = {
    sm: { loader: 'w-8 h-8', stroke: 6, title: 'text-sm', desc: 'text-xs' },
    md: { loader: 'w-12 h-12', stroke: 5, title: 'text-base', desc: 'text-sm' },
    lg: { loader: 'w-20 h-20', stroke: 4, title: 'text-xl', desc: 'text-base' },
    xl: { loader: 'w-32 h-32', stroke: 3, title: 'text-2xl', desc: 'text-lg' },
  };

  const alignments = {
    start: 'justify-start pt-32',
    center: 'justify-center',
    end: 'justify-end pb-32',
  };

  const currentSize = sizes[size];

  const content = (
    <div className={cn(
      "flex flex-col items-center text-center p-8 space-y-6 animate-in fade-in zoom-in-95 duration-700",
      alignments[align],
      variant === 'block' ? "min-h-[300px]" : "flex-1 w-full",
      className
    )}>
      {/* Custom High-Fidelity Circular Loader */}
      <div className={cn("relative", currentSize.loader)}>
        <svg 
            className="w-full h-full animate-spin" 
            viewBox="0 0 100 100" 
            xmlns="http://www.w3.org/2000/svg"
        >
          {/* Background Track */}
          <circle 
            className="text-primary/10 dark:text-primary/20"
            cx="50" 
            cy="50" 
            r="45" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth={currentSize.stroke}
          />
          {/* Animated Arc */}
          <circle 
            className="text-primary transition-all duration-300"
            cx="50" 
            cy="50" 
            r="45" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth={currentSize.stroke}
            strokeLinecap="round"
            strokeDasharray="282.6"
            style={{
                animation: 'loading-dash 1.5s cubic-bezier(0.4, 0, 0.2, 1) infinite',
            }}
          />
        </svg>

        {/* CSS for custom stroke animation */}
        <style jsx>{`
            @keyframes loading-dash {
                0% {
                    stroke-dasharray: 1, 282.6;
                    stroke-dashoffset: 0;
                }
                50% {
                    stroke-dasharray: 150, 282.6;
                    stroke-dashoffset: -50;
                }
                100% {
                    stroke-dasharray: 1, 282.6;
                    stroke-dashoffset: -282.6;
                }
            }
        `}</style>
      </div>

      {(title || description) && (
        <div className="space-y-2 max-w-md">
          {title && (
            <h3 className={cn(
                "font-bold text-foreground", 
                currentSize.title
            )}>
                {title}
            </h3>
          )}
          {description && (
            <p className={cn(
                "text-muted-foreground font-medium italic ", 
                currentSize.desc
            )}>
                {description}
            </p>
          )}
        </div>
      )}

      {actions && (
        <div className="pt-3 flex flex-wrap items-center justify-center gap-3">
          {actions}
        </div>
      )}
    </div>
  );

  if (variant === 'overlay') {
    return (
      <div className="absolute inset-0 z-[100] flex flex-col bg-background/80 backdrop-blur-sm rounded-xl dark:bg-background/80 shadow-sm border border-border/50">
        {content}
      </div>
    );
  }

  return content;
};
