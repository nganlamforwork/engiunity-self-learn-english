"use client";

import { AIConfig, useAIUsage, useUpdateAIPreferences } from "@/hooks/features/use-ai-config";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Activity, Coins, Zap, Calendar, ArrowUpRight, TrendingUp } from "lucide-react";
import { useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { cn } from "@/lib/utils";

interface AIUsageMonitorProps {
  config: AIConfig;
}

export function AIUsageMonitor({ config }: AIUsageMonitorProps) {
  const { data: usage } = useAIUsage();
  const updatePreferences = useUpdateAIPreferences();
  
  const [limits, setLimits] = useState({
    dailyTokenLimit: config.usageLimits.daily.tokenLimit.toString(),
    monthlyTokenLimit: config.usageLimits.monthly.tokenLimit.toString()
  });

  const dailyPercentage = usage ? Math.min(100, (usage.totalInputTokens + usage.totalOutputTokens) / config.usageLimits.daily.tokenLimit * 100) : 0;
  
  const handleUpdateLimits = () => {
    updatePreferences.mutate({
      daily: {
        ...config.usageLimits.daily,
        tokenLimit: parseInt(limits.dailyTokenLimit)
      },
      monthly: {
        ...config.usageLimits.monthly,
        tokenLimit: parseInt(limits.monthlyTokenLimit)
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Metrics Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Tổng yêu cầu", value: usage?.totalRequests || 0, icon: Zap, color: "text-blue-500" },
          { label: "Token đã dùng", value: (usage?.totalInputTokens || 0) + (usage?.totalOutputTokens || 0), icon: Activity, color: "text-green-500" },
          { label: "Chi phí ước tính", value: `$${usage?.totalCost.toFixed(4) || "0.00"}`, icon: Coins, color: "text-amber-500" },
          { label: "Tỷ lệ thành công", value: "100%", icon: TrendingUp, color: "text-emerald-500" },
        ].map((stat, i) => (
          <Card key={i} className="border-border/40 shadow-none bg-muted/5">
            <CardContent className="p-4 flex flex-col items-center justify-center text-center space-y-1">
              <stat.icon className={cn("h-4 w-4 mb-1", stat.color)} />
              <div className="text-lg font-bold tracking-tight">{stat.value}</div>
              <p className="text-[10px] text-muted-foreground uppercase font-medium">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Usage Progress */}
      <Card className="border-border/50 shadow-sm overflow-hidden">
        <CardContent className="p-6 space-y-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2 font-medium">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                Hạn mức hôm nay
              </div>
              <span className="text-muted-foreground">{dailyPercentage.toFixed(1)}%</span>
            </div>
            <Progress value={dailyPercentage} className="h-2 bg-muted/50" />
            <div className="flex justify-between text-[11px] text-muted-foreground">
              <span>0 tokens</span>
              <span>{config.usageLimits.daily.tokenLimit.toLocaleString()} tokens</span>
            </div>
          </div>

          <div className="pt-4 border-t border-border/40 flex flex-col md:flex-row gap-6">
            <div className="flex-1 space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-sm font-medium">Bật giới hạn sử dụng</Label>
                  <p className="text-xs text-muted-foreground">Ngừng sử dụng AI khi vượt ngưỡng để tránh phát sinh chi phí.</p>
                </div>
                <Switch 
                  checked={config.usageLimits.enabled}
                  onCheckedChange={(checked) => updatePreferences.mutate({ usageLimitsEnabled: checked })}
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Limit Controls */}
      <Card className="border-border/50 shadow-sm">
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Giới hạn hàng ngày (tokens)</Label>
              <div className="flex gap-2">
                <Input 
                  type="number" 
                  value={limits.dailyTokenLimit}
                  onChange={(e) => setLimits(l => ({ ...l, dailyTokenLimit: e.target.value }))}
                  className="h-9"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Giới hạn hàng tháng (tokens)</Label>
              <div className="flex gap-2">
                <Input 
                  type="number" 
                  value={limits.monthlyTokenLimit}
                  onChange={(e) => setLimits(l => ({ ...l, monthlyTokenLimit: e.target.value }))}
                  className="h-9"
                />
              </div>
            </div>
          </div>
          <div className="mt-6 flex justify-end">
            <Button size="sm" onClick={handleUpdateLimits} disabled={updatePreferences.isPending}>
              {updatePreferences.isPending ? "Đang lưu..." : "Cập nhật giới hạn"}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Alert variant="info">
        <AlertTitle className="text-xs font-semibold">Mẹo tiết kiệm</AlertTitle>
        <AlertDescription className="text-[11px] leading-relaxed">
          Sử dụng model <strong>Flash-8B</strong> cho các tác vụ đơn giản như gợi ý từ vựng. Chỉ dùng model <strong>Pro</strong> cho các tác vụ phức tạp như chấm điểm bài viết để tối ưu chi phí.
        </AlertDescription>
      </Alert>
    </div>
  );
}
