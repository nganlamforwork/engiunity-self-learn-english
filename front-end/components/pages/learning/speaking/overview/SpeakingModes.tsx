"use client";

import { PracticeModeCard } from "@/components/ui/practice-mode-card";
import { KeyboardIcon, MessageSquare, Mic } from "lucide-react";

export const SpeakingModes = () => {
  const modes = [
    {
      title: "Simulation Mode",
      description: "Luyện tập IELTS Speaking theo format chuẩn thông qua việc nhập liệu. Hoàn hảo để phát triển ý tưởng và từ vựng mà không bị áp lực về phát âm.",
      icon: KeyboardIcon,
      mode: "active" as const,
      tags: ["Typing", "IELTS Format", "AI Grading"],
      href: "/learning/speaking/simulation/sessions",
      variant: "primary" as const,
    },
    {
      title: "Chat Practice",
      description: "Trò chuyện tương tác với AI thông qua văn bản. Phát triển khả năng phản xạ và đối thoại trong môi trường thân thiện, không áp lực.",
      icon: MessageSquare,
      mode: "coming_soon" as const,
      tags: ["Typing", "Interactive", "Real-time"],
      variant: "info" as const,
    },
    {
      title: "Dialogue Mode",
      description: "Luyện tập đối thoại trực tiếp bằng giọng nói. Master khả năng phát âm, ngữ điệu và phản xạ nói tự nhiên trong thời gian thực.",
      icon: Mic,
      mode: "coming_soon" as const,
      tags: ["Voice", "Pronunciation", "Real-time"],
      variant: "orange" as const,
    }
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <h2 className="text-3xl font-bold font-raleway tracking-tight">Các chế độ luyện tập</h2>
          <p className="text-muted-foreground">Chọn phương pháp phù hợp nhất với mục tiêu hiện tại của bạn.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {modes.map((mode) => (
          <PracticeModeCard
            key={mode.title}
            {...mode}
          />
        ))}
      </div>
    </div>
  );
};
