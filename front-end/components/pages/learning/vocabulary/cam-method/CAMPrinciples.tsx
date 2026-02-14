import React from 'react';
import { motion } from 'framer-motion';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Layers, RefreshCcw, Eye, MessageSquare, Brain, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

const principles = [
  {
    icon: Layers,
    title: "Dual Coding",
    desc: "Xử lý thông tin đồng thời qua cả kênh hình ảnh và ngôn ngữ (Visual/Verbal), giúp tạo ra các dấu vết nhận thức mạnh mẽ hơn trong bộ nhớ dài hạn.",
    color: "text-blue-500",
    bg: "bg-blue-50 dark:bg-blue-500/10"
  },
  {
    icon: Eye,
    title: "Contextual Encoding",
    desc: "Mã hóa từ vựng trong các ngữ cảnh có ý nghĩa và các câu chuyện logic thay vì học từ rời rạc, giúp xây dựng các liên kết thần kinh bền vững.",
    color: "text-purple-500",
    bg: "bg-purple-50 dark:bg-purple-500/10"
  },
  {
    icon: MessageSquare,
    title: "Comprehensible Input",
    desc: "Sử dụng kỹ thuật Code-switching (English keywords trên nền Vietnamese) để não bộ hấp thụ ngôn ngữ một cách tự nhiên và ít rào cản nhất.",
    color: "text-green-500",
    bg: "bg-green-50 dark:bg-green-500/10"
  },
  {
    icon: Zap,
    title: "Retrieval Practice",
    desc: "Kích hoạt khả năng gợi nhớ chủ động (Active Recall) thông qua việc tự sản sinh nội dung, thay thế cho việc học thuộc lòng thụ động.",
    color: "text-rose-500",
    bg: "bg-rose-50 dark:bg-rose-500/10"
  },
  {
    icon: RefreshCcw,
    title: "Spaced Repetition",
    desc: "Tối ưu hóa lịch trình ôn tập dựa trên các thuật toán phân bố thời gian khoa học, giúp phá vỡ 'đường cong quên lãng' một cách triệt để.",
    color: "text-orange-500",
    bg: "bg-orange-50 dark:bg-orange-500/10"
  }
];

export const CAMPrinciples = () => {
  return (
    <Card className="border-none bg-gradient-to-b from-secondary/30 to-background/30 backdrop-blur-xl shadow-xl shadow-primary/5">
      <CardHeader className="pb-4">
        <CardTitle className="text-xl font-black font-raleway flex items-center gap-2">
          <Brain size={24} className="text-primary" />
          Nền tảng khoa học
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {principles.map((p, idx) => (
          <motion.div 
            key={idx} 
            className="flex gap-4 group"
            whileHover={{ x: 5 }}
            transition={{ type: "spring", stiffness: 300 }}
          >
            <div className={cn(
              "p-2.5 rounded-xl shrink-0transition-transform group-hover:scale-110 group-hover:rotate-6",
              p.color
            )}>
              <p.icon size={22} strokeWidth={2.5} />
            </div>
            <div className="space-y-1.5 pt-0.5">
              <h4 className="font-bold text-sm tracking-tight">{p.title}</h4>
              <p className="text-xs text-muted-foreground leading-relaxed font-medium">
                {p.desc}
              </p>
            </div>
          </motion.div>
        ))}
      </CardContent>
    </Card>
  );
};
