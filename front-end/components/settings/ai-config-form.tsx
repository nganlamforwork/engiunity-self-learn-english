"use client";

import { useState, useEffect } from "react";
import { AIConfig, useDeleteAIKey, useUpdateAIPreferences, useRearrangeAIKeys, AIKey } from "@/hooks/features/use-ai-config";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Key, 
  Trash2, 
  ShieldCheck, 
  ShieldAlert, 
  Cpu, 
  Repeat, 
  Info, 
  GripVertical, 
  Calendar, 
  RefreshCw, 
  Layers, 
  Clock,
  AlertCircle,
  Zap,
  Shield,
  Target,
  Plus
} from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Label } from "@/components/ui/label";
import { AddKeyDialog } from "./add-key-dialog";
import { KeyDetailDialog } from "./key-detail-dialog";
import { ModelSelectionDialog } from "./model-selection-dialog";
import { format } from "date-fns";
import { useSyncAIKeyModels, useSyncAllAIKeys } from "@/hooks/features/use-ai-config";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Input } from "@/components/ui/input";
import {
  DndContext, 
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { SettingsHeader } from "./settings-header";
import { cn } from "@/lib/utils";
import { FloatingSaveToolbar } from "./floating-save-toolbar";

interface AIConfigFormProps {
  config?: AIConfig;
}

interface SortableKeyItemProps {
  apiKey: AIKey;
  onDelete: (id: string) => void;
  onClick: (key: AIKey) => void;
  onSync: (id: string) => void;
  isSyncing: boolean;
  isMutating: boolean;
  now: number;
}

function SortableKeyItem({ apiKey, onDelete, onClick, onSync, isSyncing, isMutating, now }: SortableKeyItemProps) {
  const SYNC_COOLDOWN_MS = 5 * 60 * 1000; // 5 minutes
  const lastSyncedTime = apiKey.lastSynced || 0;
  const isInCooldown = lastSyncedTime > 0 && (now - lastSyncedTime < SYNC_COOLDOWN_MS);
  const remainingCooldown = isInCooldown 
    ? Math.ceil((SYNC_COOLDOWN_MS - (now - lastSyncedTime)) / 1000 / 60)
    : 0;

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: apiKey.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : 1,
    opacity: isDragging ? 0.8 : 1,
  };

  return (
    <div 
      ref={setNodeRef} 
      style={style} 
      className={cn(
        "p-4 flex items-center justify-between hover:bg-accent/50 transition-colors group cursor-pointer border-b last:border-0 border-border/40",
        isDragging && "bg-accent shadow-md rounded-lg"
      )}
      onClick={() => onClick(apiKey)}
    >
      <div className="flex items-center gap-4 flex-1 min-w-0">
        <div 
          {...attributes} 
          {...listeners} 
          className="text-muted-foreground/30 hover:text-muted-foreground cursor-grab active:cursor-grabbing p-1 -ml-2 shrink-0"
          onClick={(e) => e.stopPropagation()}
        >
          <GripVertical className="h-4 w-4" />
        </div>
        
        <div className={cn(
          "p-2 rounded-lg shrink-0",
          apiKey.valid ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive"
        )}>
          {apiKey.valid ? <ShieldCheck className="h-5 w-5" /> : <ShieldAlert className="h-5 w-5" />}
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className="font-semibold text-sm truncate">{apiKey.label || "Gemini Key"}</span>
            {apiKey.priority === 1 && (
              <Badge variant="default" className="text-xs font-bold tracking-wider px-1.5">
                Ưu tiên
              </Badge>
            )}
            {apiKey.availableModels && apiKey.availableModels.length > 0 && (
              <Badge variant="outline" className="text-xs font-medium gap-1">
                <Layers className="h-2.5 w-2.5" />
                {apiKey.availableModels.length} models
              </Badge>
            )}
          </div>
          
          <div className="flex flex-wrap items-center gap-y-1 gap-x-3 text-xs text-muted-foreground">
            <code className="font-mono bg-muted px-1 py-0.5 rounded text-foreground/80 lowercase">
              {apiKey.encryptedKey.substring(0, 8)}...
            </code>
            
            <span className="flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              {format(apiKey.createdAt, "dd/MM/yyyy")}
            </span>

            {apiKey.lastSynced && (
              <span className={cn("flex items-center gap-1 font-medium text-primary")}>
                <Clock className="h-3 w-3" />
                Sync: {format(apiKey.lastSynced, "HH:mm")}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1 pl-4 shrink-0">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <span>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className={cn(
                    "h-8 w-8 text-muted-foreground transition-all rounded-full",
                    (isSyncing || isInCooldown) ? "text-info" : "opacity-0 group-hover:opacity-100 hover:text-primary"
                  )}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSync(apiKey.id);
                  }}
                  disabled={isSyncing || isMutating || isInCooldown}
                >
                  <RefreshCw className={cn("h-4 w-4", isSyncing && "animate-spin")} />
                </Button>
              </span>
            </TooltipTrigger>
            <TooltipContent>
              {isInCooldown 
                ? `Vui lòng đợi ${remainingCooldown} phút nữa` 
                : "Đồng bộ Models"}
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
        
        <Button 
          variant="ghost" 
          size="icon" 
          className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 opacity-0 group-hover:opacity-100 transition-all rounded-full"
          onClick={(e) => {
            e.stopPropagation();
            onDelete(apiKey.id);
          }}
          disabled={isMutating || isSyncing}
          title="Xóa Key"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

