import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export default function AdminSettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Cài đặt hệ thống</h2>
        <p className="text-muted-foreground">
          Quản lý các cấu hình chung của nền tảng Engiunity.
        </p>
      </div>

      <div className="grid gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Cấu hình chung</CardTitle>
            <CardDescription>Cài đặt tên website, logo và thông tin liên hệ.</CardDescription>
          </CardHeader>
          <CardContent className="italic text-muted-foreground">
            Sẽ được cập nhật trong các phiên bản sau.
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
