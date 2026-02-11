import React from 'react';
import { motion } from 'framer-motion';
import { Brain, Sparkles, Target, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

export const CAMUsageGuide = () => {
  const features = [
    {
      title: "Nền tảng Khoa học",
      description: "Dựa trên Cognitive Psychology, hệ thống giúp bạn phá vỡ 'đường cong quên lãng' qua Contextual Learning.",
      icon: Brain,
      color: "blue",
      className: "md:col-span-2 bg-blue-50/50 dark:bg-blue-500/5 border-blue-200/50 dark:border-blue-500/20"
    },
    {
      title: "AI Cá nhân hóa",
      description: "Tự động kiến tạo ngữ cảnh dựa trên cấp độ của bạn.",
      icon: Sparkles,
      color: "purple",
      className: "bg-purple-50/50 dark:bg-purple-500/5 border-purple-200/50 dark:border-purple-500/20"
    },
    {
      title: "Đa phương thức",
      description: "Kết hợp Reading, Listening và Writing.",
      icon: Zap,
      color: "orange",
      className: "bg-orange-50/50 dark:bg-orange-500/5 border-orange-200/50 dark:border-orange-500/20"
    },
    {
      title: "Làm chủ mục tiêu",
      description: "Theo dõi sát sao tiến độ và điểm số thuần thục.",
      icon: Target,
      color: "sky",
      className: "md:col-span-2 bg-sky-50/50 dark:bg-sky-500/5 border-sky-200/50 dark:border-sky-500/20"
    }
  ];

  const getColorClasses = (color: string) => {
    const map: Record<string, string> = {
      blue: "text-blue-600 bg-blue-100 dark:bg-blue-400/20",
      purple: "text-purple-600 bg-purple-100 dark:bg-purple-400/20",
      orange: "text-orange-600 bg-orange-100 dark:bg-orange-400/20",
      sky: "text-sky-600 bg-sky-100 dark:bg-sky-400/20",
    };
    return map[color] || map.blue;
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h2 className="text-2xl font-black tracking-tight font-raleway">Tại sao CAM Method hiệu quả?</h2>
        <p className="text-muted-foreground text-sm font-medium">Sự kết hợp hoàn hảo giữa khoa học ngôn ngữ và công nghệ AI.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {features.map((f, i) => (
          <motion.div
            key={i}
            whileHover={{ y: -5 }}
            className={cn(
              "relative p-6 rounded-3xl border backdrop-blur-sm transition-all overflow-hidden flex flex-col justify-between min-h-[160px]",
              f.className
            )}
          >
            <div className="flex justify-between items-start">
              <div className={cn("p-2 rounded-2xl shadow-sm", getColorClasses(f.color))}>
                <f.icon size={22} />
              </div>
            </div>
            
            <div className="mt-4 space-y-1.5">
              <h3 className="font-bold text-lg font-raleway tracking-tight">{f.title}</h3>
              <p className="text-muted-foreground text-sm font-medium leading-relaxed">
                {f.description}
              </p>
            </div>

            {/* Subtle decorative glow */}
            <div className={cn(
              "absolute -bottom-10 -right-10 w-24 h-24 blur-3xl opacity-20 dark:opacity-40 rounded-full",
              f.color === 'blue' && "bg-blue-500",
              f.color === 'purple' && "bg-purple-500",
              f.color === 'orange' && "bg-orange-500",
              f.color === 'sky' && "bg-sky-500"
            )} />
          </motion.div>
        ))}
      </div>
    </div>
  );
};
