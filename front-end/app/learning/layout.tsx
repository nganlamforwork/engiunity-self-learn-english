"use client";

import { UserRoute } from "@/components/auth-protection";
import React from "react";

const RootLearningLayout = ({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) => {
  return (
    <UserRoute>
      {children}
    </UserRoute>
  );
};

export default RootLearningLayout;
