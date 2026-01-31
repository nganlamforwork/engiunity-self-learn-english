"use client";

import React from "react";
import Image from "next/image";
import { Flame, Trophy } from "lucide-react";
import { useAuthStore } from "@/store/auth-store";
import { motion } from "framer-motion";

import BannerDashLine from "@/public/practice-banner-dash-line.svg";
import BannerBook from "@/public/practice-banner-book.svg";

const WelcomeHeader = () => {
  const { user } = useAuthStore();

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="relative flex py-8 px-8 w-full items-center rounded-3xl bg-brand-accent text-palette-blue-foreground overflow-hidden shadow-lg shadow-primary/5"
    >
      {/* Decorative Floating Bubbles */}
      <motion.div 
        animate={{ 
          y: [0, -20, 0],
          x: [0, 10, 0],
          scale: [1, 1.1, 1]
        }}
        transition={{ repeat: Infinity, duration: 8, ease: "easeInOut" }}
        className="absolute -top-10 -left-10 w-40 h-40 bg-white/10 rounded-full blur-3xl pointer-events-none z-0"
      />
      <motion.div 
        animate={{ 
          y: [0, 30, 0],
          x: [0, -20, 0],
          scale: [1, 1.2, 1]
        }}
        transition={{ repeat: Infinity, duration: 12, ease: "easeInOut" }}
        className="absolute -bottom-20 right-1/4 w-32 h-32 bg-palette-red/10 rounded-full blur-2xl pointer-events-none z-0"
      />
      <motion.div 
        animate={{ 
          scale: [1, 1.3, 1],
          opacity: [0.1, 0.3, 0.1]
        }}
        transition={{ repeat: Infinity, duration: 10, ease: "easeInOut" }}
        className="absolute top-1/4 left-1/2 w-48 h-48 bg-palette-blue/20 rounded-full blur-[80px] pointer-events-none z-0"
      />

      <div className="flex flex-col gap-4 items-start relative z-20 max-w-2xl">
        <div className="flex flex-wrap items-center gap-3">
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="flex items-center gap-2 bg-white/20 backdrop-blur-md px-3 py-1 rounded-full border border-white/30 text-xs font-bold uppercase tracking-wider text-brand-accent-foreground shadow-sm"
          >
            <Flame className="h-3.5 w-3.5 fill-orange-400 text-orange-400" />
            7 Ngày Streak
          </motion.div>
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
            className="flex items-center gap-2 bg-white/20 backdrop-blur-md px-3 py-1 rounded-full border border-white/30 text-xs font-bold uppercase tracking-wider text-brand-accent-foreground shadow-sm"
          >
            <Trophy className="h-3.5 w-3.5 text-yellow-400" />
            Vàng III
          </motion.div>
        </div>

        <div className="space-y-2">
          <motion.h1 
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="text-3xl md:text-4xl font-extrabold text-brand-accent-foreground tracking-tight"
          >
            Chào mừng quay lại, {user?.name || "bạn"}! 👋
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-brand-accent-foreground/80 text-lg md:text-xl font-medium"
          >
            Sẵn sàng để phá đảo IELTS cùng <span className="font-bold border-b-2 border-brand-accent-foreground/30">Engiunity</span> hôm nay chưa?
          </motion.p>
        </div>
      </div>

      <div className="absolute right-0 top-0 h-full w-1/2 pointer-events-none select-none z-10">
        <Image
          src={BannerDashLine}
          alt="practice-banner-dash-line"
          fill
          className="object-right-top object-contain opacity-40 translate-x-12"
        />
      </div>

      <div className="ml-auto relative z-20 hidden md:block">
        <motion.div
          animate={{ 
            y: [0, -10, 0],
            rotate: [0, 2, 0]
          }}
          transition={{ 
            repeat: Infinity, 
            duration: 6, 
            ease: "easeInOut" 
          }}
        >
          <Image
            src={BannerBook}
            alt="practice-banner-book"
            width={240}
            height={240}
            className="drop-shadow-2xl brightness-110"
          />
        </motion.div>
      </div>
    </motion.div>
  );
};

export default WelcomeHeader;
