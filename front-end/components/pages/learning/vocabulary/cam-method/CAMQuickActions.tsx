import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { History, ListChecks, Plus } from 'lucide-react';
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
        {/* History Card - View Sessions */}
        <motion.div
          whileHover={{ y: -5 }}
          onClick={() => router.push("/learning/vocabulary/cam-method/sessions")}
          className={cn(
            "group relative flex flex-col gap-4 p-8 rounded-2xl border transition-all duration-300 overflow-hidden h-full cursor-pointer",
            "bg-card hover:bg-accent/50 hover:shadow-xl hover:border-primary/50"
          )}
        >
          <div className="absolute top-0 right-0 w-32 h-32 rounded-full -mr-16 -mt-16 bg-primary-subtle group-hover:scale-[1.8] transition-transform duration-500 z-0" />
          
          <div className="relative z-10 flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-primary-subtle text-primary">
                <History className="w-5 h-5" />
              </div>
              <h2 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                Lịch sử học tập
              </h2>
            </div>

            <div className="relative z-20">
              <div className="p-2.5 rounded-full bg-primary text-white shadow-lg shadow-primary/30 transition-all duration-300 group-hover:scale-110">
                <History className="w-5 h-5" />
              </div>
            </div>
          </div>
          
          <div className="space-y-3 relative z-10">
            <p className="text-muted-foreground leading-relaxed max-w-[90%] font-medium">
              Xem lại các phiên học và tiến độ ghi nhớ từ vựng của bạn.
            </p>
            
            <div className="pt-2">
              <Link 
                href="/learning/vocabulary/cam-method/sessions" 
                onClick={(e) => e.stopPropagation()}
                className="text-sm font-bold text-primary hover:underline flex items-center gap-2 transition-all"
              >
                <ListChecks size={14} />
                Quản lý Sessions
              </Link>
            </div>
          </div>
        </motion.div>

        {/* Creation Card - New Session */}
        <motion.div
          whileHover={{ y: -5 }}
          onClick={() => router.push("/learning/vocabulary/cam-method/sessions")}
          className={cn(
            "group relative flex flex-col gap-4 p-8 rounded-2xl border transition-all duration-300 overflow-hidden h-full cursor-pointer",
            "bg-card hover:bg-accent/50 hover:shadow-xl hover:border-orange/50"
          )}
        >
          <div className="absolute top-0 right-0 w-32 h-32 rounded-full -mr-16 -mt-16 bg-orange-subtle group-hover:scale-[1.8] transition-transform duration-500 z-0" />
          
          <div className="relative z-10 flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-orange-subtle text-orange">
                <Plus className="w-5 h-5" />
              </div>
              <h2 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-orange to-orange/60 bg-clip-text text-transparent">
                Bắt đầu mới
              </h2>
            </div>

            <div className="relative z-20">
              <div className="p-2.5 rounded-full bg-orange text-white shadow-lg shadow-orange/30 transition-all duration-300 group-hover:scale-110">
                <Plus className="w-5 h-5" />
              </div>
            </div>
          </div>
          
          <div className="space-y-3 relative z-10">
            <p className="text-muted-foreground leading-relaxed max-w-[90%] font-medium">
              Kiến tạo hành trình học tập mới với các chủ đề từ vựng đa dạng.
            </p>
            
            <div className="pt-2">
              <Link 
                href="/learning/vocabulary/cam-method/sessions" 
                onClick={(e) => e.stopPropagation()}
                className="text-sm font-bold text-orange hover:underline flex items-center gap-2 transition-all"
              >
                <ListChecks size={14} />
                Quản lý Sessions
              </Link>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};
