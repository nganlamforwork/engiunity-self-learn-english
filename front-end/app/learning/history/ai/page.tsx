"use client";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import { LoadingBlock } from "@/components/ui/loading-block";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import {
  AIUsageFilters,
  useAIConfig,
  useAIUsageHistory
} from "@/hooks/features/use-ai-config";
import { format } from "date-fns";
import {
  AlertCircle,
  Brain,
  CheckCircle2,
  Eye,
  History,
  RefreshCw,
  X
} from "lucide-react";
import Link from "next/link";
import * as React from "react";

const statusMap: Record<string, { label: string; icon: React.ReactNode; variant: any }> = {
  'success': { 
    label: 'Thành công', 
    icon: <CheckCircle2 size={12} strokeWidth={3} />,
    variant: 'success' 
  },
  'error': { 
    label: 'Lỗi', 
    icon: <AlertCircle size={12} strokeWidth={3} />,
    variant: 'destructive' 
  },
  'invalid_key': { 
    label: 'Key không hợp lệ', 
    icon: <AlertCircle size={12} strokeWidth={3} />,
    variant: 'warning' 
  },
};

const FEATURES = [
  { 
    value: "VOCAB_GENERATION", 
    label: "Tạo danh sách từ vựng", 
    description: "Giai đoạn Discovery: Tự động đề xuất các từ vựng mục tiêu dựa trên chủ đề và trình độ CEFR để bắt đầu lộ trình ghi nhớ." 
  },
  { 
    value: "NARRATIVE_GENERATION", 
    label: "Tạo ngữ cảnh", 
    description: "Giai đoạn Contextualization: Xâu chuỗi toàn bộ từ vựng mục tiêu vào một câu chuyện chủ đề giúp ghi nhớ qua ngữ cảnh (Dual Coding)." 
  },
  { 
    value: "WRITING_EVALUATION", 
    label: "Đánh giá bài viết", 
    description: "Giai đoạn Production (Step 3.1): Đánh giá chi tiết khả năng vận dụng từ vựng, ngữ pháp và tính mạch lạc trong bài viết của bạn." 
  },
  { 
    value: "CONTENT_REWRITE", 
    label: "Viết lại nội dung", 
    description: "Giai đoạn Production (Step 3.2): AI tinh chỉnh bài viết của bạn để trở nên tự nhiên và chuyên nghiệp hơn mà vẫn giữ nguyên ý tưởng gốc." 
  },
  { 
    value: "CODE_SWITCHING", 
    label: "Code-switching", 
    description: "Kỹ thuật trộn ngôn ngữ: Kết hợp tiếng Anh và tiếng Việt trong câu chuyện giúp người học tiếp nhận kiến thức mới một cách dễ dàng hơn." 
  },
  { 
    value: "SPEAKING_EVALUATION", 
    label: "Đánh giá phát âm", 
    description: "Phân tích và phản hồi về độ chính xác khi phát âm các từ vựng mục tiêu từ dữ liệu ghi âm của bạn." 
  },
];

const STATUSES = [
  { value: "SUCCESS", label: "Thành công" },
  { value: "ERROR", label: "Lỗi" },
  { value: "INVALID_KEY", label: "Key không hợp lệ" },
];

const ERROR_CODES = [
  { value: "INVALID_API_KEY", label: "API Key không hợp lệ" },
  { value: "RATE_LIMIT_EXCEEDED", label: "Quá tải (Rate Limit)" },
  { value: "QUOTA_EXCEEDED", label: "Hết hạn mức (Quota)" },
  { value: "NETWORK_ERROR", label: "Lỗi kết nối mạng" },
  { value: "INVALID_REQUEST", label: "Yêu cầu không hợp lệ" },
  { value: "MODEL_NOT_FOUND", label: "Không tìm thấy model" },
  { value: "CONTENT_POLICY_VIOLATION", label: "Vi phạm chính sách nội dung" },
  { value: "NO_AVAILABLE_KEYS", label: "Không có API key khả dụng" },
  { value: "LIMIT_EXCEEDED", label: "Vượt quá giới hạn sử dụng" },
  { value: "KEY_NOT_FOUND", label: "Không tìm thấy API Key" },
  { value: "MAX_KEYS_REACHED", label: "Đã đạt giới hạn số lượng key" },
  { value: "KEY_SETUP_ALREADY_COMPLETED", label: "Thiết lập key đã hoàn tất" },
  { value: "PROVIDER_ERROR", label: "Lỗi từ nhà cung cấp" },
  { value: "UNKNOWN_ERROR", label: "Lỗi không xác định" },
  { value: "INVALID_MODEL_CONFIGURATION", label: "Cấu hình model sai" },
  { value: "DUPLICATE_API_KEY", label: "API Key đã tồn tại" },
];

