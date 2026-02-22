"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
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

      <Dialog open={isProcessing}>
        <DialogContent className="max-w-sm pointer-events-none" variant="default" separator={false}>
          <div className="flex flex-col items-center justify-center py-6 text-center space-y-6">
            <div className="flex flex-col items-center gap-3">
              <div className="h-12 w-12 rounded-full border-[5px] border-primary border-t-transparent animate-spin mb-2" />
              <DialogTitle className="text-xl font-bold text-primary justify-center">
                {processingMessage}
              </DialogTitle>
              <DialogDescription className="text-sm italic">
                Đang thực hiện tác vụ hàng loạt. Vui lòng không đóng trang web.
              </DialogDescription>
            </div>
            
            {progress !== undefined && (
              <div className="w-full space-y-2 px-4">
                <div className="flex justify-between text-xs font-bold tabular-nums">
                  <span className="text-muted-foreground text-xs">Tiến độ</span>
                  <span className="text-primary">{progress}%</span>
                </div>
                <Progress value={progress} className="h-2.5 shadow-sm" />
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
