"use client";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { DatePickerWithRange } from "@/components/ui/date-range-picker";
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
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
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
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  Brain,
  CheckCircle2,
  Eye,
  History,
  RefreshCw,
  Search,
  X
} from "lucide-react";
import * as React from "react";
import { DateRange } from "react-day-picker";

import { MetadataRenderer } from "@/components/pages/learning/history/ai/MetadataRenderer";
import {
  AI_FEATURE_GROUPS,
  FEATURES,
  getFeatureInfo,
} from "@/constants/ai-usage";

const STATUS_MAP: Record<string, { label: string; icon: typeof AlertCircle; variant: "success" | "destructive" | "warning" }> = {
  'success': { 
    label: 'Thành công', 
    icon: CheckCircle2,
    variant: 'success' 
  },
  'error': { 
    label: 'Lỗi', 
    icon: AlertCircle,
    variant: 'destructive' 
  },
  'invalid_key': { 
    label: 'Key không hợp lệ', 
    icon: AlertCircle,
    variant: 'warning' 
  },
};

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

const formatLatency = (ms: number) => {
  if (ms < 1000) return `${ms}ms`;
  const seconds = Math.floor(ms / 1000);
  const remainingMs = ms % 1000;
  return remainingMs > 0 ? `${seconds}s ${remainingMs}ms` : `${seconds}s`;
};

