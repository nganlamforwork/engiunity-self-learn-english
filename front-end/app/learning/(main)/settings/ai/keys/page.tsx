"use client";

import { AIConfigForm } from "@/components/settings/ai-config-form";
import { SettingsHeader } from "@/components/settings/settings-header";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { LoadingBlock } from "@/components/ui/loading-block";
import { useAIConfig } from "@/hooks/features/use-ai-config";
import { Key } from "lucide-react";

export default function AIKeysPage() {
  const { data: config, isLoading, isError } = useAIConfig();

  if (isLoading) {
    return <LoadingBlock title="Đang tải cấu hình AI..." />;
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
