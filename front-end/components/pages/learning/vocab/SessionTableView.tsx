"use client";

import React from 'react';
import { VocabSessionResponse } from '@/types/vocab';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MoreHorizontal, Play, Eye } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import Link from 'next/link';

interface SessionTableViewProps {
  sessions: VocabSessionResponse[];
}

export const SessionTableView = ({ sessions }: SessionTableViewProps) => {
  return (
    <div className="rounded-2xl border border-border/40 bg-white/30 dark:bg-zinc-900/40 overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent border-border/40 bg-secondary/10">
            <TableHead className="font-bold py-4">Chủ đề</TableHead>
            <TableHead className="font-bold">Trình độ</TableHead>
            <TableHead className="font-bold">Giai đoạn</TableHead>
            <TableHead className="font-bold">Trạng thái</TableHead>
            <TableHead className="font-bold">Ngày tạo</TableHead>
            <TableHead className="text-right font-bold pr-6">Thao tác</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sessions.map((session) => (
            <TableRow key={session.id} className="group hover:bg-white/50 dark:hover:bg-white/5 border-border/40 transition-colors">
              <TableCell className="py-4 font-medium">
                <div className="flex flex-col">
                  <span>{session.config.topic}</span>
                  {session.config.subTopic && (
                    <span className="text-xs text-muted-foreground font-normal">{session.config.subTopic}</span>
                  )}
                </div>
              </TableCell>
              <TableCell>
                <Badge variant="outline" className="rounded-lg bg-secondary/50 border-border/50 px-2 py-0">
                  {session.config.level}
                </Badge>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <div className={cn(
                    "w-1.5 h-1.5 rounded-full",
                    session.journey.currentPhase === 'DISCOVERY' ? "bg-blue-400" :
                    session.journey.currentPhase === 'CONTEXTUALIZATION' ? "bg-orange-400" : "bg-purple-400"
                  )} />
                  <span className="text-sm font-semibold">{session.journey.currentPhase}</span>
                </div>
              </TableCell>
              <TableCell>
                <Badge className={cn(
                  "rounded-full px-3 py-0.5 text-[10px] font-bold tracking-wider uppercase",
                  session.journey.overallStatus === 'NEW' ? "bg-blue-500/10 text-blue-500 shadow-none border-blue-500/20" :
                  session.journey.overallStatus === 'LEARNING' ? "bg-orange-500/10 text-orange-500 shadow-none border-orange-500/20" :
                  "bg-green-500/10 text-green-500 shadow-none border-green-500/20"
                )}>
                  {session.journey.overallStatus}
                </Badge>
              </TableCell>
              <TableCell className="text-muted-foreground font-medium text-sm">
                {format(new Date(session.createdAt), 'dd/MM/yyyy')}
              </TableCell>
              <TableCell className="text-right pr-6">
                <div className="flex items-center justify-end gap-2">
                  <Link href={`/learning/vocabulary/cam-method/sessions/${session.id}`}>
                    <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg hover:bg-primary/10 hover:text-primary transition-all">
                      <Play size={16} />
                    </Button>
                  </Link>
                  <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg">
                    <MoreHorizontal size={16} />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};
