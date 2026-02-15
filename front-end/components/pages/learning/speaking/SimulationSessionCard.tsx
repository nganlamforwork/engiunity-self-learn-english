"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { useArchiveSimulationSession, useDeleteSimulationSession, useUnarchiveSimulationSession } from "@/hooks/features/use-speaking-ai";
import { getIELTSBandInfo } from "@/lib/constants/ielts-mapping";
import { getNextInProgressPart } from "@/lib/speaking-utils";
import { cn } from "@/lib/utils";
import { GradingMode, SessionStatus, SpeakingSimulationSession } from "@/types/speaking-simulation";
import { format } from "date-fns";
import { Archive, ArrowRight, Award, Clock, LayoutDashboard, MoreVertical, RotateCw, Target, Trash2 } from "lucide-react";
import Link from "next/link";

interface SimulationSessionCardProps {
  session: SpeakingSimulationSession;
}

const statusMap = {
  [SessionStatus.NEW]: { 
    label: 'Mới', 
    className: 'bg-info/10 text-info border-info/20 dark:bg-info/20 dark:text-info/40 dark:border-info/30' 
  },
  [SessionStatus.IN_PROGRESS]: { 
    label: 'Đang luyện tập', 
    className: 'bg-warning/10 text-warning border-warning/20 dark:bg-warning/20 dark:text-warning/40 dark:border-warning/30' 
  },
  [SessionStatus.PARTIALLY_COMPLETED]: { 
    label: 'Cần chấm điểm', 
    className: 'bg-warning/10 text-warning border-warning/20 dark:bg-warning/20 dark:text-warning/40 dark:border-warning/30' 
  },
  [SessionStatus.COMPLETED]: { 
    label: 'Hoàn thành', 
    className: 'bg-success/10 text-success border-success/20 dark:bg-success/20 dark:text-success/40 dark:border-success/30' 
  },
  [SessionStatus.ARCHIVED]: { 
    label: 'Lưu trữ', 
    className: 'bg-muted/10 text-muted border-muted/20 dark:bg-muted/20 dark:text-muted/40 dark:border-muted/30' 
  },
  [SessionStatus.DELETED]: { 
    label: 'Đã xóa', 
    className: 'bg-destructive/10 text-destructive border-destructive/20 dark:bg-destructive/20 dark:text-destructive/40 dark:border-destructive/30' 
  },
};

