"use client";

import React from "react";
import Image from "next/image";
import { Flame, Trophy } from "lucide-react";
import { useAuthStore } from "@/store/auth-store";
import { PageBanner } from "@/components/ui/page-banner";
import BannerBook from "@/public/practice-banner-book.svg";

const WelcomeHeader = () => {
  const { user } = useAuthStore();

  const chips = [
    {
      icon: <Flame className="h-3.5 w-3.5 fill-orange-400 text-orange-400" />,
      label: "7 Ngày Streak"
    },
    {
      icon: <Trophy className="h-3.5 w-3.5 text-yellow-400" />,
      label: "Vàng III"
    }
  ];

  return (
    <PageBanner
      chips={chips}
      title={
        <>
          Chào mừng quay lại, <span className="text-primary dark:text-blue-300">{user?.name || "bạn"}</span>! 👋
        </>
      }
      description={
        <>
          Sẵn sàng để phá đảo IELTS cùng <span className="font-bold border-b-2 border-brand-accent-foreground/30 dark:border-blue-400/30">Engiunity</span> hôm nay chưa?
        </>
      }
      rightContent={
        <Image
          src={BannerBook}
          alt="practice-banner-book"
          width={240}
          height={240}
          className="drop-shadow-2xl"
        />
      }
    />
  );
};

export default WelcomeHeader;
