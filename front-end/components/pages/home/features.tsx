"use client";

import { useInView } from "framer-motion";
import {
  ArrowRight,
  BookText,
  MessageSquare,
  Mic,
  PenTool,
} from "lucide-react";
import { useRef } from "react";

export function Features() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.2 });

  const features = [
    {
      icon: <BookText className="h-8 w-8" />,
      title: "Làm chủ từ vựng (CAM)",
      description:
        "Làm chủ từ vựng qua phương pháp CAM: Khám phá → Đắm chìm → Sản sinh. Học qua ngữ cảnh thực tế với các bài đọc và code-switching linh hoạt.",
      color: "from-info-subtle to-info/20",
      delay: 0,
    },
    {
      icon: <PenTool className="h-8 w-8" />,
      title: "AI Writing Feedback",
      description:
        "Phân tích bài viết chi tiết theo tiêu chí IELTS. Cung cấp bài mẫu chuẩn band và gợi ý cải thiện từ vựng, cấu trúc ngữ pháp ngay lập tức.",
      color: "from-success-subtle to-success/20",
      delay: 0.1,
    },
    {
      icon: <Mic className="h-8 w-8" />,
      title: "Speaking (Text-Mode)",
      description:
        "Giả lập kỳ thi IELTS Speaking chuyên nghiệp. Giúp bạn tập trung phát triển tư duy phản xạ và ý tưởng mà không bị áp lực về phát âm.",
      color: "from-orange-subtle to-orange/20",
      delay: 0.2,
    },
    {
      icon: <MessageSquare className="h-8 w-8" />,
      title: "Smart Wordbook & SRS",
      description:
        "Quản lý sổ từ thông minh tích hợp thuật toán ôn tập giãn cách (Spaced Repetition). Đảm bảo kiến thức được ghi nhớ bền vững lâu dài.",
      color: "from-purple-subtle to-purple/20",
      delay: 0.3,
    },
  ];

  return (
    <section
      id="features"
      className="w-full py-4 md:py-8 lg:py-10 bg-background overflow-hidden relative mx-auto flex justify-center"
    >
      {/* Background Elements */}
      <div className="absolute inset-0 overflow-hidden ">
        <div className="absolute top-40 right-0 w-72 h-72 bg-primary/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 left-20 w-96 h-96 bg-primary/5 rounded-full blur-3xl"></div>
      </div>

      <div className="container px-4 md:px-6 relative z-10 w-full">
        <div className="flex flex-col items-center justify-center space-y-4 text-center max-w-3xl mx-auto">
          <div className="inline-flex w-fit items-center rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-sm text-primary font-medium backdrop-blur-sm">
            <span className="flex h-2 w-2 rounded-full bg-primary mr-2"></span>
            Engiunity mang đến gì
          </div>
          <h2 className="text-3xl font-bold sm:text-5xl">
            Học tiếng Anh, vận hành bởi AI
          </h2>
          <p className="text-muted-foreground md:text-xl/relaxed">
            Làm chủ từ vựng (CAM), viết có AI chấm, luyện nói và ôn tập giãn
            cách — tất cả trong một nền tảng.
          </p>
        </div>

        <div
          ref={ref}
          className="mx-auto grid max-w-6xl items-stretch gap-6 py-6 md:grid-cols-2 lg:grid-cols-4"
        >
          {features.map((feature, index) => (
            <div
              key={index}
              className="group relative flex flex-col items-start space-y-5 rounded-2xl border border-border bg-card p-8 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/20 hover:shadow-xl h-full"
              style={{
                transform: isInView ? "translateY(0)" : "translateY(50px)",
                opacity: isInView ? 1 : 0,
                transition: `all 0.6s cubic-bezier(0.22, 1, 0.36, 1) ${feature.delay}s`,
              }}
            >
              {/* Icon Container */}
              <div className="relative flex h-14 w-14 items-center justify-center rounded-xl bg-primary/5 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-all duration-500">
                <div className="absolute inset-0 rounded-xl bg-primary/20 blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                {feature.icon}
              </div>

              <div className="space-y-3 flex-grow">
                <h3 className="text-xl font-bold leading-tight">
                  {feature.title}
                </h3>
                <p className="text-muted-foreground leading-relaxed text-sm">
                  {feature.description}
                </p>
              </div>

              {/* Action link or indicator */}
              <div className="pt-2 flex items-center text-sm font-semibold text-primary/0 group-hover:text-primary transition-all duration-500 transform translate-x-[-10px] group-hover:translate-x-0">
                <span>Khám phá ngay</span>
                <ArrowRight className="ml-1 h-3 w-3" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
