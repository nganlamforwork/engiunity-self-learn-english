import React from 'react';
import { Search, BookOpen, PenTool } from 'lucide-react';
import { PremiumFeatureCard } from "@/components/ui/premium-feature-card";

const phases = [
  {
    title: "Bước 1. Discovery: Khám phá Đa chiều",
    description: "Khởi đầu bằng việc tiếp nhận thuộc tính từ vựng qua định nghĩa Anh-Anh (Semantic) và phiên âm IPA. Hệ thống áp dụng nguyên lý Dual Coding (mã hóa kép) giúp ghi nhớ sâu. Bạn có tối đa 3 lượt chỉnh sửa (Rule of 3) để cá nhân hóa danh sách từ trước khi khóa dữ liệu cho các bước sau.",
    icon: Search,
    variant: "pink",
    details: [
      "Dual Coding (Hình ảnh & Văn bản)",
      "Rule of 3: Tối đa 3 lần Refine",
      "Khóa dữ liệu (Locking mechanism)"
    ],
    nền_tảng: "Cognitive Science & Semantic Mapping"
  },
  {
    title: "Bước 2. Contextual Immersion: Đắm mình trong Ngữ cảnh",
    description: "Tiếp cận từ vựng qua nội dung chính là các Narrative (câu chuyện) thuần tiếng Anh do AI tạo. Bạn cũng có thể tùy chọn chế độ Code-switching (Trộn ngôn ngữ) dựa theo nguyên lý Comprehensible Input để hỗ trợ việc hấp thụ từ vựng một cách tự nhiên và mượt mà nhất.",
    icon: BookOpen,
    variant: "amber",
    details: [
      "Full English Narrative",
      "Optional Code-switching",
      "Đa phiên bản (Multi-versioning)"
    ],
    nền_tảng: "Krashen's Comprehensible Input & Natural Approach"
  },
  {
    title: "Bước 3. Active Production: Chuyển hóa & Làm chủ",
    description: "Giai đoạn then chốt của việc học chủ động (Active Learning). Bạn sẽ tự sáng tạo nội dung từ vốn từ đã học. AI đóng vai trò Coach để đánh giá (Evaluation) dựa trên 3 tiêu chí: Ngữ pháp, Logic và Khả năng tích hợp từ vựng, giúp bạn hoàn thiện kỹ năng qua chu kỳ cải tiến liên tục.",
    icon: PenTool,
    variant: "green",
    details: [
      "Retrieval Practice (Gợi nhớ chủ động)",
      "AI Evaluation & Scoring (Điểm 0-100)",
      "AI Rewrite (Bản sửa lỗi tối ưu)"
    ],
    nền_tảng: "Active Mastery & Spaced Repetition"
  }
];
export const CAMPhases = () => {
  return (
    <div className="space-y-6 px-4">
      <div className="space-y-2">
        <h2 className="text-3xl font-black tracking-tight font-raleway">3 Giai đoạn nhận thức</h2>
        <p className="text-muted-foreground font-medium">CAM Method - Lộ trình khoa học giúp từ vựng "sống" trong trí não bạn.</p>
      </div>
      <div className="grid gap-6">
        {phases.map((phase, index) => (
          <PremiumFeatureCard 
            key={index}
            title={phase.title}
            description={phase.description}
            icon={<phase.icon />}
            variant={phase.variant as any}
            bgType="gradient"
            descriptionLineClamp={0}
            chips={phase.details}
            size="lg"
            showArrowOnHover={false}
            footer={
              <div className="flex items-center gap-2">
                <span className="opacity-60">Cơ sở:</span>
                <span className="font-bold">{phase.nền_tảng}</span>
              </div>
            }
          />
        ))}
      </div>
    </div>
  );
};
