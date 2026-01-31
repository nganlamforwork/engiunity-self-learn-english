"use client";

import React from "react";
import { Flame, Trophy } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

import { motion } from "framer-motion";

const WelcomeHeader = () => {
  const { user } = useAuth();

  return (
    <motion.div 
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-primary/15 via-primary/5 to-transparent p-8 rounded-3xl border border-primary/10 relative overflow-hidden group shadow-lg shadow-primary/5"
    >
      {/* Decorative Floating Bubbles */}
      <motion.div 
        animate={{ 
          y: [0, -20, 0],
          rotate: [0, 90, 180, 270, 360],
          scale: [1, 1.1, 1]
        }}
        transition={{ repeat: Infinity, duration: 15, ease: "linear" }}
        className="absolute -top-10 -right-10 w-40 h-40 bg-primary/10 rounded-full blur-3xl pointer-events-none"
      />
      <motion.div 
        animate={{ 
          y: [0, 30, 0],
          x: [0, 20, 0],
          rotate: [0, -360]
        }}
        transition={{ repeat: Infinity, duration: 20, ease: "linear" }}
        className="absolute -bottom-20 left-1/4 w-32 h-32 bg-palette-pink/10 rounded-lg blur-2xl pointer-events-none"
      />
      <motion.div 
        animate={{ 
          scale: [1, 1.2, 1],
          opacity: [0.3, 0.6, 0.3]
        }}
        transition={{ repeat: Infinity, duration: 8, ease: "easeInOut" }}
        className="absolute top-1/2 left-1/2 w-20 h-20 bg-palette-blue/10 rounded-full blur-xl pointer-events-none"
      />
      
      <div className="relative z-10">
        <motion.h1 
          className="text-4xl font-extrabold tracking-tight text-foreground font-raleway flex items-center gap-3"
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
        >
          Chào mừng quay lại, {user?.name}! 
          <motion.span
            animate={{ 
              rotate: [0, 15, -15, 15, 0],
              scale: [1, 1.2, 1, 1.2, 1]
            }}
            transition={{ repeat: Infinity, duration: 2.5, repeatDelay: 2 }}
            className="inline-block"
          >
            👋
          </motion.span>
        </motion.h1>
        <motion.p 
          className="text-muted-foreground mt-2 text-xl font-medium"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          Sẵn sàng để phá đảo IELTS cùng <span className="text-primary font-bold">Engiunity</span> hôm nay chưa?
        </motion.p>
      </div>

      <div className="flex flex-wrap items-center gap-4 relative z-10">
        <motion.div 
          whileHover={{ scale: 1.1, rotate: -2, y: -5 }}
          className="flex items-center gap-3 bg-orange-100 dark:bg-orange-900/30 px-5 py-3 rounded-2xl border border-orange-200 dark:border-orange-800/50 cursor-default shadow-md hover:shadow-orange-400/20 transition-all"
        >
          <motion.div
            animate={{ 
              scale: [1, 1.3, 1],
              rotate: [0, 10, -10, 0]
            }}
            transition={{ repeat: Infinity, duration: 2 }}
          >
            <Flame className="h-6 w-6 fill-orange-500 text-orange-500" />
          </motion.div>
          <div className="flex flex-col">
            <span className="text-xs text-orange-600/70 font-bold uppercase tracking-tighter leading-none">Streak</span>
            <span className="text-lg font-black text-orange-700 dark:text-orange-400 italic">7 Ngày</span>
          </div>
        </motion.div>

        <motion.div 
          whileHover={{ scale: 1.1, rotate: 2, y: -5 }}
          className="flex items-center gap-3 bg-blue-100 dark:bg-blue-900/30 px-5 py-3 rounded-2xl border border-blue-200 dark:border-blue-800/50 cursor-default shadow-md hover:shadow-blue-400/20 transition-all"
        >
          <motion.div
            animate={{ 
              y: [0, -3, 0],
              rotateY: [0, 360]
            }}
            transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
          >
            <Trophy className="h-6 w-6 text-blue-600 dark:text-blue-400" />
          </motion.div>
          <div className="flex flex-col">
            <span className="text-xs text-blue-600/70 font-bold uppercase tracking-tighter leading-none">Rank</span>
            <span className="text-lg font-black text-blue-700 dark:text-blue-400 italic">Vàng III</span>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default WelcomeHeader;
