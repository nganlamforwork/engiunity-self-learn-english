"use client";

import { WritingHero } from "@/components/pages/learning/writing/overview/WritingHero";
import { WritingModes } from "@/components/pages/learning/writing/overview/WritingModes";

export default function WritingOverviewPage() {
  return (
    <div className="flex flex-col gap-6 w-full animate-in fade-in duration-700 relative min-h-screen pb-20 focus:outline-none">
      <WritingHero />
      <WritingModes />
    </div>
  );
}
