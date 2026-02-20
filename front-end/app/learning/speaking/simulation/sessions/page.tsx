"use client";

import { SimulationSessionList } from "@/components/pages/learning/speaking/SimulationSessionList";
import { PageHeader } from "@/components/ui/page-header";
import { PlayCircle } from "lucide-react";

export default function SimulationSessionsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Speaking Simulation Sessions"
        description="Danh sách các phiên luyện tập IELTS Speaking"
        backHref="/learning/speaking"
        icon={PlayCircle}
      />
      <SimulationSessionList />
    </div>
  );
}