export function AIConfigForm({ config }: AIConfigFormProps) {
  const deleteKey = useDeleteAIKey();
  const updatePreferences = useUpdateAIPreferences();
  const rearrangeKeys = useRearrangeAIKeys();
  const syncModels = useSyncAIKeyModels();
  const syncAll = useSyncAllAIKeys();
  
  const [orderedKeys, setOrderedKeys] = useState<AIKey[]>([]);
  const [selectedKeyId, setSelectedKeyId] = useState<string | null>(null);
  const [isModelPickerOpen, setIsModelPickerOpen] = useState(false);
  const [isAddKeyOpen, setIsAddKeyOpen] = useState(false);
  const [now, setNow] = useState(Date.now());

  // Update current time every 30 seconds to refresh cooldowns
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);

  // Local state for manual preference saving
  const [localSelectionMode, setLocalSelectionMode] = useState<string>("");
  const [localRetryMode, setLocalRetryMode] = useState<string>("");
  const [localPreferredModel, setLocalPreferredModel] = useState<string | null>(null);

  useEffect(() => {
    if (config) {
      if (config.apiKeys) {
        setOrderedKeys([...config.apiKeys].sort((a, b) => a.priority - b.priority));
      }
      setLocalSelectionMode(config.selectionMode);
      setLocalRetryMode(config.retryMode);
      setLocalPreferredModel(config.preferredModel || null);
    }
  }, [config]);

  const hasChanges = config && (
    localSelectionMode !== config.selectionMode ||
    localRetryMode !== config.retryMode ||
    localPreferredModel !== (config.preferredModel || null)
  );

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      setOrderedKeys((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id);
        const newIndex = items.findIndex((item) => item.id === over.id);
        const newOrder = arrayMove(items, oldIndex, newIndex);
        
        // Trigger backend update
        rearrangeKeys.mutate(newOrder.map(k => k.id));
        
        return newOrder;
      });
    }
  };

  const isMutating = deleteKey.isPending || updatePreferences.isPending || rearrangeKeys.isPending || syncAll.isPending;

  // Derive the fresh selected key from config
  const selectedKey = config?.apiKeys?.find(k => k.id === selectedKeyId) || null;

  return (
    <div className="space-y-6">
      {/* Detail Dialog */}
      <KeyDetailDialog 
        open={!!selectedKeyId} 
        onOpenChange={(open) => !open && setSelectedKeyId(null)} 
        apiKey={selectedKey}
      />

      <ModelSelectionDialog 
        open={isModelPickerOpen}
        onOpenChange={setIsModelPickerOpen}
        apiKeys={config?.apiKeys || []}
        selectedModel={localPreferredModel}
        onSelect={(model) => setLocalPreferredModel(model)}
      />

      <AddKeyDialog 
        open={isAddKeyOpen} 
        onOpenChange={setIsAddKeyOpen} 
        isFirstSetup={config?.apiKeys.length === 0} 
      />

      {/* API Keys List */}
      <Card variant="settings">
        <CardHeader variant="settings">
          <SettingsHeader 
            title="Danh sách API Keys"
            description="Sắp xếp theo thứ tự ưu tiên (kéo thả để thay đổi)."
            icon={Key}
          >
            <div className="flex items-center gap-2">
              {config && config.apiKeys.length > 0 && (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="h-8 gap-1.5 text-xs font-medium"
                          onClick={() => syncAll.mutate()}
                          disabled={isMutating || config.apiKeys.every(k => k.lastSynced && (now - k.lastSynced < 5 * 60 * 1000))}
                        >
                          <RefreshCw className={cn("h-3.5 w-3.5", syncAll.isPending && "animate-spin")} />
                          Sync Tất cả
                        </Button>
                      </span>
                    </TooltipTrigger>
                    {config.apiKeys.every(k => k.lastSynced && (now - k.lastSynced < 5 * 60 * 1000)) && (
                      <TooltipContent>
                        Vừa được đồng bộ. Quay lại sau.
                      </TooltipContent>
                    )}
                  </Tooltip>
                </TooltipProvider>
              )}
              {config && config.apiKeys.length < 3 && config.apiKeys.length > 0 && (
                <Button 
                  onClick={() => setIsAddKeyOpen(true)}
                  size="sm"
                  variant="default"
                  className="h-8 px-3 text-xs font-bold shadow-sm"
                >
                  <Plus className="h-3.5 w-3.5 mr-1" />
                  Thêm Key
                </Button>
              )}
            </div>
          </SettingsHeader>
        </CardHeader>
        <CardContent variant="none">
          {!config || config.apiKeys.length === 0 ? (
            <div className="p-12 text-center space-y-6">
              <div className={cn("w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 animate-in zoom-in-50 duration-500 ring-4 ring-primary/5 bg-primary/10")}>
                <Key className="h-10 w-10 text-primary" />
              </div>
              
              <div className="max-w-md mx-auto space-y-2">
                <h3 className="font-bold text-xl tracking-tight">Thiết lập AI Assistant</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Để bắt đầu hành trình học tập thông minh, bạn cần kết nối tài khoản Google AI (Gemini).
                  Miễn phí, an toàn và bảo mật.
                </p>
              </div>

              <div className="pt-2">
                 <Button onClick={() => setIsAddKeyOpen(true)} size="lg" className="px-10 font-bold h-11 text-sm shadow-xl hover:shadow-2xl transition-all">
                    Bắt đầu ngay
                 </Button>
              </div>

              <div className="flex justify-center gap-6 text-xs text-muted-foreground/60 font-medium">
                <span className="flex items-center gap-1.5 leading-none">
                  <ShieldCheck className="h-3 w-3 text-success" /> 
                  Mã hóa AES-256
                </span>
                <span className="flex items-center gap-1.5 leading-none">
                  <Zap className="h-3 w-3 text-warning" /> 
                  Tối ưu chi phí
                </span>
              </div>
            </div>
          ) : (
            <DndContext 
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext 
                items={orderedKeys.map(k => k.id)}
                strategy={verticalListSortingStrategy}
              >
                <div className="divide-y divide-border/40">
                  {orderedKeys.map((key) => (
                    <SortableKeyItem 
                      key={key.id} 
                      apiKey={key} 
                      onDelete={(id) => deleteKey.mutate(id)}
                      onSync={(id) => syncModels.mutate(id)}
                      isSyncing={syncModels.isPending && syncModels.variables === key.id}
                      onClick={(k) => setSelectedKeyId(k.id)}
                      isMutating={isMutating}
                      now={now}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          )}
        </CardContent>
      </Card>

      {/* Model & Retry Settings */}
      {config && (
        <div className="grid md:grid-cols-2 gap-4">
          <Card variant="settings" className="flex flex-col">
            <CardHeader variant="settings" className="bg-muted/20 pb-3">
              <SettingsHeader title="Chế độ chọn Model" icon={Cpu} />
            </CardHeader>
            <CardContent className="space-y-4 p-4 flex-1">
                  <p className="text-xs">
                    Hệ thống AI Assistant hỗ trợ nhiều loại model khác nhau. Việc lựa chọn chế độ giúp bạn <strong className="text-foreground">kiểm soát cách AI vận hành</strong> dựa trên ưu tiên về hiệu suất hoặc chi phí.
                  </p>
                <RadioGroup 
                  value={localSelectionMode} 
                  onValueChange={(val) => {
                    setLocalSelectionMode(val);
                    if (val === 'strict') setLocalRetryMode('retry_in_order');
                  }}
                  className="gap-3"
                  disabled={isMutating}
                >
                  {[
                    { 
                      id: 'flexible', 
                      title: 'Linh hoạt (Khuyên dùng)', 
                      desc: 'Cho phép bạn chủ động lựa chọn model cho từng tính năng khi sử dụng. Hệ thống luôn đề xuất (recommend) lựa chọn tối ưu nhất, giúp bạn linh hoạt kiểm soát chất lượng và chi phí theo nhu cầu.' 
                    },
                    { 
                      id: 'strict', 
                      title: 'Cố định', 
                      desc: 'Sử dụng một model duy nhất cho toàn ứng dụng. Đảm bảo chất lượng đồng nhất tuyệt đối nhưng có thể tốn kém hơn nếu dùng model cao cấp cho mọi yêu cầu.' 
                    }
                  ].map((mode) => (
                    <Label
                      key={mode.id}
                      htmlFor={mode.id}
                      className={cn(
                        "flex items-start gap-4 p-4 rounded-xl border transition-all cursor-pointer hover:bg-accent/50",
                        localSelectionMode === mode.id 
                          ? "bg-primary/5 border-primary ring-1 ring-primary/10" 
                          : "border-border/50"
                      )}
                    >
                      <RadioGroupItem value={mode.id} id={mode.id} className="mt-1" />
                      <div className="space-y-1 min-w-0 flex-1">
                        <p className="text-xs font-bold tracking-tight">{mode.title}</p>
                        <p className="text-xs text-muted-foreground leading-relaxed">{mode.desc}</p>
                      </div>
                    </Label>
                  ))}
                </RadioGroup>

                {localSelectionMode === 'strict' && (
                  <div className="pt-2 animate-in fade-in slide-in-from-top-2 duration-300">
                    <Button 
                      variant="outline" 
                      className="w-full justify-between h-10 border-dashed hover:border-primary/50 hover:bg-primary/5 group"
                      onClick={() => setIsModelPickerOpen(true)}
                    >
                      <div className="flex items-center gap-2 truncate pr-4">
                        <Cpu className="h-3.5 w-3.5 group-hover:scale-110 transition-transform text-primary" />
                        <span className="text-xs font-semibold text-foreground/80 lowercase">
                          {localPreferredModel || "Chọn model..."}
                        </span>
                      </div>
                      <Badge variant="secondary" className="text-xs h-5">Sửa</Badge>
                    </Button>
                  </div>
                )}
            </CardContent>
          </Card>

          <Card variant="settings" className="flex flex-col">
            <CardHeader variant="settings" className="bg-muted/20 pb-3">
              <SettingsHeader title="Tự động Chuyển tiếp" icon={Repeat} />
            </CardHeader>
            <CardContent className="space-y-4 p-4 flex-1">
                  <p className="text-xs">
                    Giúp <strong className="text-foreground">giảm thiểu rủi ro gián đoạn</strong> khi gặp lỗi kết nối hoặc Key hiện tại hết hạn mức từ nhà cung cấp bằng cách tận dụng các Key dự phòng.
                  </p>
                <RadioGroup 
                  value={localRetryMode} 
                  onValueChange={(val) => setLocalRetryMode(val)}
                  className="gap-3"
                  disabled={isMutating || config.apiKeys.length <= 1 || localSelectionMode === 'strict'}
                >
                  {[
                    { 
                      id: 'retry_in_order', 
                      title: 'Tự động (Retry)', 
                      desc: 'Tăng tối đa khả năng nhận được phản hồi bằng cách tự động thử các Key dự phòng nếu Key đầu tiên gặp lỗi. Tốc độ có thể chậm hơn một chút khi cần chuyển đổi.' 
                    },
                    { 
                      id: 'first_only', 
                      title: 'Key chính', 
                      desc: 'Đạt tốc độ phản hồi nhanh nhất. Tuy nhiên, hệ thống sẽ dừng ngay nếu Key hiện tại gặp lỗi hoặc không hỗ trợ model yêu cầu.' 
                    }
                  ].map((mode) => (
                    <Label
                      key={mode.id}
                      htmlFor={mode.id}
                      className={cn(
                        "flex items-start gap-4 p-4 rounded-xl border transition-all cursor-pointer hover:bg-accent/50",
                        localRetryMode === mode.id 
                          ? "bg-primary/5 border-primary ring-1 ring-primary/10" 
                          : "border-border/50",
                        (config.apiKeys.length <= 1 && mode.id === 'retry_in_order') && "opacity-50 cursor-not-allowed"
                      )}
                    >
                      <RadioGroupItem value={mode.id} id={mode.id} className="mt-1" />
                      <div className="space-y-1 min-w-0 flex-1">
                        <p className="text-sm font-bold tracking-tight">{mode.title}</p>
                        <p className="text-xs text-muted-foreground leading-relaxed">{mode.desc}</p>
                      </div>
                    </Label>
                  ))}
                </RadioGroup>
                
                {config.apiKeys.length <= 1 && (
                  <div className="p-2.5 rounded-lg border flex items-start gap-2 bg-info/5 border-info/20">
                    <Info className="h-3.5 w-3.5 shrink-0 mt-0.5 text-info" />
                    <p className="text-xs font-medium leading-tight uppercase tracking-tight text-info/80">
                      Cần tối thiểu 2 API Key để kích hoạt Retry.
                    </p>
                  </div>
                )}
            </CardContent>
          </Card>
        </div>
      )}

      <FloatingSaveToolbar
        show={hasChanges || false}
        message="Cấu hình AI đã thay đổi"
        isSaving={isMutating}
        onSave={() => updatePreferences.mutate({
          selectionMode: localSelectionMode as any,
          retryMode: localRetryMode as any,
          preferredModel: localPreferredModel || undefined
        })}
        onCancel={() => {
          if (config) {
            setLocalSelectionMode(config.selectionMode);
            setLocalRetryMode(config.retryMode);
            setLocalPreferredModel(config.preferredModel || null);
          }
        }}
      />
    </div>
  );
}
