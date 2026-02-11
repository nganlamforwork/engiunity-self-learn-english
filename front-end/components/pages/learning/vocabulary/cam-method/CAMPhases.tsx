import React from 'react';
import { Search, BookOpen, PenTool } from 'lucide-react';
import { PremiumFeatureCard } from "@/components/ui/premium-feature-card";
import { cn } from '@/lib/utils';

const phases = [
  {
    title: "Step 1: Discovery (Input)",
    description: "Tiếp cận chiều sâu của từ vựng qua định nghĩa Anh-Anh, phiên âm và ví dụ ngữ cảnh. Bạn có quyền được chỉnh sửa hoặc tái tạo danh sách để phù hợp nhất.",
    icon: Search,
    variant: "blue" as const,
    details: ["Phát âm IPA", "Định nghĩa sâu", "Quy tắc 3 hành động"]
  },
  {
    title: "Step 2: Immersion (Context)",
    description: "Học từ trong câu chuyện. AI tạo ra các đoạn văn chủ đề, kết hợp 'Code-switching' (Giữ nguyên từ khóa tiếng Anh trong bản dịch tiếng Việt) để não bộ hấp thụ tự nhiên.",
    icon: BookOpen,
    variant: "pink" as const,
    details: ["Đắm mình ngữ cảnh", "Code-switching", "Đa phiên bản truyện"]
  },
  {
    title: "Step 3: Production (Output)",
    description: "Tự viết nội dung của chính bạn. AI sẽ đánh giá ngữ pháp, logic và độ thạo từ vựng, giúp bạn sửa đổi cho đến khi hoàn hảo.",
    icon: PenTool,
    variant: "green" as const,
    details: ["Sáng tạo nội dung", "AI Evaluation", "AI Rewrite chuyên nghiệp"]
  }
];

export const CAMPhases = () => {
  return (
    <div className="space-y-8 p-4">
      <div className="space-y-2">
        <h2 className="text-3xl font-black tracking-tight font-raleway">3 Giai đoạn nhận thức</h2>
        <p className="text-muted-foreground font-medium">Lộ trình khoa học giúp từ vựng "sống" trong trí não bạn.</p>
      </div>

      <div className="grid gap-6">
        {phases.map((phase, index) => (
          <PremiumFeatureCard
            key={index}
            index={index}
            title={phase.title}
            description={phase.description}
            icon={<phase.icon />}
            variant={phase.variant}
            bgType="gradient"
            chips={phase.details}
            size="lg"
            showArrowOnHover={true}
          />
        ))}
      </div>
    </div>
  );
};
