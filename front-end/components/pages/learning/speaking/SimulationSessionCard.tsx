"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { GradingMode, SessionStatus, SpeakingSimulationSession } from "@/types/speaking-simulation";
import { format } from "date-fns";
import { Award, Calendar, Target } from "lucide-react";
import Link from "next/link";

interface SimulationSessionCardProps {
  session: SpeakingSimulationSession;
}

export function SimulationSessionCard({ session }: SimulationSessionCardProps) {
  const statusVariants: Record<SessionStatus, "default" | "info" | "success" | "warning" | "destructive"> = {
    [SessionStatus.NOT_STARTED]: "default",
    [SessionStatus.IN_PROGRESS]: "info",
    [SessionStatus.PARTIALLY_COMPLETED]: "warning",
    [SessionStatus.COMPLETED]: "success",
    [SessionStatus.ARCHIVED]: "default",
    [SessionStatus.DELETED]: "destructive",
  };

  const gradingModeLabels: Record<GradingMode, string> = {
    [GradingMode.PER_PART]: "Chấm từng Part",
    [GradingMode.FINAL]: "Chấm cuối cùng",
  };

  const statusLabels: Record<SessionStatus, string> = {
    [SessionStatus.NOT_STARTED]: "Chưa bắt đầu",
    [SessionStatus.IN_PROGRESS]: "Đang làm",
    [SessionStatus.PARTIALLY_COMPLETED]: "Chờ chấm điểm",
    [SessionStatus.COMPLETED]: "Hoàn thành",
    [SessionStatus.ARCHIVED]: "Lưu trữ",
    [SessionStatus.DELETED]: "Đã xóa",
  };

  const isCompleted = session.overallStatus === SessionStatus.COMPLETED;
  const progressPercentage = (session.completedParts / session.totalActiveParts) * 100;

  return (
    <Card className="p-5 space-y-4 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold truncate">
            {session.part1Topic || session.part2And3Topic || "Untitled Session"}
          </h3>
          {session.part1Subtopic && (
            <p className="text-sm text-muted-foreground truncate">
              {session.part1Subtopic}
            </p>
          )}
        </div>
        <Badge variant={statusVariants[session.overallStatus]}>
          {statusLabels[session.overallStatus]}
        </Badge>
      </div>

      {/* Progress Bar */}
      <div className="space-y-1">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Progress</span>
          <span className="font-medium">
            {session.completedParts}/{session.totalActiveParts} parts
          </span>
        </div>
        <div className="h-2 bg-secondary rounded-full overflow-hidden">
          <div
            className="h-full bg-primary transition-all"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
      </div>

      {/* Metadata */}
      <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
        <div className="flex items-center gap-1">
          <Target size={14} />
          <span>{gradingModeLabels[session.gradingMode]}</span>
        </div>
        <div className="flex items-center gap-1">
          <Calendar size={14} />
          <span>{format(new Date(session.createdAt), "MMM d, yyyy")}</span>
        </div>
        {isCompleted && session.overallBand && (
          <div className="flex items-center gap-1 text-primary font-medium">
            <Award size={14} />
            <span>Band {session.overallBand.toFixed(1)}</span>
          </div>
        )}
      </div>

      {/* Action Button */}
      <Link href={`/learning/speaking/simulation/session/${session.id}`}>
        <Button className="w-full" variant={isCompleted ? "default" : "default"}>
          {isCompleted ? "View Results" : "Continue"}
        </Button>
      </Link>
    </Card>
  );
}
