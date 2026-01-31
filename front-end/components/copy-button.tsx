"use client";

import React, { useState } from "react";
import { Copy, Check } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Button } from "./ui/button";

interface CopyButtonProps {
  text: string;
  className?: string;
  iconSize?: number;
}

export function CopyButton({ text, className, iconSize = 14 }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success("Đã sao chép vào bộ nhớ tạm");
      
      setTimeout(() => {
        setCopied(false);
      }, 3000);
    } catch (err) {
      toast.error("Không thể sao chép");
    }
  };

  return (
    <button
      onClick={handleCopy}
      disabled={copied}
      className={cn(
        "inline-flex items-center justify-center rounded-md p-1 transition-colors focus-visible:outline-none disabled:pointer-events-none disabled:opacity-100",
        !copied && "hover:bg-muted",
        className
      )}
      title={copied ? "Đã sao chép" : "Sao chép"}
    >
      {copied ? (
        <Check className="text-green-500 animate-in zoom-in duration-300" size={iconSize} />
      ) : (
        <Copy className="text-muted-foreground group-hover:text-primary transition-colors" size={iconSize} />
      )}
    </button>
  );
}
