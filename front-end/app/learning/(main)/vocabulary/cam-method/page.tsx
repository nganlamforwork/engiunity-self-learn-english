"use client";

import { CAMHero } from "@/components/pages/learning/vocabulary/cam-method/CAMHero";
import { CAMIntroduction } from "@/components/pages/learning/vocabulary/cam-method/CAMIntroduction";
import { CAMPhases } from "@/components/pages/learning/vocabulary/cam-method/CAMPhases";
import { CAMQuickActions } from "@/components/pages/learning/vocabulary/cam-method/CAMQuickActions";

export default function CAMOverviewPage() {
  return (
    <div className="flex flex-col gap-6 w-full animate-in fade-in duration-700 relative min-h-screen pb-20 focus:outline-none">
      <CAMHero />
      <CAMQuickActions />
      <CAMIntroduction />
      <CAMPhases />
    </div>
  );
}
