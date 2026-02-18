"use client";

import { Users, BookOpen, BrainCircuit, Activity } from "lucide-react";

export default function AdminDashboard() {
  const stats = [
    {
      title: "Tổng người dùng",
      value: "1,234",
      icon: Users,
      description: "+12% so với tháng trước",
    },
    {
      title: "Bài học hoàn thành",
      value: "5,678",
      icon: BookOpen,
      description: "+5% so với tháng trước",
    },
    {
      title: "AI Exercises",
      value: "890",
      icon: BrainCircuit,
      description: "+23% so với tháng trước",
    },
    {
      title: "Đang hoạt động",
      value: "45",
      icon: Activity,
      description: "Người dùng trong 30 phút qua",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Admin Dashboard</h2>
        <p className="text-muted-foreground">
          Chào mừng trở lại, quản trị viên. Dưới đây là khái quát về hệ thống Engiunity.
        </p>
      </div>
    </div>
  );
}
