"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { MapPinOff, ArrowLeft, Home } from "lucide-react";

import { usePathname } from "next/navigation";

export default function NotFound() {
  const pathname = usePathname();
  
  return (
    <div className="flex h-screen w-full flex-col items-center justify-center bg-background px-4 text-center">
      <div className="relative mb-8">
        <div className="flex h-32 w-32 items-center justify-center rounded-full bg-muted animate-pulse">
           <MapPinOff className="h-16 w-16 text-muted-foreground" />
        </div>
        <div className="absolute -bottom-2 -right-2 rounded-full bg-background p-2 shadow-lg">
          <span className="text-4xl">🤔</span>
        </div>
      </div>

      <h1 className="mb-2 text-6xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary/50">
        404
      </h1>
      
      <h2 className="mb-4 text-2xl font-bold tracking-tight">
        Không tìm thấy trang
      </h2>
      
      <p className="mb-8 max-w-[500px] text-muted-foreground">
        Chúng tôi đã tìm kiếm khắp nơi nhưng không thấy trang bạn cần. 
        Trang này có thể đã bị di chuyển, xóa hoặc không tồn tại.
      </p>

      <div className="flex flex-col sm:flex-row gap-3">
        <Button asChild variant="outline" size="lg" className="gap-2">
          <Link href="javascript:history.back()">
            <ArrowLeft className="h-4 w-4" />
            Quay lại
          </Link>
        </Button>
        <Button asChild size="lg" className="gap-2 shadow-lg shadow-primary/20">
          <Link href="/">
            <Home className="h-4 w-4" />
            Về trang chủ
          </Link>
        </Button>
      </div>
      
      <div className="mt-16 text-sm text-muted-foreground/40 font-mono">
        Đường dẫn: {pathname}
      </div>
    </div>
  );
}
