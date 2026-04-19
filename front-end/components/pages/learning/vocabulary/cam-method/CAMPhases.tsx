"use client";

import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { BookOpen, PenTool, Search } from "lucide-react";

const phases = [
  {
    step: 1,
    title: "Discovery",
    subtitle: "Khám phá Đa chiều",
    description:
      "Tiếp nhận thuộc tính từ vựng qua định nghĩa Anh-Anh và phiên âm IPA. Bạn có tối đa 3 lượt chỉnh sửa (Rule of 3) để cá nhân hóa danh sách từ trước khi khóa dữ liệu.",
    icon: Search,
    tags: ["Dual Coding", "Rule of 3", "Locking"],
    iconBg: "bg-pink-50 dark:bg-pink-500/10",
    iconColor: "text-pink-500",
  },
  {
    step: 2,
    title: "Contextualization",
    subtitle: "Ngữ cảnh hoá",
    description:
      "Tiếp cận từ vựng qua các Narrative thuần tiếng Anh do AI tạo. Tùy chọn chế độ Code-switching để hấp thụ từ vựng một cách tự nhiên nhất.",
    icon: BookOpen,
    tags: ["Full English", "Code-switching", "Multi-versioning"],
    iconBg: "bg-amber-50 dark:bg-amber-500/10",
    iconColor: "text-amber-500",
  },
  {
    step: 3,
    title: "Active Production",
    subtitle: "Chuyển hóa & Làm chủ",
    description:
      "Tự sáng tạo nội dung từ vốn từ đã học. AI Coach đánh giá dựa trên Ngữ pháp, Logic và Khả năng tích hợp từ vựng.",
    icon: PenTool,
    tags: ["Retrieval Practice", "AI Scoring", "AI Rewrite"],
    iconBg: "bg-green-50 dark:bg-green-500/10",
    iconColor: "text-green-600",
  },
];

export const CAMPhases = () => {
  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold">3 Giai đoạn nhận thức</h2>
        <p className="text-muted-foreground">Chọn phương pháp phù hợp nhất với mục tiêu hiện tại của bạn.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {phases.map((phase, i) => {
          const Icon = phase.icon;
          return (
            <motion.div
              key={phase.step}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
              className="relative flex flex-col gap-4 p-8 rounded-2xl border bg-card overflow-hidden"
            >
              {/* Subtle step watermark */}
              <span className="absolute top-4 right-5 text-6xl font-black text-foreground/[0.03] select-none leading-none">
                {phase.step}
              </span>

              {/* Icon + step */}
              <div className="flex items-center gap-3">
                <div className={cn("p-2.5 rounded-xl", phase.iconBg, phase.iconColor)}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold text-muted-foreground">
                  Bước {phase.step}
                </span>
              </div>

              {/* Title */}
              <div className="space-y-0.5">
                <h3 className="text-xl font-bold font-bold">{phase.title}</h3>
                <p className="text-sm text-muted-foreground font-medium">{phase.subtitle}</p>
              </div>

              {/* Description */}
              <p className="text-sm text-muted-foreground leading-relaxed">
                {phase.description}
              </p>

              {/* Tags */}
              <div className="mt-auto flex flex-wrap gap-2 pt-2">
                {phase.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-3 py-1 rounded-full text-xs border font-medium bg-muted text-muted-foreground"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
