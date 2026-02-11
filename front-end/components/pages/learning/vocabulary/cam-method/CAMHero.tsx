"use client";

import React from "react";
import { motion } from 'framer-motion';
import { Sparkles, Brain, Zap, ListChecks, Play } from 'lucide-react';
import Image from "next/image";
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { PageBanner } from "@/components/ui/page-banner";
import BannerBook from "@/public/practice-banner-book.svg";

export const CAMHero = () => {
  const chips = [
    {
      icon: <Sparkles className="h-3.5 w-3.5 text-yellow-500 fill-yellow-500" />,
      label: "Phương pháp học tập khoa học"
    },
    {
      icon: <Brain className="h-3.5 w-3.5 text-palette-red" />,
      label: "Vốn từ chủ động"
    }
  ];

  return (
    <PageBanner
      size="lg"
      chips={chips}
      title={
        <>
          Làm chủ từ vựng với <br />
          <span className="italic opacity-80 underline decoration decoration-wavy underline-offset-8 mt-2 mb-6 block">CAM Method</span>
        </>
      }
      description="Dựa trên Cognitive Psychology, CAM giúp bạn chuyển đổi từ vựng từ hiểu biết thụ động sang khả năng sử dụng chủ động trong mọi ngữ cảnh."
      rightContent={
        <Image
          src={BannerBook}
          alt="CAM Methodology"
          width={480}
          height={360}
          className="drop-shadow-2xl brightness-110"
        />
      }
    />
  );
};
