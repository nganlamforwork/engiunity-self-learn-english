"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { ArrowRight, KeyboardIcon, Lock, MessageSquare, Mic } from "lucide-react";
import Link from "next/link";

export const SpeakingModes = () => {
  const modes = [
    {
      title: "Simulation Mode",
      description: "Luyện tập IELTS Speaking theo format chuẩn thông qua việc nhập liệu. Hoàn hảo để phát triển ý tưởng và từ vựng mà không bị áp lực về phát âm.",
      icon: KeyboardIcon,
      available: true,
      tags: ["Typing", "IELTS Format", "AI Grading"],
      href: "/learning/speaking/simulation/sessions",
      color: "bg-primary",
    },
    {
      title: "Chat Practice",
      description: "Trò chuyện tương tác với AI thông qua văn bản. Phát triển khả năng phản xạ và đối thoại trong môi trường thân thiện, không áp lực.",
      icon: MessageSquare,
      available: false,
      tags: ["Typing", "Interactive", "Real-time"],
      href: "#",
      color: "bg-palette-blue",
    },
    {
      title: "Dialogue Mode",
      description: "Luyện tập đối thoại trực tiếp bằng giọng nói. Master khả năng phát âm, ngữ điệu và phản xạ nói tự nhiên trong thời gian thực.",
      icon: Mic,
      available: false,
      tags: ["Voice", "Pronunciation", "Real-time"],
      href: "#",
      color: "bg-palette-orange",
    }
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <h2 className="text-3xl font-bold font-raleway tracking-tight">Các chế độ luyện tập</h2>
          <p className="text-muted-foreground">Chọn phương pháp phù hợp nhất với mục tiêu hiện tại của bạn.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {modes.map((mode, index) => (
          <motion.div
            key={mode.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: index * 0.1 }}
          >
            <Card className={cn(
              "group relative h-full flex flex-col p-6 overflow-hidden transition-all duration-300 hover:shadow-xl hover:border-primary/30",
              !mode.available && "opacity-80"
            )}>
              {/* Highlight Background */}
              <div className={cn(
                "absolute -right-12 -top-12 h-32 w-32 rounded-full blur-3xl transition-opacity opacity-0 group-hover:opacity-20",
                mode.available ? mode.color : "bg-muted"
              )} />

              <div className="relative z-10 flex flex-col h-full space-y-5">
                <div className="flex items-start justify-between">
                  <div className={cn(
                    "p-3 rounded-2xl text-white shadow-lg shadow-primary/10",
                    mode.available ? mode.color : "bg-muted text-muted-foreground"
                  )}>
                    <mode.icon size={24} />
                  </div>
                  {mode.available ? (
                    <Badge variant="success" className="rounded-full px-3 py-0.5">Available</Badge>
                  ) : (
                    <Badge variant="secondary" className="rounded-full px-3 py-0.5 flex items-center gap-1">
                      <Lock size={12} />
                      Coming Soon
                    </Badge>
                  )}
                </div>

                <div className="space-y-2">
                  <h3 className="text-xl font-bold tracking-tight">{mode.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {mode.description}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 pt-2">
                  {mode.tags.map(tag => (
                    <span key={tag} className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground/70 bg-secondary/50 px-2 py-0.5 rounded-md border border-border/40">
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="mt-auto pt-4">
                  {mode.available ? (
                    <Link href={mode.href} className="w-full">
                      <Button className="w-full gap-2 group/btn shadow-md" variant="default">
                        Bắt đầu luyện tập
                        <ArrowRight size={16} className="transition-transform group-hover/btn:translate-x-1" />
                      </Button>
                    </Link>
                  ) : (
                    <Button className="w-full" variant="secondary" disabled>
                      Sắp ra mắt
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
};
