"use client";

import { motion } from 'framer-motion';
import { Brain, Target, TrendingUp, Zap } from 'lucide-react';

export const SpeakingIntroduction = () => {
  const features = [
    {
      icon: Target,
      title: "Chính xác",
      description: "Được thiết kế dựa trên tiêu chuẩn chấm điểm thực tế của IELTS, giúp bạn tập trung vào những yếu tố quan trọng nhất."
    },
    {
      icon: Brain,
      title: "Thông minh",
      description: "Hệ thống AI phân tích và phản hồi chi tiết về từ vựng, ngữ pháp và cấu trúc bài nói của bạn."
    },
    {
      icon: Zap,
      title: "Tức thì",
      description: "Nhận kết quả và đánh giá ngay sau khi hoàn thành phiên luyện tập, giúp bạn sửa lỗi nhanh chóng."
    },
    {
      icon: TrendingUp,
      title: "Tiến bộ",
      description: "Theo dõi lộ trình phát triển của bản thân qua từng ngày với hệ thống quản lý lịch sử thông minh."
    }
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center py-12">
      <div className="space-y-6">
        <h2 className="text-3xl font-bold font-raleway tracking-tight">Tại sao nên luyện tập tại Engiunity?</h2>
        <p className="text-lg text-muted-foreground leading-relaxed">
          Kỹ năng Speaking thường là rào cản lớn nhất đối với người học IELTS. Việc thiếu môi trường thực hành 
          và người hướng dẫn khiến chúng ta khó nhận ra sai sót của mình.
        </p>
        <p className="text-muted-foreground leading-relaxed">
          Engiunity giải quyết vấn đề này bằng cách tận dụng sức mạnh của AI để tạo ra một người bạn đồng hành 
          luyện tập 24/7. Bạn có thể tự tin nói, sai và sửa lỗi mà không lo bị đánh giá, từ đó xây dựng 
          sự tự tin cần thiết cho kỳ thi thực tế.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {features.map((feature, index) => (
          <motion.div
            key={feature.title}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: index * 0.1 }}
            className="p-6 rounded-2xl bg-secondary/30 border border-border/50 space-y-3"
          >
            <div className="p-2 rounded-lg bg-background w-fit shadow-sm">
              <feature.icon className="text-primary" size={20} />
            </div>
            <h3 className="font-bold">{feature.title}</h3>
            <p className="text-sm text-muted-foreground leading-snug">
              {feature.description}
            </p>
          </motion.div>
        ))}
      </div>
    </div>
  );
};
