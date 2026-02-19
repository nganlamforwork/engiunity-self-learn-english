"use client";

import { Badge } from '@/components/ui/badge';
import { SourceBadge } from '@/components/ui/source-badge';
import { SPEAKING_SOURCE_BADGE } from '@/lib/constants/speaking-source-badges';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useArchiveSimulationSession, useDeleteSimulationSession, useExportSimulationSession, useUnarchiveSimulationSession } from '@/hooks/features/use-speaking-sessions';
import { getIELTSBandInfo } from '@/lib/constants/ielts-mapping';
import { SPEAKING_GRADING_MODE_LABELS, SPEAKING_SESSION_STATUS_MAP } from '@/lib/constants/speaking-simulation';
import { getNextInProgressPart } from '@/lib/speaking-utils';
import { cn } from '@/lib/utils';
import { SessionStatus, SpeakingSimulationSession } from '@/types/speaking-simulation';
import { format } from 'date-fns';
import { Archive, ArrowRight, Copy, FileDown, LayoutDashboard, MoreVertical, Pencil, RotateCw, Trash2 } from 'lucide-react';
import Link from 'next/link';
import React from 'react';

interface SimulationSessionTableViewProps {
  sessions: SpeakingSimulationSession[];
  onClone?: (session: SpeakingSimulationSession) => void;
  onEdit?: (session: SpeakingSimulationSession) => void;
}

