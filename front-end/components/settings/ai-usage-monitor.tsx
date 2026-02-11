"use client";

import { AIConfig, useAIUsage, useUpdateAIUsageLimits } from "@/hooks/features/use-ai-config";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { 
  Activity, 
  Coins, 
  Zap, 
  Calendar, 
  TrendingUp, 
  Shield, 
  Target, 
  AlertCircle, 
  Info,
  ShieldCheck,
  RefreshCw
} from "lucide-react";
import { useState, useEffect } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { cn } from "@/lib/utils";
import { SettingsHeader } from "./settings-header";
import { FloatingSaveToolbar } from "./floating-save-toolbar";
import { InfoBlock } from "@/components/ui/info-block";

interface AIUsageMonitorProps {
  config: AIConfig;
}

interface UsageLimitCardProps {
  title: string;
  icon: React.ReactNode;
  enabled: boolean;
  onEnabledChange: (enabled: boolean) => void;
  tokenLimit: number;
  onTokenLimitChange: (limit: number) => void;
  alertThresholds: number[];
  onAlertThresholdsChange: (thresholds: number[]) => void;
  hint: string;
  disabled?: boolean;
}

function UsageLimitCard({ 
  title, icon, enabled, onEnabledChange, 
  tokenLimit, onTokenLimitChange, 
  alertThresholds, onAlertThresholdsChange, 
  hint, disabled 
}: UsageLimitCardProps) {
  const thresholds = [50, 60, 70, 80, 90, 100];

  return (
    <Card variant="settings" className={cn(
      "transition-all",
      disabled && "opacity-50 grayscale-[0.7]"
    )}>
      <CardHeader variant="compact" className="flex-none pt-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className={cn(
              "p-1.5 rounded-md transition-colors",
              enabled ? "bg-primary/10" : "bg-muted text-muted-foreground",
              enabled && "text-primary"
            )}>
              {icon}
            </div>
            <CardTitle className="text-sm font-bold uppercase tracking-tight opacity-80">{title}</CardTitle>
          </div>
          <Switch 
            checked={enabled} 
            onCheckedChange={onEnabledChange} 
            disabled={disabled}
            className="scale-90"
          />
        </div>
      </CardHeader>
      <CardContent variant="compact" className={cn(
        "space-y-4 transition-all duration-300",
        (!enabled || disabled) && "opacity-40 grayscale-[0.7] pointer-events-none"
      )}>
        <InfoBlock 
          title="Mục đích & Tác dụng" 
          icon={Shield}
          variant="info"
          className="mb-2"
        >
          Giúp bạn <strong className="text-foreground">kiểm soát chi phí</strong> và <strong className="text-foreground">tránh việc sử dụng quá mức</strong> không mong muốn.
          <br />
          • {hint}
          <br />
          • Hệ thống sẽ <strong className="text-foreground">tạm dừng AI</strong> ngay khi đạt 100% hạn mức để bảo vệ tài khoản của bạn.
        </InfoBlock>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label className="text-xs font-medium opacity-70">Hạn mức (Tokens)</Label>
            <span className="text-xs bg-muted px-1.5 py-0.5 rounded font-mono opacity-70">
              {tokenLimit.toLocaleString()}
            </span>
          </div>
          <Input 
            type="number" 
            value={tokenLimit || ""} 
            onChange={(e) => onTokenLimitChange(parseInt(e.target.value) || 0)}
            className="h-9 text-sm font-mono border-dashed bg-muted/20"
            disabled={!enabled || disabled}
            placeholder="Nhập số tokens..."
          />
        </div>

        <div className="space-y-3">
          <Label className="text-xs font-medium opacity-70">Thông báo khi đạt ngưỡng:</Label>
          <div className="flex flex-wrap gap-2">
            {thresholds.map((t) => (
              <button
                key={t}
                onClick={() => {
                  if (alertThresholds.includes(t)) {
                    onAlertThresholdsChange(alertThresholds.filter(val => val !== t));
                  } else {
                    onAlertThresholdsChange([...alertThresholds, t].sort((a,b) => a-b));
                  }
                }}
                disabled={!enabled || disabled}
                className={cn(
                   "text-[10px] sm:text-xs px-3 py-1 rounded-full border transition-all font-bold",
                   alertThresholds.includes(t) 
                     ? cn(
                         "shadow-sm scale-110 z-10",
                         t === 50 && "bg-warning/5 border-warning/30 text-warning/70",
                         t === 60 && "bg-warning/20 border-warning/40 text-warning",
                         t === 70 && "bg-orange-400/10 border-orange-400/30 text-orange-500",
                         t === 80 && "bg-orange-500/20 border-orange-500/40 text-orange-600",
                         t === 90 && "bg-destructive/10 border-destructive/30 text-destructive/80",
                         t === 100 && "bg-destructive/25 border-destructive/50 text-destructive"
                       )
                     : "bg-muted/10 border-muted-foreground/10 text-muted-foreground hover:bg-muted/30 hover:border-muted-foreground/30"
                )}
              >
                {t}%
              </button>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function AIUsageMonitor({ config }: AIUsageMonitorProps) {
  const { data: usage } = useAIUsage();
  const updateUsageLimits = useUpdateAIUsageLimits();
  
  // Local state for usage limits configuration
  const [localUsageEnabled, setLocalUsageEnabled] = useState(false);
  const [localDailyLimit, setLocalDailyLimit] = useState({ enabled: false, tokenLimit: 0, alertThresholds: [] as number[] });
  const [localMonthlyLimit, setLocalMonthlyLimit] = useState({ enabled: false, tokenLimit: 0, alertThresholds: [] as number[] });

  useEffect(() => {
    if (config?.usageLimits) {
      setLocalUsageEnabled(config.usageLimits.enabled);
      setLocalDailyLimit({ ...config.usageLimits.daily });
      setLocalMonthlyLimit({ ...config.usageLimits.monthly });
    }
  }, [config]);

  const hasChanges = config?.usageLimits && (
    localUsageEnabled !== config.usageLimits.enabled ||
    JSON.stringify(localDailyLimit) !== JSON.stringify(config.usageLimits.daily) ||
    JSON.stringify(localMonthlyLimit) !== JSON.stringify(config.usageLimits.monthly)
  );

  const dailyPercentage = usage ? Math.min(100, (usage.totalInputTokens + usage.totalOutputTokens) / (config.usageLimits.daily.tokenLimit || 1) * 100) : 0;
  
  const handleSave = () => {
    updateUsageLimits.mutate({
      enabled: localUsageEnabled,
      daily: localDailyLimit,
      monthly: localMonthlyLimit
    });
  };

  const handleDiscard = () => {
    if (config?.usageLimits) {
      setLocalUsageEnabled(config.usageLimits.enabled);
      setLocalDailyLimit({ ...config.usageLimits.daily });
      setLocalMonthlyLimit({ ...config.usageLimits.monthly });
    }
  };

  return (
    <div className="space-y-6">

      {/* Configuration Header */}
      <SettingsHeader 
        title="Thiết lập hạn mức"
        description="Quản lý hạn mức sử dụng AI để kiểm soát chi phí của bạn."
        icon={Shield}
        className="px-1"
      >
        <div className="flex items-center gap-2 bg-muted/50 px-3 py-1.5 rounded-full border border-border/50">
          <span className="text-xs font-medium opacity-70">Bật giới hạn AI</span>
          <Switch 
            checked={localUsageEnabled} 
            onCheckedChange={setLocalUsageEnabled}
            className="scale-75"
          />
        </div>
      </SettingsHeader>

      
      <Alert variant="warning">
        <AlertDescription>
          Đạt hạn mức sẽ tạm dừng các tính năng AI. Bạn có thể tăng hạn mức hoặc đợi đến chu kỳ tiếp theo. Hệ thống sẽ gửi thông báo dựa trên các ngưỡng phần trăm bạn đã chọn bên dưới.
        </AlertDescription>
      </Alert>

      {/* Limit Controls Grid */}
      <div className="grid md:grid-cols-2 gap-4">
         <UsageLimitCard 
            title="Hàng ngày"
            icon={<Zap className="h-4 w-4" />}
            enabled={localDailyLimit.enabled}
            onEnabledChange={(enabled) => setLocalDailyLimit(prev => ({ ...prev, enabled }))}
            tokenLimit={localDailyLimit.tokenLimit}
            onTokenLimitChange={(tokenLimit) => setLocalDailyLimit(prev => ({ ...prev, tokenLimit }))}
            alertThresholds={localDailyLimit.alertThresholds}
            onAlertThresholdsChange={(alertThresholds) => setLocalDailyLimit(prev => ({ ...prev, alertThresholds }))}
            hint="Mức gợi ý: 30,000 - 50,000 tokens (đủ cho ~100-200 yêu cầu dịch/giải thích)."
            disabled={!localUsageEnabled}
         />

         <UsageLimitCard 
            title="Hàng tháng"
            icon={<Target className="h-4 w-4" />}
            enabled={localMonthlyLimit.enabled}
            onEnabledChange={(enabled) => setLocalMonthlyLimit(prev => ({ ...prev, enabled }))}
            tokenLimit={localMonthlyLimit.tokenLimit}
            onTokenLimitChange={(tokenLimit) => setLocalMonthlyLimit(prev => ({ ...prev, tokenLimit }))}
            alertThresholds={localMonthlyLimit.alertThresholds}
            onAlertThresholdsChange={(alertThresholds) => setLocalMonthlyLimit(prev => ({ ...prev, alertThresholds }))}
            hint="Mức gợi ý: 500,000 - 1,000,000 tokens tùy thuộc vào cường độ học tập."
            disabled={!localUsageEnabled}
         />
      </div>

      <FloatingSaveToolbar
        show={hasChanges}
        message="Hạn mức đã thay đổi"
        isSaving={updateUsageLimits.isPending}
        onSave={handleSave}
        onCancel={handleDiscard}
      />
    </div>
  );
}

