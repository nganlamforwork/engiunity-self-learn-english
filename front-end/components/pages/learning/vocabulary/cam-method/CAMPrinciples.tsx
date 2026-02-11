import React from 'react';
import { motion } from 'framer-motion';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Layers, RefreshCcw, Eye, MessageSquare, Brain } from 'lucide-react';
import { cn } from '@/lib/utils';

const principles = [
  {
    icon: Layers,
    title: "Dual Coding Theory",
    desc: "Mã hóa thông tin đồng thời qua kênh hình ảnh và kênh ngôn ngữ, giúp tăng cường khả năng truy xuất bộ nhớ thông qua hai dấu vết nhận thức độc lập.",
    color: "text-blue-500"
  },
  {
    icon: Eye,
    title: "Contextual Encoding",
    desc: "Học tập dựa trên ngữ cảnh (Episodic Memory) giúp não bộ xây dựng các liên kết thần kinh bền vững hơn so với việc học từ vựng rời rạc.",
    color: "text-purple-500"
  },
  {
    icon: RefreshCcw,
    title: "Spaced Repetition (SRS)",
    desc: "Tối ưu hóa quá trình ôn tập dựa trên thuật toán lặp lại ngắt quãng, giúp chuyển hóa kiến thức từ trí nhớ ngắn hạn sang trí nhớ dài hạn.",
    color: "text-orange-500"
  },
  {
    icon: MessageSquare,
    title: "Cognitive Code-Switching",
    desc: "Sử dụng ngôn ngữ mẹ đẻ như một 'chiếc cầu' nhận thức (Comprehensible Input), giúp việc tiếp nhận ngôn ngữ mới trở nên tự nhiên và ít rào cản hơn.",
    color: "text-green-500"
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
      <CardContent className="space-y-8">
        {principles.map((p, idx) => (
          <motion.div 
            key={idx} 
            className="flex gap-4 group"
            whileHover={{ x: 5 }}
            transition={{ type: "spring", stiffness: 300 }}
          >
            <div className={cn(
              "p-2.5 rounded-xl shrink-0 bg-white shadow-sm transition-transform group-hover:scale-110 group-hover:rotate-6",
              p.color
            )}>
              <p.icon size={22} strokeWidth={2.5} />
            </div>
            <div className="space-y-1.5">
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
