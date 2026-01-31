"use client";

import React from "react";
import { TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

const WeeklyProgress = () => {
  return (
    <Card className="border-none shadow-sm overflow-hidden bg-card/50 backdrop-blur-sm">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center gap-2 font-bold">
          <TrendingUp className="h-4 w-4 text-primary" />
          Tiến độ tuần
        </CardTitle>
        <CardDescription>Mục tiêu: 10 giờ / tuần</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6 pt-4">
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground font-medium">Phát triển từ vựng</span>
            <span className="font-bold">65%</span>
          </div>
          <Progress value={65} className="h-2 rounded-full" />
        </div>
        
        {/* Activity Chart Placeholder */}
        <div className="flex items-end justify-between h-24 gap-1 px-1">
          {[30, 45, 25, 60, 40, 75, 50].map((h, i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-2">
              <div 
                className={cn(
                  "w-full rounded-t-sm transition-all duration-300",
                  i === 6 ? "bg-primary" : "bg-primary/20 hover:bg-primary/40"
                )}
                style={{ height: `${h}%` }}
              />
              <span className="text-[10px] text-muted-foreground font-semibold">
                {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'][i]}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default WeeklyProgress;
