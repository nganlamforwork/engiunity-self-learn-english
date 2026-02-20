"use client";

import { AppSidebar } from "@/components/app-bar";
import { UserRoute } from "@/components/auth-protection";
import Header from "@/components/pages/learning/Header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import React from "react";

const LearningLayout = ({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) => {
  return (
    <UserRoute>
      <SidebarProvider>
        <AppSidebar />
        <SidebarInset>
          <header>
            <Header />
          </header>
          <div className="w-full max-w-[1440px] mx-auto py-4 px-4">{children}</div>
        </SidebarInset>
      </SidebarProvider>
    </UserRoute>
  );
};

export default LearningLayout;
