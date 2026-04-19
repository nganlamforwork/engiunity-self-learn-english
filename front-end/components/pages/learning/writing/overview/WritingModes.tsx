"use client";

import { PracticeModeCard } from "@/components/ui/practice-mode-card";
import { LineChart, Pencil } from "lucide-react";
import { routes } from "@/utils/routes";

export const WritingModes = () => {
  const modes = [
    {
      title: "Làm bài writing",
      description: "Luyện tập viết các bài Task 1 và Task 2 với kho đề thi đa dạng từ hệ thống và do chính bạn tạo ra.",
      icon: Pencil,
      mode: "active" as const,
      tags: ["Task 1", "Task 2", "AI Feedback"],
      href: routes.pages.learning.writing.test.value,
      variant: "primary" as const,
    },
    {
      title: "Phân tích chuyên sâu",
      description: "Hệ thống đang phát triển tính năng phân tích xu hướng và điểm số của bạn qua từng giai đoạn.",
      icon: LineChart,
      mode: "coming_soon" as const,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <h2 className="text-3xl font-bold tracking-tight">Các chế độ luyện tập</h2>
          <p className="text-muted-foreground">Chọn phương pháp phù hợp nhất với mục tiêu hiện tại của bạn.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {modes.map((mode) => (
          <PracticeModeCard key={mode.title} {...mode} />
        ))}
      </div>
    </div>
  );
};
