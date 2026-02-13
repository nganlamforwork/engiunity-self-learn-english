"use client";

import * as React from "react";
import { PageHeader } from "@/components/ui/page-header";
import { LoadingBlock } from "@/components/ui/loading-block";
import { EmptyState } from "@/components/ui/empty-state";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { format } from "date-fns";
import { vi } from "date-fns/locale";
import { History, AlertCircle, CheckCircle2, Brain, Filter, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { 
  useAIUsageHistory, 
  useAIConfig, 
  AIUsageFilters 
} from "@/hooks/features/use-ai-config";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";

const statusMap = {
  'SUCCESS': { 
    label: 'Thành công', 
    icon: CheckCircle2,
    className: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' 
  },
  'ERROR': { 
    label: 'Lỗi hệ thống', 
    icon: AlertCircle,
    className: 'bg-destructive/10 text-destructive border-destructive/20' 
  },
  'INVALID_KEY': { 
    label: 'Key không hợp lệ', 
    icon: AlertCircle,
    className: 'bg-orange-500/10 text-orange-500 border-orange-500/20' 
  },
};

const FEATURES = [
  { value: "VOCAB_GENERATION", label: "Phát hiện từ vựng" },
  { value: "NARRATIVE_GENERATION", label: "Tạo ngữ cảnh" },
  { value: "WRITING_EVALUATION", label: "Đánh giá bài viết" },
  { value: "CONTENT_REWRITE", label: "Viết lại nội dung" },
  { value: "CODE_SWITCHING", label: "Code-switching" },
  { value: "SPEAKING_EVALUATION", label: "Đánh giá phát âm" },
];

const STATUSES = [
  { value: "SUCCESS", label: "Thành công" },
  { value: "ERROR", label: "Lỗi hệ thống" },
  { value: "INVALID_KEY", label: "Key không hợp lệ" },
];

const ERROR_CODES = [
  { value: "RATE_LIMIT_EXCEEDED", label: "Quá tải (Rate Limit)" },
  { value: "QUOTA_EXCEEDED", label: "Hết hạn mức (Quota)" },
  { value: "INVALID_API_KEY", label: "Key sai/hết hạn" },
  { value: "NETWORK_ERROR", label: "Lỗi mạng" },
  { value: "PROVIDER_ERROR", label: "Lỗi từ Provider" },
];

export default function AIUsageHistoryPage() {
  const [page, setPage] = React.useState(0);
  const [filters, setFilters] = React.useState<AIUsageFilters>({});
  const size = 15;
  
  const { data: config } = useAIConfig();
  const { data, isLoading, isError, refetch } = useAIUsageHistory(page, size, filters);

  const handleFilterChange = (key: keyof AIUsageFilters, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value === "all" ? undefined : value }));
    setPage(0);
  };

  const clearFilters = () => {
    setFilters({});
    setPage(0);
  };

  if (isLoading) {
    return <LoadingBlock title="Đang tải lịch sử dùng AI" description="Vui lòng chờ trong giây lát..." size="lg" />;
  }

  const history = data?.content || [];
  const totalPages = data?.totalPages || 0;

  // Map Key ID to Label
  const getKeyLabel = (keyId: string) => {
    const key = config?.apiKeys?.find(k => k.id === keyId);
    return key?.label || `...${keyId.substring(Math.max(0, keyId.length - 8))}`;
  };

  return (
    <div className="p-6 space-y-6 animate-in fade-in duration-500">
      <PageHeader
        title="Lịch sử dùng AI"
        description="Theo dõi chi tiết các tương tác của bạn với các mô hình ngôn ngữ lớn."
        showBack={false}
        icon={Brain}
      />

      {/* Filters Section */}
      <div className="flex flex-wrap items-center gap-4 bg-secondary/20 p-4 rounded-xl border border-border/40 backdrop-blur-sm">
        <div className="flex items-center gap-2 text-primary font-bold text-sm">
          <Filter size={16} />
          Bộ lọc:
        </div>
        
        <Select value={filters.feature || "all"} onValueChange={(v) => handleFilterChange("feature", v)}>
          <SelectTrigger className="w-[180px] h-9 bg-background/50 border-border/40 font-semibold text-xs rounded-lg">
            <SelectValue placeholder="Tính năng" />
          </SelectTrigger>
          <SelectContent className="rounded-xl border-border/40 shadow-xl">
            <SelectItem value="all">Tất cả tính năng</SelectItem>
            {FEATURES.map(f => <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>)}
          </SelectContent>
        </Select>

        <Select value={filters.status || "all"} onValueChange={(v) => handleFilterChange("status", v)}>
          <SelectTrigger className="w-[160px] h-9 bg-background/50 border-border/40 font-semibold text-xs rounded-lg">
            <SelectValue placeholder="Trạng thái" />
          </SelectTrigger>
          <SelectContent className="rounded-xl border-border/40 shadow-xl">
            <SelectItem value="all">Tất cả trạng thái</SelectItem>
            {STATUSES.map(s => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}
          </SelectContent>
        </Select>

        <Select value={filters.errorCode || "all"} onValueChange={(v) => handleFilterChange("errorCode", v)}>
          <SelectTrigger className="w-[180px] h-9 bg-background/50 border-border/40 font-semibold text-xs rounded-lg">
            <SelectValue placeholder="Mã lỗi" />
          </SelectTrigger>
          <SelectContent className="rounded-xl border-border/40 shadow-xl">
            <SelectItem value="all">Tất cả mã lỗi</SelectItem>
            {ERROR_CODES.map(e => <SelectItem key={e.value} value={e.value}>{e.label}</SelectItem>)}
          </SelectContent>
        </Select>

        {Object.keys(filters).length > 0 && (
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={clearFilters}
            className="h-9 px-3 text-xs font-bold text-muted-foreground hover:text-primary transition-colors hover:bg-primary/5 rounded-lg"
          >
            <X size={14} className="mr-1.5" />
            Xóa lọc
          </Button>
        )}
      </div>

      <Card className="border-none shadow-none bg-transparent">
        <CardContent className="p-0">
          {history.length === 0 ? (
            <EmptyState
              icon={History}
              title={Object.keys(filters).length > 0 ? "Không tìm thấy dữ liệu phù hợp" : "Chưa có dữ liệu"}
              description={Object.keys(filters).length > 0 ? "Hãy thử điều chỉnh bộ lọc để tìm kiếm kết quả khác." : "Bạn chưa thực hiện bất kỳ hoạt động AI nào."}
              actionLabel={Object.keys(filters).length > 0 ? "Xóa bộ lọc" : "Bắt đầu học ngay"}
              onAction={Object.keys(filters).length > 0 ? clearFilters : () => window.location.href = "/learning/overview"}
              className="border-dashed"
            />
          ) : (
            <div className="space-y-4">
              <div className="rounded-xl border border-border/40 bg-white/30 dark:bg-zinc-900/40 overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-secondary/50">
                      <TableHead className="font-bold py-4 pl-6 w-[200px]">Thời gian</TableHead>
                      <TableHead className="font-bold">Provider & Key</TableHead>
                      <TableHead className="font-bold">Tính năng & Model</TableHead>
                      <TableHead className="font-bold text-right">Tokens / Cost</TableHead>
                      <TableHead className="font-bold text-right">Độ trễ</TableHead>
                      <TableHead className="font-bold text-center pr-6">Trạng thái</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {history.map((record) => {
                      const status = statusMap[record.status] || statusMap['ERROR'];
                      const StatusIcon = status.icon;

                      return (
                        <TableRow key={record.id} className="group transition-colors border-border/40">
                          <TableCell className="py-4 font-medium pl-6">
                            <div className="flex flex-col">
                              <span className="font-bold text-sm">
                                {format(new Date(record.timestamp), "HH:mm:ss")}
                              </span>
                              <span className="text-[10px] text-muted-foreground font-normal">
                                {format(new Date(record.timestamp), "dd/MM/yyyy")}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-col">
                              <span className="text-xs font-bold flex items-center gap-1.5 text-primary">
                                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                                {record.provider.replace(/_/g, " ")}
                              </span>
                              <span className="text-[10px] font-bold text-muted-foreground truncate max-w-[150px]" title={record.keyId}>
                                Key: {getKeyLabel(record.keyId)}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-col gap-1">
                              <Badge variant="outline" className="w-fit text-[9px] px-1.5 py-0 h-4 font-black border-primary/20 bg-primary/5 text-primary uppercase tracking-tighter shadow-sm">
                                {record.feature.replace(/_/g, " ")}
                              </Badge>
                              <span className="text-xs font-bold text-muted-foreground/80 line-clamp-1">
                                {record.model}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex flex-col items-end">
                              <div className="flex flex-col items-end gap-0.5">
                                <span className="font-bold text-sm tracking-tight">{record.totalTokens.toLocaleString()} <span className="text-[10px] font-normal text-muted-foreground">total</span></span>
                                <div className="flex gap-2 text-[9px] font-medium text-muted-foreground/60 bg-secondary/30 px-1.5 rounded border border-border/20">
                                  <span>In: {record.inputTokens.toLocaleString()}</span>
                                  <span>Out: {record.outputTokens.toLocaleString()}</span>
                                </div>
                              </div>
                              <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-black mt-1">
                                ${record.cost.toFixed(6)}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <span className="font-mono text-xs font-black text-muted-foreground/70">
                              {record.latency}ms
                            </span>
                          </TableCell>
                          <TableCell className="text-center pr-6">
                            <div className="flex justify-center">
                              <Badge variant="outline" className={cn("rounded-full px-2.5 py-0.5 text-[10px] font-bold shadow-none border gap-1.5 whitespace-nowrap", status.className)}>
                                <StatusIcon size={12} strokeWidth={3} />
                                {status.label}
                                {record.errorCode && (
                                  <span className="ml-1 border-l border-current pl-1.5 font-mono text-[9px] font-black tracking-tight">
                                    {record.errorCode}
                                  </span>
                                )}
                              </Badge>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>

              {totalPages > 1 && (
                <div className="flex items-center justify-end space-x-2 py-4 pr-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 rounded-lg border-border/40 font-bold text-xs"
                    onClick={() => setPage((p) => Math.max(0, p - 1))}
                    disabled={page === 0}
                  >
                    Trước
                  </Button>
                  <div className="text-xs font-bold px-3 py-1.5 bg-secondary/30 rounded-lg border border-border/40">
                    Trang {page + 1} / {totalPages}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 rounded-lg border-border/40 font-bold text-xs"
                    onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                    disabled={page === totalPages - 1}
                  >
                    Sau
                  </Button>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
