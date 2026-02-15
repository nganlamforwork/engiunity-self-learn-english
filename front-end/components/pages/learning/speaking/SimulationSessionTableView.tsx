"use client";

import { Badge } from '@/components/ui/badge';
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
import { useArchiveSimulationSession, useDeleteSimulationSession, useUnarchiveSimulationSession } from '@/hooks/features/use-speaking-ai';
import { getNextInProgressPart } from '@/lib/speaking-utils';
import { cn } from '@/lib/utils';
import { GradingMode, QuestionsSource, SessionStatus, SpeakingSimulationSession } from '@/types/speaking-simulation';
import { format } from 'date-fns';
import { Archive, ArrowRight, LayoutDashboard, MoreVertical, RotateCw, Trash2 } from 'lucide-react';
import Link from 'next/link';
import React from 'react';

interface SimulationSessionTableViewProps {
  sessions: SpeakingSimulationSession[];
}

const statusMap = {
  [SessionStatus.NEW]: { 
    label: 'Mới', 
    className: 'bg-blue-500/10 text-blue-500 border-blue-500/20' 
  },
  [SessionStatus.IN_PROGRESS]: { 
    label: 'Đang luyện tập', 
    className: 'bg-orange-500/10 text-orange-500 border-orange-500/20' 
  },
  [SessionStatus.PARTIALLY_COMPLETED]: { 
    label: 'Cần chấm điểm', 
    className: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20' 
  },
  [SessionStatus.COMPLETED]: { 
    label: 'Hoàn thành', 
    className: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' 
  },
  [SessionStatus.ARCHIVED]: { 
    label: 'Lưu trữ', 
    className: 'bg-slate-500/10 text-slate-500 border-slate-500/20' 
  },
  [SessionStatus.DELETED]: { 
    label: 'Đã xóa', 
    className: 'bg-destructive/10 text-destructive border-destructive/20' 
  },
};

const gradingModeLabels = {
  [GradingMode.PER_PART]: 'Từng Part',
  [GradingMode.FINAL]: 'Chấm cuối'
};

const sourceLabels = {
  [QuestionsSource.AI_GENERATED]: { label: 'AI Generated', className: 'text-blue-600 bg-blue-50 dark:bg-blue-500/10' },
  [QuestionsSource.MANUAL]: { label: 'Thủ công', className: 'text-amber-600 bg-amber-50 dark:bg-amber-500/10' },
  [QuestionsSource.CSV_IMPORT]: { label: 'Import CSV', className: 'text-purple-600 bg-purple-50 dark:bg-purple-500/10' },
};

export const SimulationSessionTableView: React.FC<SimulationSessionTableViewProps> = ({ sessions }) => {
  const { mutate: archiveSession, isPending: isArchiving } = useArchiveSimulationSession();
  const { mutate: unarchiveSession, isPending: isUnarchiving } = useUnarchiveSimulationSession();
  const { mutate: deleteSession, isPending: isDeleting } = useDeleteSimulationSession();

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
            const { id, overallStatus, currentPart, createdAt, updatedAt, overallBand, selectedParts, gradingMode } = session;
            const status = statusMap[overallStatus];
            const isArchived = overallStatus === SessionStatus.ARCHIVED;
            const isDeleted = overallStatus === SessionStatus.DELETED;
            const isCompleted = overallStatus === SessionStatus.COMPLETED;

            const overviewUrl = `/learning/speaking/simulation/sessions/${id}`;
            const nextPart = getNextInProgressPart(session);
            const continueUrl = `/learning/speaking/simulation/sessions/${id}/part${nextPart}`;

            const topicInfo = session.part1Topic 
              ? `${session.part1Topic}${session.part1Subtopic ? ` (${session.part1Subtopic})` : ''}`
              : session.part2And3Topic 
                ? `${session.part2And3Topic}${session.part2And3Subtopic ? ` (${session.part2And3Subtopic})` : ''}`
                : 'Mô phỏng bài thi Speaking';

            return (
              <TableRow key={id} className={cn("transition-colors", (isArchived || isDeleted) && "opacity-75 grayscale-[0.2]")}>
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
                <TableCell className="px-2 text-center">
                  <span className="text-sm font-medium text-foreground">
                    {getPartsDisplay(selectedParts)}
                  </span>
                </TableCell>
                <TableCell className="px-2 text-center">
                  <span className="text-xs font-medium text-muted-foreground whitespace-nowrap">
                    {gradingModeLabels[gradingMode]}
                  </span>
                </TableCell>
                <TableCell className="px-2 text-center">
                  <Badge variant="secondary" className={sourceLabels[session.questionsSource].className}>
                    {sourceLabels[session.questionsSource].label}
                  </Badge>
                </TableCell>
                <TableCell className="text-center">
                  <Badge variant="outline" className={cn("rounded-full px-3 py-0.5 text-xs font-bold shadow-none border whitespace-nowrap", status.className)}>
                    {status.label}
                  </Badge>
                </TableCell>
                <TableCell>
                  {overallBand ? (
                    <div className="flex items-center justify-center">
                       <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center font-black text-primary text-sm">
                        {overallBand.toFixed(1)}
                      </div>
                    </div>
                  ) : (
                    <div className="text-center">
                      <span className="text-muted-foreground text-xs font-bold italic opacity-60">Chưa chấm</span>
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
                        className="h-8 w-8 text-emerald-600 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-500/10"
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
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-primary hover:bg-primary/10">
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
