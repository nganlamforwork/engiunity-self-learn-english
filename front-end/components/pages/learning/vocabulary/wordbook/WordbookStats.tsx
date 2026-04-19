"use client";

import { cn } from "@/lib/utils";
import { AlertCircle, Layers, LucideIcon, ShieldCheck } from "lucide-react";

interface StatCardProps {
  title: string;
  value: number;
  description: string;
  icon: LucideIcon;
  variant: "info" | "success" | "error";
}

const variantStyles = {
  info: {
    iconBg: "bg-info-subtle text-info",
    circleBg: "bg-info-subtle",
    title: "from-info to-info/60",
  },
  success: {
    iconBg: "bg-success-subtle text-success",
    circleBg: "bg-success-subtle",
    title: "from-success to-success/60",
  },
  error: {
    iconBg: "bg-destructive-subtle text-destructive",
    circleBg: "bg-destructive-subtle",
    title: "from-destructive to-destructive/60",
  },
};

const StatCard = ({ title, value, description, icon: Icon, variant }: StatCardProps) => {
  const styles = variantStyles[variant];

  return (
    <div className="group relative flex flex-col gap-4 p-8 rounded-2xl border bg-card overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5">
      {/* Expanding circle decoration — mirrors PracticeModeCard */}
      <div className={cn(
        "absolute top-0 right-0 w-32 h-32 rounded-full -mr-16 -mt-16 group-hover:scale-[1.8] transition-transform duration-500 z-0",
        styles.circleBg
      )} />

      {/* Icon */}
      <div className="relative z-10">
        <div className={cn("p-2.5 rounded-xl w-fit", styles.iconBg)}>
          <Icon className="w-5 h-5" />
        </div>
      </div>

      {/* Value + title */}
      <div className="relative z-10 space-y-0.5">
        <p className={cn(
          "text-4xl font-bold bg-gradient-to-r bg-clip-text text-transparent",
          styles.title
        )}>
          {value}
        </p>
        <p className="text-base font-bold text-foreground">{title}</p>
      </div>

      {/* Description */}
      <p className="relative z-10 text-sm text-muted-foreground leading-relaxed max-w-[90%]">
        {description}
      </p>
    </div>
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
