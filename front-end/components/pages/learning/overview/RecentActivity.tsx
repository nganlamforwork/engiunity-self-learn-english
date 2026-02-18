"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { AI_FEATURE_GROUPS, getFeatureInfo } from "@/constants/ai-usage";
import { useAIUsageHistory } from "@/hooks/features/use-ai-config";
import { formatDistanceToNow } from "date-fns";
import { vi } from "date-fns/locale";
import { History, Sparkles } from "lucide-react";
import Link from "next/link";

const RecentActivity = () => {
  const { data, isLoading } = useAIUsageHistory(0, 5);
  const activities = data?.content || [];

  return (
    <Card className="border-none shadow-sm bg-card/50 backdrop-blur-sm">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-bold flex items-center gap-2">
          <History size={20} className="text-primary" />
          Hoạt động AI gần đây
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="flex flex-col">
          {isLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex items-center justify-between p-4 border-b border-muted last:border-0">
                <div className="flex items-center gap-3">
                  <Skeleton className="w-2 h-2 rounded-full" />
                  <div className="flex flex-col gap-1">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-3 w-16" />
                  </div>
                </div>
                <Skeleton className="h-5 w-12 rounded-full" />
              </div>
            ))
          ) : activities.length === 0 ? (
            <EmptyState
              icon={Sparkles}
              title="Chưa có hoạt động"
              description="Bạn chưa thực hiện hoạt động AI nào gần đây."
              variant="ghost"
              className="py-10"
              iconClassName="h-14 w-14 bg-primary/5 text-primary/40"
            />
          ) : (
            activities.map((record) => {
              const featureInfo = getFeatureInfo(record.feature);
              const groupStyle = AI_FEATURE_GROUPS[featureInfo.group];
              const isError = record.status !== "success";

              return (
                <div
                  key={record.id}
                  className="flex items-center justify-between gap-3 p-3 border-b border-muted last:border-0 hover:bg-muted transition-colors cursor-pointer group min-w-0"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-col gap-1 min-w-0">
                      <div className="flex items-center gap-2 min-w-0">
                        <Badge
                          variant={(groupStyle?.variant || "secondary") as any}
                          mode="subtle"
                          rounded="full"
                          size="sm"
                          className="whitespace-nowrap"
                        >
                          {featureInfo.label}
                        </Badge>
                      </div>
                      <span className="text-[11px] text-muted-foreground">
                        {formatDistanceToNow(new Date(record.timestamp), { addSuffix: true, locale: vi })}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 whitespace-nowrap">
                    {record.totalTokens > 0 && (
                      <Badge
                        variant="secondary"
                        mode="subtle"
                        rounded="full"
                        size="sm"
                        className="whitespace-nowrap"
                      >
                        {record.totalTokens.toLocaleString()} tokens
                      </Badge>
                    )}
                    <Badge
                      variant={isError ? "destructive" : "success"}
                      mode="subtle"
                      rounded="full"
                      size="sm"
                      className="whitespace-nowrap"
                    >
                      {isError ? "Lỗi" : "Thành công"}
                    </Badge>
                  </div>
                </div>
              );
            })
          )}
        </div>
        <div className="p-3">
          <Link href="/learning/history/ai" className="w-full">
            <Button variant="ghost" className="w-full">
              Xem lịch sử đầy đủ
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
};

export default RecentActivity;
