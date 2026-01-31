"use client";

import React from "react";
import { AdminSidebar } from "@/components/admin-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import Header from "@/components/pages/learning/Header";
import { AdminRoute } from "@/components/auth-protection";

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
          <div className="w-full max-w-7xl mx-auto py-6 px-6">{children}</div>
        </SidebarInset>
      </SidebarProvider>
    </AdminRoute>
  );
};

export default AdminLayout;
