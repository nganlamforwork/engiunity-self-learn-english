"use client";

import { useState, useMemo } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { AIModel } from "@/hooks/features/use-ai-config";
import { Search, ChevronLeft, ChevronRight, Cpu } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface ModelListDialogProps {
  models: AIModel[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const ITEMS_PER_PAGE = 6;

export function ModelListDialog({ models, open, onOpenChange }: ModelListDialogProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const filteredModels = useMemo(() => {
    return models.filter((model) => 
      model.displayName.toLowerCase().includes(searchQuery.toLowerCase()) || 
      model.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [models, searchQuery]);

  const totalPages = Math.ceil(filteredModels.length / ITEMS_PER_PAGE);
  
  const currentModels = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredModels.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredModels, currentPage]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1); // Reset to first page on search
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[85vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Cpu className="h-5 w-5 text-primary" />
            Danh sách Models ({models.length})
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4 flex-1 overflow-hidden flex flex-col">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Tìm kiếm model..."
              value={searchQuery}
              onChange={handleSearchChange}
              className="pl-9"
            />
          </div>

          {/* Model Grid */}
          <div className="flex-1 overflow-y-auto min-h-[300px] pr-2">
            {currentModels.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-muted-foreground text-sm">
                    <p>Không tìm thấy model nào.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {currentModels.map((model) => (
                        <div key={model.name} className="flex flex-col p-3 rounded-lg bg-background border border-border/60 hover:border-primary/30 transition-colors shadow-sm text-sm">
                            <div className="flex justify-between items-start mb-2 gap-2">
                                <span className="font-semibold line-clamp-1" title={model.displayName}>{model.displayName}</span>
                                <Badge variant="secondary" className="text-[10px] items-center text-muted-foreground hover:bg-secondary font-mono">
                                    {model.version}
                                </Badge>
                            </div>
                            {model.description && (
                                <p className="text-[10px] text-muted-foreground line-clamp-2 mb-3 leading-relaxed">
                                    {model.description}
                                </p>
                            )}
                            <div className="mt-auto grid grid-cols-2 gap-2 text-[10px] text-muted-foreground pt-2 border-t border-border/40">
                                <div>
                                    <span className="block opacity-70 mb-0.5">Input Limit</span>
                                    <span className="font-medium text-foreground">{(model.inputTokenLimit / 1000).toLocaleString()}k</span>
                                </div>
                                <div>
                                    <span className="block opacity-70 mb-0.5">Output Limit</span>
                                    <span className="font-medium text-foreground">{(model.outputTokenLimit / 1000).toLocaleString()}k</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-2 border-t border-border/40">
              <span className="text-xs text-muted-foreground">
                Trang {currentPage} / {totalPages}
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
