"use client";

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CEFRBadge } from '@/components/ui/cefr-badge';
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
  TableRow
} from '@/components/ui/table';
import { useArchiveSession, useDeleteSession, useSyncToWordbook, useUnarchiveSession } from '@/hooks/features/use-vocab-sessions';
import { cn } from '@/lib/utils';
import { SESSION_PHASE_METADATA, SessionPhase, SessionStatus, VocabSessionResponse } from '@/types/vocab';
import { format } from 'date-fns';
import { Archive, ArrowRight, LayoutDashboard, MoreVertical, RefreshCw, RotateCw, Trash2 } from 'lucide-react';
import Link from 'next/link';

interface SessionTableViewProps {
  sessions: VocabSessionResponse[];
}

const statusMap = {
  [SessionStatus.NEW]: { 
    label: 'Mới', 
    className: 'bg-blue-500/10 text-blue-500 border-blue-500/20' 
  },
  [SessionStatus.LEARNING]: { 
    label: 'Đang học', 
    className: 'bg-orange-500/10 text-orange-500 border-orange-500/20' 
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

export const SessionTableView = ({ sessions }: SessionTableViewProps) => {
  const { mutate: archiveSession, isPending: isArchiving } = useArchiveSession();
  const { mutate: unarchiveSession, isPending: isUnarchiving } = useUnarchiveSession();
  const { mutate: deleteSession, isPending: isDeleting } = useDeleteSession();
  const { mutate: syncToWordbook, isPending: isSyncing } = useSyncToWordbook();

  return (
    <div className="rounded-xl border overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-secondary">
            <TableHead className="font-bold py-4">Chủ đề</TableHead>
            <TableHead className="font-bold">Trình độ</TableHead>
            <TableHead className="font-bold">Giai đoạn</TableHead>
            <TableHead className="font-bold">Trạng thái</TableHead>
            <TableHead className="font-bold">Cập nhật lúc</TableHead>
            <TableHead className="text-right font-bold pr-6">Thao tác</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sessions.map((session) => {
             const { journey, config, updatedAt, createdAt, id } = session;
             const phaseMetadata = SESSION_PHASE_METADATA[journey.currentPhase];
             const status = statusMap[journey.overallStatus];
             
             const phaseRouteMap = {
                [SessionPhase.DISCOVERY]: 'discovery',
                [SessionPhase.CONTEXTUALIZATION]: 'contextualization',
                [SessionPhase.PRODUCTION]: 'production',
             };

             const continueUrl = `/learning/vocabulary/cam-method/sessions/${id}/${phaseRouteMap[journey.currentPhase]}`;
             const overviewUrl = `/learning/vocabulary/cam-method/sessions/${id}`;

             const isArchived = journey.overallStatus === SessionStatus.ARCHIVED;
             const isDeleted = journey.overallStatus === SessionStatus.DELETED;

             return (
              <TableRow key={id} className={cn((isArchived || isDeleted) && "opacity-75 grayscale-[0.0]")}>
                <TableCell className="py-4 font-medium">
                  <div className="flex flex-col">
                    <span className="font-bold text-base">{config.topic}</span>
                    {config.subTopic && (
                      <span className="text-xs text-muted-foreground font-normal">{config.subTopic}</span>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <CEFRBadge level={config.level} size="sm" />
                </TableCell>
                <TableCell>
                  <div className="flex flex-col gap-0.5">
                    <div className="flex items-center gap-2 text-sm font-bold text-foreground">
                       {phaseMetadata.title} ({phaseMetadata.label})
                    </div>
                    <span className="text-xs text-muted-foreground line-clamp-1">
                      {phaseMetadata.description}
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className={cn("rounded-full px-3 py-0.5 text-xs font-bold  shadow-none border", status.className)}>
                    {status.label}
                  </Badge>
                </TableCell>
                <TableCell className="text-muted-foreground font-medium text-xs whitespace-nowrap">
                  <div className="flex flex-col gap-1">
                    <span>{format(new Date(updatedAt || createdAt), 'HH:mm • dd/MM/yyyy')}</span>
                    {session.syncStatus?.syncedToWordbook && (
                      <span className="text-palette-blue flex items-center gap-1 font-bold">
                        <RefreshCw size={10} />
                        Synced
                      </span>
                    )}
                  </div>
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
                          <Link href={continueUrl} title="Tiếp tục">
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
                        {!isArchived && !isDeleted && session.content.isWordsLocked && (
                          <DropdownMenuItem 
                            className="gap-2 cursor-pointer text-info" 
                            onClick={() => syncToWordbook(id)}
                            disabled={isSyncing}
                          >
                            <RefreshCw size={14} className={cn(isSyncing && "animate-spin")} />
                            Đồng bộ Wordbook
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
