"use client";

import { Badge } from "@/components/ui/badge";
import { PageBanner } from "@/components/ui/page-banner";
import { motion } from "framer-motion";
import { FileText, PencilLine, Sparkles } from 'lucide-react';

export function WritingHero() {
  const chips = [
    {
      icon: <Sparkles className="h-3.5 w-3.5 text-yellow-500 fill-yellow-500" />,
      label: "IELTS Writing Mastery"
    },
    {
      icon: <PencilLine className="h-3.5 w-3.5 text-info" />,
      label: "Tư duy logic & Phân tích"
    }
  ];

  const WritingBannerDecoration = (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      <div className="absolute inset-0 opacity-[0.5] dark:opacity-[0.3] flex items-center justify-center">
        <div className="flex flex-col gap-3 lg:gap-4 w-full max-w-7xl justify-center px-10 items-end">
          {[...Array(6)].map((_, i) => {
             const width = 10 + Math.random() * 40;
             return (
              <motion.div
                key={i}
                className="h-1.5 lg:h-2 bg-primary rounded-full shadow-[0_0_15px_rgba(var(--brand-primary),0.1)]"
                initial={{ width: 0, opacity: 0 }}
                animate={{ 
                  width: [`${width}%`, `${width + 10}%`, `${width}%`],
                  opacity: [0.3, 0.6, 0.3]
                }}
                transition={{
                  duration: 3 + Math.random() * 2,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: i * 0.2,
                }}
              />
            );
          })}
        </div>
      </div>
      
      {/* Decorative pulse circles */}
      <motion.div 
        className="absolute top-1/2 left-1/2 w-[600px] h-[600px] border border-primary/5 rounded-full -translate-y-1/2 -translate-x-1/2"
        animate={{ scale: [1, 1.15, 1], opacity: [0.03, 0.1, 0.03] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
      />
      
      {/* Cinematic Glow effects */}
      <div className="absolute top-0 left-1/4 w-[800px] h-[500px] bg-primary-subtle blur-[150px] rounded-full -z-10" />
      <div className="absolute bottom-0 right-1/4 w-[1000px] h-[400px] bg-blue-500/10 blur-[130px] rounded-full rotate-12 -z-10" />
    </div>
  );

  return (
    <PageBanner
      size="lg"
      chips={chips}
      bgDecoration={WritingBannerDecoration}
      title={
        <>
          Nâng tầm kỹ năng <br />
          <span className="italic opacity-80 underline decoration decoration-wavy underline-offset-8 mt-2 mb-6 block text-primary font-black">Writing</span>
        </>
      }
      description="Rèn luyện tư duy phân tích, mở rộng vốn từ vựng học thuật và làm chủ các cấu trúc ngữ pháp phức tạp. Hệ thống hóa lộ trình tập viết từ cơ bản đến nâng cao."
      rightContent={
        <div className="relative group/card">
          <motion.div
            initial={{ opacity: 0, scale: 0.8, x: 20 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.4 }}
            className="w-54 h-56 rounded-3xl bg-white dark:bg-black/70 backdrop-blur-xl border border-white/40 dark:border-white/10 p-7 shadow-2xl transition-all duration-500 group-hover/card:shadow-primary/20 group-hover/card:-translate-y-2"
          >
            <div className="h-full flex flex-col justify-between relative z-10">
              <div className="bg-primary-subtle h-12 w-12 rounded-2xl flex items-center justify-center shadow-inner">
                <PencilLine className="text-primary h-6 w-6" />
              </div>
              
              <div className="space-y-3">
                {[80, 60, 40].map((w, i) => (
                  <div key={i} className="h-2 w-full bg-primary-subtle rounded-full overflow-hidden relative">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: [`${w}%`, `${w + 8}%`, `${w}%`] }}
                      transition={{ 
                        duration: 3 + Math.random() * 2,
                        repeat: Infinity,
                        ease: "easeInOut",
                        delay: 0.8 + (i * 0.2) 
                      }}
                      className="h-full bg-primary/60 relative z-10"
                    />
                    {/* Subtle shine effect */}
                    <motion.div
                      animate={{ x: ['-100%', '200%'] }}
                      transition={{ 
                        duration: 2, 
                        repeat: Infinity, 
                        ease: "linear",
                        delay: i * 0.5 
                      }}
                      className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent z-20"
                    />
                  </div>
                ))}
              </div>
              
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-bold text-muted-foreground flex items-center gap-1">
                  <FileText className="w-3 h-3" />
                  Structure
                </div>
                <Badge variant="default" className="rounded-full px-3 py-1 font-bold shadow-lg shadow-primary/10">
                  Target 7.5+
                </Badge>
              </div>
            </div>

            {/* Decorative glow inside card */}
            <div className="absolute top-0 right-0 w-24 h-24 bg-primary-subtle blur-3xl -z-10 rounded-full" />
          </motion.div>

          {/* Background accent stack */}
          <div className="absolute -inset-4 bg-primary-subtle blur-2xl rounded-full -z-20 group-hover/card:bg-primary-subtle transition-colors duration-500" />
        </div>
      }
    />
  );
}
