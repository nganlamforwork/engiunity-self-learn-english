"use client";

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useCreateSimulationSession } from '@/hooks/features/use-speaking-sessions';
import { apiClient } from '@/lib/api-client';
import { cn } from '@/lib/utils';
import { CreateSpeakingSimulationSessionRequest, GradingMode, QuestionsSource, SpeakingSimulationContent } from '@/types/speaking-simulation';

import { AlertCircle, ArrowRight, CheckCircle2, Download, FileText, Upload } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Papa from 'papaparse';
import React, { useRef, useState } from 'react';
import { toast } from 'sonner';

interface CSVRow {
  part: string;
  type: string;
  question_text: string;
}

interface RowPreview {
  rowNumber: number;
  part: number;
  type: string;
  content: string;
  status: 'valid' | 'error';
  errorMessage?: string;
}

interface CreateCSVDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export const CreateCSVDialog: React.FC<CreateCSVDialogProps> = ({ open, onOpenChange, onSuccess }) => {
  const router = useRouter();
  const { mutate: createSession, isPending: isCreating } = useCreateSimulationSession();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [file, setFile] = useState<File | null>(null);
  const [rows, setRows] = useState<RowPreview[]>([]);
  const [name, setName] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [parsedContent, setParsedContent] = useState<SpeakingSimulationContent | null>(null);

