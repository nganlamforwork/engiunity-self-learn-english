import { Metadata } from "next";
import { SidebarNav } from "@/components/common/SidebarNav";
import { Separator } from "@/components/ui/separator";

export const metadata: Metadata = {
  title: "Cài đặt",
};

const sidebarNavItems = [
  {
    title: "Tài khoản",
    href: "/learning/settings/account",
  },
  {
    title: "Giao diện",
    href: "/learning/settings/appearance",
  },
  {
    title: "Thông báo",
    href: "/learning/settings/notifications",
  },
];

interface SettingsLayoutProps {
  children: React.ReactNode;
}

export default function SettingsLayout({ children }: SettingsLayoutProps) {
  return (
    <div className="space-y-6 py-4">
      <div className="space-y-0.5">
        <h2 className="text-2xl font-bold tracking-tight">Cài đặt</h2>
        <p className="text-muted-foreground">
          Quản lý tài khoản và cài đặt ứng dụng học tiếng Anh.
        </p>
      </div>
      <Separator />
      <div className="flex flex-col space-y-8 lg:flex-row lg:space-x-12 lg:space-y-0">
        <aside className="-mx-4 lg:w-48">
          <SidebarNav items={sidebarNavItems} />
        </aside>
        <div className="flex-1 lg:max-w-2xl">{children}</div>
      </div>
    </div>
  );
}
