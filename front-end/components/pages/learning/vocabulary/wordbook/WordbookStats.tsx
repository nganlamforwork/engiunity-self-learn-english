"use client";

import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { AlertCircle, Layers, ShieldCheck, TrendingUp } from "lucide-react";
import React from "react";

interface StatCardProps {
  title: string;
  value: number;
  description: string;
  icon: React.ElementType;
  variant: "info" | "success" | "error";
  trend?: string;
}

const StatCard = ({ title, value, description, icon: Icon, variant, trend }: StatCardProps) => {
  const variants = {
    info: "bg-palette-blue/10  text-info",
    success: "bg-palette-green/10 text-success",
    error: "bg-palette-red/10 text-destructive",
  };

  return (
    <Card className={cn("group overflow-hidden border-0 shadow-sm transition-all duration-300 hover:shadow-md hover:scale-[1.05]", variants[variant])}>
      <CardContent className="p-6 relative">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <p className="text-sm font-semibold">{title}</p>
            <div className="flex items-baseline gap-2">
              <h3 className="text-4xl font-bold">{value}</h3>
              {trend && (
                <span className="flex items-center text-xs font-bold text-success capitalize">
                  <TrendingUp size={12} className="mr-0.5" />
                  {trend}
                </span>
              )}
            </div>
            <p className="text-xs font-medium max-w-[80%]">
              {description}
            </p>
          </div>
          <div className={cn("transition-all duration-500 group-hover:rotate-12 group-hover:scale-110")}>
            <Icon size={56} strokeWidth={2} />
          </div>
        </div>
        
        {/* Decorative elements */}
        <div className="absolute -right-4 -bottom-4 opacity-[0.1] pointer-events-none transition-all duration-700 group-hover:scale-125 group-hover:-rotate-12 group-hover:opacity-[0.15]">
          <Icon size={140} />
        </div>
      </CardContent>
    </Card>
  );
};

interface WordbookStatsProps {
  total: number;
  mastered: number;
  unmastered: number;
}

export const WordbookStats = ({ total, mastered, unmastered }: WordbookStatsProps) => {
  return (
    <div className="grid gap-6 md:grid-cols-3">
      <StatCard
        title="Tổng số từ"
        value={total}
        description="Toàn bộ vốn từ vựng bạn đã tích lũy trong Wordbook."
        icon={Layers}
        variant="info"
      />
      <StatCard
        title="Đã ôn tập"
        value={mastered}
        description="Từ vựng đã được củng cố ít nhất một lần."
        icon={ShieldCheck}
        variant="success"
      />
      <StatCard
        title="Cần ôn tập"
        value={unmastered}
        description="Những từ mới hoặc đã lâu chưa được xem lại."
        icon={AlertCircle}
        variant="error"
      />
    </div>
  );
};