  const downloadTemplate = async () => {
    try {
      const response = await apiClient.get('/api/v1/speaking/simulation/sessions/templates/csv', {
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'speaking_simulation_template.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      toast.error('Không thể tải tệp mẫu');
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (!selectedFile.name.endsWith('.csv')) {
        toast.error('Vui lòng chọn tệp CSV');
        return;
      }
      setFile(selectedFile);
      processFile(selectedFile);
    }
  };

  const processFile = (file: File) => {
    setIsProcessing(true);
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const data = results.data as any[];
        const previews: RowPreview[] = [];
        const content: any = {
          part1: { questions: [] },
          part2: { cueCard: { instructions: "", bulletPoints: [] } },
          part3: { questions: [] },
        };

        data.forEach((row, index) => {
          const part = parseInt(row.part);
          const type = row.type?.toLowerCase();
          const text = row.question_text || row.content || "";
          
          let status: 'valid' | 'error' = 'valid';
          let errorMessage = "";

          if (isNaN(part) || part < 1 || part > 3) {
            status = 'error';
            errorMessage = "Part không hợp lệ (1-3)";
          } else if (!text) {
            status = 'error';
            errorMessage = "Thiếu nội dung câu hỏi";
          }

          previews.push({
            rowNumber: index + 1,
            part,
            type,
            content: text,
            status,
            errorMessage
          });

          if (status === 'valid') {
            if (part === 1) content.part1.questions.push({ id: `p1-${index}`, questionText: text });
            else if (part === 2) {
              if (type === 'cuecard') content.part2.cueCard.instructions = text;
              else if (type === 'bullet') content.part2.cueCard.bulletPoints.push(text);
            }
            else if (part === 3) content.part3.questions.push({ id: `p3-${index}`, questionText: text });
          }
        });

        setRows(previews);
        setParsedContent(content);
        setIsProcessing(false);
      },
    });
  };

  const handleSubmit = () => {
    if (!parsedContent) return;

    const request: CreateSpeakingSimulationSessionRequest = {
      name,
      gradingMode: GradingMode.PER_PART,
      selectedParts: { 
        1: (parsedContent.part1?.questions?.length ?? 0) > 0,
        2: !!parsedContent.part2?.cueCard?.instructions,
        3: (parsedContent.part3?.questions?.length ?? 0) > 0,
      },
      questionsSource: QuestionsSource.CSV_IMPORT,
      content: parsedContent,
      metadata: {
        source: "CSV Import",
        difficulty: "Medium",
      },
    };

    createSession(request, {
      onSuccess: (data) => {
        onSuccess();
        router.push(`/learning/speaking/simulation/sessions/${data.id}`);
      },
    });
  };

  const resetState = () => {
    setFile(null);
    setRows([]);
    setParsedContent(null);
    setName("");
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col p-4 overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Upload size={20} className="text-primary" />
            Nhập câu hỏi từ CSV
          </DialogTitle>
          <DialogDescription>
            Tải lên tệp CSV theo mẫu để tạo phiên học nhanh chóng.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-hidden flex flex-col min-h-0">
          <div className="h-full flex flex-col min-h-0">
            <div className="flex-1 overflow-y-auto min-h-0 pr-2 space-y-6 pb-2">
              <div className="space-y-4">
                <div className="space-y-2">
                  <h3 className="text-sm font-bold text-primary">1. Tên phiên học</h3>
                  <Input 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="VD: Import Cambridge 18 Test 1..."
                    className="h-10"
                  />
                </div>
              </div>

              {!file ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-center gap-2 text-sm text-center">
                    <span className="text-muted-foreground">Sử dụng tệp CSV mẫu để bảm bảo định dạng chính xác.</span>
                    <Button variant="link" size="sm" onClick={downloadTemplate} className="h-auto p-0 font-bold text-primary">
                      Tải tệp mẫu <Download size={14} className="ml-1" />
                    </Button>
                  </div>
                  <div className="mx-auto p-8 rounded-xl border-2 border-dashed border-primary/20 hover:border-primary hover:bg-primary/5 transition-all group flex flex-col items-center justify-center text-center space-y-4 cursor-pointer"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                      <Upload size={28} />
                    </div>
                    <div>
                      <p className="font-bold text-lg">Chọn tệp CSV</p>
                      <p className="text-sm text-muted-foreground">Nhấp để duyệt hoặc kéo thả vào đây</p>
                    </div>
                    <input type="file" ref={fileInputRef} className="hidden" accept=".csv" onChange={handleFileSelect} />
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg border">
                    <div className="flex items-center gap-3">
                      <CheckCircle2 size={24} className="text-success"/>
                      <div>
                        <p className="font-bold text-sm truncate max-w-[300px]">{file.name}</p>
                        <p className="text-xs text-muted-foreground">{(file.size / 1024).toFixed(1)} KB</p>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm" onClick={resetState} disabled={isCreating}>Thay đổi tệp</Button>
                  </div>

                  <div className="space-y-3">
                    <h4 className="text-sm font-bold flex items-center gap-2">
                      <FileText size={16} /> Xem trước câu hỏi ({rows.length} dòng)
                    </h4>
                    <div className="border rounded-lg overflow-hidden max-h-[400px] overflow-y-auto">
                      <Table>
                        <TableHeader className="bg-muted/50 sticky top-0">
                          <TableRow>
                            <TableHead className="w-16">Dòng</TableHead>
                            <TableHead className="w-20">Part</TableHead>
                            <TableHead className="w-24">Loại</TableHead>
                            <TableHead>Nội dung</TableHead>
                            <TableHead className="w-24 text-right">Trạng thái</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {rows.map((row) => (
                            <TableRow key={row.rowNumber} className={cn(row.status === 'error' && "bg-destructive/5")}>
                              <TableCell className="text-xs text-muted-foreground">{row.rowNumber}</TableCell>
                              <TableCell><span className="font-bold">P{row.part}</span></TableCell>
                              <TableCell className="text-xs capitalize">{row.type || '-'}</TableCell>
                              <TableCell className="text-xs">{row.content}</TableCell>
                              <TableCell className="text-right">
                                {row.status === 'valid' ? (
                                  <span className="text-success text-xs font-bold flex items-center justify-end gap-1">
                                    <CheckCircle2 size={12} /> OK
                                  </span>
                                ) : (
                                  <span className="text-destructive text-xs font-bold flex items-center justify-end gap-1" title={row.errorMessage}>
                                    <AlertCircle size={12} /> Lỗi
                                  </span>
                                )}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t bg-background">
              <Button variant="ghost" onClick={() => (file ? resetState() : onOpenChange(false))} disabled={isCreating}>
                {file ? "Hủy tệp" : "Hủy bỏ"}
              </Button>
              <Button 
                onClick={handleSubmit} 
                disabled={!parsedContent || !name.trim() || rows.some(r => r.status === 'error') || isCreating}
                isLoading={isCreating}
                className="group"
                endIcon={<ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />}
              >
                Tạo Session
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
