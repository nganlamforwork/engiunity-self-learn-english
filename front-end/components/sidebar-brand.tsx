"use client";

import Link from "next/link";
import Image from "next/image";
import { SidebarTrigger, useSidebar } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";

export function SidebarBrand() {
  const { state } = useSidebar();
  const isCollapsed = state === "collapsed";

  return (
    <div className={cn(
      "flex items-center w-full px-2 py-3 transition-all duration-200",
      isCollapsed ? "justify-center" : "justify-between"
    )}>
      {!isCollapsed && (
        <Link href="/learning/overview" className="flex items-center gap-3 animate-in fade-in duration-300">
          <div className="flex aspect-square size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Image
              src="/placeholder-logo.webp"
              alt="Engiunity"
              width={32}
              height={32}
              className="rounded-md object-contain"
            />
          </div>
          <span className="truncate font-semibold text-lg">Engiunity</span>
        </Link>
      )}
      <SidebarTrigger className={cn("transition-all", isCollapsed ? "" : "-ml-1")} />
    </div>
  );
}
