"use client";

import * as React from "react";
import { Home, Settings, History, Clock, Brain, ChevronRight } from "lucide-react";

import { SidebarBrand } from "@/components/sidebar-brand";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarRail,
} from "@/components/ui/sidebar";
import { NavSection } from "./nav-section";
import { learningSidebarSkills } from "@/utils/routes";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./ui/collapsible";

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname();

  const settingsItems = [
    { name: "Tài khoản", url: "/learning/settings/account" },
    { name: "Cấu hình AI", url: "/learning/settings/ai" },
  ];

  const historySidebarItems = [
    {
      name: "Lịch sử chung",
      url: "/learning/history",
      icon: History,
    },
    {
      name: "Sử dụng AI",
      url: "/learning/history/ai",
      icon: Brain,
    },
  ];

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader className="p-0">
        <SidebarBrand />
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                asChild
                isActive={pathname === "/learning/overview"}
              >
                <Link href="/learning/overview">
                  <Home />
                  <span>Overview</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
        <NavSection projects={learningSidebarSkills} label="Kỹ năng" />
        <NavSection projects={historySidebarItems} label="Lịch sử" />
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <Collapsible asChild defaultOpen={pathname?.startsWith("/learning/settings")}>
            <SidebarMenuItem>
              <CollapsibleTrigger asChild>
                <SidebarMenuButton tooltip="Cài đặt">
                  <Settings />
                  <span>Cài đặt</span>
                  <ChevronRight className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                </SidebarMenuButton>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <SidebarMenuSub>
                  {settingsItems.map((item) => (
                    <SidebarMenuSubItem key={item.name}>
                      <SidebarMenuSubButton asChild isActive={pathname === item.url}>
                        <Link href={item.url}>
                          <span>{item.name}</span>
                        </Link>
                      </SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                  ))}
                </SidebarMenuSub>
              </CollapsibleContent>
            </SidebarMenuItem>
          </Collapsible>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
