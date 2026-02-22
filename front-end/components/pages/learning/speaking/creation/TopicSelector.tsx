"use client";

import { Button } from '@/components/ui/button';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { IELTS_TOPICS, IeltsTopicKey } from '@/lib/constants/ielts-topics';
import { cn } from '@/lib/utils';
import { Check, ChevronsUpDown, Info, Plus } from 'lucide-react';
import React, { useState } from 'react';

interface TopicSelectorProps {
  label: string;
  topicValue?: string;
  subtopicValue?: string;
  onTopicChange: (value: string) => void;
  onSubtopicChange: (value: string) => void;
  error?: string;
  /** When "form", uses compact styling to match form dialogs (h-10, FormLabel-style, no card border, no info note). Default keeps original card style. */
  variant?: "default" | "form";
  required?: boolean;
}


export const TopicSelector: React.FC<TopicSelectorProps> = ({
  label,
  topicValue,
  subtopicValue,
  onTopicChange,
  onSubtopicChange,
  error,
  variant = "default",
  required,
}) => {
  const isForm = variant === "form";
  const [openTopic, setOpenTopic] = useState(false);
  const [openSubtopic, setOpenSubtopic] = useState(false);
  const [topicSearch, setTopicSearch] = useState("");
  const [subtopicSearch, setSubtopicSearch] = useState("");

  // Find matching IELTS topic key (case-insensitive) to populate subtopics
  const matchingIeltsKey = (Object.keys(IELTS_TOPICS) as IeltsTopicKey[]).find(
    key => key === topicValue || 
           IELTS_TOPICS[key].title.en.toLowerCase() === topicValue?.toLowerCase()
  );

  const subtopicOptions = matchingIeltsKey 
    ? IELTS_TOPICS[matchingIeltsKey].vocab
    : [];

  const topicOptions = Object.entries(IELTS_TOPICS).map(([key, data]) => ({
    key,
    ...data
  }));

  return (
    <div className={cn(
      isForm ? "space-y-4" : "p-2 rounded-lg border bg-card transition-colors space-y-2",
      !isForm && error && "border-destructive/50"
    )}>
      {!isForm && (
        <h4 className="text-sm font-bold text-primary">
          {label}
          {required && <span className="ml-1 text-destructive">*</span>}
        </h4>
      )}
      <div className={cn("grid grid-cols-1 sm:grid-cols-2 gap-4 items-start", isForm ? "" : "mt-0")}>
        {/* Main Topic Selection */}
        <div className="space-y-1 relative">
          <label className={cn(
            "flex items-center gap-1 h-5",
            isForm ? "text-sm font-medium text-foreground" : "text-xs font-semibold text-foreground"
          )}>
            Chủ đề chính
            {required && isForm && <span className="ml-0.5 text-destructive">*</span>}
          </label>
          <Popover open={openTopic} onOpenChange={setOpenTopic}>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                role="combobox"
                aria-expanded={openTopic}
                className={cn(
                  "w-full justify-between border-input",
                  isForm
                    ? "h-10 text-sm font-normal"
                    : "h-auto py-2 px-3 text-xs font-normal border-muted-foreground/20 hover:border-primary/50 transition-colors",
                  !topicValue && "text-muted-foreground"
                )}
              >
                {topicValue
                  ? (() => {
                      const found = topicOptions.find(t => t.key === topicValue || t.title.en === topicValue);
                      return found ? (
                        <div className="flex flex-col items-start text-left truncate">
                          <span className="font-semibold text-foreground truncate">{found.title.en}</span>
                          <span className="text-xs text-muted-foreground truncate">{found.title.vi}</span>
                        </div>
                      ) : (
                        <span className="font-semibold text-foreground truncate">{topicValue}</span>
                      );
                    })()
                  : "Chọn hoặc nhập chủ đề..."}
                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[300px] p-0" align="start">
              <Command>
                <CommandInput 
                  placeholder="Tìm chủ đề (EN hoặc VI)..." 
                  className="h-9 text-xs"
                  value={topicSearch}
                  onValueChange={setTopicSearch}
                />
                <CommandList>
                  <CommandEmpty className="p-0">
                    {topicSearch ? (
                      <div className="p-2 space-y-1">
                        <p className="text-xs text-muted-foreground px-2">Không tìm thấy "{topicSearch}"</p>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="w-full justify-start font-normal text-xs h-8"
                          onClick={() => {
                            onTopicChange(topicSearch);
                            onSubtopicChange("");
                            setOpenTopic(false);
                            setTopicSearch("");
                          }}
                        >
                          <Plus className="mr-2 h-3 w-3" />
                          Sử dụng: <span className="font-bold ml-1">"{topicSearch}"</span>
                        </Button>
                      </div>
                    ) : (
                      <p className="text-xs py-2 px-4 text-muted-foreground">Nhập để tìm kiếm...</p>
                    )}
                  </CommandEmpty>
                  <CommandGroup heading="Gợi ý chuyên sâu IELTS">
                    {topicOptions.map((topic) => (
                      <CommandItem
                        key={topic.key}
                        value={`${topic.title.en} ${topic.title.vi}`}
                        onSelect={() => {
                          onTopicChange(topic.title.en);
                          onSubtopicChange(""); // Reset subtopic
                          setOpenTopic(false);
                          setTopicSearch("");
                        }}
                        className="text-xs py-2"
                      >
                        <Check
                          className={cn(
                            "mr-2 h-4 w-4 shrink-0",
                            topicValue === topic.key ? "opacity-100" : "opacity-0"
                          )}
                        />
                        <div className="flex flex-col">
                          <span className="font-semibold">{topic.title.en}</span>
                          <span className="text-xs text-muted-foreground">{topic.title.vi}</span>
                        </div>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
          {error && <p className="text-[10px] text-destructive absolute bottom-0 left-0 font-medium line-clamp-1">{error}</p>}
        </div>

        {/* Subtopic Selection */}
        <div className="space-y-1">
          <label className={cn(
            "flex items-center h-5",
            isForm ? "text-sm font-medium text-foreground" : "text-xs font-semibold text-foreground"
          )}>
            Chủ đề phụ / Từ khóa
          </label>
          <Popover open={openSubtopic} onOpenChange={setOpenSubtopic}>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                role="combobox"
                aria-expanded={openSubtopic}
                className={cn(
                  "w-full justify-between border-input",
                  isForm
                    ? "h-10 text-sm font-normal"
                    : "h-auto py-2 px-3 text-xs font-normal border-muted-foreground/20 hover:border-primary/50 transition-colors",
                  !subtopicValue && "text-muted-foreground"
                )}
              >
                {subtopicValue
                  ? (() => {
                      const found = subtopicOptions.find(s => s.en === subtopicValue);
                      return found ? (
                        <div className="flex flex-col items-start text-left truncate">
                          <span className="font-semibold text-foreground truncate">{found.en}</span>
                          <span className="text-xs text-muted-foreground truncate">{found.vi}</span>
                        </div>
                      ) : (
                        <span className="font-semibold text-foreground truncate">{subtopicValue}</span>
                      );
                    })()
                  : "Chọn hoặc nhập chi tiết..."}
                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[300px] p-0" align="start">
              <Command>
                <CommandInput 
                  placeholder="Tìm từ khóa..." 
                  className="h-9 text-xs"
                  value={subtopicSearch}
                  onValueChange={setSubtopicSearch}
                />
                <CommandList>
                  <CommandEmpty className="p-0">
                    {subtopicSearch ? (
                      <div className="p-2 space-y-1">
                        <p className="text-xs text-muted-foreground px-2">Không tìm thấy "{subtopicSearch}"</p>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="w-full justify-start font-normal text-xs h-8"
                          onClick={() => {
                            onSubtopicChange(subtopicSearch);
                            setOpenSubtopic(false);
                            setSubtopicSearch("");
                          }}
                        >
                          <Plus className="mr-2 h-3 w-3" />
                          Sử dụng: <span className="font-bold ml-1">"{subtopicSearch}"</span>
                        </Button>
                      </div>
                    ) : (
                      <p className="text-xs py-2 px-4 text-muted-foreground">Nhập để tìm kiếm...</p>
                    )}
                  </CommandEmpty>
                  {subtopicOptions.length > 0 && (
                    <CommandGroup heading="Gợi ý liên quan (Vocab)">
                      {subtopicOptions.map((s, idx) => (
                        <CommandItem
                          key={`${s.en}-${idx}`}
                          value={`${s.en} ${s.vi}`}
                          onSelect={() => {
                            onSubtopicChange(s.en);
                            setOpenSubtopic(false);
                            setSubtopicSearch("");
                          }}
                          className="text-xs py-2"
                        >
                          <Check
                            className={cn(
                              "mr-2 h-4 w-4 shrink-0",
                              subtopicValue === s.en ? "opacity-100" : "opacity-0"
                            )}
                          />
                          <div className="flex flex-col">
                            <span className="font-semibold">{s.en}</span>
                            <span className="text-xs text-muted-foreground">{s.vi}</span>
                          </div>
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  )}
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
        </div>
      </div>

      {!isForm && (
        <div className="flex gap-2 items-start">
          <Info className="w-3.5 h-3.5 mt-0.5 text-primary shrink-0" />
          <p className="text-xs text-muted-foreground leading-relaxed">
            <strong>Lưu ý:</strong> Chọn chủ đề cụ thể giúp AI tạo bộ câu hỏi sát thực tế và đa dạng hơn.
          </p>
        </div>
      )}
    </div>
  );
};
