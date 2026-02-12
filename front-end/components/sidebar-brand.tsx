"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { SidebarTrigger, useSidebar } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";

export function SidebarBrand() {
  const { state } = useSidebar();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isCollapsed = state === "collapsed";

  if (!mounted) {
    return (
      <div className="flex items-center w-full px-2 py-3 justify-between">
        <div className="flex items-center gap-3">
          <div className="flex aspect-square size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground" />
          <span className="truncate font-semibold text-lg">Engiunity</span>
        </div>
        <SidebarTrigger className="-ml-1" />
      </div>
    );
  }

  return (
    <div className={cn(
      "flex items-center w-full px-2 py-3 transition-all duration-200",
      isCollapsed ? "justify-center" : "justify-between"
    )}>
      {!isCollapsed && (
        <Link href="/learning/overview" className="flex items-center gap-3 animate-in fade-in duration-300 group">
          <div className="flex aspect-square size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground group-hover:scale-105 transition-transform">
            <span className="font-bold text-lg">E</span>
          </div>
          <div className="grid flex-1 text-left text-sm leading-tight">
             <span className="truncate font-bold text-primary dark:text-foreground">Engiunity</span>
             <span className="truncate text-xs text-muted-foreground font-medium">Self-learning Platform</span>
          </div>
        </Link>
      )}
      <SidebarTrigger className={cn("transition-all", isCollapsed ? "" : "-ml-1")} />
    </div>
  );
}
