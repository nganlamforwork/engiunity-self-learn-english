"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChevronDown, ChevronUp, ExternalLink } from "lucide-react";

export function GoogleApiKeyGuide() {
  const [isVisible, setIsVisible] = useState(true);

  if (!isVisible) {
    return (
      <Button 
        variant="link" 
        className="p-0 h-auto text-xs text-muted-foreground hover:text-primary"
        onClick={() => setIsVisible(true)}
      >
        Hướng dẫn lấy Google API Key
      </Button>
    );
  }

  return (
    <Card className="bg-muted/30 border-dashed animate-in fade-in zoom-in-95 duration-300">
      <CardHeader className="pb-2 py-3 px-4 flex flex-row items-center justify-between space-y-0">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          Hướng dẫn lấy Google API Key (Miễn phí)
        </CardTitle>
        <Button 
          variant="ghost" 
          size="sm" 
          className="h-6 w-6 p-0"
          onClick={() => setIsVisible(false)}
        >
          <ChevronUp className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent className="px-4 pb-4 pt-0">
        <ol className="list-decimal list-inside text-xs space-y-2 text-muted-foreground/90">
          <li>
            Truy cập <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline inline-flex items-center gap-0.5">Google AI Studio <ExternalLink className="h-3 w-3" /></a> và đăng nhập bằng tài khoản Google.
          </li>
          <li>
            Nhấn vào nút <strong>"Create API key"</strong> màu xanh.
          </li>
          <li>
            Chọn <strong>"Create API key in new project"</strong> (hoặc dự án có sẵn).
          </li>
          <li>
            Copy đoạn mã Key bắt đầu bằng <code>AI...</code> và dán vào ô nhập bên trên.
          </li>
        </ol>
        <div className="mt-3 flex gap-2">
            <Button 
              size="sm" 
              variant="outline" 
              className="text-xs h-7"
              onClick={() => setIsVisible(false)}
            >
              Tôi đã hiểu (Ẩn hướng dẫn)
            </Button>
        </div>
      </CardContent>
    </Card>
  );
}
