"use client";

import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, X } from "lucide-react";
import React from "react";

export interface BatchAction {
  label: string;
  onClick: () => void;
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link" | "success" | "warning" | "info";
  icon?: React.ReactNode;
  disabled?: boolean;
}

interface BatchActionBarProps {
  selectedCount: number;
  onClearSelection: () => void;
  isProcessing?: boolean;
  progress?: number;
  processingMessage?: string;
  actions: BatchAction[];
  className?: string;
  itemName?: string; // e.g. "từ vựng", "đề thi"
}

export function BatchActionBar({
  selectedCount,
  onClearSelection,
  isProcessing,
  progress,
  processingMessage = "Đang xử lý hàng loạt...",
  actions,
  className,
  itemName = "mục",
}: BatchActionBarProps) {
  return (
    <div className={cn("relative", className)}>
      <AnimatePresence initial={false}>
        {selectedCount > 0 && !isProcessing && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="bg-primary/5 backdrop-blur-md border-b px-6 py-2.5 flex items-center justify-between shadow-sm">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-3">
                  <CheckCircle2 size={18} className="text-primary" />
                  <span className="text-sm font-bold">
                    Đã chọn <span className="text-primary">{selectedCount}</span> {itemName}
                  </span>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={onClearSelection}
                  className="h-8 gap-1"
                >
                  <X size={14} />
                  Bỏ chọn
                </Button>
              </div>
              <div className="flex items-center gap-2">
                {actions.map((action, index) => (
                  <Button
                    key={index}
                    variant={action.variant || "outline"}
                    size="sm"
                    onClick={action.onClick}
                    disabled={action.disabled}
                    startIcon={action.icon}
                  >
                    {action.label}
                  </Button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {isProcessing && (
        <div className="absolute inset-0 z-40 bg-background/80 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center space-y-4">
          <div className="w-full max-w-xs space-y-4">
            <div className="flex flex-col items-center gap-2">
              <div className="h-10 w-10 rounded-full border-4 border-primary border-t-transparent animate-spin mb-2" />
              <p className="font-bold text-lg text-primary">{processingMessage}</p>
              <p className="text-sm text-muted-foreground italic">Vui lòng không đóng trang web</p>
            </div>
            {progress !== undefined && (
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-mono">
                  <span>Tiến độ</span>
                  <span>{progress}%</span>
                </div>
                <Progress value={progress} className="h-2" />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
