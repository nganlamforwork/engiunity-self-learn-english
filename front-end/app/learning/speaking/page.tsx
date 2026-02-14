"use client";

import { SpeakingIntroduction } from "@/components/pages/learning/speaking/overview/SpeakingIntroduction";
import { SpeakingModes } from "@/components/pages/learning/speaking/overview/SpeakingModes";
import { Badge } from "@/components/ui/badge";
import { PageBanner } from "@/components/ui/page-banner";
import { Separator } from "@/components/ui/separator";
import { motion } from "framer-motion";
import { Mic, Sparkles } from 'lucide-react';

export default function SpeakingPage() {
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

  return (
    <div className="flex flex-col gap-10 w-full animate-in fade-in duration-700 relative min-h-screen pb-20 focus:outline-none">
      <div className="space-y-16">
        <PageBanner
          size="lg"
          chips={chips}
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
                  <div className="bg-primary/20 h-12 w-12 rounded-2xl flex items-center justify-center shadow-inner">
                    <Mic className="text-primary h-6 w-6" />
                  </div>
                  
                  <div className="space-y-3">
                    <div className="h-2.5 w-full bg-primary/20 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: '85%' }}
                        transition={{ duration: 1.5, delay: 0.8 }}
                        className="h-full bg-primary"
                      />
                    </div>
                    <div className="h-2 w-2/3 bg-primary/10 rounded-full" />
                    <div className="h-2 w-1/2 bg-primary/10 rounded-full" />
                  </div>
                  
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-xs font-bold text-muted-foreground">Speaking Score</div>
                    <Badge variant="success" className="rounded-full px-3 py-1 font-bold shadow-lg shadow-success/2">
                      Target 8.0+
                    </Badge>
                  </div>
                </div>

                {/* Decorative glow inside card */}
                <div className="absolute top-0 right-0 w-24 h-24 bg-primary/10 blur-3xl -z-10 rounded-full" />
              </motion.div>

              {/* Background accent stack */}
              <div className="absolute -inset-4 bg-primary/5 blur-2xl rounded-full -z-20 group-hover/card:bg-primary/10 transition-colors duration-500" />
            </div>
          }
        />
        
        <section className="container-mx-auto">
          <SpeakingIntroduction />
        </section>

        <Separator className="opacity-50" />

        <section className="container-mx-auto">
          <SpeakingModes />
        </section>
      </div>
    </div>
  );
}
