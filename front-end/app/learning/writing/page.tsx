"use client";

import { PageHeader } from "@/components/ui/page-header";
import { routes } from "@/utils/routes";
import { MoveRight } from "lucide-react";
import Link from "next/link";

export default function WritingOverviewPage() {
  return (
    <div className="flex flex-col gap-10 w-full animate-in fade-in duration-700 relative min-h-screen pb-20 focus:outline-none">
      <PageHeader
        title="Writing Practice"
        description="Nâng cao kỹ năng viết luận và báo cáo của bạn với các bài tập được thiết kế chuyên sâu."
      />

      <section className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6">
        <Link 
          href={routes.pages.learning.writing.test.value}
          className="group relative flex flex-col gap-4 p-8 rounded-2xl border bg-card hover:bg-accent/50 transition-all duration-300 overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500" />
          
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              Làm bài writing
            </h2>
            <div className="p-2 rounded-full bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors duration-300">
              <MoveRight className="w-5 h-5" />
            </div>
          </div>
          
          <p className="text-muted-foreground leading-relaxed max-w-[80%]">
            Luyện tập viết các bài Task 1 và Task 2 với kho đề thi đa dạng từ hệ thống và do chính bạn tạo ra.
          </p>

          <div className="mt-4 flex gap-2">
            <span className="px-3 py-1 rounded-full bg-primary/5 text-xs font-medium text-primary border border-primary/20">
              Task 1
            </span>
            <span className="px-3 py-1 rounded-full bg-primary/5 text-xs font-medium text-primary border border-primary/20">
              Task 2
            </span>
            <span className="px-3 py-1 rounded-full bg-primary/5 text-xs font-medium text-primary border border-primary/20">
              AI Feedback
            </span>
          </div>
        </Link>
        
        {/* Placeholder for future features */}
        <div className="relative flex flex-col gap-4 p-8 rounded-2xl border bg-muted/30 opacity-60">
           <h2 className="text-2xl font-bold text-muted-foreground">
            Phân tích chuyên sâu (Coming Soon)
          </h2>
          <p className="text-muted-foreground leading-relaxed">
            Hệ thống đang phát triển tính năng phân tích xu hướng và điểm số của bạn qua từng giai đoạn.
          </p>
        </div>
      </section>
    </div>
  );
}
