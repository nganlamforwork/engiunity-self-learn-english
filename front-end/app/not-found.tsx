import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="fixed inset-0 z-[100] flex min-h-screen items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-6 px-4 text-center">
        <p className="text-muted-foreground">Trang không tồn tại.</p>
        <Button asChild variant="outline" size="lg" className="gap-2">
          <Link href="/">
            <ArrowLeft className="h-4 w-4" />
            Về trang chủ
          </Link>
        </Button>
      </div>
    </div>
  );
}
