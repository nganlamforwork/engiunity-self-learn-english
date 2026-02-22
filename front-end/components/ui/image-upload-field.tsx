"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { ImagePlus, Loader2, Trash2, Upload } from "lucide-react";
import * as React from "react";

export type ImageUploadValue =
  | { file: File; url?: never }
  | { file?: never; url: string }
  | null;

export type ImageUploadSize = "sm" | "md" | "lg";
export type ImageUploadMode = "full" | "simple";

const sizeClasses: Record<ImageUploadSize, { zone: string; preview: string }> = {
  sm: {
    zone: "min-h-[120px] py-4",
    preview: "max-h-[120px]",
  },
  md: {
    zone: "min-h-[200px] py-6",
    preview: "max-h-[200px]",
  },
  lg: {
    zone: "min-h-[240px] py-8",
    preview: "max-h-[280px]",
  },
};

export interface ImageUploadFieldProps {
  value: ImageUploadValue;
  onChange: (value: ImageUploadValue) => void;
  /** Preview + drop zone size */
  size?: ImageUploadSize;
  /** full: drag-drop zone, URL input, preview, replace/remove. simple: compact box + preview */
  mode?: ImageUploadMode;
  accept?: string;
  disabled?: boolean;
  /** Placeholder when empty */
  placeholder?: string;
  /** Error state (e.g. from form) */
  error?: string;
  /** Optional label for URL input (full mode) */
  urlInputLabel?: string;
  /** Optional placeholder for URL input */
  urlInputPlaceholder?: string;
  className?: string;
}

export function ImageUploadField({
  value,
  onChange,
  size = "md",
  mode = "full",
  accept = "image/*",
  disabled = false,
  placeholder = "Kéo thả ảnh vào đây hoặc nhấn để chọn",
  error,
  urlInputLabel = "Hoặc dán URL ảnh",
  urlInputPlaceholder = "https://...",
  className,
}: ImageUploadFieldProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = React.useState(false);
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(null);

  const hasValue = value !== null && (value.file !== undefined || (value.url ?? "").trim() !== "");
  const displayUrl = value?.file
    ? previewUrl
    : (value?.url?.trim() || null);

  React.useEffect(() => {
    if (value?.file) {
      const url = URL.createObjectURL(value.file);
      setPreviewUrl(url);
      return () => URL.revokeObjectURL(url);
    }
    setPreviewUrl(null);
  }, [value?.file]);

  const clear = () => {
    onChange(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const setFile = (file: File | null) => {
    if (!file) {
      onChange(null);
      return;
    }
    if (!file.type.startsWith("image/")) return;
    onChange({ file });
    if (inputRef.current) inputRef.current.value = "";
  };

  const setUrl = (url: string) => {
    const trimmed = url.trim();
    if (!trimmed) {
      onChange(null);
      return;
    }
    onChange({ url });
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    if (disabled) return;
    const file = e.dataTransfer.files?.[0];
    if (file) setFile(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (disabled) return;
    setDragActive(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setFile(file);
  };

  const sizes = sizeClasses[size];
  const isFull = mode === "full";

  return (
    <div className={cn("space-y-3", className)}>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        disabled={disabled}
        onChange={handleInputChange}
        aria-hidden
      />

      {!hasValue ? (
        <div
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
          onClick={() => !disabled && inputRef.current?.click()}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          className={cn(
            "rounded-lg border-2 border-dashed transition-colors flex flex-col items-center justify-center gap-2 cursor-pointer text-muted-foreground hover:border-primary hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            sizes.zone,
            dragActive && "border-primary bg-muted",
            disabled && "pointer-events-none opacity-50",
            error && "border-destructive"
          )}
        >
          <Upload className="h-8 w-8" />
          <span className="text-sm text-center px-4">{placeholder}</span>
        </div>
      ) : (
        <div
          className={cn(
            "rounded-lg border border-border overflow-hidden bg-muted flex flex-col p-2",
            isFull && "space-y-3"
          )}
        >
          <div className={cn("flex items-center justify-center bg-muted", sizes.preview)}>
            {displayUrl ? (
              <img
                src={displayUrl}
                alt="Preview"
                className={cn("w-full object-contain", sizes.preview)}
              />
            ) : (
              <div className="flex flex-col items-center gap-2 py-6 text-muted-foreground">
                <Loader2 className="h-6 w-6 animate-spin" />
                <span className="text-xs">Đang tải xem trước...</span>
              </div>
            )}
          </div>
          <div className="flex flex-wrap justify-center items-center w-full gap-2">
            <Button
              type="button"
              variant="outline"
              size="xs"
              disabled={disabled}
              onClick={() => inputRef.current?.click()}
              startIcon={<ImagePlus className="h-2 w-2" />}
            >
              Thay ảnh
            </Button>
            <Button
              type="button"
              variant="destructive"
              mode="subtle"
              size="xs"
              disabled={disabled}
              onClick={clear}
              startIcon={<Trash2 className="h-2 w-2" />}
            >
              Xóa
            </Button>
          </div>
        </div>
      )}

      {isFull && (
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-muted-foreground">
            {urlInputLabel}
          </label>
          <Input
            type="url"
            placeholder={urlInputPlaceholder}
            value={value?.url ?? ""}
            disabled={disabled}
            className="h-10"
            onChange={(e) => {
              const v = e.target.value;
              if (v) setUrl(v);
              else if (!value?.file) onChange(null);
            }}
          />
        </div>
      )}

      {error && (
        <p className="text-sm text-destructive">{error}</p>
      )}
    </div>
  );
}
