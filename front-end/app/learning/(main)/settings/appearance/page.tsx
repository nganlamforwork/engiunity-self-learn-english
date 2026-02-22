import { Separator } from "@/components/ui/separator";

export default function AppearanceSettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium">Giao diện</h3>
        <p className="text-sm text-muted-foreground">
          Tùy chỉnh giao diện của ứng dụng. Thay đổi giữa chế độ sáng và tối.
        </p>
      </div>
      <Separator />
      <div className="flex flex-col gap-4">
        <p className="text-sm">Vui lòng sử dụng nút chuyển đổi giao diện ở thanh tiêu đề (Header) để thay đổi nhanh.</p>
      </div>
    </div>
  );
}
