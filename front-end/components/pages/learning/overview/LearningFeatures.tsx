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
import { PremiumFeatureCard } from "@/components/ui/premium-feature-card";

interface Feature {
  title: string;
  description: string;
  icon: React.ReactNode;
  palette: string;
  href: string;
  stats: string;
}

const LearningFeatures = () => {
  const features: Feature[] = [
    {
      title: "Học Từ vựng",
      description: "Mở rộng vốn từ với AI trợ giúp",
      icon: <Brain className="h-6 w-6" />,
      palette: "brandPrimary",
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
      palette: "sky",
      href: routes.pages.learning.practice.listening.value,
      stats: "5 bài nghe"
    },
    {
      title: "Luyện Đọc",
      description: "Rèn luyện kỹ năng đọc hiểu văn bản",
      icon: <BookOpen className="h-6 w-6" />,
      palette: "emerald",
      href: routes.pages.learning.practice.reading.value,
      stats: "2 bài đọc"
    },
    {
      title: "Lịch sử học",
      description: "Xem lại tiến trình và bài làm cũ",
      icon: <History className="h-6 w-6" />,
      palette: "indigo",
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
        className="grid grid-cols-1 md:grid-cols-2 gap-4 p-1"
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
        {features.map((feature, index) => (
          <PremiumFeatureCard
            key={index}
            index={index}
            title={feature.title}
            description={feature.description}
            icon={feature.icon}
            href={feature.href}
            variant={feature.palette as any}
            size="sm"
            showArrowOnHover={false}
          />
        ))}
      </motion.div>
    </div>
  );
};

export default LearningFeatures;
