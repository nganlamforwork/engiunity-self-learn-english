"use client";

import { Badge } from "@/components/ui/badge";
import { PageBanner } from "@/components/ui/page-banner";
import { motion } from "framer-motion";
import { BookMarked, Brain, Languages, Sparkles } from 'lucide-react';

export const CAMHero = () => {
  const chips = [
    {
      icon: <Sparkles className="h-3.5 w-3.5 text-yellow-500 fill-yellow-500" />,
      label: "Phương pháp học tập khoa học"
    },
    {
      icon: <Brain className="h-3.5 w-3.5 text-primary" />,
      label: "Vốn từ chủ động"
    }
  ];

  const CAMBannerDecoration = (
    <div className="absolute inset-0 pointer-events-none overflow-hidden select-none">
      {/* Floating Words & Letters - Localized to the right side */}
      <div className="absolute inset-0 opacity-[0.08] dark:opacity-[0.05] font-serif italic">
        {[
          { text: "Active", top: "15%", left: "55%", size: "text-4xl" },
          { text: "Memory", top: "65%", left: "48%", size: "text-5xl" },
          { text: "Recall", top: "30%", left: "78%", size: "text-3xl" },
          { text: "Cognitive", top: "80%", left: "68%", size: "text-4xl" },
          { text: "A", top: "20%", left: "50%", size: "text-6xl" },
          { text: "B", top: "85%", left: "55%", size: "text-7xl" },
          { text: "C", top: "45%", left: "90%", size: "text-5xl" },
          { text: "V", top: "55%", left: "65%", size: "text-8xl" },
          { text: "Context", top: "10%", left: "75%", size: "text-3xl" },
          { text: "Usage", top: "40%", left: "52%", size: "text-4xl" },
          { text: "D", top: "70%", left: "85%", size: "text-6xl" },
          { text: "E", top: "25%", left: "92%", size: "text-5xl" },
          { text: "F", top: "60%", left: "72%", size: "text-4xl" },
          { text: "Active", top: "15%", left: "85%", size: "text-2xl" },
          { text: "Retention", top: "50%", left: "45%", size: "text-4xl" },
          { text: "Logos", top: "90%", left: "80%", size: "text-3xl" },
        ].map((item, i) => (
          <motion.span
            key={i}
            className={`absolute ${item.size} font-black text-primary`}
            style={{ top: item.top, left: item.left }}
            animate={{
              y: [0, -15, 0],
              x: [0, 8, 0],
              rotate: [0, 8, -8, 0],
            }}
            transition={{
              duration: 8 + i,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            {item.text}
          </motion.span>
        ))}
      </div>
    </div>
  );

  const rightContent = (
    <div className="relative group/card">
      <motion.div
        initial={{ opacity: 0, y: 20, rotate: 3 }}
        animate={{ opacity: 1, y: 0, rotate: -3 }}
        transition={{ duration: 0.8 }}
        className="w-72 h-60 rounded-3xl bg-card border p-7 shadow-2xl transition-all duration-700 group-hover/card:rotate-0 group-hover/card:-translate-y-4"
      >
        <div className="h-full flex flex-col justify-between relative z-10">
          <div className="flex justify-between items-center">
            <div className="bg-primary-subtle p-2 rounded-xl">
              <Languages className="text-primary h-6 w-6" />
            </div>
            <Badge variant="success" mode="subtle" rounded="full" size="lg">
              Mastered
            </Badge>
          </div>
          
          <div className="space-y-0.5">
            <h4 className="text-3xl font-black font-serif text-foreground group-hover/card:text-primary transition-colors">
              Eloquent
            </h4>
            <div className="flex items-center gap-2 text-muted-foreground">
              <span className="text-xs font-medium">/'el.ə.kwənt/</span>
            </div>
          </div>

          <div className="space-y-4 border-t border-muted">
            <div className="flex flex-wrap gap-2">
              <Badge variant="secondary" rounded="full">Adjective</Badge>
              <Badge variant="secondary" rounded="full">C2 Level</Badge>
            </div>
            
            <div className="space-y-2">
              <div className="flex justify-between items-end">
                <span className="text-xs font-bold text-muted-foreground uppercase leading-none">Retention</span>
                <span className="text-xs font-black text-primary leading-none">100%</span>
              </div>
              <div className="h-1 w-full bg-primary-subtle rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: '100%' }}
                  transition={{ duration: 1.5, delay: 0.8 }}
                  className="h-full bg-primary shadow-[0_0_10px_rgba(var(--brand-primary),0.5)]"
                />
              </div>
            </div>
          </div>
          
          <div className="absolute -bottom-1 -right-1 opacity-5">
            <BookMarked size={64} className="text-primary" />
          </div>
        </div>
      </motion.div>

      {/* Decorative pulse background */}
      <motion.div 
        animate={{ scale: [1, 1.1, 1], opacity: [0.3, 0.5, 0.3] }}
        transition={{ duration: 5, repeat: Infinity }}
        className="absolute -inset-6 bg-primary-subtle blur-3xl rounded-full -z-20"
      />
    </div>
  );

  return (
    <PageBanner
      size="lg"
      chips={chips}
      bgDecoration={CAMBannerDecoration}
      rightContent={rightContent}
      title={
        <>
          Làm chủ từ vựng với <br />
          <span className="italic opacity-80 underline decoration decoration-wavy underline-offset-8 mt-2 mb-6 block text-primary font-black">CAM Method</span>
        </>
      }
      description="Dựa trên Cognitive Psychology, CAM giúp bạn chuyển đổi từ vựng từ hiểu biết thụ động sang khả năng sử dụng chủ động trong mọi ngữ cảnh."
    />
  );
};