export default function AIUsageHistoryPage() {
  const [page, setPage] = React.useState(0);
  const [filters, setFilters] = React.useState<AIUsageFilters>({});
  const [selectedRecord, setSelectedRecord] = React.useState<any>(null);
  const size = 15;
  
  const { data: config } = useAIConfig();
  const { data, isLoading, isFetching, isError, refetch } = useAIUsageHistory(page, size, filters);

  const handleFilterChange = (key: keyof AIUsageFilters, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value === "all" ? undefined : value }));
    setPage(0);
  };

  const clearFilters = () => {
    setFilters({});
    setPage(0);
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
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

  const getFeatureInfo = (featureValue: string) => {
    return FEATURES.find(f => f.value === featureValue) || { 
      label: featureValue.replace(/_/g, " "), 
      description: "" 
    };
  };

  return (
    <div className="p-6 space-y-6 animate-in fade-in duration-500">
      <PageHeader
        title="Lịch sử dùng AI"
        description="Theo dõi chi tiết các tương tác của bạn với các mô hình ngôn ngữ lớn."
        showBack={false}
        icon={Brain}
      />

      {/* Filters & Actions Section */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          <Select value={filters.feature || "all"} onValueChange={(v) => handleFilterChange("feature", v)}>
            <SelectTrigger className="w-full sm:w-[200px]">
              <SelectValue placeholder="Tính năng" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tất cả tính năng</SelectItem>
              {FEATURES.map(f => <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>)}
            </SelectContent>
          </Select>

          <Select value={filters.status || "all"} onValueChange={(v) => handleFilterChange("status", v)}>
            <SelectTrigger className="w-full sm:w-[160px]">
              <SelectValue placeholder="Trạng thái" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tất cả trạng thái</SelectItem>
              {STATUSES.map(s => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}
            </SelectContent>
          </Select>

          <Select value={filters.errorCode || "all"} onValueChange={(v) => handleFilterChange("errorCode", v)}>
            <SelectTrigger className="w-full sm:w-[180px]">
              <SelectValue placeholder="Mã lỗi" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tất cả mã lỗi</SelectItem>
              {ERROR_CODES.map(e => <SelectItem key={e.value} value={e.value}>{e.label}</SelectItem>)}
            </SelectContent>
          </Select>

          {Object.keys(filters).length > 0 && (
            <Button 
              variant="destructive" 
              mode="subtle" 
              size="icon"
              onClick={clearFilters}
              title="Xóa bộ lọc"
              className="h-10 w-10"
            >
              <X size={18} />
            </Button>
          )}
        </div>

        <Button 
          variant="outline" 
          size="icon" 
          className="h-10 w-10 rounded-xl bg-background hover:bg-secondary/50" 
          onClick={() => refetch()} 
          title="Làm mới"
        >
          <RefreshCw size={18} className={isFetching ? 'animate-spin' : ''} />
        </Button>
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
              <div className="rounded-xl border border-border/40 overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-secondary">
                      <TableHead className="font-bold py-4 pl-6 w-[150px]">Thời gian</TableHead>
                      <TableHead className="font-bold">Provider & Key</TableHead>
                      <TableHead className="font-bold">Tính năng</TableHead>
                      <TableHead className="font-bold">Model</TableHead>
                      <TableHead className="font-bold text-right">Tokens</TableHead>
                      <TableHead className="font-bold text-right">Độ trễ</TableHead>
                      <TableHead className="font-bold text-center pr-6">Trạng thái</TableHead>
                      <TableHead className="font-bold text-center w-[100px] pr-6">Thao tác</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {history.map((record) => {
                      const status = statusMap[record.status] || statusMap['error'];
                      const featureInfo = getFeatureInfo(record.feature);

                      return (
                        <TableRow key={record.id}>
                          <TableCell className="py-4 font-medium pl-6">
                            <div className="flex flex-col">
                              <span className="font-bold text-sm">
                                {format(new Date(record.timestamp), "HH:mm:ss")}
                              </span>
                              <span className="text-xs text-muted-foreground font-normal">
                                {format(new Date(record.timestamp), "dd/MM/yyyy")}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-col text-sm">
                              <span className="text-sm font-bold flex items-center gap-1.5 text-primary">
                                {record.provider.replace(/_/g, " ")}
                              </span>
                              <span className="text-muted-foreground truncate max-w-[300px]" title={record.keyId}>
                                {getKeyLabel(record.keyId)}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="info" mode="subtle">
                              {featureInfo.label}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {record.model}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex flex-col items-end gap-0.5">
                              <span><b>{record.totalTokens.toLocaleString()}</b> total</span>
                              <div className="flex gap-2 text-xs font-medium text-muted-foreground">
                                <span>In: <b>{record.inputTokens.toLocaleString()}</b></span>
                                <span>|</span>
                                <span>Out: <b>{record.outputTokens.toLocaleString()}</b></span>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            {record.latency}ms
                          </TableCell>
                          <TableCell className="text-center">
                            <div className="flex justify-center">
                              {record.errorCode ? (
                                <HoverCard openDelay={0} closeDelay={0}>
                                  <HoverCardTrigger asChild>
                                    <div className="cursor-help">
                                      <Badge 
                                        variant={status.variant} 
                                        rounded="full"
                                        mode="subtle"
                                        startIcon={status.icon}
                                      >
                                        {status.label}
                                      </Badge>
                                    </div>
                                  </HoverCardTrigger>
                                  <HoverCardContent className="w-80 p-4 rounded-xl border-border shadow-md">
                                    <div className="space-y-3">
                                      <div className="flex items-center gap-2 text-destructive font-bold text-sm">
                                        <AlertCircle size={14} />
                                        Chi tiết lỗi AI
                                      </div>
                                      <div className="p-3 bg-destructive/5 border border-destructive rounded-lg">
                                        <div className="font-mono text-xs font-bold text-destructive mb-1">
                                          {record.errorCode}
                                        </div>
                                        <p className="text-xs font-semibold text-foreground leading-relaxed">
                                          {ERROR_CODES.find(e => e.value === record.errorCode)?.label || "Đã xảy ra lỗi không xác định từ Provider AI."}
                                        </p>
                                      </div>
                                      <div className="text-xs text-muted-foreground italic font-medium">
                                        Mẹo: Hãy kiểm tra lại cấu hình API key hoặc hạn mức sử dụng của bạn.
                                      </div>
                                    </div>
                                  </HoverCardContent>
                                </HoverCard>
                              ) : (
                                <Badge 
                                  variant={status.variant} 
                                  rounded="full"
                                  mode="subtle"
                                  startIcon={status.icon}
                                >
                                  {status.label}
                                </Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="text-center pr-6">
                            <Button 
                              variant="ghost" 
                              size="icon"
                              onClick={() => setSelectedRecord(record)}
                              title="Xem chi tiết"
                            >
                              <Eye size={16}  />
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>

              <Pagination 
                currentPage={page} 
                totalPages={totalPages} 
                onPageChange={handlePageChange}
                className="mt-4"
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Detail Dialog */}
      <Dialog open={!!selectedRecord} onOpenChange={(open) => !open && setSelectedRecord(null)}>
        <DialogContent variant="info" className="max-w-4xl">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <DialogTitle>Chi tiết tương tác AI</DialogTitle>
            </div>
          </DialogHeader>
          
          <div className="max-h-[70vh] overflow-y-auto custom-scrollbar">
            {selectedRecord && (
              <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-8 gap-y-4">
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Thời gian</p>
                  <p className="text-sm font-semibold">{format(new Date(selectedRecord.timestamp), "HH:mm:ss - dd/MM/yyyy")}</p>
                </div>
                
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Provider</p>
                  <Badge variant="info" mode="subtle" className="uppercase">
                    {selectedRecord.provider.replace(/_/g, " ")}
                  </Badge>
                </div>

                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Model</p>
                  <p className="text-sm font-semibold">{selectedRecord.model}</p>
                </div>

                <div className="space-y-2 sm:col-span-3">
                  <p className="text-sm text-muted-foreground">Tính năng</p>
                  <div className="space-y-1.5">
                    <Badge variant="info" mode="subtle" className="uppercase">
                      {getFeatureInfo(selectedRecord.feature).label}
                    </Badge>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {getFeatureInfo(selectedRecord.feature).description}
                    </p>
                  </div>
                </div>
                <div className="sm:col-span-3">
                  <Separator />
                </div>

                <div className="space-y-3 sm:col-span-3">
                  <p className="text-sm text-muted-foreground">Thống kê Token</p>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="p-2 bg-secondary rounded-lg border text-center">
                      <p className="text-xs text-muted-foreground mb-1">Input</p>
                      <p className="text-lg font-bold">{selectedRecord.inputTokens.toLocaleString()}</p>
                    </div>
                    <div className="p-2 bg-secondary rounded-lg border text-center">
                      <p className="text-xs text-muted-foreground mb-1">Output</p>
                      <p className="text-lg font-bold">{selectedRecord.outputTokens.toLocaleString()}</p>
                    </div>
                    <div className="p-2 bg-secondary rounded-lg border text-center">
                      <p className="text-xs text-muted-foreground mb-1">Tổng</p>
                      <p className="text-lg font-bold text-primary">{selectedRecord.totalTokens.toLocaleString()}</p>
                    </div>
                  </div>
                </div>

                {selectedRecord.cost > 0 && (
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Chi phí ước tính</p>
                    <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                      ${selectedRecord.cost.toFixed(6)}
                    </p>
                  </div>
                )}

                {selectedRecord.latency > 0 && (
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Độ trễ</p>
                    <p className="text-sm font-bold">
                      {selectedRecord.latency}ms
                    </p>
                  </div>
                )}

                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground tracking-tight font-medium">API Key Label sử dụng</p>
                  <p className="text-sm font-bold">
                    {getKeyLabel(selectedRecord.keyId)}
                  </p>
                </div>

                <div className="sm:col-span-3 space-y-3">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <History size={14} />
                    <span>Thông tin ngữ cảnh (CAM Method)</span>
                  </div>
                  <div className="bg-muted rounded-lg border p-4 grid grid-cols-2 sm:grid-cols-5 gap-4">
                    {selectedRecord.metadata?.sessionId && (
                      <div className="space-y-1 col-span-2">
                        <p className="text-xs font-semibold text-muted-foreground">Mã phiên học</p>
                        <Link 
                          href={`/learning/vocabulary/cam-method/sessions/${selectedRecord.metadata.sessionId}`}
                          title="Đi tới chi tiết phiên học"
                          className="text-sm font-semibold text-primary hover:underline"
                        >{selectedRecord.metadata.sessionId}</Link>
                      </div>
                    )}
                    {selectedRecord.metadata?.topic && (
                      <div className="space-y-1">
                        <p className="text-xs font-semibold text-muted-foreground">Chủ đề</p>
                        <p className="text-sm font-semibold">{selectedRecord.metadata.topic}</p>
                      </div>
                    )}
                    {selectedRecord.metadata?.subTopic && (
                      <div className="space-y-1">
                        <p className="text-xs font-semibold text-muted-foreground">Chủ đề phụ</p>
                        <p className="text-sm font-semibold">{selectedRecord.metadata.subTopic}</p>
                      </div>
                    )}
                    {selectedRecord.metadata?.level && (
                      <div className="space-y-1">
                        <p className="text-xs font-semibold text-muted-foreground">Trình độ</p>
                        <Badge variant="brandPrimary" mode="subtle" size="sm">{selectedRecord.metadata.level}</Badge>
                      </div>
                    )}
                    {selectedRecord.metadata?.vocabCount && (
                      <div className="space-y-1">
                        <p className="text-xs font-semibold text-muted-foreground">Số lượng từ</p>
                        <p className="text-sm font-semibold">{selectedRecord.metadata.vocabCount} mục tiêu</p>
                      </div>
                    )}
                    {selectedRecord.metadata?.vocabList && (
                      <div className="sm:col-span-5 space-y-1.5">
                        <p className="text-xs font-semibold text-muted-foreground">Danh sách từ vựng</p>
                        <div className="flex flex-wrap gap-1.5">
                          {selectedRecord.metadata.vocabList.split(',').map((word: string, i: number) => (
                            <Badge key={i} variant="info" mode="subtle" size="sm">
                              {word.trim()}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Disclaimer Notice */}
              <Alert variant="warning">
                <AlertDescription>
                  <span className="font-bold">Lưu ý:</span> Các thông tin về token và chi phí được tính toán dựa trên phản hồi từ Provider. 
                  Trong một số trường hợp hiếm hoi (như lỗi mạng hoặc streaming), các số liệu này có thể có sai lệch nhỏ so với thực tế sử dụng.
                </AlertDescription>
              </Alert>

              {selectedRecord.status !== 'success' && selectedRecord.errorCode && (
                <div className="p-4 bg-destructive/5 rounded-lg border border-destructive/20 space-y-2">
                  <div className="flex items-center gap-2 text-destructive font-bold text-xs">
                    <AlertCircle size={14} />
                    Thông tin lỗi
                  </div>
                  <p className="text-sm text-destructive/90">
                    [{selectedRecord.errorCode}] - {ERROR_CODES.find(e => e.value === selectedRecord.errorCode)?.label || "Lỗi không xác định từ hệ thống AI."}
                  </p>
                </div>
              )}
            </div>
          )}
          </div>
          
          <DialogFooter>
            <Button 
              onClick={() => setSelectedRecord(null)}
            >
              Đóng
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
