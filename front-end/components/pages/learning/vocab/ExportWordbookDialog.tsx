import { Button } from "@/components/ui/button";
import { DatePickerWithRange } from "@/components/ui/date-range-picker";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CEFR_LEVEL_LIST } from "@/lib/constants/vocab";
import { wordbookService } from "@/lib/services/wordbook-service";
import { VocabWordbookFilters } from "@/types/vocab";
import { Download, FileDown, Loader2, RefreshCw } from "lucide-react";
import { useState } from "react";
import { DateRange } from "react-day-picker";
import { toast } from "sonner";

interface ExportWordbookDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ExportWordbookDialog({ open, onOpenChange }: ExportWordbookDialogProps) {
  const [filters, setFilters] = useState<VocabWordbookFilters>({});
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const blob = await wordbookService.exportWordbook(filters);
      
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `wordbook_export_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      
      // Cleanup
      link.remove();
      window.URL.revokeObjectURL(url);
      
      toast.success("Đã xuất dữ liệu thành công!");
      onOpenChange(false);
    } catch (error) {
      console.error("Export failed:", error);
      toast.error("Có lỗi xảy ra khi xuất dữ liệu.");
    } finally {
      setIsExporting(false);
    }
  };

  const handleReset = () => {
    setFilters({});
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileDown className="text-primary" size={20} />
            Xuất dữ liệu Wordbook
          </DialogTitle>
          <DialogDescription>
            Tải xuống danh sách từ vựng của bạn dưới dạng file CSV. Bạn có thể lọc dữ liệu trước khi xuất. Bỏ trống các trường để không lọc. Nếu tất cả là trống, hệ thống sẽ xuất toàn bộ từ vựng.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Chủ đề (Topic)</Label>
            <Input 
              placeholder="Nhập chủ đề..." 
              value={filters.topic || ''}
              onChange={(e) => setFilters(prev => ({ ...prev, topic: e.target.value }))}
            />
          </div>

          <div className="space-y-2">
            <Label>Chủ đề phụ (Subtopic)</Label>
            <Input 
              placeholder="Nhập chủ đề phụ..." 
              value={filters.subTopic || ''}
              onChange={(e) => setFilters(prev => ({ ...prev, subTopic: e.target.value }))}
            />
          </div>

          <div className="space-y-2">
            <Label>Trình độ (Level)</Label>
            <Select 
              value={filters.level || 'all'} 
              onValueChange={(v) => setFilters(prev => ({ ...prev, level: v === 'all' ? undefined : v }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Chọn trình độ" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả trình độ</SelectItem>
                {CEFR_LEVEL_LIST.map((level) => (
                  <SelectItem key={level.code} value={level.code}>{level.full}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Ngày thêm vào</Label>
            <DatePickerWithRange 
              placeholder="Chọn khoảng thời gian"
              date={filters.addedStart && filters.addedEnd ? { from: new Date(filters.addedStart), to: new Date(filters.addedEnd) } : undefined}
              setDate={(range: DateRange | undefined) => setFilters(prev => ({ 
                ...prev, 
                addedStart: range?.from?.getTime(), 
                addedEnd: range?.to?.getTime()
              }))}
              className="w-full"
            />
          </div>
        </div>

        <DialogFooter className="flex-col sm:flex-row gap-2">
          <Button variant="ghost" onClick={handleReset} disabled={isExporting} startIcon={<RefreshCw size={16} />}>
            Làm mới bộ lọc
          </Button>
          <div className="flex gap-2 w-full sm:w-auto">
            <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isExporting} className="flex-1 sm:flex-none">
              Hủy
            </Button>
            <Button onClick={handleExport} disabled={isExporting} className="flex-1 sm:flex-none">
              {isExporting ? (
                <>
                  <Loader2 size={16} className="mr-2 h-4 w-4 animate-spin" />
                  Đang xuất...
                </>
              ) : (
                <>
                  <Download size={16} className="mr-2 h-4 w-4" />
                  Xuất CSV
                </>
              )}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
