"use client";

import { Badge } from "@/components/ui/badge";
import { PageBanner } from "@/components/ui/page-banner";
import { motion } from "framer-motion";
import { Mic, Sparkles } from 'lucide-react';

export function SpeakingHero() {
  const chips = [
    {
      icon: <Sparkles className="h-3.5 w-3.5 text-yellow-500 fill-yellow-500" />,
      label: "IELTS Speaking Practice"
    },
    {
      icon: <Mic className="h-3.5 w-3.5 text-palette-blue" />,
      label: "Phản xạ tự nhiên"
    }
  ];

  const SpeakingBannerDecoration = (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      <div className="absolute inset-0 opacity-[0.18] dark:opacity-[0.1] flex items-center justify-center">
        <div className="flex items-center gap-1 lg:gap-2 h-64 w-full max-w-7xl justify-end px-10">
          {[...Array(40)].map((_, i) => {
            // Create a wider bell-curve distribution for heights
            // Center is at 30
            const distanceFromCenter = Math.abs(i - 30);
            const baseHeight = Math.max(15, 100 - (distanceFromCenter * 2.5));
            
            return (
              <motion.div
                key={i}
                className="w-1.5 lg:w-2.5 bg-primary/40 rounded-full shadow-[0_0_15px_rgba(var(--brand-primary),0.2)]"
                animate={{
                  height: [
                    `${baseHeight * 0.4}%`, 
                    `${baseHeight * (0.7 + Math.random() * 0.6)}%`, 
                    `${baseHeight * 0.3}%`, 
                    `${baseHeight * (0.8 + Math.random() * 0.4)}%`, 
                    `${baseHeight * 0.4}%`
                  ],
                }}
                transition={{
                  duration: 1.8 + Math.random() * 1.2,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: i * 0.03,
                }}
              />
            );
          })}
        </div>
      </div>
      
      {/* Decorative pulse circles - Larger and more centered */}
      <motion.div 
        className="absolute top-1/2 left-1/2 w-[600px] h-[600px] border border-primary/5 rounded-full -translate-y-1/2 -translate-x-1/2"
        animate={{ scale: [1, 1.15, 1], opacity: [0.03, 0.1, 0.03] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div 
        className="absolute top-1/2 left-1/2 w-[800px] h-[800px] border border-primary/5 rounded-full -translate-y-1/2 -translate-x-1/2"
        animate={{ scale: [1, 1.1, 1], opacity: [0.02, 0.08, 0.02] }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut", delay: 2 }}
      />
      
      {/* Cinematic Glow effects - Wider and more atmospheric */}
      <div className="absolute top-0 left-1/4 w-[800px] h-[500px] bg-primary-subtle blur-[150px] rounded-full -z-10" />
      <div className="absolute bottom-0 right-1/4 w-[1000px] h-[400px] bg-blue-500/10 blur-[130px] rounded-full rotate-12 -z-10" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-primary/5 blur-[100px] rounded-full -z-10" />
    </div>
  );

  return (
    <PageBanner
      size="lg"
      chips={chips}
      bgDecoration={SpeakingBannerDecoration}
      title={
        <>
          Làm chủ kỹ năng <br />
          <span className="italic opacity-80 underline decoration decoration-wavy underline-offset-8 mt-2 mb-6 block text-primary">Speaking</span>
        </>
      }
      description="Môi trường luyện tập nói an toàn, hiệu quả và linh hoạt. Tập trung vào việc phát triển ý tưởng, từ vựng và phản xạ tự nhiên thông qua các chế độ luyện tập đa dạng."
      rightContent={
        <div className="relative group/card">
          <motion.div
            initial={{ opacity: 0, scale: 0.8, rotate: -5 }}
            animate={{ opacity: 1, scale: 1, rotate: 3 }}
            transition={{ duration: 0.7, delay: 0.4 }}
            className="w-54 h-56 rounded-3xl bg-white dark:bg-black/70 backdrop-blur-xl border border-white/40 dark:border-white/10 p-7 shadow-2xl transition-transform duration-500 group-hover/card:rotate-6 group-hover/card:scale-105"
          >
            <div className="h-full flex flex-col justify-between relative z-10">
              <div className="bg-primary-subtle h-12 w-12 rounded-2xl flex items-center justify-center shadow-inner">
                <Mic className="text-primary h-6 w-6" />
              </div>
              
              <div className="space-y-3">
                <div className="h-2.5 w-full bg-primary-subtle rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: '85%' }}
                    transition={{ duration: 1.5, delay: 0.8 }}
                    className="h-full bg-primary"
                  />
                </div>
                <div className="h-2 w-2/3 bg-primary-subtle rounded-full" />
                <div className="h-2 w-1/2 bg-primary-subtle rounded-full" />
              </div>
              
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-bold text-muted-foreground">Speaking Score</div>
                <Badge variant="success" className="rounded-full px-3 py-1 font-bold shadow-lg shadow-success/2">
                  Target 8.0+
                </Badge>
              </div>
            </div>

            {/* Decorative glow inside card */}
            <div className="absolute top-0 right-0 w-24 h-24 bg-primary-subtle blur-3xl -z-10 rounded-full" />
          </motion.div>

          {/* Background accent stack */}
          <div className="absolute -inset-4 bg-primary-subtle/50 blur-2xl rounded-full -z-20 group-hover/card:bg-primary-subtle transition-colors duration-500" />
        </div>
      }
    />
  );
}
