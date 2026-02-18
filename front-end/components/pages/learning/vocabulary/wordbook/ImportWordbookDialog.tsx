"use client";

import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogBody,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';
import { BatchImportResult, VocabWordbook } from '@/types/vocab';
import { AlertCircle, CheckCircle2, FileText, Upload } from 'lucide-react';
import React, { useRef, useState } from 'react';
import { toast } from 'sonner';

interface RowPreview {
  rowNumber: number;
  word: string;
  pos?: string;
  transliteration?: string;
  topic?: string;
  subtopic?: string;
  level?: string;
  defEn?: string;
  defVi?: string;
  exampleEn?: string;
  exampleVi?: string;
  status: 'valid' | 'duplicate' | 'error';
  errorMessages?: string[];
  data?: Partial<VocabWordbook>;
}

const TEMPLATE_HEADERS = [
  'Word', 
  'POS', 
  'Transliteration', 
  'Topic', 
  'Subtopic', 
  'Level', 
  'Definition (En)', 
  'Definition (Vi)', 
  'Example (En)', 
  'Example (Vi)'
];

export const ImportWordbookDialog: React.FC<{
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: (result: BatchImportResult) => void;
  onBatchSubmit: (words: Partial<VocabWordbook>[]) => Promise<BatchImportResult>;
}> = ({
  open,
  onOpenChange,
  onSuccess,
  onBatchSubmit
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [allRows, setAllRows] = useState<RowPreview[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const resetState = () => {
    setFile(null);
    setAllRows([]);
    setIsProcessing(false);
    setIsSubmitting(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const downloadTemplate = () => {
    const csvContent = '\uFEFF' + TEMPLATE_HEADERS.join(',') + '\n' + 
      'example_word,noun,/ɪɡˈzæmpəl/,General,Basics,A1,An instance or case,Ví dụ,This is an example.,Đây là một ví dụ.';
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'engiunity_wordbook_template.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.type !== 'text/csv' && !selectedFile.name.endsWith('.csv')) {
        toast.error('Vui lòng chọn tệp CSV');
        return;
      }
      setFile(selectedFile);
      processFile(selectedFile);
    }
  };

  const processFile = (file: File) => {
    setIsProcessing(true);
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      parseCSV(text);
      setIsProcessing(false);
    };
    reader.readAsText(file);
  };

  const parseCSV = (text: string) => {
    const rows = text.split(/\r?\n/).filter(row => row.trim() !== '');
    if (rows.length < 2) {
      setAllRows([{
        rowNumber: 0,
        word: 'Tệp',
        status: 'error',
        errorMessages: ['Tệp CSV không có dữ liệu']
      }]);
      return;
    }

    // Basic CSV parsing handle quotes (manual split helper)
    const splitter = (line: string) => {
      const parts = [];
      let current = '';
      let inQuotes = false;
      for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (char === '"' && line[i+1] === '"') {
          current += '"';
          i++;
        } else if (char === '"') {
          inQuotes = !inQuotes;
        } else if (char === ',' && !inQuotes) {
          parts.push(current.trim());
          current = '';
        } else {
          current += char;
        }
      }
      parts.push(current.trim());
      return parts;
    };

    const headerParts = splitter(rows[0]);
    // Map headers to indices
    const indices = {
      word: headerParts.findIndex(h => h.toLowerCase().includes('word')),
      pos: headerParts.findIndex(h => h.toLowerCase().includes('pos')),
      ipa: headerParts.findIndex(h => h.toLowerCase().includes('transliteration')),
      topic: headerParts.findIndex(h => h.toLowerCase().includes('topic')),
      subTopic: headerParts.findIndex(h => h.toLowerCase().includes('subtopic')),
      level: headerParts.findIndex(h => h.toLowerCase().includes('level')),
      defEn: headerParts.findIndex(h => h.toLowerCase().includes('definition (en)')),
      defVi: headerParts.findIndex(h => h.toLowerCase().includes('definition (vi)')),
      exEn: headerParts.findIndex(h => h.toLowerCase().includes('example (en)')),
      exVi: headerParts.findIndex(h => h.toLowerCase().includes('example (vi)'))
    };

    const newRows: RowPreview[] = [];
    const seenWords = new Set<string>();

    for (let i = 1; i < rows.length; i++) {
        const data = splitter(rows[i]);
        if (data.length < 2 && !rows[i].trim()) continue;

        const rowErrors: string[] = [];
        const wordRaw = data[indices.word] || '';
        const word = wordRaw.toLowerCase().trim();
        
        let status: 'valid' | 'duplicate' | 'error' = 'valid';

        if (!word) {
            rowErrors.push('Từ vựng không được để trống');
            status = 'error';
        } else if (seenWords.has(word)) {
            rowErrors.push('Trùng lặp trong tệp');
            status = 'duplicate';
        } else {
            seenWords.add(word);
        }

        if (!data[indices.pos]) {
            rowErrors.push('Thiếu loại từ');
            if (status === 'valid') status = 'error';
        }
        if (!data[indices.defEn]) {
            rowErrors.push('Thiếu định nghĩa EN');
            if (status === 'valid') status = 'error';
        }
        if (!data[indices.defVi]) {
            rowErrors.push('Thiếu định nghĩa VI');
            if (status === 'valid') status = 'error';
        }

        const rowData: Partial<VocabWordbook> = {
            word: wordRaw,
            lexicalData: {
                pos: data[indices.pos],
                transliteration: data[indices.ipa],
                defEn: data[indices.defEn],
                defVi: data[indices.defVi],
                exampleEn: data[indices.exEn],
                exampleVi: data[indices.exVi]
            },
            topic: data[indices.topic],
            subTopic: data[indices.subTopic],
            level: data[indices.level]
        };

        newRows.push({
            rowNumber: i + 1,
            word: wordRaw,
            pos: data[indices.pos],
            defVi: data[indices.defVi],
            status,
            errorMessages: rowErrors,
            data: status === 'valid' ? rowData : undefined
        });
    }

    setAllRows(newRows);
  };

  const handleSubmit = async () => {
    const validData = allRows
        .filter(row => row.status === 'valid' && row.data)
        .map(row => row.data!);

    if (validData.length === 0) return;
    setIsSubmitting(true);
    try {
      const results = await onBatchSubmit(validData);
      onSuccess(results);
      onOpenChange(false);
      resetState();
    } catch (err) {
      // Error handled by hook/toast
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(val) => {
      if (!val && !isSubmitting) resetState();
      onOpenChange(val);
    }}>
      <DialogContent className={cn(
        "max-h-[90vh] flex flex-col transition-all duration-500 ease-in-out overflow-hidden p-6",
        !file ? "max-w-xl" : "max-w-6xl"
      )}>
        <DialogHeader >
          <DialogTitle>
            <Upload size={20} className="text-primary" />
            Nhập từ vựng từ CSV
          </DialogTitle>
        </DialogHeader>

        <DialogBody>
          {!file ? (
            <div className="space-y-4">
              <div className="flex items-center justify-center gap-2 text-sm">
                <span className="text-muted-foreground">Chưa có tệp chuẩn?</span>
                <Button variant="link" size="sm" onClick={downloadTemplate} className="h-auto p-0 font-bold text-primary">
                  Tải tệp mẫu tại đây
                </Button>
              </div>
                <div className="max-w-3xl min-h-[300px] mx-auto p-4 rounded-xl border-2 border-dashed border-primary/20 hover:border-primary hover:bg-primary-subtle transition-all group flex flex-col items-center justify-center text-center space-y-3 py-10 cursor-pointer"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <div className="h-12 w-12 rounded-full bg-primary-subtle flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                    <Upload size={24} />
                  </div>
                  <div>
                    <p className="font-bold text-lg">Chọn tệp CSV</p>
                    <p className="text-sm text-muted-foreground">Nhấp để duyệt hoặc kéo thả vào đây</p>
                  </div>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept=".csv"
                    onChange={handleFileSelect} 
                  />
                </div>

              <div className="space-y-2">
                <h4 className="text-sm font-bold flex items-center gap-2">
                  <AlertCircle size={16} className="text-warning" /> Quy định nhập liệu:
                </h4>
                <ul className="text-sm text-muted-foreground space-y-1 ml-6 list-disc">
                  <li>Tối đa <strong>100 từ</strong> mỗi lần nhập.</li>
                  <li>Các cột bắt buộc: Word, POS, Definition (Vi), Definition (En).</li>
                  <li>Sử dụng dấu phẩy (,) làm ký tự phân cách. Nếu nội dung chứa dấu phẩy, hãy bao quanh bằng dấu ngoặc kép (").</li>
                </ul>
              </div>
            </div>
          ) : (
            <div className="space-y-4 flex flex-col h-full">
              <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg border flex-shrink-0">
                <div className="flex items-center gap-3">
                    <CheckCircle2 size={24} className="text-success"/>
                  <div>
                    <p className="font-bold text-sm truncate max-w-[300px]">{file.name}</p>
                    <p className="text-xs text-muted-foreground">{(file.size / 1024).toFixed(1)} KB</p>
                  </div>
                </div>
                <Button variant="ghost" size="sm" onClick={resetState} disabled={isSubmitting}>
                  Thay đổi tệp
                </Button>
              </div>

              {isProcessing && <Progress value={50} className="h-2 flex-shrink-0" />}

              <div className="flex-1 min-h-0 flex flex-col space-y-3">
                <div className="flex items-center justify-between flex-shrink-0">
                  <h4 className="text-sm font-bold flex items-center gap-2">
                    <FileText size={16} /> Danh sách từ vựng ({allRows.length} dòng)
                  </h4>
                  <div className="flex items-center gap-4 text-xs">
                    <span className="flex items-center gap-1 text-success">
                        <CheckCircle2 size={12} /> {allRows.filter(r => r.status === 'valid').length} Hợp lệ
                    </span>
                    {allRows.some(r => r.status === 'duplicate') && (
                        <span className="flex items-center gap-1 text-warning">
                            <AlertCircle size={12} /> {allRows.filter(r => r.status === 'duplicate').length} Trùng
                        </span>
                    )}
                    {allRows.some(r => r.status === 'error') && (
                        <span className="flex items-center gap-1 text-destructive">
                            <AlertCircle size={12} /> {allRows.filter(r => r.status === 'error').length} Lỗi
                        </span>
                    )}
                  </div>
                </div>

                <div className="border overflow-hidden flex flex-col flex-1 max-h-[300px] border-0">
                    <div className="overflow-auto flex-1">
                        <Table>
                            <TableHeader className="sticky top-0 bg-background z-10 shadow-sm">
                                <TableRow className="bg-muted/50">
                                    <TableHead className="w-16">Dòng</TableHead>
                                    <TableHead className="w-32">Từ vựng</TableHead>
                                    <TableHead className="w-24">Loại từ</TableHead>
                                    <TableHead className="w-24">Phiên âm</TableHead>
                                    <TableHead className="w-24">Chủ đề</TableHead>
                                    <TableHead className="w-24">Chủ đề phụ</TableHead>
                                    <TableHead className="w-24">Cấp độ</TableHead>
                                    <TableHead>Định nghĩa (En)</TableHead>
                                    <TableHead>Định nghĩa (Vi)</TableHead>
                                    <TableHead>Ví dụ (En)</TableHead>
                                    <TableHead>Ví dụ (Vi)</TableHead>
                                    <TableHead className="w-24 text-right">Trạng thái</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {allRows.map((row) => (
                                    <TableRow key={row.rowNumber} className={cn(
                                        row.status === 'error' && "bg-destructive/5 hover:bg-destructive/10",
                                        row.status === 'duplicate' && "bg-warning/5 hover:bg-warning/10"
                                    )}>
                                        <TableCell className="font-mono text-xs text-muted-foreground">{row.rowNumber}</TableCell>
                                        <TableCell className="font-bold">{row.word || '-'}</TableCell>
                                        <TableCell className="text-xs capitalize">{row.pos || '-'}</TableCell>
                                        <TableCell className="text-xs max-w-[200px] truncate">{row.transliteration || '-'}</TableCell>
                                        <TableCell className="text-xs max-w-[200px] truncate">{row.topic || '-'}</TableCell>
                                        <TableCell className="text-xs max-w-[200px] truncate">{row.subtopic || '-'}</TableCell>
                                        <TableCell className="text-xs max-w-[200px] truncate">{row.level || '-'}</TableCell>
                                        <TableCell className="text-xs max-w-[200px] truncate">{row.defEn || '-'}</TableCell>
                                        <TableCell className="text-xs max-w-[200px] truncate">{row.defVi || '-'}</TableCell>
                                        <TableCell className="text-xs max-w-[200px] truncate">{row.exampleEn || '-'}</TableCell>
                                        <TableCell className="text-xs max-w-[200px] truncate">{row.exampleVi || '-'}</TableCell>
                                        <TableCell className="text-right">
                                            {row.status === 'valid' && (
                                                <span className="text-success text-xs font-bold flex items-center justify-end gap-1">
                                                    <CheckCircle2 size={12} /> OK
                                                </span>
                                            )}
                                            {row.status === 'duplicate' && (
                                                <span className="text-warning text-xs font-bold flex items-center justify-end gap-1" title={row.errorMessages?.join(', ')}>
                                                    <AlertCircle size={12} /> Trùng
                                                </span>
                                            )}
                                            {row.status === 'error' && (
                                                <span className="text-destructive text-xs font-bold flex items-center justify-end gap-1" title={row.errorMessages?.join(', ')}>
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
            </div>
          )}
        </DialogBody>

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
            Hủy
          </Button>
          <Button 
            onClick={handleSubmit} 
            disabled={allRows.filter(r => r.status === 'valid').length === 0 || isSubmitting}
            isLoading={isSubmitting}
          >
            Nhập {allRows.filter(r => r.status === 'valid').length > 0 ? `${allRows.filter(r => r.status === 'valid').length} từ` : ''}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
