"use client";

import { AlertCircle, CheckCircle2, Info } from "lucide-react";
import React from "react";

/**
 * Counts words in a string.
 */
export function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(word => word.length > 0).length;
}

/**
 * Returns the status of word count compared to target.
 */
export function getWordCountStatus(count: number, target: number) {
  const percentage = (count / target) * 100;

  if (percentage < 70) {
    return {
      color: "text-destructive border-destructive bg-destructive/10",
      label: "Quá thiếu từ",
      icon: React.createElement(AlertCircle, { size: 18 })
    };
  }
  if (percentage < 90) {
    return {
      color: "text-warning border-warning bg-warning/10",
      label: "Thiếu từ",
      icon: React.createElement(AlertCircle, { size: 18 })
    };
  }
  if (percentage < 100) {
    return {
      color: "text-info border-info bg-info/10",
      label: "Sắp đủ",
      icon: React.createElement(Info, { size: 18 })
    };
  }
  if (percentage < 130) {
    return {
      color: "text-success border-success bg-success/10",
      label: "Đạt yêu cầu",
      icon: React.createElement(CheckCircle2, { size: 18 })
    };
  }
  return {
    color: "text-warning border-warning bg-warning/10",
    label: "Hơi nhiều từ",
    icon: React.createElement(Info, { size: 18 })
  };
}
