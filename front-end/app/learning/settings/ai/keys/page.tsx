"use client";

import { AIConfigForm } from "@/components/settings/ai-config-form";
import { useAIConfig } from "@/hooks/features/use-ai-config";
import { Loader2, Key } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { SettingsHeader } from "@/components/settings/settings-header";

export default function AIKeysPage() {
  const { data: config, isLoading, isError } = useAIConfig();

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-muted-foreground animate-pulse">Đang tải cấu hình AI...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
      <SettingsHeader 
        title="Quản lý API Keys"
        description="Thiết lập và quản lý các API Key Gemini của bạn."
        icon={Key}
        showSeparator
      />

      {isError && (
        <Alert variant="destructive">
          <AlertTitle>Lỗi</AlertTitle>
          <AlertDescription>
            Không thể tải cấu hình AI. Vui lòng thử lại sau.
          </AlertDescription>
        </Alert>
      )}

      <AIConfigForm config={config} />
    </div>
  );
}
