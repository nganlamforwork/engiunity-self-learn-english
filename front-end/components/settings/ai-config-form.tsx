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
import { format } from "date-fns";
import { useSyncAIKeyModels } from "@/hooks/features/use-ai-config";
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
}

function SortableKeyItem({ apiKey, onDelete, onClick, onSync, isSyncing, isMutating }: SortableKeyItemProps) {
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
        <Button 
          variant="ghost" 
          size="icon" 
          className={`h-8 w-8 text-muted-foreground hover:text-primary transition-all ${isSyncing ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}
          onClick={(e) => {
            e.stopPropagation();
            onSync(apiKey.id);
          }}
          disabled={isSyncing || isMutating}
          title="Đồng bộ Models"
        >
          <RefreshCw className={`h-4 w-4 ${isSyncing ? 'animate-spin' : ''}`} />
        </Button>
        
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
  
  const [orderedKeys, setOrderedKeys] = useState<AIKey[]>([]);
  const [selectedKeyId, setSelectedKeyId] = useState<string | null>(null);

  useEffect(() => {
    if (config?.apiKeys) {
      setOrderedKeys([...config.apiKeys].sort((a, b) => a.priority - b.priority));
    }
  }, [config?.apiKeys]);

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

  const isMutating = deleteKey.isPending || updatePreferences.isPending || rearrangeKeys.isPending;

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

      {/* API Keys List */}
      <Card className="border-border/50 shadow-sm overflow-hidden">
        <CardHeader className="bg-muted/30 pb-4">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <CardTitle className="text-base uppercase tracking-wider text-muted-foreground font-bold">API Keys</CardTitle>
              <CardDescription>Cung cấp key từ Google AI Studio để sử dụng các tính năng.</CardDescription>
            </div>
            {config && config.apiKeys.length < 3 && config.apiKeys.length > 0 && (
              <AddKeyDialog />
            )}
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
          <Card className="border-border/50 shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Cpu className="h-4 w-4 text-primary" />
                <CardTitle className="text-sm">Chế độ chọn Model</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4">
                <Select 
                  value={config.selectionMode} 
                  onValueChange={(val) => updatePreferences.mutate({ selectionMode: val })}
                  disabled={isMutating}
                >
                  <SelectTrigger className="w-full h-9">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="flexible">Linh hoạt (Khuyên dùng)</SelectItem>
                    <SelectItem value="strict">Cố định (Một model cho tất cả)</SelectItem>
                    <SelectItem value="smart_routing" disabled>Tự động định hướng (Sắp ra mắt)</SelectItem>
                  </SelectContent>
                </Select>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Info className="h-4 w-4 text-muted-foreground cursor-help" />
                    </TooltipTrigger>
                    <TooltipContent className="max-w-xs">
                      <p className="text-xs">
                        <strong>Linh hoạt:</strong> Tự động chọn model tối ưu cho từng tính năng (Reading, Speaking, v.v.).<br/>
                        <strong>Cố định:</strong> Luôn sử dụng một model duy nhất bạn chọn.
                      </p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
              
              {config.selectionMode === 'strict' && (
                <div className="pt-2 space-y-2 animate-in fade-in slide-in-from-top-1 duration-300">
                  <Label className="text-xs">Model mặc định</Label>
                  <Select 
                    value={config.preferredModel || ""} 
                    onValueChange={(val) => updatePreferences.mutate({ preferredModel: val })}
                    disabled={isMutating}
                  >
                    <SelectTrigger className="h-9">
                      <SelectValue placeholder="Chọn model..." />
                    </SelectTrigger>
                    <SelectContent>
                      {availableModels.length > 0 ? (
                        availableModels.map(model => (
                          <SelectItem key={model.name} value={model.name.split('/').pop() || model.name}>
                            {model.displayName} {model.version ? `(${model.version})` : ''}
                          </SelectItem>
                        ))
                      ) : (
                        <>
                          <SelectItem value="gemini-1.5-flash-002">Gemini 1.5 Flash (Nhanh, Rẻ)</SelectItem>
                          <SelectItem value="gemini-1.5-pro-002">Gemini 1.5 Pro (Thông minh nhất)</SelectItem>
                        </>
                      )}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border-border/50 shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Repeat className="h-4 w-4 text-primary" />
                <CardTitle className="text-sm">Chế độ thử lại (Retry)</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <Label className="text-xs font-medium">Tự động chuyển API Key</Label>
                  <p className="text-[10px] text-muted-foreground">Nếu Key hiện tại lỗi/hết hạn, tự dùng Key tiếp theo.</p>
                </div>
                <Switch 
                  checked={config.retryMode === 'retry_in_order'}
                  onCheckedChange={(checked) => updatePreferences.mutate({ retryMode: checked ? 'retry_in_order' : 'first_only' })}
                  disabled={isMutating || config.apiKeys.length <= 1}
                />
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
