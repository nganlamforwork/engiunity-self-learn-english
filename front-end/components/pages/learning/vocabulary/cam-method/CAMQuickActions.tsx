import React from 'react';
import { motion } from 'framer-motion';
import { Play, Plus, ListChecks, History } from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export const CAMQuickActions = () => {
  const router = useRouter();

  return (
    <div className="w-full"> 
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid grid-cols-1 md:grid-cols-2 gap-6"
      >
        {/* Learning Card - Left (Priority) */}
        <motion.div
          whileHover={{ scale: 1.05 }}
          onClick={() => router.push("/learning/vocabulary/cam-method/sessions/active")}
          className={cn(
            "relative min-h-[130px] p-6 rounded-3xl transition-all duration-500 cursor-pointer group",
            "bg-white dark:bg-zinc-900 border-2 border-brand-primary/30 text-zinc-900 dark:text-white shadow-xl shadow-brand-primary/10",
            "flex flex-row items-center justify-between gap-4"
          )}
        >
          <div className="space-y-1.5 relative z-10">
            <h3 className="text-[20px] font-black font-raleway tracking-tight uppercase text-brand-primary dark:text-blue-400">Tiếp tục học</h3>
            <p className="text-muted-foreground font-semibold text-[13px] leading-tight">Ghi nhớ sâu hơn từ vựng đã học</p>
            <div className="pt-2">
              <Link 
                href="/learning/vocabulary/cam-method/sessions" 
                onClick={(e) => e.stopPropagation()}
                className="text-[12px] font-bold hover:underline flex items-center gap-1.5 opacity-70 hover:opacity-100 transition-all cursor-link"
              >
                <History size={14} />
                Lịch sử học tập
              </Link>
            </div>
          </div>
          
          <div className="relative">
            <div className="absolute inset-0 bg-brand-primary/10 blur-xl rounded-full scale-150 group-hover:bg-brand-primary/20 transition-colors" />
            <div className="relative p-4 rounded-full bg-brand-primary/5 backdrop-blur-md border border-brand-primary/20 group-hover:bg-brand-primary/20 transition-all duration-300">
              <Play size={24} strokeWidth={2.5} className="fill-brand-primary text-brand-primary ml-0.5" />
            </div>
          </div>

          <div className="absolute -top-10 -left-10 w-32 h-32 bg-brand-primary/5 rounded-full blur-3xl p-0" />
        </motion.div>

        {/* Creation Card - Right (Secondary) */}
        <motion.div
          whileHover={{ scale: 1.05 }}
          onClick={() => router.push("/learning/vocabulary/cam-method/sessions")}
          className={cn(
            "relative min-h-[130px] p-6 rounded-3xl transition-all duration-500 cursor-pointer group",
            "bg-white dark:bg-zinc-900 border-2 border-amber-500/30 text-zinc-900 dark:text-white shadow-lg",
            "flex flex-row items-center justify-between gap-4"
          )}
        >
          <div className="space-y-1.5 relative z-10">
            <h3 className="text-[20px] font-black font-raleway tracking-tight uppercase text-amber-600 dark:text-amber-500">Bắt đầu mới</h3>
            <p className="text-muted-foreground font-semibold text-[13px] leading-tight">Kiến tạo hành trình học tập mới</p>
            <div className="pt-2">
              <Link 
                href="/learning/vocabulary/cam-method/sessions" 
                onClick={(e) => e.stopPropagation()}
                className="text-[12px] font-bold hover:underline flex items-center gap-1.5 opacity-60 hover:opacity-100 transition-all cursor-link"
              >
                <ListChecks size={14} />
                Quản lý Sessions
              </Link>
            </div>
          </div>

          <div className="relative">
            <div className="absolute inset-0 bg-amber-500/10 blur-xl rounded-full scale-150 group-hover:bg-amber-500/20 transition-colors" />
            <div className="relative p-4 rounded-full bg-amber-500/5 backdrop-blur-sm border border-amber-500/20 group-hover:bg-amber-500/10 transition-all duration-300">
              <Plus size={24} strokeWidth={3} className="text-amber-600 dark:text-amber-500" />
            </div>
          </div>
          
          <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl" />
        </motion.div>
      </motion.div>
    </div>
  );
};
