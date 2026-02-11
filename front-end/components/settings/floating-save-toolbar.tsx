"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";

interface FloatingSaveToolbarProps {
  show: boolean;
  onSave: () => void;
  onCancel: () => void;
  isSaving: boolean;
  message: string;
}

export function FloatingSaveToolbar({
  show,
  onSave,
  onCancel,
  isSaving,
  message,
}: FloatingSaveToolbarProps) {
  if (!show) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 animate-in fade-in slide-in-from-bottom-8 duration-500 w-full max-w-md px-4">
      <Card variant="warning" className="shadow-2xl backdrop-blur-md">
        <CardContent variant="none" className="p-3 flex items-center justify-between gap-4">
          <div className="pl-2">
            <p className="text-sm font-bold text-orange-800 dark:text-orange-400">
              {message}
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <Button 
              variant="ghost" 
              size="sm" 
              className="h-9 px-4 text-xs font-bold text-orange-700 hover:bg-warning/10"
              onClick={onCancel}
              disabled={isSaving}
            >
              Hủy
            </Button>
            <Button 
              variant="warning"
              size="sm" 
              className="h-9 px-5 text-xs shadow-lg font-black transition-all active:scale-95"
              onClick={onSave}
              disabled={isSaving}
            >
              {isSaving ? (
                <RefreshCw className="h-3.5 w-3.5 animate-spin" />
              ) : (
                "Lưu ngay"
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
