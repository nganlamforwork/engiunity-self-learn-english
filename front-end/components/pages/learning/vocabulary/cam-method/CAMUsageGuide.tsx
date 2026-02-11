import React from 'react';
import { motion } from 'framer-motion';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Info, AlertCircle, Wand2, MousePointer2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export const CAMUsageGuide = () => {
  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h2 className="text-3xl font-black tracking-tight font-raleway">Hướng dẫn sử dụng</h2>
        <p className="text-muted-foreground font-medium">Các quy tắc và chế độ khởi tạo phiên học.</p>
      </div>

      <div className="grid gap-6">
        <div className="grid md:grid-cols-2 gap-6">
          <motion.div whileHover={{ y: -5 }}>
            <Card className="border-none bg-blue-50/50 shadow-sm hover:shadow-md transition-all">
              <CardHeader className="flex flex-row items-center gap-4 space-y-0 p-6 pb-2">
                <div className="p-3 rounded-xl bg-blue-500 text-white shadow-blue-200 shadow-lg">
                  <Wand2 size={24} />
                </div>
                <CardTitle className="text-xl font-bold font-raleway">Auto AI Generation</CardTitle>
              </CardHeader>
              <CardContent className="p-6 pt-2">
                <CardDescription className="text-sm font-medium leading-relaxed">
                  Bạn chỉ cần nhập Chủ đề (Topic), Cấp độ (Level) và Số lượng từ. 
                  AI sẽ tự động chọn lọc những từ vựng phù hợp nhất, đảm bảo tính chủ đề và độ khó.
                </CardDescription>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div whileHover={{ y: -5 }}>
            <Card className="border-none bg-orange-50/50 shadow-sm hover:shadow-md transition-all">
              <CardHeader className="flex flex-row items-center gap-4 space-y-0 p-6 pb-2">
                <div className="p-3 rounded-xl bg-orange-500 text-white shadow-orange-200 shadow-lg">
                  <MousePointer2 size={24} />
                </div>
                <CardTitle className="text-xl font-bold font-raleway">Manual Entry</CardTitle>
              </CardHeader>
              <CardContent className="p-6 pt-2">
                <CardDescription className="text-sm font-medium leading-relaxed">
                  Dành cho khi bạn có sẵn một danh sách từ vựng từ bài đọc hoặc video. 
                  Nhập danh sách của riêng bạn và để AI lo phần còn lại (Định nghĩa, Ngữ cảnh).
                </CardDescription>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
        >
          <Alert className="bg-palette-red/10 border-none shadow-sm p-6 overflow-hidden relative">
            <div className="absolute top-0 right-0 w-24 h-24 bg-palette-red/5 rounded-full blur-2xl -mr-12 -mt-12" />
            <AlertCircle className="h-6 w-6 text-palette-red mt-1" />
            <AlertTitle className="text-palette-red text-lg font-black font-raleway ml-3 mb-2 tracking-tight">Quy tắc "Rule of 3"</AlertTitle>
            <AlertDescription className="text-muted-foreground text-sm font-medium ml-3 leading-relaxed">
              Ở giai đoạn <strong>Discovery</strong>, bạn có tối đa <strong>3 lượt hành động</strong> 
              (Chỉnh sửa từ, tái tạo danh sách) trước khi danh sách từ vựng bị "khóa" hoàn toàn 
              để đảm bảo tính nhất quán cho các giai đoạn Immersion và Production.
            </AlertDescription>
          </Alert>
        </motion.div>

        <div className="flex items-start gap-4 p-6 rounded-3xl bg-secondary/20 text-sm border border-border/50">
          <div className="p-2 rounded-lg bg-primary/10 text-primary shrink-0">
            <Info className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <p className="font-bold text-base font-raleway">Lưu ý về Audio</p>
            <p className="text-muted-foreground font-medium leading-relaxed">
              Hệ thống cung cấp hỗ trợ giọng đọc (TTS) cho tất cả từ vựng, câu ví dụ và đoạn văn immersion. 
              Chúng tôi không lưu trữ file âm thanh mà tạo ra trực tiếp trên trình duyệt hoặc qua Azure Neural TTS.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
