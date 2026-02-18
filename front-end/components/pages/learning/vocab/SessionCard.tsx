import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { CEFRBadge } from '@/components/ui/cefr-badge';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { useArchiveSession, useDeleteSession, useSyncToWordbook, useUnarchiveSession } from '@/hooks/features/use-vocab-sessions';
import { getCEFRCode } from '@/lib/constants/vocab';
import { cn } from '@/lib/utils';
import { SESSION_PHASE_METADATA, SessionPhase, SessionStatus, VocabSessionResponse } from '@/types/vocab';
import { format } from 'date-fns';
import { Archive, ArrowRight, Clock, LayoutDashboard, MoreVertical, RefreshCw, RotateCw, Trash2, X } from 'lucide-react';
import Link from 'next/link';
import React from 'react';

interface SessionCardProps {
  session: VocabSessionResponse;
}

const statusMap = {
  [SessionStatus.NEW]: { 
    label: 'Mới', 
    className: 'bg-info/10 text-info border-info/20 dark:bg-info/20 dark:text-info/40 dark:border-info/30' 
  },
  [SessionStatus.LEARNING]: { 
    label: 'Đang học', 
    className: 'bg-warning/10 text-warning border-warning/20 dark:bg-warning/20 dark:text-warning/40 dark:border-warning/30' 
  },
  [SessionStatus.COMPLETED]: { 
    label: 'Hoàn thành', 
    className: 'bg-success/10 text-success border-success/20 dark:bg-success/20 dark:text-success/40 dark:border-success/30' 
  },
  [SessionStatus.ARCHIVED]: { 
    label: 'Lưu trữ', 
    className: 'bg-muted/10 text-muted border-muted/20 dark:bg-muted dark:text-muted/40 dark:border-muted/30' 
  },
  [SessionStatus.DELETED]: { 
    label: 'Đã xóa', 
    className: 'bg-destructive/10 text-destructive border-destructive/20' 
  },
};

export const SessionCard: React.FC<SessionCardProps> = ({ session }) => {
  const { config, journey, updatedAt, id } = session;
  const phaseMetadata = SESSION_PHASE_METADATA[journey.currentPhase];
  const status = statusMap[journey.overallStatus];
  
  const { mutate: archiveSession, isPending: isArchiving } = useArchiveSession();
  const { mutate: unarchiveSession, isPending: isUnarchiving } = useUnarchiveSession();
  const { mutate: deleteSession, isPending: isDeleting } = useDeleteSession();
  const { mutate: syncToWordbook, isPending: isSyncing } = useSyncToWordbook();

  // Map phase to its sub-route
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
    <Card className={cn("group overflow-hidden transition-all hover:shadow-xl", (isArchived || isDeleted) && "opacity-75 grayscale-[0.5]")}>
      <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-4">
        <div className="space-y-1 pr-8">
          <CardTitle className="text-xl font-bold capitalize line-clamp-1">
            {config.topic}
          </CardTitle>
          {config.subTopic && (
            <p className="text-xs text-muted-foreground line-clamp-1">
              {config.subTopic}
            </p>
          )}
        </div>
        
        <div className="flex flex-col items-end gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8 -mr-2 -mt-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                <MoreVertical size={16} />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              {!isArchived && !isDeleted && (
                <>
                  <DropdownMenuItem 
                    className="gap-2 cursor-pointer" 
                    onClick={() => archiveSession(id)}
                    disabled={isArchiving}
                  >
                    <Archive size={14} />
                    Lưu trữ
                  </DropdownMenuItem>

                  {session.content.isWordsLocked && (
                    <DropdownMenuItem 
                      className="gap-2 cursor-pointer text-info" 
                      onClick={() => syncToWordbook(id)}
                      disabled={isSyncing}
                    >
                      <RefreshCw size={14} className={cn(isSyncing && "animate-spin")} />
                      Đồng bộ Wordbook
                    </DropdownMenuItem>
                  )}
                </>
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

          <Badge variant="outline" className={cn("rounded-full px-3 py-0.5 text-xs font-bold  shadow-none border", status.className)}>
            {status.label}
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CEFRBadge level={getCEFRCode(config.level)} size="md" />
            <div className="h-4 w-[1px] bg-border mx-1" />
            <span className="text-sm font-medium text-muted-foreground">
              <span className="text-foreground font-bold">{config.wordCount}</span> từ mục tiêu
            </span>
          </div>
        </div>

        <div className="space-y-2">
          <div className="text-xs font-bold text-muted-foreground">
            Giai đoạn hiện tại
          </div>
          <div className="p-3 rounded-lg bg-muted transition-colors">
            <div className="flex items-center justify-between gap-2 font-bold text-sm">
              {phaseMetadata.title} ({phaseMetadata.label})
            </div>
            <p className="text-xs text-muted-foreground mt-1 line-clamp-1">
              {phaseMetadata.description}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-1.5 text-xs text-muted-foreground font-medium pt-1">
          <div className="flex items-center gap-1.5">
            <Clock size={12} className="text-primary" />
            <span>Cập nhật lúc: <span className="text-foreground">{format(new Date(updatedAt || session.createdAt), 'HH:mm • dd/MM/yyyy')}</span></span>
          </div>
          {session.syncStatus?.syncedToWordbook ? (
          <div className="flex items-center gap-1.5">
              <RefreshCw size={12} className="text-success" />
              <span>Đồng bộ wordbook: <span className="text-foreground">{format(new Date(session.syncStatus.syncedAt!), 'HH:mm • dd/MM/yyyy')}</span></span>
            </div>
          ):
          <div className="flex items-center gap-1.5 text-destructive">
              <X size={12} />
              <span>Chưa đồng bộ wordbook</span>
            </div>
          }
        </div>
      </CardContent>

      <CardFooter className="p-4 pt-0 flex gap-2">
        {isArchived ? (
          <>
            <Button 
              variant="outline" 
              size="sm" 
              className="flex-1 font-bold border-success/20 text-success hover:bg-success/10 dark:border-success/30 dark:text-success/40 dark:hover:bg-success/10"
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
                startIcon={<LayoutDashboard />}
              >
                Tổng quan
              </Button>
            </Link>
            <Link href={continueUrl} className="flex-1">
              <Button 
                size="sm" 
                className="w-full font-bold"
                endIcon={<ArrowRight className="group-hover:translate-x-1 transition-transform" />}
              >
                {journey.overallStatus === SessionStatus.COMPLETED ? 'Xem lại' : 'Tiếp tục'}
              </Button>
            </Link>
          </>
        )}
      </CardFooter>
    </Card>
  );
};
