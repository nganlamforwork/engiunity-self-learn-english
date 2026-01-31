"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { getPaletteStyles, PaletteColorType } from "@/lib/palette-colors";

const RecentActivity = () => {
  const activities = [
    { type: 'Speaking', time: '2 giờ trước', score: '7.0', palette: 'pink' as PaletteColorType },
    { type: 'Vocabulary', time: '5 giờ trước', score: '85%', palette: 'blue' as PaletteColorType },
    { type: 'Writing', time: '1 ngày trước', score: '6.5', palette: 'orange' as PaletteColorType },
  ];

  return (
    <Card className="border-none shadow-sm bg-card/50 backdrop-blur-sm">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-bold">Hoạt động gần đây</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="flex flex-col">
          {activities.map((act, i) => {
            const styles = getPaletteStyles(act.palette);
            return (
              <div
                key={i}
                className="flex items-center justify-between p-4 border-b border-muted/50 last:border-0 hover:bg-muted/50 transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-3">
                  <div className={cn("w-2 h-2 rounded-full", styles.bg)} />
                  <div className="flex flex-col">
                    <span className="text-sm font-semibold group-hover:text-primary transition-colors">
                      {act.type} Practice
                    </span>
                    <span className="text-[10px] text-muted-foreground uppercase">{act.time}</span>
                  </div>
                </div>
                <Badge className={cn("font-bold text-xs", styles.bg, styles.text)}>
                  {act.score}
                </Badge>
              </div>
            );
          })}
        </div>
        <div className="p-3">
          <Button
            variant="outline"
            className="w-full text-xs h-8 border-dashed border-2 hover:border-solid"
          >
            Xem lịch sử đầy đủ
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default RecentActivity;
