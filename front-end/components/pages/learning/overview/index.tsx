"use client";

import React, { useEffect, useState } from "react";
import WelcomeHeader from "./WelcomeHeader";
import StatsGrid from "./StatsGrid";
import LearningFeatures from "./LearningFeatures";
import WeeklyProgress from "./WeeklyProgress";
import RecentActivity from "./RecentActivity";

const Overview = () => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div className="flex flex-col gap-6 w-full animate-in fade-in duration-700">
      {/* Welcome Header */}
      <WelcomeHeader />

      {/* Analytics Grid */}
      <StatsGrid />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Features Grid */}
        <div className="lg:col-span-2">
          <LearningFeatures />
        </div>

        {/* Right Sidebar: Weekly Activity & Recent */}
        <div className="flex flex-col gap-6">
          <WeeklyProgress />
          <RecentActivity />
        </div>
      </div>
    </div>
  );
};

export default Overview;