export default function AIUsageHistoryPage() {
  const [page, setPage] = React.useState(0);
  const [filters, setFilters] = React.useState<AIUsageFilters>({});
  const [dateRange, setDateRange] = React.useState<DateRange | undefined>(() => {
    const from = new Date();
    from.setHours(0, 0, 0, 0);
    const to = new Date();
    to.setHours(23, 59, 59, 999);
    return { from, to };
  });
  const [selectedRecord, setSelectedRecord] = React.useState<any>(null);
  const size = 15;
  
  const [tempFilters, setTempFilters] = React.useState<AIUsageFilters>(filters);
  const [tempDateRange, setTempDateRange] = React.useState<DateRange | undefined>(dateRange);

  // Sync temp states when applied filters or date range change
  React.useEffect(() => {
    setTempFilters(filters);
    setTempDateRange(dateRange);
  }, [filters, dateRange]);

  const { data: config } = useAIConfig();
  
  const allFilters = React.useMemo(() => {
    const combined: AIUsageFilters = { ...filters };
    if (dateRange?.from) {
      combined.fromDate = dateRange.from.getTime();
      combined.toDate = dateRange.to ? dateRange.to.getTime() : dateRange.from.getTime();
    }
    return combined;
  }, [filters, dateRange]);

  const { data, isLoading, isFetching, isError, refetch } = useAIUsageHistory(page, size, allFilters);

  // Reset page to 0 when filters or dateRange change
  React.useEffect(() => {
    setPage(0);
  }, [filters, dateRange]);

  const handleFilterChange = (key: keyof AIUsageFilters, value: string) => {
    setTempFilters(prev => ({ ...prev, [key]: value === "all" ? undefined : value }));
  };

  const handleApplyFilters = () => {
    setFilters(tempFilters);
    setDateRange(tempDateRange);
    setPage(0);
  };

  const clearFilters = () => {
    setFilters({});
    setDateRange(undefined);
    setTempFilters({});
    setTempDateRange(undefined);
    setPage(0);
  };

  const hasActiveManualFilters = !!(filters.feature || filters.status || filters.errorCode || dateRange);
  
  const hasChanges = JSON.stringify(tempFilters) !== JSON.stringify(filters) || 
                     tempDateRange?.from?.getTime() !== dateRange?.from?.getTime() || 
                     tempDateRange?.to?.getTime() !== dateRange?.to?.getTime();


  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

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
        title="Lịch sử dùng tính năng AI"
        description="Theo dõi chi tiết các tương tác của bạn với các tính năng AI."
        showBack={false}
        icon={Brain}
      />

      {/* Filters & Actions Section */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          <Select value={tempFilters.feature || "all"} onValueChange={(v) => handleFilterChange("feature", v)}>
            <SelectTrigger className="w-full sm:w-[220px]">
              <SelectValue placeholder="Tính năng" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tất cả tính năng</SelectItem>
              {Object.entries(AI_FEATURE_GROUPS).map(([groupId, group]) => (
                <SelectGroup key={groupId}>
                  <SelectLabel className="px-2 py-1.5 text-xs italic text-muted-foreground bg-muted">
                    {group.label}
                  </SelectLabel>
                  {FEATURES.filter(f => f.group === groupId).map(f => (
                    <SelectItem key={f.value} value={f.value} className="pl-4">
                      {f.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              ))}
            </SelectContent>
          </Select>
 
          <Select value={tempFilters.status || "all"} onValueChange={(v) => handleFilterChange("status", v)}>
            <SelectTrigger className="w-full sm:w-[160px]">
              <SelectValue placeholder="Trạng thái" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tất cả trạng thái</SelectItem>
              {STATUSES.map(s => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}
            </SelectContent>
          </Select>
 
          <Select value={tempFilters.errorCode || "all"} onValueChange={(v) => handleFilterChange("errorCode", v)}>
            <SelectTrigger className="w-full sm:w-[180px]">
              <SelectValue placeholder="Mã lỗi" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tất cả mã lỗi</SelectItem>
              {ERROR_CODES.map(e => <SelectItem key={e.value} value={e.value}>{e.label}</SelectItem>)}
            </SelectContent>
          </Select>
 
          <DatePickerWithRange 
            date={tempDateRange} 
            setDate={setTempDateRange} 
            placeholder="Khoảng thời gian"
          />
 
          <div className="flex items-center gap-2">
            <AnimatePresence>
              {hasChanges && (
                <motion.div
                  key="search-btn"
                  initial={{ opacity: 0, scale: 0.8, x: 20 }}
                  animate={{ opacity: 1, scale: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.8, x: 20 }}
                >
                  <Button 
                    variant="success"
                    size="icon"
                    mode="subtle"
                    onClick={handleApplyFilters}
                    title="Gửi bộ lọc"
                    className="h-10 w-10 shrink-0 shadow-sm"
                  >
                    <Search size={18} />
                  </Button>
                </motion.div>
              )}
 
              {hasActiveManualFilters && (
                <motion.div
                  key="clear-btn"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                >
                  <Button 
                    variant="destructive" 
                    mode="subtle" 
                    size="icon"
                    onClick={clearFilters}
                    title="Xóa tất cả bộ lọc"
                    className="h-10 w-10 shrink-0"
                  >
                    <X size={18} />
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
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
          {!isLoading && history.length === 0 ? (
            <EmptyState
              icon={History}
              title={hasActiveManualFilters ? "Không tìm thấy dữ liệu phù hợp" : "Chưa có dữ liệu"}
              description={hasActiveManualFilters ? "Hãy thử điều chỉnh bộ lọc để tìm kiếm kết quả khác." : "Bạn chưa thực hiện bất kỳ hoạt động AI nào."}
              actionLabel={hasActiveManualFilters ? "Xóa bộ lọc" : "Bắt đầu học ngay"}
              onAction={hasActiveManualFilters ? clearFilters : () => window.location.href = "/learning/overview"}
              className="border-dashed"
            />
          ) : (
            <div className="space-y-4">
              <div className="rounded-xl border border-border overflow-hidden">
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
                    {isLoading ? (
                      Array.from({ length: 8 }).map((_, i) => (
                        <TableRow key={i}>
                          <TableCell className="py-4 pl-6">
                            <div className="space-y-2">
                              <Skeleton className="h-4 w-20" />
                              <Skeleton className="h-3 w-24" />
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="space-y-2">
                              <Skeleton className="h-4 w-32" />
                              <Skeleton className="h-3 w-40" />
                            </div>
                          </TableCell>
                          <TableCell><Skeleton className="h-6 w-24" /></TableCell>
                          <TableCell><Skeleton className="h-4 w-28" /></TableCell>
                          <TableCell className="text-right">
                            <div className="flex flex-col items-end gap-1">
                              <Skeleton className="h-4 w-16" />
                              <Skeleton className="h-3 w-32" />
                            </div>
                          </TableCell>
                          <TableCell className="text-right"><Skeleton className="h-4 w-12 ml-auto" /></TableCell>
                          <TableCell className="text-center"><Skeleton className="h-6 w-20 mx-auto rounded-full" /></TableCell>
                          <TableCell className="text-center"><Skeleton className="h-8 w-8 mx-auto" /></TableCell>
                        </TableRow>
                      ))
                    ) : history.map((record, index) => {
                      const status = STATUS_MAP[record.status] || STATUS_MAP['error'];
                      const featureInfo = getFeatureInfo(record.feature);

                      return (
                        <TableRow key={record.id || index}>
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
                            <Badge 
                              variant={AI_FEATURE_GROUPS[featureInfo.group].variant as any} 
                              mode="subtle"
                              className="whitespace-nowrap"
                            >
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
                          <TableCell className="text-right text-xs">
                            {formatLatency(record.latency)}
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
                                          startIcon={<status.icon size={12} strokeWidth={3} />}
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
                                   startIcon={<status.icon size={12} strokeWidth={3} />}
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
                      <Badge 
                        variant={AI_FEATURE_GROUPS[getFeatureInfo(selectedRecord.feature).group].variant as any} 
                        mode="subtle" 
                        className="uppercase whitespace-nowrap"
                      >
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
                      {formatLatency(selectedRecord.latency)}
                    </p>
                  </div>
                )}

                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground tracking-tight font-medium">API Key Label sử dụng</p>
                  <p className="text-sm font-bold">
                    {getKeyLabel(selectedRecord.keyId)}
                  </p>
                </div>

                {/* Modular Metadata Section */}
                <MetadataRenderer record={selectedRecord} />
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
