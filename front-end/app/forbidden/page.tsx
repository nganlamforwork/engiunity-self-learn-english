"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ShieldAlert, ArrowLeft } from "lucide-react";

export default function ForbiddenPage() {
  return (
    <div className="flex h-screen w-full flex-col items-center justify-center bg-background px-4 text-center">
      <div className="mb-8 flex h-32 w-32 items-center justify-center rounded-full bg-destructive/10">
        <ShieldAlert className="h-16 w-16 text-destructive" />
      </div>
      
      <h1 className="mb-2 text-4xl font-bold tracking-tight lg:text-5xl">
        403 - Không có quyền truy cập
      </h1>
      
      <p className="mb-8 max-w-[500px] text-lg text-muted-foreground">
        Rất tiếc! Bạn không có quyền truy cập vào khu vực này. <br/>
        Trang này bị giới hạn quyền truy cập.
      </p>

      <div className="flex gap-4">
        <Button asChild variant="outline" className="gap-2">
          <Link href="/">
            <ArrowLeft className="h-4 w-4" />
            Quay lại
          </Link>
        </Button>
        <Button asChild>
          <Link href="/log-in">
            Đổi tài khoản
          </Link>
        </Button>
      </div>

      <div className="mt-12 text-sm text-muted-foreground/60">
        Mã lỗi: FORBIDDEN_ACCESS
      </div>
    </div>
  );
}
