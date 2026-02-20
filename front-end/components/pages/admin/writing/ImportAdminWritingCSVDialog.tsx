"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { adminWritingService } from "@/lib/services/admin-writing-service";
import { cn } from "@/lib/utils";
import type { TaskType, WritingTaskDifficulty, WritingTaskSubtype } from "@/types/writing";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FileText,
  Loader2,
  Upload,
  XCircle
} from "lucide-react";
import Papa from "papaparse";
import React, { useRef, useState } from "react";
import { toast } from "sonner";

const ITEMS_PER_PAGE = 10;

interface RowPreview {
  rowNumber: number;
  name?: string;
  taskType: string;
  body: string;
  topic?: string;
  subtopic?: string;
  difficulty?: string;
  sourceLabel?: string;
  status: "pending" | "validating" | "valid" | "processing" | "success" | "error";
  errorMessage?: string;
}

interface AdminWritingCSVDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

const TEMPLATE_HEADERS = [
  "Name",
  "Task Type",
  "Body",
  "Topic",
  "Subtopic",
  "Difficulty",
  "Source Label",
];

const EXAMPLE_ROWS = [
  [
    "GDP Growth Chart",
    "TASK_1",
    "The bar chart shows the GDP growth of three countries from 2000 to 2010...",
    "Economy",
    "GDP",
    "EASY",
    "Practice Test 01",
  ],
  [
    "Environment Essay",
    "TASK_2",
    "Some people think that global warming is the most serious issue...",
    "Environment",
    "Climate Change",
    "MEDIUM",
    "Cambridge 17",
  ],
];

