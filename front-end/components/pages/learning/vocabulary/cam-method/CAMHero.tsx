import { motion } from 'framer-motion';
import { Sparkles, Brain, Zap, ListChecks, Play } from 'lucide-react';
import Image from "next/image";
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import BannerDashLine from "@/public/practice-banner-dash-line.svg";
import BannerBook from "@/public/practice-banner-book.svg";

export const CAMHero = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="relative flex flex-col lg:flex-row py-10 px-8 w-full items-center rounded-3xl bg-brand-accent text-brand-accent-foreground overflow-hidden shadow-lg shadow-primary/5 border border-white/10"
    >
      {/* Decorative Floating Bubbles */}
      <motion.div 
        animate={{ y: [0, -20, 0], x: [0, 10, 0], scale: [1, 1.1, 1] }}
        transition={{ repeat: Infinity, duration: 8, ease: "easeInOut" }}
        className="absolute -top-10 -left-10 w-40 h-40 bg-white/10 rounded-full blur-3xl pointer-events-none z-0"
      />
      <motion.div 
        animate={{ scale: [1, 1.3, 1], opacity: [0.1, 0.3, 0.1] }}
        transition={{ repeat: Infinity, duration: 10, ease: "easeInOut" }}
        className="absolute top-1/4 right-1/4 w-48 h-48 bg-white/20 rounded-full blur-[80px] pointer-events-none z-0"
      />

      <div className="flex flex-col gap-6 items-start relative z-20 max-w-2xl">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 bg-white/20 backdrop-blur-md px-3 py-1 rounded-full border border-white/30 text-[10px] font-bold uppercase tracking-tight shadow-sm">
            <Sparkles className="h-3.5 w-3.5 text-palette-yellow fill-palette-yellow" />
            Phương pháp học tập khoa học
          </div>
          <div className="flex items-center gap-2 bg-white/20 backdrop-blur-md px-3 py-1 rounded-full border border-white/30 text-[10px] font-bold uppercase tracking-tight shadow-sm">
            <Brain className="h-3.5 w-3.5 text-palette-red" />
            Vốn từ chủ động
          </div>
        </div>

        <div className="space-y-3">
          <motion.h1 
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="text-4xl md:text-5xl font-black tracking-tight leading-[1.1]"
          >
            Làm chủ từ vựng với <br />
            <span className="italic opacity-80 underline decoration-white/30 decoration-wavy underline-offset-8">CAM Method</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-brand-accent-foreground/80 text-lg font-medium leading-relaxed max-w-xl"
          >
            Dựa trên Cognitive Psychology, CAM giúp bạn chuyển đổi từ vựng 
            từ hiểu biết thụ động sang khả năng sử dụng chủ động trong mọi ngữ cảnh.
          </motion.p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="flex flex-wrap gap-4 pt-4"
        >
          <Link href="/learning/vocabulary/cam-method/sessions/active">
            <Button variant="secondary" className="h-12 px-6 font-black text-sm shadow-xl hover:scale-105 transition-all group">
              <Play size={18} className="mr-2 fill-current" />
              Tiếp tục Session gần nhất
            </Button>
          </Link>
          <Link href="/learning/vocabulary/cam-method/sessions">
            <Button variant="outline" className="h-12 px-6 font-black text-sm bg-white/10 border-white/20 hover:bg-white/20 transition-all">
              <ListChecks size={18} className="mr-2" />
              Quản lý Sessions
            </Button>
          </Link>
        </motion.div>
      </div>

      <div className="absolute right-0 top-0 h-full w-1/2 pointer-events-none select-none z-10">
        <Image
          src={BannerDashLine}
          alt="decoration"
          fill
          className="object-right-top object-contain opacity-40 translate-x-12"
        />
      </div>

      <div className="ml-auto relative z-20 hidden lg:block">
        <motion.div
          animate={{ y: [0, -15, 0], rotate: [0, 2, 0] }}
          transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
        >
          <Image
            src={BannerBook}
            alt="CAM Methodology"
            width={240}
            height={240}
            className="drop-shadow-2xl brightness-110"
          />
        </motion.div>
      </div>
    </motion.div>
  );
};
