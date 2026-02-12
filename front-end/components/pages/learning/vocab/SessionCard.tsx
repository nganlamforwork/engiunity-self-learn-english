import React from 'react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { VocabSessionResponse, SessionStatus, SessionPhase } from '@/types/vocab';
import { format } from 'date-fns';
import { 
  BookOpen, 
  Brain, 
  PenTool, 
  Calendar, 
  ArrowRight,
  Clock
} from 'lucide-react';
import Link from 'next/link';

interface SessionCardProps {
  session: VocabSessionResponse;
  onContinue?: (sessionId: string) => void;
}

const statusMap = {
  [SessionStatus.NEW]: { label: 'Mới', variant: 'outline' as const },
  [SessionStatus.LEARNING]: { label: 'Đang học', variant: 'secondary' as const },
  [SessionStatus.COMPLETED]: { label: 'Hoàn thành', variant: 'default' as const },
  [SessionStatus.ARCHIVED]: { label: 'Lưu trữ', variant: 'secondary' as const },
  [SessionStatus.DELETED]: { label: 'Đã xóa', variant: 'destructive' as const },
};

const phaseMap = {
  [SessionPhase.DISCOVERY]: { label: 'Khám phá', icon: BookOpen },
  [SessionPhase.CONTEXTUALIZATION]: { label: 'Ngữ cảnh hoá', icon: Brain },
  [SessionPhase.PRODUCTION]: { label: 'Tạo tác', icon: PenTool },
};

export const SessionCard: React.FC<SessionCardProps> = ({ session, onContinue }) => {
  const { config, journey, createdAt } = session;
  const PhaseIcon = phaseMap[journey.currentPhase].icon;
  const status = statusMap[journey.overallStatus];

  return (
    <Card className="overflow-hidden transition-all hover:shadow-md">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-lg font-bold capitalize">
          {config.topic}
        </CardTitle>
        <Badge variant={status.variant}>
          {status.label}
        </Badge>
      </CardHeader>
      <CardContent className="space-y-4">
        {config.subTopic && (
          <p className="text-sm text-muted-foreground">
            {config.subTopic}
          </p>
        )}
        
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-1 text-muted-foreground">
            <Badge variant="outline" className="font-mono">
              {config.level}
            </Badge>
          </div>
          <div className="flex items-center gap-1 text-muted-foreground">
            <span className="font-medium text-foreground">{config.wordCount}</span> từ
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-lg bg-secondary/30 p-2 text-sm">
          <PhaseIcon size={16} className="text-primary" />
          <span className="font-medium">Giai đoạn:</span>
          <span>{phaseMap[journey.currentPhase].label}</span>
        </div>

        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <Calendar size={12} />
            {format(new Date(createdAt), 'dd/MM/yyyy')}
          </div>
          <div className="flex items-center gap-1">
            <Clock size={12} />
            {format(new Date(createdAt), 'HH:mm')}
          </div>
        </div>
      </CardContent>
      <CardFooter className="bg-secondary/10 pt-4">
        <Button 
          className="w-full" 
          variant={journey.overallStatus === SessionStatus.COMPLETED ? 'outline' : 'default'}
          asChild
        >
          <Link href={`/learning/vocabulary/cam-method/sessions/${session.id}`}>
            {journey.overallStatus === SessionStatus.COMPLETED ? 'Xem lại' : 'Tiếp tục học'}
            <ArrowRight size={16} className="ml-2" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
};
