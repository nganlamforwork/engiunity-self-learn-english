"use client";

import React from "react";
import { Clock, Brain, Target, TrendingUp } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

const StatsGrid = () => {
  const stats = [
    { label: "Thời gian học", value: "4.5 giờ", trend: "+12%", icon: Clock, color: "text-blue-500", bg: "bg-blue-50" },
    { label: "Từ vựng mới", value: "1,240", trend: "+85 từ", icon: Brain, color: "text-purple-500", bg: "bg-purple-50" },
    { label: "Điểm trung bình", value: "7.5", trend: "Ổn định", icon: Target, color: "text-orange-500", bg: "bg-orange-50" },
    { label: "Tiến độ mục tiêu", value: "85%", trend: "+5%", icon: TrendingUp, color: "text-green-500", bg: "bg-green-50" },
  ];

  return (
    <motion.div 
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      initial="hidden"
      animate="show"
      variants={{
        hidden: { opacity: 0 },
        show: {
          opacity: 1,
          transition: {
            staggerChildren: 0.1,
            delayChildren: 0.2
          }
        }
      }}
    >
      {stats.map((stat, i) => (
        <motion.div
          key={i}
          variants={{
            hidden: { opacity: 0, scale: 0.8 },
            show: { opacity: 1, scale: 1 }
          }}
          whileHover={{ 
            y: -8,
            transition: { type: "spring", stiffness: 300 }
          }}
        >
          <Card className="border-none shadow-sm bg-card hover:shadow-xl transition-all duration-300 group overflow-hidden relative">
            <div className={cn("absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-gradient-to-br from-transparent to-black/[0.02]")} />
            <CardContent className="p-4 flex items-center gap-4 relative z-10">
              <motion.div 
                className={cn("p-2 rounded-lg transition-colors duration-300", stat.bg, stat.color)}
                whileHover={{ rotate: [0, -10, 10, 0] }}
                transition={{ duration: 0.5 }}
              >
                <stat.icon className="h-6 w-6" />
              </motion.div>
              <div className="flex flex-col">
                <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider group-hover:text-primary transition-colors">
                  {stat.label}
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="text-xl font-bold tracking-tight">{stat.value}</span>
                  <motion.span 
                    className="text-[10px] text-green-500 font-bold"
                    initial={{ opacity: 0, x: -5 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 + i * 0.1 }}
                  >
                    {stat.trend}
                  </motion.span>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </motion.div>
  );
};

export default StatsGrid;
