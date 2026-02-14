"use client";

import { SpeakingHero } from "@/components/pages/learning/speaking/overview/SpeakingHero";
import { SpeakingIntroduction } from "@/components/pages/learning/speaking/overview/SpeakingIntroduction";
import { SpeakingModes } from "@/components/pages/learning/speaking/overview/SpeakingModes";
import { Separator } from "@/components/ui/separator";

export default function SpeakingPage() {
  return (
    <div className="flex flex-col gap-10 w-full animate-in fade-in duration-700 relative min-h-screen pb-20 focus:outline-none">
      <div className="space-y-16">
        <SpeakingHero />
        
        <section className="container-mx-auto">
          <SpeakingIntroduction />
        </section>

        <Separator className="opacity-50" />

        <section className="container-mx-auto">
          <SpeakingModes />
        </section>
      </div>
    </div>
  );
}
