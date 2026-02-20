import { ProfileForm } from "@/components/profile-form";
import { Separator } from "@/components/ui/separator";

export default function AccountSettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium">Hồ sơ</h3>
        <p className="text-sm text-muted-foreground">
          Đây là cách người khác sẽ nhìn thấy bạn trên trang web.
        </p>
      </div>
      <Separator />
      <ProfileForm />
    </div>
  );
}
