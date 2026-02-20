"use client";

import { WritingTaskList } from "@/components/pages/learning/writing/WritingTaskList";
import { PageHeader } from "@/components/ui/page-header";
import { Pencil } from "lucide-react";

export default function WritingPracticeTestPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Làm bài tập Writing"
        description="Danh sách các bài tập writing dành cho bạn luyện tập."
        icon={Pencil}
        backHref="/learning/writing"
      />
      
      <WritingTaskList />
    </div>
  );
}