export function ImportAdminWritingCSVDialog({
  open,
  onOpenChange,
  onSuccess,
}: AdminWritingCSVDialogProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState(1);
  const [file, setFile] = useState<File | null>(null);
  const [rows, setRows] = useState<RowPreview[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);

  const resetState = () => {
    setFile(null);
    setRows([]);
    setStep(1);
    setIsProcessing(false);
    setProgress(0);
    setCurrentPage(1);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const downloadTemplate = () => {
    const csvData = Papa.unparse({
      fields: TEMPLATE_HEADERS,
      data: EXAMPLE_ROWS,
    }, {
      quotes: true, // Force quotes for all fields to handle commas safely
    });
    const csvContent = "\uFEFF" + csvData;
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "engiunity_writing_tasks_template.csv");
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (!selectedFile.name.endsWith(".csv")) {
        toast.error("Vui lòng chọn tệp CSV");
        return;
      }
      setFile(selectedFile);
      processFile(selectedFile);
    }
  };

  const processFile = (file: File) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const data = results.data as any[];
        const previews: RowPreview[] = data.map((row, index) => {
          const taskType = (row["Task Type"] || row["taskType"] || "").trim().toUpperCase();
          const body = (row["Body"] || row["body"] || "").trim().replace(/\\n/g, '\n');
          const difficulty = (row["Difficulty"] || row["difficulty"] || "").trim().toUpperCase();

          let errorMessage = "";
          if (!body) errorMessage = "Thiếu nội dung (Body)";
          else if (taskType !== "TASK_1" && taskType !== "TASK_2")
            errorMessage = "Loại đề không hợp lệ (TASK_1 hoặc TASK_2)";

          return {
            rowNumber: index + 1,
            name: (row["Name"] || row["name"] || "").trim(),
            taskType,
            body,
            topic: (row["Topic"] || row["topic"] || "").trim(),
            subtopic: (row["Subtopic"] || row["subtopic"] || "").trim(),
            difficulty: ["EASY", "MEDIUM", "HARD"].includes(difficulty) ? difficulty : undefined,
            sourceLabel: (row["Source Label"] || row["sourceLabel"] || "").trim(),
            status: errorMessage ? "error" : "valid",
            errorMessage,
          };
        });

        setRows(previews);
        setStep(2);
      },
      error: (error) => {
        toast.error(`Lỗi khi đọc file: ${error.message}`);
      },
    });
  };

  const handleSubmit = async () => {
    // Capture the current rows that are eligible for processing
    const rowsToProcess = rows.map((r, index) => ({ ...r, index }))
      .filter(r => r.status === "valid" || r.status === "pending");

    if (rowsToProcess.length === 0) return;

    setIsProcessing(true);
    setProgress(0);
    let completed = 0;

    // Mark all eligible rows as pending in the UI first
    setRows(prev => prev.map(r => 
      (r.status === 'valid') ? { ...r, status: 'pending' } : r
    ));

    for (const rowToProcess of rowsToProcess) {
      const i = rowToProcess.index;
      
      // Update UI to show this row is being processed
      setRows((prev) =>
        prev.map((r, idx) => (idx === i ? { ...r, status: "processing" } : r))
      );

      try {
        await adminWritingService.createTask({
          body: rowToProcess.body,
          taskType: rowToProcess.taskType as TaskType,
          name: rowToProcess.name || undefined,
          topic: rowToProcess.topic || "",
          subtopic: rowToProcess.subtopic || undefined,
          difficulty: rowToProcess.difficulty as WritingTaskDifficulty || undefined,
          sourceLabel: rowToProcess.sourceLabel || undefined,
          taskSubtype: "UNKNOWN" as WritingTaskSubtype,
        });

        setRows((prev) =>
          prev.map((r, idx) => (idx === i ? { ...r, status: "success" } : r))
        );
      } catch (error: any) {
        setRows((prev) =>
          prev.map((r, idx) => (idx === i ? { ...r, status: "error", errorMessage: error.response?.data?.message || "Lỗi hệ thống" } : r))
        );
      }

      completed++;
      setProgress(Math.round((completed / rowsToProcess.length) * 100));

      // Small delay to allow UI to breathe and avoid burst
      if (completed < rowsToProcess.length) {
        await new Promise((resolve) => setTimeout(resolve, 200));
      }
    }

    setIsProcessing(false);
    toast.success(`Đã xử lý xong ${rowsToProcess.length} dòng.`);
    onSuccess();
    
    // Auto close after a short delay so user can see completion state
    setTimeout(() => {
      onOpenChange(false);
      resetState();
    }, 1500);
  };

  return (
    <Dialog open={open} onOpenChange={(v) => {
      if (!isProcessing) {
        if (!v) resetState();
        onOpenChange(v);
      }
    }}>
      <DialogContent className={cn(
        "max-h-[90vh] flex flex-col transition-all duration-500 ease-in-out overflow-hidden p-6",
        step === 1 ? "max-w-xl" : "max-w-5xl"
      )}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Upload size={22} className="text-primary" />
            Nhập đề thi Writing từ CSV
          </DialogTitle>
          <DialogDescription>
            {step === 1 
              ? "Tải lên tệp CSV để tạo hàng loạt đề thi hệ thống." 
              : "Xem trước dữ liệu và bắt đầu quá trình nhập bản ghi."}
          </DialogDescription>
        </DialogHeader>

        <DialogBody className="flex-1 min-h-0 overflow-hidden">
          {step === 1 ? (
            <div className="space-y-4">
              <div className="flex items-center justify-center gap-2 text-sm">
                <span className="text-muted-foreground">Chưa có tệp chuẩn?</span>
                <Button variant="link" size="sm" onClick={downloadTemplate} className="h-auto p-0 font-bold text-primary">
                  Tải tệp mẫu tại đây
                </Button>
              </div>

              <div 
                className="flex flex-col items-center justify-center p-12 rounded-2xl border-2 border-dashed border-primary/20 hover:border-primary/40 hover:bg-primary/5 transition-all cursor-pointer group"
                onClick={() => fileInputRef.current?.click()}
              >
                <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-4 group-hover:scale-110 transition-transform">
                  <Upload size={32} />
                </div>
                <div className="text-center space-y-1">
                  <p className="font-bold text-lg">Kéo thả tệp vào đây</p>
                  <p className="text-sm text-muted-foreground">Hoặc nhấp để chọn tệp từ máy tính (.csv)</p>
                </div>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  className="hidden" 
                  accept=".csv" 
                  onChange={handleFileSelect} 
                />
              </div>

              <div className="bg-warning-subtle border border-warning p-4 rounded-xl space-y-2 text-sm text-warning">
                <p className="font-bold flex items-center gap-2">
                  <AlertCircle size={16} /> Lưu ý quan trọng:
                </p>
                <ul className="list-disc ml-6 space-y-1 opacity-90">
                  <li>CSV hỗ trợ các trường cơ bản: Tên, Loại đề (TASK_1/2), Nội dung, Chủ đề...</li>
                  <li>Nếu nội dung (Body) chứa <strong>dấu phẩy</strong>, hãy bao quanh bằng <strong>dấu ngoặc kép</strong> (vd: "Nội dung, có dấu phẩy").</li>
                  <li><strong>Kiểu bài (Subtype)</strong> và <strong>Ảnh minh họa</strong> sẽ mặc định là trống hoặc UNKNOWN.</li>
                  <li>Bạn cần sử dụng chức năng <strong>Chỉnh sửa (Edit)</strong> sau khi import để hoàn thiện các trường này.</li>
                </ul>
              </div>
            </div>
          ) : (
            <div className="flex flex-col h-full space-y-4 min-h-0">
              <TooltipProvider delayDuration={300}>
                <div className="flex items-center justify-between flex-shrink-0">
                  <div className="flex flex-col gap-1">
                    <h4 className="text-sm font-bold flex items-center gap-2">
                      <FileText size={16} /> Danh sách đề thi ({rows.length} dòng)
                    </h4>
                  </div>
                  {isProcessing && (
                      <div className="flex items-center gap-3 w-[200px]">
                        <Progress value={progress} className="h-1.5 flex-1" />
                        <span className="text-xs tabular-nums">{progress}%</span>
                      </div>
                    )}
                  <div className="flex items-center gap-4 text-xs">
                      <div className="flex items-center gap-3">
                        <span className="flex items-center gap-1 text-success">
                          <CheckCircle2 size={14} /> {rows.filter(r => r.status === 'success' || r.status === 'valid').length} OK
                        </span>
                        {rows.some(r => r.status === 'error') && (
                          <span className="flex items-center gap-1 text-destructive">
                            <XCircle size={14} /> {rows.filter(r => r.status === 'error').length} Lỗi
                          </span>
                        )}
                      </div>
                    {!isProcessing && (
                      <Button variant="ghost" size="xs" onClick={() => setStep(1)} startIcon={<Upload size={12} />}>
                        Thay tệp
                      </Button>
                    )}
                  </div>
                </div>

                <TableContainer className="flex-1 max-h-[500px] overflow-hidden flex flex-col">
                  <div className="flex-1 overflow-auto">
                    <Table className="min-w-max">
                      <TableHeader className="sticky top-0 bg-background z-10 shadow-sm">
                        <TableRow className="bg-muted hover:bg-muted">
                          <TableHead className="w-16 h-10 px-4 text-xs font-semibold">Dòng</TableHead>
                          <TableHead className="w-16 h-10 px-4 text-xs font-semibold leading-tight">Loại đề</TableHead>
                          <TableHead className="min-w-[300px] h-10 px-4 text-xs font-semibold">Nội dung (Body)</TableHead>
                          <TableHead className="w-28 h-10 px-4 text-xs font-semibold">Chủ đề</TableHead>
                          <TableHead className="w-28 h-10 px-4 text-xs font-semibold">Độ khó</TableHead>
                          <TableHead className="w-32 h-10 px-4 text-xs font-semibold text-right italic">Trạng thái</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {rows
                          .slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE)
                          .map((row) => (
                          <TableRow key={row.rowNumber} className={cn(
                            "transition-colors",
                            row.status === 'error' && "bg-destructive/5 hover:bg-destructive/10",
                            row.status === 'success' && "bg-success/5 hover:bg-success/10"
                          )}>
                            <TableCell className="px-4 py-3 font-mono text-xs text-muted-foreground">{row.rowNumber}</TableCell>
                            <TableCell className="px-4 py-3">
                              <Badge variant="secondary" size="sm">
                                {row.taskType === "TASK_1" ? "Task 1" : "Task 2"}
                              </Badge>
                            </TableCell>
                            <TableCell className="px-4 py-3">
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <div className="text-sm font-medium leading-relaxed line-clamp-2 max-w-[500px] whitespace-pre-wrap cursor-help">
                                    {row.body}
                                  </div>
                                </TooltipTrigger>
                                <TooltipContent side="top" align="center" className="max-w-[450px] p-4 font-medium leading-relaxed whitespace-pre-wrap">
                                  {row.body}
                                </TooltipContent>
                              </Tooltip>
                            </TableCell>
                            <TableCell className="px-4 py-3 text-xs tabular-nums">
                              {row.topic || row.subtopic ? (
                                <div className="flex flex-col">
                                  <span>{row.topic || '-'}</span>
                                  <span className="text-muted-foreground">{row.subtopic}</span>
                                </div>
                              ) : '-'}
                            </TableCell>
                            <TableCell className="px-4 py-3">
                              {row.difficulty && (
                                <Badge 
                                  variant="outline" 
                                  size="sm" 
                                  className={cn(
                                    "rounded-md",
                                    row.difficulty === "HARD" && "border-warning bg-warning-subtle text-warning",
                                    row.difficulty === "MEDIUM" && "border-info bg-info-subtle text-info",
                                    row.difficulty === "EASY" && "border-success bg-success-subtle text-success"
                                  )}
                                >
                                  {row.difficulty}
                                </Badge>
                              )}
                            </TableCell>
                            <TableCell className="px-4 py-3 text-right">
                              {row.status === 'pending' && <span className="text-xs text-muted-foreground font-bold">Chờ...</span>}
                              {row.status === 'valid' && (
                                <span className="inline-flex items-center gap-1.5 text-success font-bold text-xs">
                                  <CheckCircle2 size={13} /> Sẵn sàng
                                </span>
                              )}
                              {row.status === 'processing' && (
                                <div className="flex items-center justify-end gap-2 text-primary">
                                    <Loader2 size={14} className="animate-spin" />
                                    <span className="text-xs font-bold">Đang xử lý</span>
                                </div>
                              )}
                              {row.status === 'success' && (
                                <span className="inline-flex items-center gap-1.5 text-success font-bold text-xs">
                                  <CheckCircle2 size={13} strokeWidth={2.5} /> Thành công
                                </span>
                              )}
                              {row.status === 'error' && (
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <div className="flex flex-col items-end gap-0.5 cursor-help">
                                      <span className="inline-flex items-center gap-1.5 text-destructive font-bold text-xs">
                                        <XCircle size={13} /> Lỗi
                                      </span>
                                      <span className="text-xs text-destructive/70 line-clamp-1">{row.errorMessage}</span>
                                    </div>
                                  </TooltipTrigger>
                                  <TooltipContent align="end" className="bg-destructive text-destructive-foreground">
                                    <p className="max-w-[200px] text-xs">{row.errorMessage}</p>
                                  </TooltipContent>
                                </Tooltip>
                              )}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>

                  {rows.length > ITEMS_PER_PAGE && (
                    <div className="flex items-center justify-between px-4 py-2 border-t bg-muted shrink-0">
                      <div className="text-xs text-muted-foreground font-medium italic">
                        Đang xem {Math.min((currentPage - 1) * ITEMS_PER_PAGE + 1, rows.length)} - {Math.min(currentPage * ITEMS_PER_PAGE, rows.length)} trong tổng số {rows.length} dòng
                      </div>
                      <div className="flex items-center gap-2">
                        <Button 
                          variant="ghost" 
                          size="xs" 
                          className="h-7 w-7 p-0"
                          disabled={currentPage === 1}
                          onClick={() => setCurrentPage(prev => prev - 1)}
                        >
                          <ArrowLeft size={14} />
                        </Button>
                        <span className="text-xs font-bold tabular-nums min-w-[40px] text-center">
                          {currentPage} / {Math.ceil(rows.length / ITEMS_PER_PAGE)}
                        </span>
                        <Button 
                          variant="ghost" 
                          size="xs"
                          className="h-7 w-7 p-0" 
                          disabled={currentPage === Math.ceil(rows.length / ITEMS_PER_PAGE)}
                          onClick={() => setCurrentPage(prev => prev + 1)}
                        >
                          <ArrowRight size={14} />
                        </Button>
                      </div>
                    </div>
                  )}
                </TableContainer>
              </TooltipProvider>
            </div>
          )}
        </DialogBody>

        <DialogFooter className="flex-shrink-0">
          <Button 
            variant="ghost" 
            onClick={step === 1 ? () => onOpenChange(false) : () => setStep(1)} 
            disabled={isProcessing}
          >
            {step === 1 ? "Hủy bỏ" : "Quay lại"}
          </Button>
          <Button 
            onClick={step === 1 ? () => {} : handleSubmit} 
            className="group px-8 font-bold" 
            disabled={
              (step === 1 && !file) || 
              (step === 2 && rows.length === 0) || 
              (step === 2 && rows.every(r => r.status === 'error')) ||
              isProcessing
            }
            isLoading={isProcessing}
            endIcon={step === 1 ? <ArrowRight size={18} /> : undefined}
          >
            {step === 1 ? "Tiếp theo" : `Bắt đầu nhập (${rows.filter(r => r.status === 'valid').length})`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
