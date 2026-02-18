"use client";

import { Button } from "@/components/ui/button";
import { ArrowLeft, Construction, Home, Rocket } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface ComingSoonProps {
  title?: string;
  description?: string;
  showHomeButton?: boolean;
  backLink?: string;
  icon?: "rocket" | "construction";
}

export function ComingSoon({ 
  title = "Sắp ra mắt!", 
  description = "Tính năng này đang được phát triển và sẽ sớm có mặt. Hãy quay lại sau nhé!",
  showHomeButton = true,
  backLink,
  icon = "rocket"
}: ComingSoonProps) {
  const router = useRouter();

  const handleBack = () => {
    if (backLink) {
      router.push(backLink);
    } else {
      router.back();
    }
  };

  return (
    <div className="flex h-full min-h-[60vh] w-full flex-col items-center justify-center px-4 text-center animate-in fade-in zoom-in duration-500">
      <div className="relative mb-6">
        <div className="flex h-24 w-24 items-center justify-center rounded-full bg-primary-subtle">
           {icon === "rocket" ? (
             <Rocket className="h-12 w-12 text-primary animate-pulse" />
           ) : (
             <Construction className="h-12 w-12 text-primary animate-pulse" />
           )}
        </div>
        <div className="absolute -bottom-1 -right-1 rounded-full bg-background p-1.5 shadow-md">
          <span className="text-xl">🚧</span>
        </div>
      </div>
      
      <h1 className="mb-3 text-3xl font-bold tracking-tight lg:text-4xl bg-gradient-to-br from-foreground to-muted-foreground bg-clip-text text-transparent">
        {title}
      </h1>
      
      <p className="mb-8 max-w-[500px] text-muted-foreground">
        {description}
      </p>

      <div className="flex flex-col sm:flex-row gap-4">
        <Button onClick={handleBack} variant="outline" className="gap-2">
          <ArrowLeft className="h-4 w-4" />
          Quay lại
        </Button>
        
        {showHomeButton && (
          <Button asChild className="gap-2 shadow-lg shadow-primary/20">
            <Link href="/">
              <Home className="h-4 w-4" />
              Về trang chủ
            </Link>
          </Button>
        )}
      </div>
    </div>
  );
}
