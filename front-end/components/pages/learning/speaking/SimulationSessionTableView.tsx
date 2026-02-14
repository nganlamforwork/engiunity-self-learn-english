import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { GradingMode, SessionStatus, SpeakingSimulationSession } from '@/types/speaking-simulation';
import { formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';
import { Eye } from 'lucide-react';
import Link from 'next/link';
import React from 'react';

interface SimulationSessionTableViewProps {
  sessions: SpeakingSimulationSession[];
}

export const SimulationSessionTableView: React.FC<SimulationSessionTableViewProps> = ({ sessions }) => {
  const getStatusBadge = (status: SessionStatus) => {
    const variants: Record<SessionStatus, { variant: any; label: string }> = {
      [SessionStatus.NOT_STARTED]: { variant: 'secondary', label: 'Chưa bắt đầu' },
      [SessionStatus.IN_PROGRESS]: { variant: 'info', label: 'Đang làm' },
      [SessionStatus.PARTIALLY_COMPLETED]: { variant: 'warning', label: 'Làm một phần' },
      [SessionStatus.COMPLETED]: { variant: 'success', label: 'Hoàn thành' },
      [SessionStatus.ARCHIVED]: { variant: 'default', label: 'Lưu trữ' },
      [SessionStatus.DELETED]: { variant: 'default', label: 'Đã xóa' },
    };
    const config = variants[status];
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const getGradingModeBadge = (mode: GradingMode) => {
    return mode === GradingMode.PER_PART ? (
      <Badge variant="secondary">Chấm từng Part</Badge>
    ) : (
      <Badge variant="secondary">Chấm cuối</Badge>
    );
  };

  const getPartsDisplay = (selectedParts: Record<number, boolean>) => {
    const parts = Object.entries(selectedParts)
      .filter(([_, selected]) => selected)
      .map(([part, _]) => `Part ${part}`)
      .join(', ');
    return parts || 'N/A';
  };

  return (
    <div className="rounded-lg border border-border overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Chủ đề</TableHead>
            <TableHead>Parts</TableHead>
            <TableHead>Chế độ</TableHead>
            <TableHead>Trạng thái</TableHead>
            <TableHead>Điểm</TableHead>
            <TableHead>Ngày tạo</TableHead>
            <TableHead className="text-right">Hành động</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sessions.map((session) => (
            <TableRow key={session.id}>
              <TableCell className="font-medium">
                <div className="flex flex-col gap-1">
                  <span>
                    {session.part1Topic || session.part2And3Topic || 'General Practice'}
                  </span>
                  {session.metadata?.source && (
                    <span className="text-xs text-muted-foreground">
                      {session.metadata.source}
                    </span>
                  )}
                </div>
              </TableCell>
              <TableCell>
                <span className="text-sm">{getPartsDisplay(session.selectedParts)}</span>
              </TableCell>
              <TableCell>{getGradingModeBadge(session.gradingMode)}</TableCell>
              <TableCell>{getStatusBadge(session.overallStatus)}</TableCell>
              <TableCell>
                {session.overallBand ? (
                  <span className="font-semibold text-primary">{session.overallBand.toFixed(1)}</span>
                ) : (
                  <span className="text-muted-foreground">-</span>
                )}
              </TableCell>
              <TableCell className="text-sm text-muted-foreground">
                {formatDistanceToNow(new Date(session.createdAt), { addSuffix: true, locale: vi })}
              </TableCell>
              <TableCell className="text-right">
                <div className="flex items-center justify-end gap-2">
                  <Link href={`/learning/speaking/simulation/sessions/${session.id}`}>
                    <Button variant="ghost" size="sm" className="gap-2">
                      <Eye size={16} />
                      Xem
                    </Button>
                  </Link>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};
