"use client";

import { redirect } from "next/navigation";
import { useEffect } from "react";

export default function AISettingsPage() {
  useEffect(() => {
    redirect("/learning/settings/ai/keys");
  }, []);

  return null;
}
