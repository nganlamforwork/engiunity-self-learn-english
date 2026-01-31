"use client";

import React from "react";
import { Brain, Mic2, PenTool, Headphones, BookOpen, History, ArrowRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { routes } from "@/utils/routes";
import { cn } from "@/lib/utils";
import { getPaletteStyles, PaletteColorType } from "@/lib/palette-colors";
import { motion } from "framer-motion";

interface Feature {
  title: string;
  description: string;
  icon: React.ReactNode;
  palette: PaletteColorType;
  href: string;
  stats: string;
}

const LearningFeatures = () => {
  const features: Feature[] = [
    {
      title: "Học Từ vựng",
      description: "Mở rộng vốn từ với AI trợ giúp",
      icon: <Brain className="h-6 w-6" />,
      palette: "blue",
      href: routes.pages.learning.vocab.camSession.value,
      stats: "120 từ mới"
    },
    {
      title: "Luyện Nói",
      description: "Giao tiếp 1:1 cùng Mentor AI",
      icon: <Mic2 className="h-6 w-6" />,
      palette: "pink",
      href: routes.pages.learning.speaking.value,
      stats: "15 phút"
    },
    {
      title: "Luyện Viết",
      description: "Chấm sửa bài writing chi tiết",
      icon: <PenTool className="h-6 w-6" />,
      palette: "orange",
      href: routes.pages.learning.practice.writing.value,
      stats: "3 bài viết"
    },
    {
      title: "Luyện Nghe",
      description: "Nâng cao khả năng hiểu nói tự nhiên",
      icon: <Headphones className="h-6 w-6" />,
      palette: "green",
      href: routes.pages.learning.practice.listening.value,
      stats: "5 bài nghe"
    },
    {
      title: "Luyện Đọc",
      description: "Rèn luyện kỹ năng đọc hiểu văn bản",
      icon: <BookOpen className="h-6 w-6" />,
      palette: "blue",
      href: routes.pages.learning.practice.reading.value,
      stats: "2 bài đọc"
    },
    {
      title: "Lịch sử học",
      description: "Xem lại tiến trình và bài làm cũ",
      icon: <History className="h-6 w-6" />,
      palette: "slate",
      href: "#",
      stats: "Toàn bộ"
    }
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between px-1">
        <h2 className="text-xl font-bold">Kỹ năng rèn luyện</h2>
        <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-primary transition-colors">
          Xem tất cả
        </Button>
      </div>
      <motion.div 
        className="grid grid-cols-1 md:grid-cols-2 gap-4"
        initial="hidden"
        animate="show"
        variants={{
          hidden: { opacity: 0 },
          show: {
            opacity: 1,
            transition: {
              staggerChildren: 0.1
            }
          }
        }}
      >
        {features.map((feature, index) => {
          const styles = getPaletteStyles(feature.palette);
          return (
            <motion.div
              key={index}
              variants={{
                hidden: { opacity: 0, y: 20 },
                show: { opacity: 1, y: 0 }
              }}
              whileHover={{ 
                scale: 1.03, 
                translateY: -5,
                transition: { duration: 0.2, ease: "easeOut" }
              }}
              whileTap={{ scale: 0.97 }}
            >
              <Link href={feature.href} className="block h-full">
                <Card className={cn(
                  "h-full transition-all duration-300 cursor-pointer group border-none shadow-sm hover:shadow-xl overflow-hidden relative active:shadow-inner",
                  styles.lightBg,
                  styles.hoverBg
                )}>
                  {/* Glowing edge effect */}
                  <div className={cn("absolute top-0 left-0 w-1.5 h-full opacity-0 group-hover:opacity-100 transition-all duration-300", styles.bg)} />
                  
                  <CardContent className="p-5 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                    {/* Animated Icon Container */}
                      <motion.div 
                        className={cn(
                          "p-3 rounded-xl transition-all duration-300 group-hover:shadow-lg relative overflow-hidden",
                          styles.bg,
                          styles.text
                        )}
                        whileHover={{ 
                          rotate: [0, -10, 10, -10, 0],
                          scale: 1.15,
                        }}
                        transition={{ duration: 0.5 }}
                      >
                        {/* Shimmer effect inside icon */}
                        <motion.div 
                          className="absolute inset-0 bg-white/20 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 skew-x-12"
                        />
                        {feature.icon}
                      </motion.div>
                      
                      <div className="flex flex-col">
                        <h3 className="font-bold text-base group-hover:text-primary transition-colors">
                          {feature.title}
                        </h3>
                        <p className="text-muted-foreground text-xs line-clamp-1 group-hover:text-foreground transition-colors">
                          {feature.description}
                        </p>
                      </div>
                    </div>
                    
                    {/* Bouncing Arrow */}
                    <motion.div
                      animate={{ x: [0, 5, 0] }}
                      transition={{ 
                        repeat: Infinity, 
                        duration: 1.5, 
                        ease: "easeInOut",
                        repeatDelay: 2
                      }}
                      className="text-muted-foreground group-hover:text-primary transition-colors"
                    >
                      <ArrowRight className="h-5 w-5" />
                    </motion.div>
                  </CardContent>
                </Card>
              </Link>
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
};

export default LearningFeatures;
