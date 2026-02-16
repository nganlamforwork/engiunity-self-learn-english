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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from "@/components/ui/textarea";
import { useCreateSimulationSession } from '@/hooks/features/use-speaking-sessions';
import { speakingSimulationService } from '@/lib/services/speaking-simulation-service';
import { cn } from '@/lib/utils';
import {
  CreateSpeakingSimulationSessionRequest,
  GradingMode,
  QuestionsSource,
  SpeakingDifficulty,
  SpeakingSimulationContent
} from '@/types/speaking-simulation';
import { format } from 'date-fns';
import { AlertCircle, ArrowLeft, ArrowRight, CheckCircle2, FileText, Upload } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Papa from 'papaparse';
import React, { useRef, useState } from 'react';
import { toast } from 'sonner';
import { GradingModeSelector } from '../GradingModeSelector';

interface RowPreview {
  rowNumber: number;
  part: number;
  topic?: string;
  subtopic?: string;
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
  
  const [step, setStep] = useState(1);
  const [file, setFile] = useState<File | null>(null);
  const [rows, setRows] = useState<RowPreview[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [parsedContent, setParsedContent] = useState<SpeakingSimulationContent | null>(null);

  // Form State
  const [name, setName] = useState("");
  const [gradingMode, setGradingMode] = useState<GradingMode>(GradingMode.PER_PART);
  const [difficulty, setDifficulty] = useState<SpeakingDifficulty>(SpeakingDifficulty.NONE);
  const [source, setSource] = useState("");
  const [notes, setNotes] = useState("");

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile) {
      if (!droppedFile.name.endsWith('.csv')) {
        toast.error('Vui lòng chọn tệp CSV');
        return;
      }
      setFile(droppedFile);
      processFile(droppedFile);
    }
  };

  const downloadTemplate = () => {
    const blob = speakingSimulationService.generateImportTemplateBlob();
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'engiunity_speaking_template.csv');
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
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
        const content: SpeakingSimulationContent = {
          part1: { questions: [], responses: [] },
          part2: { cueCard: { instructions: "", bulletPoints: [], preparationTimeSeconds: 60 } },
          part3: { questions: [], responses: [] },
        };

        let firstTopic1 = "";
        let firstSubtopic1 = "";
        let firstTopic23 = "";
        let firstSubtopic23 = "";

        data.forEach((row, index) => {
          const partValue = row["Part Number"] || row["part"];
          const part = parseInt(partValue);
          const topic = row["Topic"] || row["topic"];
          const subtopic = row["Subtopic"] || row["subtopic"];
          const text = row["Question content"] || row["question_text"] || row["content"] || "";
          
          let status: 'valid' | 'error' = 'valid';
          let errorMessage = "";

          if (isNaN(part) || part < 1 || part > 3) {
            status = 'error';
            errorMessage = "Part không hợp lệ (1-3)";
          } else if (!text) {
            status = 'error';
            errorMessage = "Thiếu nội dung";
          }

          previews.push({
            rowNumber: index + 1,
            part,
            topic,
            subtopic,
            content: text,
            status,
            errorMessage
          });

          if (status === 'valid') {
            if (part === 1) {
              content.part1.questions.push({ id: `p1-${index}`, questionText: text });
              if (!firstTopic1) firstTopic1 = topic;
              if (!firstSubtopic1) firstSubtopic1 = subtopic;
            } else if (part === 2) {
              // Part 2 text might contain combined instructions and bullet points
              const lines = text.split('\n');
              const instructions = lines.find((l: string) => !l.trim().startsWith('-')) || lines[0] || "";
              const bulletPoints = lines
                .filter((l: string) => l.trim().startsWith('-'))
                .map((l: string) => l.trim().substring(1).trim());

              content.part2.cueCard = {
                instructions,
                bulletPoints: bulletPoints.length > 0 ? bulletPoints : (lines.length > 1 ? lines.slice(1).map((l: string) => l.trim()) : []),
                preparationTimeSeconds: 60
              };
              if (!firstTopic23) firstTopic23 = topic;
              if (!firstSubtopic23) firstSubtopic23 = subtopic;
            } else if (part === 3) {
              content.part3.questions.push({ id: `p3-${index}`, questionText: text });
              if (!firstTopic23) firstTopic23 = topic;
              if (!firstSubtopic23) firstSubtopic23 = subtopic;
            }
          }
        });

        setRows(previews);
        setParsedContent(content);
        setIsProcessing(false);
        setStep(2);

        // Auto-fill metadata if possible
        if (!name) {
          const dateStr = format(new Date(), 'dd/MM/yyyy');
          setName(`Imported Session ${dateStr}`);
        }
        if (!source) setSource(file.name);
      },
    });
  };

  const handleSubmit = () => {
    if (!parsedContent) return;

    const request: CreateSpeakingSimulationSessionRequest = {
      name,
      gradingMode,
      selectedParts: { 
        1: (parsedContent.part1.questions.length) > 0,
        2: !!parsedContent.part2.cueCard.instructions,
        3: (parsedContent.part3.questions.length) > 0,
      },
      questionsSource: QuestionsSource.CSV_IMPORT,
      content: parsedContent,
      metadata: {
        source: source || "CSV Import",
        difficulty,
        notes,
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
    setStep(1);
    setSource("");
    setNotes("");
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={cn(
        "max-h-[90vh] flex flex-col transition-all duration-500 ease-in-out overflow-hidden p-0",
        step === 1 ? "max-w-xl" : "max-w-5xl"
      )}>
        <div className="p-6 flex flex-col h-full min-h-0">
          <DialogHeader className="mb-4">
            <DialogTitle className="flex items-center gap-2 text-xl">
              <Upload size={22} className="text-primary" />
              Nhập câu hỏi từ CSV
            </DialogTitle>
            <DialogDescription>
              {step === 1 ? "Tải lên tệp CSV theo mẫu để tạo phiên học nhanh chóng." : "Kiểm tra lại dữ liệu và cấu hình thông tin phiên học."}
            </DialogDescription>
          </DialogHeader>

        <div className="flex-1 overflow-hidden flex flex-col min-h-0">
          <div className="h-full flex flex-col min-h-0">
            <div className="flex-1 overflow-y-auto min-h-0 pr-2 space-y-6 pb-2">
              {step === 1 ? (
                <div className="space-y-4 animate-in fade-in zoom-in-95 duration-300">
                  <div className="flex items-center justify-center gap-2 text-sm">
                    <span className="text-muted-foreground">Chưa có tệp chuẩn?</span>
                    <Button variant="link" size="sm" onClick={downloadTemplate} className="h-auto p-0 font-bold text-primary">
                      Tải tệp mẫu tại đây
                    </Button>
                  </div>
                  <div className="flex flex-col items-center justify-center p-8 rounded-2xl border-2 border-dashed border-primary/20 hover:border-primary/40 hover:bg-primary/5 transition-all cursor-pointer group"
                    onClick={() => fileInputRef.current?.click()}
                    onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); }}
                    onDrop={handleDrop}
                  >
                    <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-4 group-hover:scale-110 transition-transform">
                      <Upload size={32} />
                    </div>
                    <div className="text-center space-y-1">
                      <p className="font-bold text-lg">Kéo thả tệp vào đây</p>
                      <p className="text-sm text-muted-foreground">Hoặc nhấp để chọn tệp từ máy tính</p>
                    </div>
                    <input type="file" ref={fileInputRef} className="hidden" accept=".csv" onChange={handleFileSelect} />
                  </div>
                </div>
              ) : (
                <div className="flex-1 overflow-y-auto pr-2 min-h-0 -mr-2 space-y-6 scrollbar-thin scrollbar-thumb-muted-foreground/20 hover:scrollbar-thumb-muted-foreground/40 transition-all">
                  <div className="animate-in fade-in slide-in-from-right-4 duration-300 space-y-6 pb-4">
                    {/* Section 1: Session Name */}
                    <div className="space-y-2">
                      <h3 className="text-sm font-bold text-primary">1. Tên phiên học</h3>
                      <Input 
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="VD: IELTS Mock Test 01..."
                        className="h-10"
                      />
                    </div>

                    {/* Section 2: Grading Mode */}
                    <div className="space-y-2">
                      <h3 className="text-sm font-bold text-primary">2. Chế độ đánh giá</h3>
                      <GradingModeSelector
                        value={gradingMode}
                        onChange={setGradingMode}
                      />
                    </div>

                    {/* Section 3: Additional Info */}
                    <div className="space-y-2">
                      <h3 className="text-sm font-bold text-primary">3. Thông tin bổ sung</h3>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">Nguồn</label>
                          <Input 
                            value={source}
                            onChange={(e) => setSource(e.target.value)}
                            placeholder="VD: Cambridge 17..."
                            className="h-10"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">Độ khó</label>
                          <Select value={difficulty} onValueChange={(v) => setDifficulty(v as SpeakingDifficulty)}>
                            <SelectTrigger className="h-10">
                              <SelectValue placeholder="Chọn độ khó" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value={SpeakingDifficulty.NONE}>Không chọn</SelectItem>
                              <SelectItem value={SpeakingDifficulty.EASY}>Easy (Dễ)</SelectItem>
                              <SelectItem value={SpeakingDifficulty.MEDIUM}>Medium (Trung bình)</SelectItem>
                              <SelectItem value={SpeakingDifficulty.HARD}>Hard (Khó)</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="col-span-2 space-y-1.5">
                          <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">Ghi chú</label>
                          <Textarea 
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            placeholder="Ghi chú cá nhân..."
                            rows={3}
                            className="resize-none"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Section 4: Question Preview (Bottom) */}
                    <div className="space-y-3 flex flex-col min-h-0">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-bold flex items-center gap-2">
                          <FileText size={16} /> Danh sách câu hỏi ({rows.length} dòng)
                        </h4>
                        <div className="flex items-center gap-4 text-xs">
                          <span className="flex items-center gap-1 text-success font-bold">
                              <CheckCircle2 size={12} /> {rows.filter(r => r.status === 'valid').length} OK
                          </span>
                          {rows.some(r => r.status === 'error') && (
                              <span className="flex items-center gap-1 text-destructive font-bold">
                                  <AlertCircle size={12} /> {rows.filter(r => r.status === 'error').length} Lỗi
                              </span>
                          )}
                          <Button variant="ghost" size="xs" onClick={resetState} className="ml-2" startIcon={<Upload size={14} />}>
                            Thay tệp
                          </Button>
                        </div>
                      </div>
                      
                      <div className="border border-border/60 rounded-xl overflow-hidden bg-background shadow-sm">
                        <div className="max-h-[350px] overflow-auto">
                          <Table>
                            <TableHeader className="sticky top-0 bg-muted/80 backdrop-blur-md z-10 shadow-sm">
                              <TableRow className="hover:bg-transparent border-b">
                                <TableHead className="w-16 h-10 px-4 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Dòng</TableHead>
                                <TableHead className="w-20 h-10 px-4 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Part</TableHead>
                                <TableHead className="min-w-[300px] h-10 px-4 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Nội dung câu hỏi</TableHead>
                                <TableHead className="w-32 h-10 px-4 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Chủ đề</TableHead>
                                <TableHead className="w-32 h-10 px-4 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Chủ đề con</TableHead>
                                <TableHead className="w-24 h-10 px-4 text-[11px] font-bold uppercase tracking-wider text-muted-foreground text-right">Trạng thái</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {rows.map((row) => (
                                <TableRow key={row.rowNumber} className={cn(
                                  "hover:bg-muted/30 transition-colors border-b last:border-0", 
                                  row.status === 'error' && "bg-destructive/5 hover:bg-destructive/10"
                                )}>
                                  <TableCell className="px-4 py-3.5 font-mono text-xs text-muted-foreground tabular-nums">{row.rowNumber}</TableCell>
                                  <TableCell className="px-4 py-3.5">
                                    <span className="inline-flex items-center px-1.5 py-0.5 rounded-md bg-primary/10 text-primary text-[10px] font-bold">
                                      PART {row.part}
                                    </span>
                                  </TableCell>
                                  <TableCell className="px-4 py-3.5">
                                    <div className="text-sm font-medium leading-relaxed whitespace-pre-wrap">{row.content}</div>
                                  </TableCell>
                                  <TableCell className="px-4 py-3.5 text-xs text-muted-foreground italic">{row.topic || '-'}</TableCell>
                                  <TableCell className="px-4 py-3.5 text-xs text-muted-foreground italic">{row.subtopic || '-'}</TableCell>
                                  <TableCell className="px-4 py-3.5 text-right">
                                    {row.status === 'valid' ? (
                                      <span className="inline-flex items-center gap-1.5 text-success font-bold text-xs uppercase tracking-tight">
                                        <CheckCircle2 size={13} strokeWidth={2.5} />
                                        OK
                                      </span>
                                    ) : (
                                      <span className="inline-flex items-center gap-1.5 text-destructive font-bold text-xs uppercase tracking-tight" title={row.errorMessage}>
                                        <AlertCircle size={13} strokeWidth={2.5} />
                                        Lỗi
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
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3 pt-4 mt-2 border-t bg-background">
              <Button variant="ghost" onClick={step === 1 ? () => onOpenChange(false) : () => setStep(1)} disabled={isCreating} startIcon={step === 2 && <ArrowLeft size={16} />}>
                {step === 1 ? "Hủy bỏ" : "Quay lại"}
              </Button>
              <Button 
                onClick={step === 1 ? () => {} : handleSubmit} 
                className="group px-8 font-bold" 
                isLoading={isCreating} 
                disabled={isCreating || (step === 2 && (rows.length === 0 || rows.some(r => r.status === 'error'))) || (step === 1 && !file)}
              >
                {step === 1 ? (
                  <>Tiếp theo <ArrowRight size={18} className="ml-2 transition-transform group-hover:translate-x-1" /></>
                ) : (
                  "Hoàn tất và Tạo"
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </DialogContent>
    </Dialog>
  );
};

