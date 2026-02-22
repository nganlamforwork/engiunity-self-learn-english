"use client";

import { PracticeModeCard } from "@/components/ui/practice-mode-card";
import { motion } from "framer-motion";
import { BookOpenText, Brain, Mic, Pencil } from "lucide-react";
import { useEffect, useState } from "react";
import LearningFeatures from "./LearningFeatures";
import RecentActivity from "./RecentActivity";
import WelcomeHeader from "./WelcomeHeader";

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
          className="absolute top-[10%] -left-20 w-80 h-80 bg-primary-subtle rounded-full blur-[100px]"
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
        />Kỹ năng rèn luyện
        <motion.div 
          animate={{ 
            opacity: [0.1, 0.3, 0.1],
            scale: [0.8, 1.1, 0.8]
          }}
          transition={{ repeat: Infinity, duration: 15, ease: "easeInOut" }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary-subtle rounded-full blur-[150px]"
        />
      </div>

      {/* Welcome Header */}
      <WelcomeHeader />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Features & Showcases */}
        <div className="lg:col-span-2 flex flex-col gap-8 relative z-10">
          <LearningFeatures />

          {/* Feature Showcases */}
          <div className="flex flex-col gap-6">
            <div className="flex items-center justify-between px-1">
              <h2 className="text-xl font-bold">Tiện ích nổi bật</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <PracticeModeCard
                title="Phương pháp CAM"
                description="Ghi nhớ từ vựng thông qua Cognitive Active Memory."
                href="/learning/vocabulary/cam-method"
                icon={Brain}
                variant="primary"
                tags={["Vocabulary", "Active Recall"]}
              />
              <PracticeModeCard
                title="Wordbook"
                description="Quản lý và trau dồi kho từ vựng cá nhân của bạn."
                href="/learning/vocabulary/wordbook"
                icon={BookOpenText}
                variant="info"
                tags={["Vocabulary", "Management"]}
              />
          <PracticeModeCard
            title="Simulation Speaking"
            description="Luyện tập IELTS Speaking theo format chuẩn qua TEXT-MODE. Hoàn hảo để phát triển ý tưởng và từ vựng mà không bị áp lực về phát âm."
            href="/learning/speaking/simulation/sessions"
            icon={Mic}
            variant="orange"
            tags={["IELTS Pattern", "Vocab Focus"]}
          />
          <PracticeModeCard
            title="Simulation Writing"
            description="Luyện viết và nhận phản hồi chi tiết từ chuyên gia AI."
            href="/learning/writing/test"
            icon={Pencil}
            variant="success"
            tags={["Writing", "Detailed Feedback"]}
          />
            </div>
          </div>
        </div>

        {/* Right Column: Recent Activity */}
        <div className="flex flex-col gap-6 relative z-10">
          <RecentActivity />
        </div>
      </div>
    </div>
  );
};

export default Overview;
