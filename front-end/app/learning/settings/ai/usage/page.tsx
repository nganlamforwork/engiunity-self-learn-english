"use client";

import { AIUsageMonitor } from "@/components/settings/ai-usage-monitor";
import { useAIConfig } from "@/hooks/features/use-ai-config";
import { Loader2, BarChart3 } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { SettingsHeader } from "@/components/settings/settings-header";

export default function AIUsagePage() {
  const { data: config, isLoading, isError } = useAIConfig();

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-muted-foreground animate-pulse">Đang tải dữ liệu sử dụng...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
      <SettingsHeader 
        title="Hạn mức & Sử dụng"
        description="Theo dõi mức độ sử dụng AI và thiết lập hạn mức chi phí."
        icon={BarChart3}
        showSeparator
      />

      {isError && (
        <Alert variant="destructive">
          <AlertTitle>Lỗi</AlertTitle>
          <AlertDescription>
            Không thể tải thông tin sử dụng AI. Vui lòng thử lại sau.
          </AlertDescription>
        </Alert>
      )}

      {config ? (
        <AIUsageMonitor config={config} />
      ) : (
        <Alert>
          <AlertTitle>Thông báo</AlertTitle>
          <AlertDescription>
            Vui lòng cấu hình ít nhất một API Key để theo dõi sử dụng.
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}
