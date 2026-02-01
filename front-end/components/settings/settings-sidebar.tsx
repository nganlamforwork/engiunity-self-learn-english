"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, User, Sparkles, Layout, BellRing, Key, BarChart3 } from "lucide-react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarMenuSubButton,
} from "@/components/ui/sidebar";

const accountNavItems = [
  {
    title: "Tài khoản",
    href: "/learning/settings/account",
    icon: User,
  },
  {
    title: "Giao diện",
    href: "/learning/settings/appearance",
    icon: Layout,
  },
  {
    title: "Thông báo",
    href: "/learning/settings/notifications",
    icon: BellRing,
  },
];

const aiNavItems = [
  {
    title: "API Keys",
    href: "/learning/settings/ai/keys",
    icon: Key,
  },
  {
    title: "Hạn mức & Sử dụng",
    href: "/learning/settings/ai/usage",
    icon: BarChart3,
  },
];

export function SettingsSidebar() {
  const pathname = usePathname();

  return (
    <aside className="-mx-2 lg:w-64">
      <SidebarMenu>
        {/* Account Settings Group */}
        <Collapsible 
          defaultOpen={true} 
          className="group/collapsible"
        >
          <SidebarMenuItem>
            <CollapsibleTrigger asChild>
              <SidebarMenuButton className="py-5 font-semibold">
                <User className="h-4 w-4 text-primary" />
                <span className="text-sm">Cài đặt tài khoản</span>
                <ChevronRight className="ml-auto h-4 w-4 transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
              </SidebarMenuButton>
            </CollapsibleTrigger>
            <CollapsibleContent className="animate-in fade-in slide-in-from-top-1 duration-200">
              <SidebarMenuSub className="ml-4 border-l-2">
                {accountNavItems.map((item) => (
                  <SidebarMenuSubItem key={item.href}>
                    <SidebarMenuSubButton
                      asChild
                      isActive={pathname === item.href}
                    >
                      <Link href={item.href} className="flex items-center">
                        <item.icon className="mr-2 h-4 w-4 opacity-70" />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuSubButton>
                  </SidebarMenuSubItem>
                ))}
              </SidebarMenuSub>
            </CollapsibleContent>
          </SidebarMenuItem>
        </Collapsible>

        {/* AI Settings Group */}
        <Collapsible 
          defaultOpen={true} 
          className="group/collapsible mt-2"
        >
          <SidebarMenuItem>
            <CollapsibleTrigger asChild>
              <SidebarMenuButton className="py-5 font-semibold">
                <Sparkles className="h-4 w-4 text-primary" />
                <span className="text-sm">Cài đặt AI</span>
                <ChevronRight className="ml-auto h-4 w-4 transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
              </SidebarMenuButton>
            </CollapsibleTrigger>
            <CollapsibleContent className="animate-in fade-in slide-in-from-top-1 duration-200">
              <SidebarMenuSub className="ml-4 border-l-2">
                {aiNavItems.map((item) => (
                  <SidebarMenuSubItem key={item.href}>
                    <SidebarMenuSubButton
                      asChild
                      isActive={pathname === item.href || (item.href === "/learning/settings/ai/keys" && pathname === "/learning/settings/ai")}
                    >
                      <Link href={item.href} className="flex items-center">
                        <item.icon className="mr-2 h-4 w-4 opacity-70" />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuSubButton>
                  </SidebarMenuSubItem>
                ))}
              </SidebarMenuSub>
            </CollapsibleContent>
          </SidebarMenuItem>
        </Collapsible>
      </SidebarMenu>
    </aside>
  );
}
