"use client";

import { PageHeader } from "@/components/ui/page-header";
import { Pencil } from "lucide-react";

export default function WritingPracticeTestPage() {
  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Làm bài tập"
        description="Danh sách các bài tập writing dành cho bạn."
        icon={Pencil}
        showBack={false}
      />
      
      {/* Page content will be added later */}
    </div>
  );
}
