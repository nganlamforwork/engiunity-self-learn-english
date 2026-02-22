"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, Maximize2, Minimize2 } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { WritingAttempt } from "@/types/writing";
import { useRef } from "react";
import { ScoreSummary } from "./assessment-card/ScoreSummary";
import { WritingContent } from "./assessment-card/WritingContent";

interface AttemptContentCardProps {
  attempt: WritingAttempt;
  wordCount: number;
  isGrading?: boolean;
}

export function AttemptContentCard({
  attempt,
  wordCount,
  isGrading,
}: AttemptContentCardProps) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showFloatingButton, setShowFloatingButton] = useState(false);
  const sectionRef = useRef<HTMLDivElement>(null);

  // ESC key handler for exit fullscreen
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsFullscreen(false);
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, []);

  // Scroll handler for floating button
  useEffect(() => {
    const updateVisibility = () => {
      if (!sectionRef.current) return;
      
      const vh = window.innerHeight;
      const rect = sectionRef.current.getBoundingClientRect();
      
      // Calculate how many pixels of the element are visible in the viewport
      const visibleHeight = Math.max(0, Math.min(rect.bottom, vh) - Math.max(rect.top, 0));
      const totalHeight = rect.height;
      
      // Scrolled out 70% means visibleHeight / totalHeight >= 0.3
      // OR if it's a very tall section, it should stay as long as it covers a good part of the screen
      const isEnoughVisible = (visibleHeight / totalHeight >= 0.3) || (visibleHeight > vh * 0.3);

      // Show floating button when scroll is significant (e.g., > 300px) 
      // AND we are not already in fullscreen mode
      // AND the card is still substantially in view
      setShowFloatingButton(window.scrollY > 300 && !isFullscreen && isEnoughVisible);
    };

    updateVisibility();
    window.addEventListener("scroll", updateVisibility, { passive: true });
    return () => window.removeEventListener("scroll", updateVisibility);
  }, [isFullscreen]);

  // Prevent background scroll when fullscreen
  useEffect(() => {
    if (isFullscreen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isFullscreen]);

  const content = (
    <div className={`space-y-6 ${isFullscreen ? "h-full overflow-y-auto p-4 sm:p-8" : ""}`}>
      {/* Title & Actions Row (only in FullScreen) */}
      {isFullscreen && (
        <div className="flex items-center justify-between mb-8 w-full gap-8">
          <div>
            <h2 className="text-3xl font-black text-primary">Chi tiết chấm chữa bài viết</h2>
            <p className="text-muted-foreground mt-2">Phân tích chuyên sâu từ AI dựa trên tiêu chí IELTS</p>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-muted-foreground text-md hidden md:block">
              Nhấn <kbd className="px-1.5 py-0.5 rounded border bg-muted text-xs font-sans font-bold">Esc</kbd> để thoát nhanh
            </span>
            <Button 
              variant="secondary" 
              size="icon" 
              onClick={() => setIsFullscreen(false)}
              title="Thoát chế độ xem rộng"
            >
              <Minimize2 size={24} />
            </Button>
          </div>
        </div>
      )}

      <div className={`${isFullscreen ? "w-full space-y-8" : "space-y-6"}`}>
        <div className="relative group/card">
          {!isFullscreen && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="secondary"
                  size="icon"
                  onClick={() => setIsFullscreen(true)}
                  className="absolute top-4 right-4 z-10 opacity-0 group-hover/card:opacity-100 transition-all bg-background group-hover/card:shadow-lg backdrop-blur-sm h-9 w-9 border"
                >
                  <Maximize2 size={18} />
                </Button>
              </TooltipTrigger>
              <TooltipContent className="font-semibold">
                Xem toàn màn hình
              </TooltipContent>
            </Tooltip>
          )}
          <ScoreSummary attempt={attempt} isGrading={isGrading} />
        </div>
        <WritingContent attempt={attempt} wordCount={wordCount} isGrading={isGrading} />
      </div>

      {/* Footer padding for fullscreen */}
      {isFullscreen && <div className="pb-12" />}
    </div>
  );

  return (
    <div ref={sectionRef}>
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-primary">
          <Check size={20} />
          <h3 className="text-xl font-bold">Chi tiết chấm chữa bài viết</h3>
        </div>

        <Card 
          className="overflow-hidden bg-gradient-to-b from-primary/20 to-primary/10 rounded-3xl shadow-none border-0"
        >
          <CardContent className="p-4 sm:p-6">
            {content}
          </CardContent>
        </Card>
      </div>

      {/* Portal Overlay via AnimatePresence */}
      <AnimatePresence>
        {isFullscreen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed inset-0 z-[100] bg-background backdrop-blur-md overflow-hidden bg-gradient-to-b from-primary/20 to-primary/10"
          >
            {content}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Toggle Button for easy access */}
      <AnimatePresence>
        {showFloatingButton && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-8 right-8 z-[40]"
          >
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  size="icon"
                  onClick={() => setIsFullscreen(true)}
                  className="rounded-full shadow-2xl hover:scale-105 active:scale-95 transition-all bg-primary-subtle text-primary hover:bg-primary hover:text-primary-foreground border border-primary/20 h-12 w-12"
                >
                  <Maximize2 size={24}/>
                </Button>
              </TooltipTrigger>
              <TooltipContent side="left" className="font-semibold">
                Xem toàn màn hình
              </TooltipContent>
            </Tooltip>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
