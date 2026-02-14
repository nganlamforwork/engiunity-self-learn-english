"use client";

import React, { useEffect, useState } from "react";
import WelcomeHeader from "./WelcomeHeader";
import StatsGrid from "./StatsGrid";
import LearningFeatures from "./LearningFeatures";
import WeeklyProgress from "./WeeklyProgress";
import RecentActivity from "./RecentActivity";
import { motion } from "framer-motion";

const Overview = () => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div className="flex flex-col gap-6 w-full animate-in fade-in duration-700 relative min-h-screen pb-10 overflow-x-clip">
      {/* Global Background Decorative Elements */}
      <div className="absolute inset-0 pointer-events-none -z-10">
        <motion.div 
          animate={{ 
            y: [0, 50, 0],
            x: [0, 30, 0],
            scale: [1, 1.2, 1]
          }}
          transition={{ repeat: Infinity, duration: 20, ease: "easeInOut" }}
          className="absolute top-[10%] -left-20 w-80 h-80 bg-primary/10 dark:bg-primary/20 rounded-full blur-[100px]"
        />
        <motion.div 
          animate={{ 
            y: [0, -40, 0],
            x: [0, -50, 0],
            scale: [1, 1.1, 1]
          }}
          transition={{ repeat: Infinity, duration: 25, ease: "easeInOut" }}
          className="absolute top-[40%] -right-20 w-96 h-96 bg-palette-red/10 dark:bg-pink-500/10 rounded-full blur-[120px]"
        />
        <motion.div 
          animate={{ 
            y: [0, 60, 0],
            scale: [1, 1.3, 1]
          }}
          transition={{ repeat: Infinity, duration: 18, ease: "easeInOut" }}
          className="absolute bottom-[10%] left-1/4 w-72 h-72 bg-palette-blue/10 dark:bg-blue-400/15 rounded-full blur-[90px]"
        />
        <motion.div 
          animate={{ 
            opacity: [0.1, 0.3, 0.1],
            scale: [0.8, 1.1, 0.8]
          }}
          transition={{ repeat: Infinity, duration: 15, ease: "easeInOut" }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary/5 dark:bg-primary/10 rounded-full blur-[150px]"
        />
      </div>

      {/* Welcome Header */}
      <WelcomeHeader />

      {/* Analytics Grid */}
      <StatsGrid />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Features Grid */}
        <div className="lg:col-span-2 relative z-10">
          <LearningFeatures />
        </div>

        {/* Right Sidebar: Weekly Activity & Recent */}
        <div className="flex flex-col gap-6 relative z-10">
          <WeeklyProgress />
          <RecentActivity />
        </div>
      </div>
    </div>
  );
};

export default Overview;
