import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export default function SettingsNotFound() {
  return (
    <div className="fixed inset-0 z-[100] flex min-h-screen items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-6 px-4 text-center">
        <p className="text-muted-foreground">Không tìm thấy trang cài đặt.</p>
        <Button asChild variant="outline" size="lg" className="gap-2">
          <Link href="/learning/settings">
            <ArrowLeft className="h-4 w-4" />
            Về Cài đặt
          </Link>
        </Button>
      </div>
    </div>
  );
}
