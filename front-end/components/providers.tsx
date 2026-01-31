"use client";

import { ThemeProvider } from "@/context/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { useAuthStore } from "@/store/auth-store";
import { useEffect, useState } from "react";
import QueryProvider from "./providers/query-provider";

export function Providers({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <QueryProvider>
      <ThemeProvider
        attribute="class"
        defaultTheme="system"
        enableSystem
        disableTransitionOnChange
      >
        {mounted ? children : <div style={{ visibility: 'hidden' }}>{children}</div>}
        <Toaster position="bottom-right" richColors />
      </ThemeProvider>
    </QueryProvider>
  );
}
