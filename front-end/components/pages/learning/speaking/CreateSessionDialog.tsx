"use client";

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { QuestionsSource } from '@/types/speaking-simulation';
import { FileText, Plus, Sparkles, Upload } from 'lucide-react';
import React, { useState } from 'react';
import { AIWorkflow } from './creation/AIWorkflow';
import { CSVWorkflow } from './creation/CSVWorkflow';
import { ManualWorkflow } from './creation/ManualWorkflow';

export const CreateSessionDialog: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [source, setSource] = useState<QuestionsSource>(QuestionsSource.AI_GENERATED);

  const handleSuccess = () => {
    setOpen(false);
  };

  const getTitle = () => {
    switch (source) {
      case QuestionsSource.AI_GENERATED: return "Tạo phiên học bằng AI";
      case QuestionsSource.MANUAL: return "Tạo phiên học thủ công";
      case QuestionsSource.CSV_IMPORT: return "Nhập câu hỏi từ CSV";
      default: return "Tạo phiên học mới";
    }
  };

  const getDescription = () => {
    switch (source) {
      case QuestionsSource.AI_GENERATED: return "Hệ thống sẽ tự động tạo gói câu hỏi dựa trên chủ đề bạn chọn.";
      case QuestionsSource.MANUAL: return "Tự điền thôgn tin cấu hình và câu hỏi cho từng Part.";
      case QuestionsSource.CSV_IMPORT: return "Tải lên tệp CSV theo mẫu để tạo phiên học nhanh chóng.";
      default: return "";
    }
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button startIcon={<Plus size={18} />}>
            Tạo phiên mới
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-[200px]">
          <DropdownMenuItem onClick={() => { setSource(QuestionsSource.AI_GENERATED); setOpen(true); }}>
            <Sparkles className="mr-2 h-4 w-4 text-primary" />
            Tạo bằng AI
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => { setSource(QuestionsSource.MANUAL); setOpen(true); }}>
            <FileText className="mr-2 h-4 w-4 text-primary" />
            Nhập thủ công
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => { setSource(QuestionsSource.CSV_IMPORT); setOpen(true); }}>
            <Upload className="mr-2 h-4 w-4 text-primary" />
            Nhập từ CSV
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-[800px] max-h-[90vh] flex flex-col p-4 overflow-hidden">
            <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {source === QuestionsSource.AI_GENERATED && <Sparkles size={20} className="text-primary" />}
              {source === QuestionsSource.MANUAL && <FileText size={20} className="text-primary" />}
              {source === QuestionsSource.CSV_IMPORT && <Upload size={20} className="text-primary" />}
              {getTitle()}
            </DialogTitle>
            <DialogDescription>
              {getDescription()}
            </DialogDescription>
          </DialogHeader>

          <div className="flex-1 overflow-hidden flex flex-col min-h-0">
            {source === QuestionsSource.AI_GENERATED && (
              <AIWorkflow onSuccess={handleSuccess} onCancel={() => setOpen(false)} />
            )}
            {source === QuestionsSource.MANUAL && (
              <ManualWorkflow onSuccess={handleSuccess} onCancel={() => setOpen(false)} />
            )}
            {source === QuestionsSource.CSV_IMPORT && (
              <CSVWorkflow onSuccess={handleSuccess} onCancel={() => setOpen(false)} />
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};
