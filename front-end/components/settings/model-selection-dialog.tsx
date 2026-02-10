"use client";

import { useState } from "react";
import { AIKey, AIModel } from "@/hooks/features/use-ai-config";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Search, Cpu, CheckCircle2, ShieldCheck } from "lucide-react";

interface ModelSelectionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  apiKeys: AIKey[];
  selectedModel: string | null;
  onSelect: (modelName: string) => void;
}

export function ModelSelectionDialog({
  open,
  onOpenChange,
  apiKeys,
  selectedModel,
  onSelect,
}: ModelSelectionDialogProps) {
  const [searchQuery, setSearchQuery] = useState("");

  // Get unique models across all valid keys
  const allModelsMap = new Map<string, AIModel>();
  apiKeys
    .filter((k) => k.valid && k.availableModels)
    .forEach((key) => {
      key.availableModels?.forEach((model) => {
        // Use simplified name for selection (consistent with BE preference logic)
        const simpleName = model.name.split("/").pop() || model.name;
        if (!allModelsMap.has(simpleName)) {
          allModelsMap.set(simpleName, model);
        }
      });
    });

  const uniqueModels = Array.from(allModelsMap.values());
  const filteredModels = uniqueModels.filter(
    (model) =>
      model.displayName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      model.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] p-0 overflow-hidden gap-0">
        <DialogHeader className="p-6 pb-0">
          <DialogTitle className="flex items-center gap-2">
            <Cpu className="h-5 w-5 text-primary" />
            Chọn Model AI
          </DialogTitle>
          <DialogDescription>
            Chọn model mặc định cho chế độ Cố định (Strict). Danh sách tổng hợp từ tất cả các API Key của bạn.
          </DialogDescription>
          
          <div className="relative mt-4 mb-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Tìm kiếm model..."
              className="pl-9 bg-muted/50 border-none h-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </DialogHeader>

        <ScrollArea className="max-h-[400px] p-2">
          <div className="space-y-1 p-4 pt-0">
            {filteredModels.length > 0 ? (
              filteredModels.map((model) => {
                const simpleName = model.name.split("/").pop() || model.name;
                const isSelected = selectedModel === simpleName;

                return (
                  <button
                    key={model.name}
                    className={`w-full text-left p-3 rounded-xl transition-all border flex items-center justify-between group ${
                      isSelected
                        ? "bg-primary/10 border-primary/30 ring-1 ring-primary/20"
                        : "bg-transparent border-transparent hover:bg-muted/50 hover:border-border/50"
                    }`}
                    onClick={() => {
                      onSelect(simpleName);
                      onOpenChange(false);
                    }}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`p-2 rounded-lg ${isSelected ? 'bg-primary/20 text-primary' : 'bg-muted text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary transition-colors'}`}>
                        <Cpu className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="font-semibold text-sm flex items-center gap-2">
                          {model.displayName}
                          {model.version && (
                              <Badge variant="secondary" className="text-[10px] py-0 h-4 opacity-70">
                                {model.version}
                              </Badge>
                          )}
                        </div>
                        <p className="text-[11px] text-muted-foreground line-clamp-1 mt-0.5">
                          {model.description || "Model thông minh từ Google AI"}
                        </p>
                      </div>
                    </div>
                    {isSelected && (
                      <CheckCircle2 className="h-5 w-5 text-primary animate-in zoom-in-50 duration-300" />
                    )}
                  </button>
                );
              })
            ) : (
              <div className="p-8 text-center space-y-2">
                <div className="bg-muted/50 w-12 h-12 rounded-full flex items-center justify-center mx-auto">
                    <Search className="h-6 w-6 text-muted-foreground/50" />
                </div>
                <p className="text-sm text-muted-foreground">Không tìm thấy model nào phù hợp.</p>
              </div>
            )}
          </div>
        </ScrollArea>

        <div className="p-4 bg-muted/30 border-t flex items-center gap-2">
             <ShieldCheck className="h-4 w-4 text-green-500" />
             <p className="text-[10px] text-muted-foreground">
                 Hệ thống sẽ tự động tìm API Key khả dụng hỗ trợ model bạn đã chọn theo thứ tự ưu tiên.
             </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
