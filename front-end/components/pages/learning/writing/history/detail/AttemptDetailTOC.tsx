"use client";

import { Button } from "@/components/ui/button";
import { BookOpen, Check, LayoutDashboard, ListTree, PanelRightClose, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";

interface TOCItem {
  id: string;
  label: string;
  icon: React.ElementType;
}

interface AttemptDetailTOCProps {
  hasSamples: boolean;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

export function AttemptDetailTOC({ hasSamples, isCollapsed, onToggleCollapse }: AttemptDetailTOCProps) {
  const [activeId, setActiveId] = useState<string>("general");

  const items: TOCItem[] = [
    { id: "general", label: "Thông tin tổng quan", icon: LayoutDashboard },
    { id: "prompt", label: "Xem lại đề bài", icon: BookOpen },
    { id: "feedback", label: "Chi tiết chấm chữa bài viết", icon: Check },
  ];

  if (hasSamples) {
    items.push({ id: "samples", label: "Câu trả lời mẫu từ AI", icon: Sparkles });
  }

  useEffect(() => {
    if (isCollapsed) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      { rootMargin: "-10% 0px -80% 0px" }
    );

    items.forEach((item) => {
      const element = document.getElementById(item.id);
      if (element) observer.observe(element);
    });

    return () => observer.disconnect();
  }, [items, isCollapsed]);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      const offset = 100; // Account for sticky header
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth",
      });
    }
  };

  if (isCollapsed) return null;

  return (
    <div className="hidden lg:block w-full group/toc">
      <div className="bg-card border rounded-2xl p-4 shadow-sm space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-primary pl-4">
            <ListTree size={18} />
            <h4 className="font-bold text-lg">Mục lục</h4>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggleCollapse}
            title="Thu nhỏ mục lục"
          >
            <PanelRightClose size={18} />
          </Button>
        </div>

        <nav className="space-y-2">
          {items.map((item) => {
            const Icon = item.icon;
            const isActive = activeId === item.id;

            return (
              <Button
                key={item.id}
                onClick={() => scrollToSection(item.id)}
                variant={isActive ? "default" : "ghost"}
                startIcon={<Icon size={16} />}
                className="w-full justify-start"
              >
                {item.label}
              </Button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
