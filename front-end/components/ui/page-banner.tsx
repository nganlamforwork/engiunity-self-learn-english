"use client";

import { cn } from "@/lib/utils";
import BannerBook from "@/public/practice-banner-book.svg";
import BannerDashLine from "@/public/practice-banner-dash-line.svg";
import { motion } from "framer-motion";
import Image from "next/image";
import React from "react";

export interface PageBannerChip {
  icon: React.ReactNode;
  label: string;
  className?: string;
}

export interface PageBannerProps {
  title: React.ReactNode;
  description?: React.ReactNode;
  chips?: PageBannerChip[];
  rightContent?: React.ReactNode;
  extraContent?: React.ReactNode;
  className?: string;
  containerClassName?: string;
  size?: 'md' | 'lg';
  bgDecoration?: React.ReactNode;
}

export const PageBanner = ({
  title,
  description,
  chips,
  rightContent,
  extraContent,
  className,
  containerClassName,
  size = 'md',
  bgDecoration,
}: PageBannerProps) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className={cn(
        "relative flex w-full items-center rounded-[2.5rem] bg-brand-accent dark:bg-white/[0.03] backdrop-blur-2xl border border-transparent dark:border-white/10 text-palette-blue-foreground dark:text-white shadow-2xl shadow-blue-500/10 group",
        size === 'md' ? "py-10 px-10" : "py-12 px-10",
        containerClassName
      )}
    >
      {/* Internal clipping layer for background decorations */}
      <div className="absolute inset-0 rounded-[2.5rem] overflow-hidden pointer-events-none z-0">
        {bgDecoration ? (
          <div className="absolute inset-0 z-10">
            {bgDecoration}
          </div>
        ) : (
          <div className="absolute right-0 top-0 h-full w-1/2 select-none z-10">
            <Image
              src={BannerDashLine}
              alt="decoration"
              fill
              className="object-right-top object-contain translate-x-12"
            />
          </div>
        )}
      </div>

      <div className={cn("flex flex-col gap-6 items-start relative z-20 w-full", size === 'lg' ? "max-w-4xl" : "max-w-2xl")}>
        {chips && chips.length > 0 && (
          <div className="flex flex-wrap items-center gap-3">
            {chips.map((chip, index) => (
              <motion.div 
                key={index}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 + (index * 0.1) }}
                className={cn(
                  "flex items-center gap-2 bg-white/80 dark:bg-white/10 backdrop-blur-md px-3 py-1 rounded-full text-xs md:text-xs font-bold uppercase text-brand-accent-foreground dark:text-blue-300 shadow-sm",
                  chip.className
                )}
              >
                {chip.icon}
                {chip.label}
              </motion.div>
            ))}
          </div>
        )}

        <div className="space-y-3">
          <motion.h1 
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className={cn(
              "font-extrabold text-brand-accent-foreground dark:text-white leading-tight",
              size === 'lg' ? "text-3xl md:text-4xl" : "text-3xl md:text-4xl"
            )}
          >
            {title}
          </motion.h1>
          {description && (
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="text-brand-accent-foreground/80 dark:text-blue-100/70 text-base md:text-lg font-medium leading-relaxed max-w-2xl"
            >
              {description}
            </motion.p>
          )}
        </div>

        {extraContent && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="w-full"
          >
            {extraContent}
          </motion.div>
        )}
      </div>


      {/* Right Content Area */}
      <div className="ml-auto relative z-20 hidden lg:block">
        <motion.div
          animate={{ 
            y: [0, -15, 0],
            rotate: [0, 2, 0]
          }}
          transition={{ 
            repeat: Infinity, 
            duration: 6, 
            ease: "easeInOut" 
          }}
          className="relative"
        >
          <div className="relative z-10 transition-all duration-500 group-hover:scale-105 group-hover:rotate-1">
            {rightContent || (
              <Image
                src={BannerBook}
                alt="Practice Banner"
                width={480}
                height={360}
                className="drop-shadow-2xl brightness-110"
              />
            )}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};
