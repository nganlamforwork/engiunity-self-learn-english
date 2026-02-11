import React from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { TrendingUp, Award, Zap, History } from 'lucide-react';
import { cn } from '@/lib/utils';

const stats = [
  { label: "Tổng session", value: "0", sub: "Hoàn thành", icon: History, color: "text-blue-500", bg: "bg-blue-50" },
  { label: "Độ thạo TB", value: "0%", sub: "Sự tiến bộ", icon: TrendingUp, color: "text-green-500", bg: "bg-green-50" },
  { label: "Từ CAM mới", value: "0", sub: "Trong tháng", icon: Zap, color: "text-purple-500", bg: "bg-purple-50" },
  { label: "Chuỗi học tập", value: "0", sub: "Ngày liên tiếp", icon: Award, color: "text-orange-500", bg: "bg-orange-50" },
];

export const CAMAnalysis = () => {
  return (
    <Card className="h-full border-2 border-dashed border-border/50 bg-secondary/10 flex items-center justify-center p-8 rounded-3xl min-h-[160px]">
      <div className="text-center space-y-2">
        <p className="font-black font-raleway text-muted-foreground/60 uppercase tracking-tight">
          Analytics Dashboard
        </p>
        <p className="text-xs text-muted-foreground/40 font-medium">
          (Thiết kế đang được cập nhật)
        </p>
      </div>
    </Card>
  );
};
