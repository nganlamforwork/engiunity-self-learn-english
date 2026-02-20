"use client";

import { WritingHero } from "@/components/pages/learning/writing/overview/WritingHero";
import { PracticeModeCard } from "@/components/ui/practice-mode-card";
import { routes } from "@/utils/routes";
import { LineChart, Pencil } from "lucide-react";

export default function WritingOverviewPage() {
  return (
    <div className="flex flex-col gap-10 w-full animate-in fade-in duration-700 relative min-h-screen pb-20 focus:outline-none">
      <WritingHero />

      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 col-span-2">
        <div className="space-y-2">
          <h2 className="text-3xl font-bold font-raleway tracking-tight">Các chế độ luyện tập</h2>
          <p className="text-muted-foreground">Chọn phương pháp phù hợp nhất với mục tiêu hiện tại của bạn.</p>
        </div>
      </div>
        <PracticeModeCard
          title="Làm bài writing"
          description="Luyện tập viết các bài Task 1 và Task 2 với kho đề thi đa dạng từ hệ thống và do chính bạn tạo ra."
          href={routes.pages.learning.writing.test.value}
          icon={Pencil}
          tags={["Task 1", "Task 2", "AI Feedback"]}
          mode="active"
          variant="primary"
        />
        
        <PracticeModeCard
          title="Phân tích chuyên sâu"
          description="Hệ thống đang phát triển tính năng phân tích xu hướng và điểm số của bạn qua từng giai đoạn."
          icon={LineChart}
          mode="coming_soon"
        />
      </section>
    </div>
  );
}
