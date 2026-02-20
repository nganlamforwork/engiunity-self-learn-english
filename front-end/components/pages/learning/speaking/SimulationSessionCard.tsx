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
import { SourceBadge } from "@/components/ui/source-badge";
import { useArchiveSimulationSession, useDeleteSimulationSession, useExportSimulationSession, useUnarchiveSimulationSession } from "@/hooks/features/use-speaking-sessions";
import { getIELTSBandInfo } from "@/lib/constants/ielts-mapping";
import { SPEAKING_GRADING_MODE_LABELS, SPEAKING_SESSION_STATUS_MAP } from "@/lib/constants/speaking-simulation";
import { SPEAKING_SOURCE_BADGE } from "@/lib/constants/speaking-source-badges";
import { formatDateTime, formatFullDateTime } from "@/lib/date-utils";
import { getNextInProgressPart } from "@/lib/speaking-utils";
import { cn } from "@/lib/utils";
import { SessionStatus, SpeakingSimulationSession } from "@/types/speaking-simulation";
import { Archive, ArrowRight, Award, Clock, Copy, FileDown, LayoutDashboard, MoreVertical, Pencil, RotateCw, Target, Trash2 } from "lucide-react";
import Link from "next/link";

interface SimulationSessionCardProps {
  session: SpeakingSimulationSession;
  onClone?: () => void;
  onEdit?: () => void;
}

export const SimulationSessionCard = ({ session, onClone, onEdit }: SimulationSessionCardProps) => {
  const { id, name, part1Topic, part1Subtopic, part2And3Topic, part2And3Subtopic, overallStatus, gradingMode, createdAt, updatedAt, completedParts, totalActiveParts, gradingSummary, currentPart, selectedParts } = session;
  
  const status = SPEAKING_SESSION_STATUS_MAP[overallStatus];
  const sourceBadge = SPEAKING_SOURCE_BADGE[session.questionsSource];
  const isCompleted = overallStatus === SessionStatus.COMPLETED;
  const isArchived = overallStatus === SessionStatus.ARCHIVED;
  const isDeleted = overallStatus === SessionStatus.DELETED;
  const progressPercentage = (completedParts / totalActiveParts) * 100;

  const { mutate: archiveSession, isPending: isArchiving } = useArchiveSimulationSession();
  const { mutate: unarchiveSession, isPending: isUnarchiving } = useUnarchiveSimulationSession();
  const { mutate: deleteSession, isPending: isDeleting } = useDeleteSimulationSession();
  const { exportSession, isExporting } = useExportSimulationSession();

  const overviewUrl = `/learning/speaking/simulation/sessions/${id}`;
  const nextPart = getNextInProgressPart(session);
  const continueUrl = isCompleted 
    ? `/learning/speaking/simulation/sessions/${id}/result`
    : `/learning/speaking/simulation/sessions/${id}/part-${nextPart}`;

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
    <Card className={cn("group overflow-hidden transition-all hover:shadow-xl flex flex-col h-full", (isArchived || isDeleted) && "opacity-80")}>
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
              {!isDeleted && (
                <DropdownMenuItem 
                  className="gap-2 cursor-pointer" 
                  onClick={onEdit}
                >
                  <Pencil size={14} />
                  Chỉnh sửa
                </DropdownMenuItem>
              )}
              {!isDeleted && (
                <DropdownMenuItem 
                  className="gap-2 cursor-pointer" 
                  onClick={onClone}
                >
                  <Copy size={14} />
                  Nhân bản
                </DropdownMenuItem>
              )}
              {!isDeleted && (
                <DropdownMenuItem 
                  className="gap-2 cursor-pointer" 
                  onClick={() => exportSession(session)}
                  disabled={isExporting}
                >
                  <FileDown size={14} />
                  Xuất CSV
                </DropdownMenuItem>
              )}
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
            <div className="flex flex-wrap gap-1 mb-0.5">
              {selectedParts && Object.entries(selectedParts)
                .filter(([_, active]) => active)
                .map(([partNum]) => (
                  <Badge 
                    key={partNum} 
                    variant="info" 
                    size="xs"
                    mode="subtle"
                  >
                    Part {partNum}
                  </Badge>
                ))
              }
            </div>
            <div className="flex items-center gap-1.5">
              <SourceBadge variant={sourceBadge.variant} label={sourceBadge.label} size="xs" showIcon={true} />
            </div>
            <div className="flex items-center gap-1.5">
              <Target size={12} className="text-primary" />
              <span>{SPEAKING_GRADING_MODE_LABELS[gradingMode]}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock size={12} className="text-primary" />
              <span>Cập nhật: <span className="text-foreground">{formatFullDateTime(updatedAt || createdAt)}</span></span>
            </div>
          </div>

          {isCompleted && gradingSummary?.overallBand && (
            <div className="flex flex-col items-end">
              <span className="text-xs text-muted-foreground">Overall Band</span>
              <div className={cn("flex items-center gap-1 font-black text-xl", getIELTSBandInfo(gradingSummary.overallBand).colorClass)}>
                <Award size={20} />
                <span>{gradingSummary.overallBand.toFixed(1)}</span>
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
              className="flex-1 font-bold border-success text-success hover:bg-success/50 dark:border-success/30 dark:text-success/40 dark:hover:bg-success/10"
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
                {isCompleted ? "Xem kết quả" : "Luyện tập"}
              </Button>
            </Link>
          </>
        )}
      </CardFooter>
    </Card>
  );
}
