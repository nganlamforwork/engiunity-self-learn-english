"use client";

import { SpeakingHero } from "@/components/pages/learning/speaking/overview/SpeakingHero";
import { SpeakingModes } from "@/components/pages/learning/speaking/overview/SpeakingModes";

export default function SpeakingPage() {
  return (
    <div className="flex flex-col gap-10 w-full animate-in fade-in duration-700 relative min-h-screen pb-20 focus:outline-none">
      <div className="space-y-16">
        <SpeakingHero />

        <section className="container-mx-auto">
          <SpeakingModes />
        </section>
      </div>
    </div>
  );
}
