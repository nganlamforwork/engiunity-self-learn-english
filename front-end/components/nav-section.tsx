"use client";

import { ChevronRight, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarMenuSubButton,
} from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";

export type ProjectItem = {
  name: string;
  url?: string;
  icon?: LucideIcon;
  items?: ProjectItem[];
};

function NavItem({ item }: { item: ProjectItem }) {
  const pathname = usePathname();
  const Icon = item.icon;

  // Level 1 or Level 2 with children (Collapsible)
  if (item.items && item.items.length > 0) {
    return (
      <Collapsible
        asChild
        defaultOpen={item.items.some(sub => sub.url && (sub.url === pathname || pathname?.startsWith(sub.url)))}
        className="group/collapsible"
      >
        <SidebarMenuItem>
          <CollapsibleTrigger asChild>
            <SidebarMenuButton 
                tooltip={item.name}
                className="group-data-[state=open]/collapsible:text-primary-600 group-data-[state=open]/collapsible:bg-primary-50/50 hover:bg-primary-50/50 hover:text-primary-600 font-medium transition-all"
            >
              {Icon && <Icon />}
              <span>{item.name}</span>
              <ChevronRight className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
            </SidebarMenuButton>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <SidebarMenuSub className="border-l-2 border-primary-200">
              {item.items.map((subItem) => (
                <NavSubItem key={subItem.name} item={subItem} />
              ))}
            </SidebarMenuSub>
          </CollapsibleContent>
        </SidebarMenuItem>
      </Collapsible>
    );
  }

  // Level 1 without children (Direct Link)
  if (!item.url) return null; // Skip if no URL and no children

  return (
    <SidebarMenuItem>
      <SidebarMenuButton asChild isActive={pathname === item.url}>
        <Link href={item.url}>
          {Icon && <Icon />}
          <span>{item.name}</span>
        </Link>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

function NavSubItem({ item }: { item: ProjectItem }) {
  const pathname = usePathname();

  // Level 2 with children (Level 3)
  if (item.items && item.items.length > 0) {
    return (
      <SidebarMenuSubItem>
        <Collapsible
             asChild 
             defaultOpen={item.items.some(sub => sub.url && (sub.url === pathname || pathname?.startsWith(sub.url)))}
             className="group/sub-collapsible"
        >
            <div> {/* Wrapper needed because SidebarMenuSubItem expects a child */}
                <CollapsibleTrigger asChild>
                <SidebarMenuSubButton 
                    className="justify-between cursor-pointer group-data-[state=open]/sub-collapsible:text-primary-600 hover:text-primary-600 font-medium transition-all"
                >
                    <span>{item.name}</span>
                    <ChevronRight className="h-4 w-4 transition-transform duration-200 group-data-[state=open]/sub-collapsible:rotate-90" />
                </SidebarMenuSubButton>
                </CollapsibleTrigger>
                <CollapsibleContent>
                    <SidebarMenuSub className="mr-0 px-0 pl-3 border-l-2 border-primary-200/50"> 
                        {/* Nested sub-menu styling */}
                        {item.items.map((subSubItem) => {
                            if (!subSubItem.url) return null;
                            const isActive = pathname === subSubItem.url;
                            return (
                                <SidebarMenuSubItem key={subSubItem.name}>
                                    <SidebarMenuSubButton 
                                        asChild 
                                        isActive={isActive}
                                        className={cn(
                                            "h-9 relative transition-colors",
                                            isActive 
                                                ? "text-primary-700 font-medium bg-primary-50" 
                                                : "text-muted-foreground hover:text-primary-600 hover:bg-primary-50/50"
                                        )}
                                    >
                                        <Link href={subSubItem.url}>
                                            <div className={cn(
                                                "absolute -left-[13px] top-1/2 -translate-y-1/2 h-1.5 w-1.5 rounded-full transition-colors",
                                                isActive ? "bg-primary-600" : "bg-primary-200"
                                            )} />
                                            <span>{subSubItem.name}</span>
                                        </Link>
                                    </SidebarMenuSubButton>
                                </SidebarMenuSubItem>
                            );
                        })}
                    </SidebarMenuSub>
                </CollapsibleContent>
            </div>
        </Collapsible>
      </SidebarMenuSubItem>
    );
  }

  // Regular Level 2 Item
  if (!item.url) return null;

  return (
    <SidebarMenuSubItem>
      <SidebarMenuSubButton asChild isActive={pathname === item.url}>
        <Link href={item.url}>
          <span>{item.name}</span>
        </Link>
      </SidebarMenuSubButton>
    </SidebarMenuSubItem>
  );
}

export function NavSection({
  projects,
  label = "Kỹ năng",
}: {
  projects: ProjectItem[];
  label?: string;
}) {
  return (
    <SidebarGroup>
      <SidebarGroupLabel>{label}</SidebarGroupLabel>
      <SidebarMenu>
        {projects.map((item) => (
          <NavItem key={item.name} item={item} />
        ))}
      </SidebarMenu>
    </SidebarGroup>
  );
}
