import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function SettingsPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Cài đặt</CardTitle>
        <CardDescription>
          Chọn một mục từ thanh bên để quản lý tài khoản và cài đặt của bạn.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground">
          Các mục cài đặt sẽ được cập nhật sau.
        </p>
      </CardContent>
    </Card>
  );
}
