"use client";

import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';
import { Mic, Sparkles } from 'lucide-react';

export const SpeakingHero = () => {
  return (
    <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-primary/10 via-background to-secondary/5 border border-border/50 p-8 md:p-12">
      {/* Abstract Background Shapes */}
      <div className="absolute top-0 right-0 -mr-20 -mt-20 opacity-20">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
          className="w-80 h-80 rounded-full border-[20px] border-primary border-t-transparent"
        />
      </div>
      
      <div className="relative z-10 max-w-3xl space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium"
        >
          <Sparkles size={14} className="animate-pulse" />
          <span>IELTS Speaking Practice</span>
        </motion.div>
        
        <div className="space-y-4">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-4xl md:text-5xl lg:text-6xl font-extrabold font-raleway tracking-tight"
          >
            Làm chủ kỹ năng <span className="text-primary italic">Speaking</span>
            <br />
            với trí tuệ nhân tạo
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-lg text-muted-foreground leading-relaxed max-w-2xl"
          >
            Môi trường luyện tập nói an toàn, hiệu quả và linh hoạt. Tập trung vào việc phát triển ý tưởng, 
            từ vựng và phản xạ tự nhiên thông qua các chế độ luyện tập đa dạng.
          </motion.p>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.7, delay: 0.4 }}
        className="hidden lg:block absolute right-12 bottom-12"
      >
        <div className="w-48 h-48 rounded-2xl bg-white/40 dark:bg-black/20 backdrop-blur-md border border-white/20 dark:border-white/10 p-6 shadow-2xl rotate-3">
          <div className="h-full flex flex-col justify-between">
            <div className="bg-primary/20 h-10 w-10 rounded-xl flex items-center justify-center">
              <Mic className="text-primary" />
            </div>
            <div className="space-y-2">
              <div className="h-2 w-full bg-primary/20 rounded-full" />
              <div className="h-2 w-2/3 bg-primary/20 rounded-full" />
            </div>
            <Badge variant="success" className="w-fit">Target 8.0+</Badge>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
