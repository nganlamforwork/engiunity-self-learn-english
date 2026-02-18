"use client";

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogBody,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from "@/components/ui/textarea";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";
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
  status: 'valid' | 'warn' | 'error';
  errorMessage?: string;
  warningMessage?: string;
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
  const [standards, setStandards] = useState({
    p1: { topic: "", subtopic: "" },
    p23: { topic: "", subtopic: "" }
  });

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 10;

  // Form State
  const [name, setName] = useState("");
  const [nameError, setNameError] = useState("");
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
          part1: { questions: [], responses: [], suggestionHistory: [] },
          part2: { cueCard: { instructions: "", bulletPoints: [], preparationTimeSeconds: 60 }, suggestionHistory: [] },
          part3: { questions: [], responses: [], suggestionHistory: [] },
        };

        const standards = {
          p1: { topic: "", subtopic: "" },
          p23: { topic: "", subtopic: "" }
        };
        let p2RowFound: number | null = null;

        // First pass: identify standards and Part 2 constraints
        data.forEach((row, index) => {
          const partValue = row["Part Number"] || row["part"];
          const part = parseInt(partValue);
          const topic = (row["Topic"] || row["topic"] || "").trim();
          const subtopic = (row["Subtopic"] || row["subtopic"] || "").trim();

          if (part === 1 && !standards.p1.topic && topic) {
            standards.p1 = { topic, subtopic };
          }
          if ((part === 2 || part === 3) && !standards.p23.topic && topic) {
            standards.p23 = { topic, subtopic };
          }
          
          if (part === 2 && p2RowFound === null) {
            p2RowFound = index + 1;
          }
        });

        // Second pass: build content and collect warnings
        data.forEach((row, index) => {
          const rowNum = index + 1;
          const partValue = row["Part Number"] || row["part"];
          const part = parseInt(partValue);
          const topic = (row["Topic"] || row["topic"] || "").trim();
          const subtopic = (row["Subtopic"] || row["subtopic"] || "").trim();
          const text = (row["Question content"] || row["question_text"] || row["content"] || "").trim();
          
          let status: 'valid' | 'warn' | 'error' = 'valid';
          let errorMessage = "";
          let warningMessage = "";

          if (isNaN(part) || part < 1 || part > 3) {
            status = 'error';
            errorMessage = "Part không hợp lệ (1-3)";
          } else if (!text) {
            status = 'error';
            errorMessage = "Thiếu nội dung";
          }

          if (status !== 'error') {
            if (part === 1) {
              if (standards.p1.topic && (topic !== standards.p1.topic || subtopic !== standards.p1.subtopic)) {
                status = 'warn';
                warningMessage = `Chủ đề sẽ được đổi thành ${standards.p1.topic}/${standards.p1.subtopic}`;
              }
              content.part1.questions.push({ id: `p1-${index}`, questionText: text });
            } else if (part === 2) {
              if (rowNum !== p2RowFound) {
                status = 'error';
                errorMessage = "Part 2 chỉ cho phép 1 câu hỏi. Dòng này sẽ bị bỏ qua.";
              } else {
                if (standards.p23.topic && (topic !== standards.p23.topic || subtopic !== standards.p23.subtopic)) {
                  status = 'warn';
                  warningMessage = `Chủ đề sẽ được đổi thành ${standards.p23.topic}/${standards.p23.subtopic}`;
                }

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
              }
            } else if (part === 3) {
              if (standards.p23.topic && (topic !== standards.p23.topic || subtopic !== standards.p23.subtopic)) {
                status = 'warn';
                warningMessage = `Chủ đề sẽ được đổi thành ${standards.p23.topic}/${standards.p23.subtopic}`;
              }
              content.part3.questions.push({ id: `p3-${index}`, questionText: text });
            }
          }

          previews.push({
            rowNumber: rowNum,
            part,
            topic,
            subtopic,
            content: text,
            status,
            errorMessage,
            warningMessage
          });
        });

        // Override topics in content using standard values
        if (standards.p1.topic) {
          // Internal storage in content doesn't strictly hold topic per question yet, 
          // but we use standards.p1 and standards.p23 for the session creation if needed.
          // Note: The SpeakingSimulationContent structure usually stores questions as {id, text}.
          // Topic info is typically at session level or metadata.
        }

        setRows(previews);
        setParsedContent(content);
        setStandards(standards);
        setIsProcessing(false);
        setStep(2);
        setCurrentPage(1); // Reset to first page
        
        if (!name) {
          const firstTopic = standards.p1.topic || standards.p23.topic || "CSV";
          setName(`${firstTopic} - Speaking Session`);
        }
        if (!source) setSource(file.name);
      },
    });
  };

  const handleSubmit = () => {
    if (!name.trim()) {
      setNameError("Vui lòng nhập tên phiên học");
      return;
    }
    setNameError("");

    if (!parsedContent) return;

    const selectedParts = { 
      1: (parsedContent.part1.questions.length) > 0,
      2: !!parsedContent.part2.cueCard.instructions,
      3: (parsedContent.part3.questions.length) > 0,
    };

    if (!Object.values(selectedParts).some(v => v)) {
      toast.error("Tệp CSV không chứa câu hỏi hợp lệ cho bất kỳ phần nào.");
      return;
    }

    const request: CreateSpeakingSimulationSessionRequest = {
      name,
      gradingMode,
      selectedParts,
      questionsSource: QuestionsSource.CSV_IMPORT,
      content: parsedContent,
      part1Topic: standards.p1.topic,
      part1Subtopic: standards.p1.subtopic,
      part2And3Topic: standards.p23.topic,
      part2And3Subtopic: standards.p23.subtopic,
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
    setStandards({
      p1: { topic: "", subtopic: "" },
      p23: { topic: "", subtopic: "" }
    });
    setName("");
    setStep(1);
    setCurrentPage(1);
    setSource("");
    setNotes("");
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={cn(
        "max-h-[90vh] flex flex-col transition-all duration-500 ease-in-out overflow-hidden p-6",
        step === 1 ? "max-w-xl" : "max-w-5xl"
      )}>
          <DialogHeader>
            <DialogTitle>
              <Upload size={22} className="text-primary" />
              Nhập câu hỏi từ CSV
            </DialogTitle>
            <DialogDescription>
              {step === 1 ? "Tải lên tệp CSV theo mẫu để tạo phiên học nhanh chóng." : "Kiểm tra lại dữ liệu và cấu hình thông tin phiên học."}
            </DialogDescription>
          </DialogHeader>

          <DialogBody>
            {step === 1 ? (
              <div className="animate-in fade-in zoom-in-95 duration-300 space-y-4">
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
                  <div className="h-16 w-16 rounded-full bg-primary-subtle flex items-center justify-center text-primary mb-4 group-hover:scale-110 transition-transform">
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
              <div className="animate-in fade-in slide-in-from-right-4 duration-300 space-y-4">
                {/* Section 1: Session Name */}
                <div className="space-y-2">
                  <h3 className="text-sm font-bold text-primary flex items-center gap-1">1. Tên phiên học <span className="text-destructive">*</span></h3>
                  <Input 
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (e.target.value.trim()) setNameError("");
                    }}
                    placeholder="VD: IELTS Mock Test 01..."
                    className={cn("h-10", nameError && "border-destructive focus-visible:ring-destructive")}
                  />
                  {nameError && (
                    <p className="text-xs font-medium text-destructive mt-1">
                      {nameError}
                    </p>
                  )}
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
                    <div className="flex items-center gap-4 text-xs font-bold">
                      <TooltipProvider>
                        <Tooltip delayDuration={300}>
                          <TooltipTrigger asChild>
                            <span className="flex items-center gap-1.5 text-success cursor-help hover:opacity-80 transition-opacity">
                                <CheckCircle2 size={14} /> 
                                {rows.filter(r => r.status === 'valid').length} OK
                            </span>
                          </TooltipTrigger>
                          <TooltipContent className="bg-success-subtle border-success/30 text-success font-medium">
                            <p>Sẽ được gửi API để tạo câu hỏi.</p>
                          </TooltipContent>
                        </Tooltip>

                        {rows.some(r => r.status === 'warn') && (
                          <Tooltip delayDuration={300}>
                            <TooltipTrigger asChild>
                              <span className="flex items-center gap-1.5 text-warning cursor-help hover:opacity-80 transition-opacity">
                                  <AlertCircle size={14} /> 
                                  {rows.filter(r => r.status === 'warn').length} Cảnh báo
                              </span>
                            </TooltipTrigger>
                            <TooltipContent className="bg-warning-subtle border-warning/30 text-warning font-medium">
                              <p>Sẽ được gửi API nhưng một số thông tin (như Topic) đã được tự động điều chỉnh.</p>
                            </TooltipContent>
                          </Tooltip>
                        )}

                        {rows.some(r => r.status === 'error') && (
                          <Tooltip delayDuration={300}>
                            <TooltipTrigger asChild>
                              <span className="flex items-center gap-1.5 text-destructive cursor-help hover:opacity-80 transition-opacity">
                                  <AlertCircle size={14} /> 
                                  {rows.filter(r => r.status === 'error').length} Lỗi
                              </span>
                            </TooltipTrigger>
                            <TooltipContent className="bg-destructive-subtle border-destructive/30 text-destructive font-medium">
                              <p>Dòng này sẽ bị bỏ qua và KHÔNG gửi API do lỗi dữ liệu.</p>
                            </TooltipContent>
                          </Tooltip>
                        )}
                      </TooltipProvider>

                      <Button variant="ghost" size="xs" onClick={resetState} startIcon={<Upload size={12} />}>
                        Thay tệp
                      </Button>
                    </div>
                  </div>
                  
                  <div className="rounded-xl border bg-card shadow-sm overflow-hidden flex flex-col">
                      <Table>
                        <TableHeader className="sticky top-0 bg-background z-10 shadow-sm">
                                <TableRow className="bg-muted/50">
                            <TableHead className="w-16 h-10 px-4 text-xs font-semibold text-muted-foreground">Dòng</TableHead>
                            <TableHead className="w-20 h-10 px-4 text-xs font-semibold text-muted-foreground">Part</TableHead>
                            <TableHead className="min-w-[250px] h-10 px-4 text-xs font-semibold text-muted-foreground">Nội dung câu hỏi</TableHead>
                            <TableHead className="w-28 h-10 px-4 text-xs font-semibold text-muted-foreground">Chủ đề</TableHead>
                            <TableHead className="w-28 h-10 px-4 text-xs font-semibold text-muted-foreground">Chủ đề phụ</TableHead>
                            <TableHead className="w-40 h-10 px-4 text-xs font-semibold text-muted-foreground text-right">Trạng thái</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {rows
                            .slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE)
                            .map((row) => (
                            <TableRow key={row.rowNumber} className={cn(
                              "hover:bg-muted transition-colors border-b last:border-0", 
                              row.status === 'warn' && "bg-warning/5 hover:bg-warning/10",
                              row.status === 'error' && "bg-destructive/5 hover:bg-destructive/10"
                            )}>
                              <TableCell className="px-4 py-3 font-mono text-xs text-muted-foreground tabular-nums">{row.rowNumber}</TableCell>
                              <TableCell className="px-4 py-3">
                                <Badge variant="info" size="xs" mode="subtle">
                                  PART {row.part}
                                </Badge>
                              </TableCell>
                              <TableCell className="px-4 py-3">
                                <div className="text-[13px] font-medium leading-relaxed whitespace-pre-wrap break-words">{row.content}</div>
                              </TableCell>
                              <TableCell className="px-4 py-3 text-xs text-muted-foreground italic break-words">{row.topic || '-'}</TableCell>
                              <TableCell className="px-4 py-3 text-xs text-muted-foreground italic break-words">{row.subtopic || '-'}</TableCell>
                              <TableCell className="px-4 py-3 text-right">
                                {row.status === 'valid' && (
                                  <span className="inline-flex items-center gap-1.5 text-success font-bold text-xs uppercase">
                                    <CheckCircle2 size={13} strokeWidth={2.5} />
                                    OK
                                  </span>
                                )} 
                                {row.status === 'warn' && (
                                  <div className="flex flex-col items-end gap-0.5">
                                    <span className="inline-flex items-center gap-1.5 text-warning font-bold text-xs uppercase">
                                      <AlertCircle size={13} strokeWidth={2.5} />
                                      Cảnh báo
                                    </span>
                                    <span className="text-[10px] text-muted-foreground leading-tight text-right">{row.warningMessage}</span>
                                  </div>
                                )}
                                {row.status === 'error' && (
                                  <div className="flex flex-col items-end gap-0.5">
                                    <span className="inline-flex items-center gap-1.5 text-destructive font-bold text-xs uppercase">
                                      <AlertCircle size={13} strokeWidth={2.5} />
                                      Lỗi
                                    </span>
                                    <span className="text-[10px] text-destructive/80 leading-tight text-right">{row.errorMessage}</span>
                                  </div>
                                )}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>

                      {rows.length > ITEMS_PER_PAGE && (
                        <div className="flex items-center justify-between px-4 py-2 border-t bg-muted/50">
                          <div className="text-xs text-muted-foreground font-medium">
                            Hiển thị {Math.min((currentPage - 1) * ITEMS_PER_PAGE + 1, rows.length)} - {Math.min(currentPage * ITEMS_PER_PAGE, rows.length)} của {rows.length}
                          </div>
                          <div className="flex items-center gap-2">
                            <Button 
                              variant="ghost" 
                              size="xs" 
                              disabled={currentPage === 1}
                              onClick={() => setCurrentPage(prev => prev - 1)}
                            >
                              <ArrowLeft size={14} />
                            </Button>
                            <span className="text-xs font-bold tabular-nums text-center">
                              {currentPage} / {Math.ceil(rows.length / ITEMS_PER_PAGE)}
                            </span>
                            <Button 
                              variant="ghost" 
                              size="xs" 
                              disabled={currentPage === Math.ceil(rows.length / ITEMS_PER_PAGE)}
                              onClick={() => setCurrentPage(prev => prev + 1)}
                            >
                              <ArrowRight size={14} />
                            </Button>
                          </div>
                        </div>
                      )}
                  </div>
                </div>
              </div>
            )}
          </DialogBody>

          <DialogFooter>
            <Button variant="ghost" onClick={step === 1 ? () => onOpenChange(false) : () => setStep(1)} disabled={isCreating} startIcon={step === 2 && <ArrowLeft size={16} />}>
              {step === 1 ? "Hủy bỏ" : "Quay lại"}
            </Button>
            <Button 
              onClick={step === 1 ? () => {} : handleSubmit} 
              className="group px-8 font-bold" 
              isLoading={isCreating} 
              disabled={isCreating || (step === 2 && (rows.length === 0 || rows.some(r => r.status === 'error') || !Object.values({ 
                1: (parsedContent?.part1.questions.length || 0) > 0,
                2: !!parsedContent?.part2.cueCard.instructions,
                3: (parsedContent?.part3.questions.length || 0) > 0,
              }).some(v => v))) || (step === 1 && !file)}
              endIcon={step === 2 && <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />}
            >
              {step === 1 ? (
                <>Tiếp theo</>
              ) : (
                "Hoàn tất và Tạo"
              )}
            </Button>
          </DialogFooter>
    </DialogContent>
    </Dialog>
  );
};

