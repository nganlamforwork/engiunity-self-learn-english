"use client";

import { SessionList } from "@/components/pages/learning/vocab/SessionList";
import { PageHeader } from "@/components/ui/page-header";
import { BookOpen } from "lucide-react";

export default function SessionsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="CAM Method Sessions"
        description="Danh sách các phiên học dành cho bạn."
        backHref="/learning/vocabulary/cam-method"
        icon={BookOpen}
      />
      <SessionList />
    </div>
  );
}
