import { Separator } from "@/components/ui/separator";

export default function NotificationsSettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium">Thông báo</h3>
        <p className="text-sm text-muted-foreground">
          Cấu hình cách bạn nhận thông báo từ hệ thống.
        </p>
      </div>
      <Separator />
      <div className="flex flex-col gap-4 italic text-muted-foreground">
        <p>Tính năng tùy chỉnh thông báo đang được phát triển.</p>
      </div>
    </div>
  );
}