export const SimulationSessionTableView: React.FC<SimulationSessionTableViewProps> = ({ sessions, onClone, onEdit }) => {
  const { mutate: archiveSession, isPending: isArchiving } = useArchiveSimulationSession();
  const { mutate: unarchiveSession, isPending: isUnarchiving } = useUnarchiveSimulationSession();
  const { mutate: deleteSession, isPending: isDeleting } = useDeleteSimulationSession();
  const { exportSession, isExporting } = useExportSimulationSession();

  const getPartsDisplay = (selectedParts: Record<number, boolean>) => {
    const parts = Object.entries(selectedParts)
      .filter(([_, selected]) => selected)
      .map(([part, _]) => `Part ${part}`)
      .join(', ');
    return parts || 'N/A';
  };

  return (
    <div className="rounded-xl border border-border overflow-hidden shadow-sm bg-card">
      <Table>
        <TableHeader>
          <TableRow className="bg-secondary/50 hover:bg-secondary/50">
            <TableHead className="font-bold py-4">Chủ đề</TableHead>
            <TableHead className="font-bold px-2 text-center">Tiến độ</TableHead>
            <TableHead className="font-bold px-2 text-center">Cấu trúc</TableHead>
            <TableHead className="font-bold px-2 text-center">Cách chấm</TableHead>
            <TableHead className="font-bold px-2 text-center">Hình thức</TableHead>
            <TableHead className="font-bold text-center">Trạng thái</TableHead>
            <TableHead className="font-bold text-center">Overall</TableHead>
            <TableHead className="font-bold">Cập nhật</TableHead>
            <TableHead className="text-right font-bold pr-6">Thao tác</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sessions.map((session) => {
            const { id, overallStatus, currentPart, createdAt, updatedAt, gradingSummary, selectedParts, gradingMode } = session;
            const status = SPEAKING_SESSION_STATUS_MAP[overallStatus];
            const isArchived = overallStatus === SessionStatus.ARCHIVED;
            const isDeleted = overallStatus === SessionStatus.DELETED;
            const isCompleted = overallStatus === SessionStatus.COMPLETED;

            const overviewUrl = `/learning/speaking/simulation/sessions/${id}`;
            const nextPart = getNextInProgressPart(session);
            const continueUrl = isCompleted 
              ? `/learning/speaking/simulation/sessions/${id}/result`
              : `/learning/speaking/simulation/sessions/${id}/part-${nextPart}`;

            const topicInfo = session.part1Topic 
              ? `${session.part1Topic}${session.part1Subtopic ? ` (${session.part1Subtopic})` : ''}`
              : session.part2And3Topic 
                ? `${session.part2And3Topic}${session.part2And3Subtopic ? ` (${session.part2And3Subtopic})` : ''}`
                : 'Mô phỏng bài thi Speaking';

            return (
              <TableRow key={id} className={cn("transition-colors", (isArchived || isDeleted) && "opacity-80")}>
                <TableCell className="py-4 font-medium">
                  <div className="flex flex-col">
                    <span className="font-bold text-base truncate max-w-[280px]">
                      {session.name || topicInfo}
                    </span>
                    {session.name && (
                      <span className="text-xs text-muted-foreground font-normal italic truncate max-w-[280px]">
                        {topicInfo}
                      </span>
                    )}
                  </div>
                </TableCell>
                <TableCell className="px-2 text-center text-sm">
                  {session.completedParts}/{session.totalActiveParts} phần
                </TableCell>
                <TableCell className="px-2 text-center space-x-2">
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
                </TableCell>
                <TableCell className="px-2 text-center">
                  <span className="text-xs font-medium text-muted-foreground whitespace-nowrap">
                    {SPEAKING_GRADING_MODE_LABELS[gradingMode]}
                  </span>
                </TableCell>
                <TableCell className="px-2 text-center">
                  <SourceBadge
                    variant={SPEAKING_SOURCE_BADGE[session.questionsSource].variant}
                    label={SPEAKING_SOURCE_BADGE[session.questionsSource].label}
                    size="xs"
                  />
                </TableCell>
                <TableCell className="text-center">
                  <Badge variant="outline" className={cn("rounded-full px-3 py-0.5 text-xs font-bold shadow-none border whitespace-nowrap", status.className)}>
                    {status.label}
                  </Badge>
                </TableCell>
                <TableCell>
                  {gradingSummary?.overallBand ? (
                    <div className="flex items-center justify-center">
                       <div className={cn("font-bold text-md", getIELTSBandInfo(gradingSummary.overallBand).colorClass)}>
                        {gradingSummary.overallBand.toFixed(1)}
                      </div>
                    </div>
                  ) : (
                    <div className="text-center">
                      <span className="text-muted-foreground text-xs font-medium italic">Chưa chấm</span>
                    </div>
                  )}
                </TableCell>
                <TableCell className="text-muted-foreground font-medium text-xs whitespace-nowrap">
                   {format(new Date(updatedAt || createdAt), 'HH:mm • dd/MM/yyyy')}
                </TableCell>
                <TableCell className="text-right pr-6">
                  <div className="flex items-center justify-end gap-1">
                    {isArchived ? (
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8 text-success hover:bg-success/50 dark:text-success/40 dark:hover:bg-success/10"
                        onClick={() => unarchiveSession(id)}
                        disabled={isUnarchiving}
                        title="Phục hồi"
                      >
                        <RotateCw size={16} className={cn(isUnarchiving && "animate-spin")} />
                      </Button>
                    ) : (
                      <>
                        <Link href={overviewUrl} title="Xem tổng quan">
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <LayoutDashboard size={16} />
                          </Button>
                        </Link>
                        {!isArchived && !isDeleted && (
                          <Link href={continueUrl} title={isCompleted ? "Xem lại" : "Luyện tập"}>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-primary hover:bg-primary-subtle">
                              <ArrowRight size={16} />
                            </Button>
                          </Link>
                        )}
                      </>
                    )}

                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full">
                          <MoreVertical size={16} />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-48">
                        {!isDeleted && (
                          <DropdownMenuItem 
                            className="gap-2 cursor-pointer" 
                            onClick={() => onEdit?.(session)}
                          >
                            <Pencil size={14} />
                            Chỉnh sửa
                          </DropdownMenuItem>
                        )}
                        {!isDeleted && (
                          <DropdownMenuItem 
                            className="gap-2 cursor-pointer" 
                            onClick={() => onClone?.(session)}
                          >
                            <Copy size={14} className="text-slate-500" />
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
                            <Archive size={14} className="text-slate-500" />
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
                              <RotateCw size={14} className="text-foreground" />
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
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
};