export function SimulationSessionCard({ session }: SimulationSessionCardProps) {
  const { id, name, part1Topic, part1Subtopic, part2And3Topic, part2And3Subtopic, overallStatus, gradingMode, createdAt, updatedAt, completedParts, totalActiveParts, overallBand, currentPart } = session;
  
  const status = statusMap[overallStatus];
  const isCompleted = overallStatus === SessionStatus.COMPLETED;
  const isArchived = overallStatus === SessionStatus.ARCHIVED;
  const isDeleted = overallStatus === SessionStatus.DELETED;
  const progressPercentage = (completedParts / totalActiveParts) * 100;

  const { mutate: archiveSession, isPending: isArchiving } = useArchiveSimulationSession();
  const { mutate: unarchiveSession, isPending: isUnarchiving } = useUnarchiveSimulationSession();
  const { mutate: deleteSession, isPending: isDeleting } = useDeleteSimulationSession();

  const gradingModeLabels: Record<GradingMode, string> = {
    [GradingMode.PER_PART]: "Chấm từng Part",
    [GradingMode.FINAL]: "Chấm cuối cùng",
  };

  const overviewUrl = `/learning/speaking/simulation/sessions/${id}`;
  const nextPart = getNextInProgressPart(session);
  const continueUrl = `/learning/speaking/simulation/sessions/${id}/part${nextPart}`;

  // Helper to format topic/subtopic string
  const getTopicInfo = () => {
    const topics = [];
    if (part1Topic) topics.push(part1Topic);
    if (part2And3Topic && part2And3Topic !== part1Topic) topics.push(part2And3Topic);
    
    if (topics.length === 0) return "General Practice";
    return topics.join(" • ");
  };

  const getSubtopicInfo = () => {
    const subtopics = [];
    if (part1Subtopic) subtopics.push(part1Subtopic);
    if (part2And3Subtopic && part2And3Subtopic !== part1Subtopic) subtopics.push(part2And3Subtopic);
    
    return subtopics.join(", ");
  };

  return (
    <Card className={cn("group overflow-hidden transition-all hover:shadow-xl flex flex-col h-full", (isArchived || isDeleted) && "opacity-75 grayscale-[0.5]")}>
      <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-4">
        <div className="space-y-1 pr-8">
          <CardTitle className="text-xl font-bold capitalize line-clamp-2">
            {name || getTopicInfo()}
          </CardTitle>
          {name && (
            <p className="text-xs text-muted-foreground line-clamp-1">
              {getTopicInfo()}
            </p>
          )}
        </div>
        
        <div className="flex flex-col items-end gap-2 shrink-0">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8 -mr-2 -mt-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                <MoreVertical size={16} />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              {!isArchived && !isDeleted && (
                <DropdownMenuItem 
                  className="gap-2 cursor-pointer" 
                  onClick={() => archiveSession(id)}
                  disabled={isArchiving}
                >
                  <Archive size={14} />
                  Lưu trữ
                </DropdownMenuItem>
              )}
              {isArchived && (
                <>
                  <DropdownMenuItem 
                    className="gap-2 cursor-pointer" 
                    onClick={() => unarchiveSession(id)}
                    disabled={isUnarchiving}
                  >
                    <RotateCw size={14} />
                    Bỏ lưu trữ
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    className="gap-2 cursor-pointer text-destructive focus:text-destructive" 
                    onClick={() => deleteSession(id)}
                    disabled={isDeleting}
                  >
                    <Trash2 size={14} />
                    Xoá vĩnh viễn
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>

          <Badge variant="outline" className={cn("rounded-full px-3 py-0.5 text-xs font-bold shadow-none border whitespace-nowrap", status.className)}>
            {status.label}
          </Badge>
        </div>
      </CardHeader>

      <div className="flex-1" />

      <CardContent className="space-y-5 pt-0">
        {/* Progress Section */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs font-bold text-muted-foreground">
            <span>Tiến độ luyện tập</span>
            <span>{completedParts}/{totalActiveParts} phần</span>
          </div>
          <div className="h-2 bg-secondary rounded-full overflow-hidden">
            <div
              className="h-full bg-primary transition-all duration-500"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
        </div>

        {/* Metadata & Score */}
        <div className="flex items-center justify-between">
          <div className="flex flex-col gap-1.5 text-xs text-muted-foreground font-medium">
            <div className="flex items-center gap-1.5">
              <Target size={12} className="text-primary" />
              <span>{gradingModeLabels[gradingMode]}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock size={12} className="text-primary" />
              <span>Cập nhật: <span className="text-foreground">{format(new Date(updatedAt || createdAt), 'HH:mm • dd/MM/yyyy')}</span></span>
            </div>
          </div>

          {isCompleted && overallBand && (
            <div className="flex flex-col items-end">
              <span className="text-xs text-muted-foreground">Overall Band</span>
              <div className={cn("flex items-center gap-1 font-black text-xl", getIELTSBandInfo(overallBand).colorClass)}>
                <Award size={20} />
                <span>{overallBand.toFixed(1)}</span>
              </div>
            </div>
          )}
        </div>
      </CardContent>

      <CardFooter className="p-4 pt-0 flex gap-2">
        {isArchived ? (
          <>
            <Button 
              variant="outline" 
              size="sm" 
              className="flex-1 font-bold border-emerald-200 text-emerald-600 hover:bg-emerald-50 dark:border-emerald-900/30 dark:text-emerald-400 dark:hover:bg-emerald-500/10"
              onClick={() => unarchiveSession(id)}
              disabled={isUnarchiving}
              startIcon={<RotateCw className={cn(isUnarchiving && "animate-spin")} />}
            >
              Phục hồi
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              className="flex-1 font-bold text-destructive hover:bg-destructive/10"
              onClick={() => deleteSession(id)}
              disabled={isDeleting}
              startIcon={<Trash2 />}
            >
              Xoá vĩnh viễn
            </Button>
          </>
        ) : (
          <>
            <Link href={overviewUrl} className="flex-1">
              <Button 
                variant="outline" 
                size="sm" 
                className="w-full font-bold"
                startIcon={<LayoutDashboard size={16} />}
              >
                Tổng quan
              </Button>
            </Link>
            <Link href={continueUrl} className="flex-1">
              <Button 
                size="sm" 
                className="w-full font-bold group"
                endIcon={<ArrowRight className="group-hover:translate-x-1 transition-transform" />}
              >
                {isCompleted ? "Xem lại" : "Luyện tập"}
              </Button>
            </Link>
          </>
        )}
      </CardFooter>
    </Card>
  );
}
