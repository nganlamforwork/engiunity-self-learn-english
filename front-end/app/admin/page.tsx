"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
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

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <stat.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground">{stat.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Tổng quan hoạt động</CardTitle>
          </CardHeader>
          <CardContent className="pl-2">
            <div className="h-[200px] flex items-center justify-center text-muted-foreground bg-slate-50 rounded-md border-dashed border-2">
              Biểu đồ hoạt động hệ thống
            </div>
          </CardContent>
        </Card>
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Người dùng mới gần đây</CardTitle>
            <CardDescription>
              Có 5 người dùng mới đăng ký hôm nay.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="flex items-center gap-4">
                  <div className="h-9 w-9 rounded-full bg-slate-200" />
                  <div className="flex flex-col">
                    <span className="text-sm font-medium">User {i}</span>
                    <span className="text-xs text-muted-foreground">user{i}@example.com</span>
                  </div>
                  <div className="ml-auto text-xs text-muted-foreground">
                    2 giờ trước
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
