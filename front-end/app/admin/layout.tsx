"use client";

import { AdminSidebar } from "@/components/admin-sidebar";
import { AdminRoute } from "@/components/auth-protection";
import Header from "@/components/pages/learning/Header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import React from "react";

const AdminLayout = ({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) => {
  return (
    <AdminRoute>
      <SidebarProvider>
        <AdminSidebar />
        <SidebarInset>
          <header>
            <Header />
          </header>
          <div className="w-full max-w-[1920px] mx-auto py-4 px-4">{children}</div>
        </SidebarInset>
      </SidebarProvider>
    </AdminRoute>
  );
};

export default AdminLayout;
