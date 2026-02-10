"use client";

import { useState, useEffect } from "react";
import { AIConfig, useDeleteAIKey, useUpdateAIPreferences, useRearrangeAIKeys, AIKey } from "@/hooks/features/use-ai-config";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  KeyRound, 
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
  Clock 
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
      className={`p-4 flex items-center justify-between hover:bg-muted/10 transition-colors group cursor-pointer border-b last:border-0 border-border/40 ${isDragging ? 'bg-muted/20 shadow-sm' : ''}`}
      onClick={() => onClick(apiKey)}
    >
      <div className="flex items-center gap-3 flex-1">
        <div 
          {...attributes} 
          {...listeners} 
          className="text-muted-foreground/30 hover:text-muted-foreground cursor-grab active:cursor-grabbing p-1 -ml-2"
          onClick={(e) => e.stopPropagation()}
        >
          <GripVertical className="h-4 w-4" />
        </div>
        <div className={`p-2 rounded-lg ${apiKey.valid ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
          {apiKey.valid ? <ShieldCheck className="h-5 w-5" /> : <ShieldAlert className="h-5 w-5" />}
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-semibold text-sm truncate">{apiKey.label || "Gemini Key"}</span>
            {apiKey.priority === 1 && <Badge variant="secondary" className="text-[10px] py-0 h-4 bg-primary/10 text-primary border-primary/20">Ưu tiên</Badge>}
            {apiKey.availableModels && apiKey.availableModels.length > 0 && (
              <Badge variant="outline" className="text-[10px] py-0 h-4 gap-1 border-border/50">
                <Layers className="h-2.5 w-2.5" />
                {apiKey.availableModels.length} models
              </Badge>
            )}
          </div>
          
          <div className="flex flex-wrap items-center gap-y-1 gap-x-4 text-[10px] text-muted-foreground">
            <code className="font-mono bg-muted/50 px-1 py-0.5 rounded opacity-70">{apiKey.encryptedKey.substring(0, 8)}...</code>
            
            <span className="flex items-center gap-1">
              <Calendar className="h-3 w-3 opacity-60" />
              Tạo: {format(apiKey.createdAt, "dd/MM/yyyy")}
            </span>

            {apiKey.lastSynced && (
              <span className="flex items-center gap-1 text-primary">
                <Clock className="h-3 w-3 opacity-60" />
                Sync: {format(apiKey.lastSynced, "HH:mm dd/MM")}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1 pl-4">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <span>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className={`h-8 w-8 text-muted-foreground hover:text-primary transition-all ${isSyncing || isInCooldown ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSync(apiKey.id);
                  }}
                  disabled={isSyncing || isMutating || isInCooldown}
                >
                  <RefreshCw className={`h-4 w-4 ${isSyncing ? 'animate-spin' : ''}`} />
                </Button>
              </span>
            </TooltipTrigger>
            <TooltipContent>
              {isInCooldown 
                ? `Vui lòng đợi ${remainingCooldown} phút nữa để đồng bộ lại` 
                : "Đồng bộ Models"}
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
        
        <Button 
          variant="ghost" 
          size="icon" 
          className="h-8 w-8 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-all"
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

  // Flatten available models from all keys or just pick the first one (since they are usually from the same provider)
  const availableModels = config?.apiKeys?.find(k => k.valid)?.availableModels || [];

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

      {/* API Keys List */}
      <Card className="border-border/50 shadow-sm overflow-hidden">
        <CardHeader className="bg-muted/30 pb-4">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <CardTitle className="text-base uppercase tracking-wider text-muted-foreground font-bold">API Keys</CardTitle>
              <CardDescription>Cung cấp key từ Google AI Studio để sử dụng các tính năng.</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              {config && config.apiKeys.length > 0 && (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="h-8 gap-1.5 text-xs opacity-80 hover:opacity-100"
                          onClick={() => syncAll.mutate()}
                          disabled={isMutating || config.apiKeys.every(k => k.lastSynced && (now - k.lastSynced < 5 * 60 * 1000))}
                        >
                          <RefreshCw className={`h-3.5 w-3.5 ${syncAll.isPending ? 'animate-spin' : ''}`} />
                          Sync Tất cả
                        </Button>
                      </span>
                    </TooltipTrigger>
                    {config.apiKeys.every(k => k.lastSynced && (now - k.lastSynced < 5 * 60 * 1000)) && (
                      <TooltipContent>
                        Tất cả các key đều vừa được đồng bộ. Vui lòng quay lại sau.
                      </TooltipContent>
                    )}
                  </Tooltip>
                </TooltipProvider>
              )}
              {config && config.apiKeys.length < 3 && config.apiKeys.length > 0 && (
                <AddKeyDialog />
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {!config || config.apiKeys.length === 0 ? (
            <div className="p-8 text-center space-y-6">
              <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 animate-in zoom-in-50 duration-500">
                <KeyRound className="h-8 w-8 text-primary" />
              </div>
              
              <div className="max-w-md mx-auto space-y-2">
                <h3 className="font-semibold text-lg">Thiết lập AI Assistant</h3>
                <p className="text-sm text-muted-foreground">
                  Để bắt đầu hành trình học tập thông minh, bạn cần kết nối tài khoản Google AI (Gemini).
                  Hoàn toàn miễn phí và bảo mật.
                </p>
              </div>

              <div className="pt-2">
                 <AddKeyDialog isFirstSetup />
              </div>

              <div className="flex justify-center gap-2 text-[10px] text-muted-foreground/70">
                <span className="flex items-center gap-1"><ShieldCheck className="h-3 w-3" /> Mã hóa chuẩn AES-256</span>
                <span>•</span>
                <span>Không chia sẻ dữ liệu</span>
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

      {/* Model & Retry Settings Redesign */}
      {config && (
        <div className="grid md:grid-cols-2 gap-4">
          {/* Selection Mode */}
          <Card className="border-border/50 shadow-sm flex flex-col">
            <CardHeader className="pb-3 flex-none">
              <div className="flex items-center gap-2">
                <Cpu className="h-4 w-4 text-primary" />
                <CardTitle className="text-sm font-bold uppercase tracking-tight opacity-80">Chế độ chọn Model</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4 flex-1">
                <RadioGroup 
                  value={localSelectionMode} 
                  onValueChange={(val: string) => {
                    setLocalSelectionMode(val);
                    if (val === 'strict') {
                      setLocalRetryMode('retry_in_order');
                    }
                  }}
                  className="gap-3"
                  disabled={isMutating}
                >
                  <Label
                    htmlFor="flexible"
                    className={`flex items-start gap-3 p-3 rounded-lg border transition-all cursor-pointer hover:bg-muted/30 ${
                      localSelectionMode === 'flexible' ? 'bg-primary/5 border-primary/30' : 'border-border/50'
                    }`}
                  >
                    <RadioGroupItem value="flexible" id="flexible" className="mt-1" />
                    <div className="space-y-1">
                      <p className="text-sm font-semibold">Linh hoạt (Flexible)</p>
                      <p className="text-[11px] text-muted-foreground leading-relaxed">
                        Hệ thống đề xuất model tối ưu cho từng tác vụ. Bạn có thể tự chọn lại model cho từng tính năng (Reading, Speaking...) để cá nhân hóa sâu hơn.
                      </p>
                    </div>
                  </Label>

                  <Label
                    htmlFor="strict"
                    className={`flex items-start gap-3 p-3 rounded-lg border transition-all cursor-pointer hover:bg-muted/30 ${
                      localSelectionMode === 'strict' ? 'bg-primary/10 border-primary/30 ring-1 ring-primary/20' : 'border-border/50'
                    }`}
                  >
                    <RadioGroupItem value="strict" id="strict" className="mt-1" />
                    <div className="space-y-1">
                      <p className="text-sm font-semibold">Cố định (Strict)</p>
                      <p className="text-[11px] text-muted-foreground leading-relaxed">
                        Tiết kiệm thời gian bằng cách sử dụng một model duy nhất cho tất cả tính năng. Đảm bảo sự đồng nhất và dễ dàng kiểm soát.
                      </p>
                    </div>
                  </Label>
                </RadioGroup>

                {localSelectionMode === 'strict' && (
                  <div className="pt-2 animate-in fade-in slide-in-from-top-2 duration-300">
                    <Button 
                      variant="outline" 
                      className="w-full justify-between h-10 border-dashed border-primary/30 bg-primary/5 text-primary hover:bg-primary/10 transition-colors"
                      onClick={() => setIsModelPickerOpen(true)}
                    >
                      <div className="flex items-center gap-2 truncate pr-4">
                        <Cpu className="h-3.5 w-3.5" />
                        <span className="text-xs font-medium">
                          {localPreferredModel || "Chưa chọn model"}
                        </span>
                      </div>
                      <Badge variant="secondary" className="text-[10px] h-5 opacity-70">Thay đổi</Badge>
                    </Button>
                    <p className="text-[10px] text-muted-foreground mt-2 px-1 italic">
                      Lưu ý: Nếu API Key hiện tại không hỗ trợ, hệ thống sẽ tự động tìm các Key tiếp theo có hỗ trợ model này.
                    </p>
                  </div>
                )}
            </CardContent>
          </Card>

          {/* Retry Mode */}
          <Card className="border-border/50 shadow-sm flex flex-col">
            <CardHeader className="pb-3 flex-none">
              <div className="flex items-center gap-2">
                <Repeat className="h-4 w-4 text-primary" />
                <CardTitle className="text-sm font-bold uppercase tracking-tight opacity-80">Cơ chế chuyển tiếp (Retry)</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4 flex-1">
                <RadioGroup 
                  value={localRetryMode} 
                  onValueChange={(val: string) => setLocalRetryMode(val)}
                  className="gap-3"
                  disabled={isMutating || config.apiKeys.length <= 1 || localSelectionMode === 'strict'}
                >
                   <Label
                    htmlFor="retry_in_order"
                    className={`flex items-start gap-3 p-3 rounded-lg border transition-all cursor-pointer hover:bg-muted/30 ${
                      localRetryMode === 'retry_in_order' ? 'bg-primary/5 border-primary/30' : 'border-border/50'
                    } ${config.apiKeys.length <= 1 ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <RadioGroupItem value="retry_in_order" id="retry_in_order" className="mt-1" />
                    <div className="space-y-1">
                      <p className="text-sm font-semibold">Tự động chuyển tiếp (Retry)</p>
                      <p className="text-[11px] text-muted-foreground leading-relaxed">
                        Nếu Key ưu tiên bị lỗi hoặc hết hạn ngạch, hệ thống sẽ tự động dùng Key tiếp theo trong danh sách.
                      </p>
                    </div>
                  </Label>

                  <Label
                    htmlFor="first_only"
                    className={`flex items-start gap-3 p-3 rounded-lg border transition-all cursor-pointer hover:bg-muted/30 ${
                      localRetryMode === 'first_only' ? 'bg-primary/5 border-primary/30' : 'border-border/50'
                    }`}
                  >
                    <RadioGroupItem value="first_only" id="first_only" className="mt-1" />
                    <div className="space-y-1">
                      <p className="text-sm font-semibold">Chỉ dùng Key chính (Strict Primary)</p>
                      <p className="text-[11px] text-muted-foreground leading-relaxed">
                        Chỉ sử dụng Key có độ ưu tiên cao nhất. Nếu lỗi sẽ dừng lại và thông báo cho bạn.
                      </p>
                    </div>
                  </Label>
                </RadioGroup>
                
                {config.apiKeys.length <= 1 ? (
                  <p className="text-[10px] text-primary bg-primary/10 p-2 rounded-md font-medium">
                    Hãy thêm ít nhất 2 API Key để sử dụng tính năng tự động chuyển tiếp.
                  </p>
                ) : localSelectionMode === 'strict' && (
                  <p className="text-[10px] text-amber-600 bg-amber-50 p-2 rounded-md font-medium border border-amber-200/50">
                    Chế độ Cố định yêu cầu Tự động chuyển tiếp để đảm bảo luôn tìm được Key hỗ trợ model bạn đã chọn.
                  </p>
                )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Manual Save Button Section */}
      {hasChanges && (
        <div className="fixed bottom-6 right-6 z-50 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <Card className="bg-primary shadow-2xl border-none text-primary-foreground min-w-[300px]">
            <CardContent className="p-4 flex items-center justify-between gap-6">
              <div className="space-y-0.5">
                <p className="text-xs font-bold uppercase tracking-wider opacity-80">Thay đổi chưa lưu</p>
                <p className="text-[10px] opacity-70">Bạn đã điều chỉnh cấu hình AI của mình.</p>
              </div>
              <div className="flex items-center gap-2">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="h-9 px-3 text-xs hover:bg-white/10 hover:text-white transition-colors"
                  onClick={() => {
                    if (config) {
                      setLocalSelectionMode(config.selectionMode);
                      setLocalRetryMode(config.retryMode);
                      setLocalPreferredModel(config.preferredModel || null);
                    }
                  }}
                  disabled={isMutating}
                >
                  Hủy
                </Button>
                <Button 
                  size="sm" 
                  className="h-9 px-4 text-xs bg-white text-primary hover:bg-white/90 shadow-lg font-bold"
                  onClick={() => updatePreferences.mutate({
                    selectionMode: localSelectionMode,
                    retryMode: localRetryMode,
                    preferredModel: localPreferredModel || undefined
                  })}
                  disabled={isMutating}
                >
                  {updatePreferences.isPending ? (
                    <RefreshCw className="h-3 w-3 animate-spin mr-2" />
                  ) : (
                    <ShieldCheck className="h-3 w-3 mr-2" />
                  )}
                  Lưu thay đổi
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
