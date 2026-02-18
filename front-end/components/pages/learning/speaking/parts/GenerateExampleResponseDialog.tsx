'use client';

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Slider } from "@/components/ui/slider";
import { GradingMode } from "@/types/speaking-simulation";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Info, Sparkles, TrendingUp, Zap } from "lucide-react";
import { useForm } from "react-hook-form";
import * as z from "zod";

const formSchema = z.object({
  mode: z.enum(["CREATE", "REFINE"]),
  targetBandIncrement: z.number().min(0.5).max(2.0),
  scope: z.enum(["PART", "ALL"]),
});

type FormValues = z.infer<typeof formSchema>;

interface GenerateExampleResponseDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onGenerate: (values: FormValues) => void;
  currentBand: number;
  isLoading?: boolean;
  gradingMode: GradingMode;
  defaultScope?: 'PART' | 'ALL';
}

export function GenerateExampleResponseDialog({
  open,
  onOpenChange,
  onGenerate,
  currentBand,
  isLoading,
  gradingMode,
  defaultScope = 'PART',
}: GenerateExampleResponseDialogProps) {
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      mode: "REFINE",
      targetBandIncrement: 1.0,
      scope: gradingMode === GradingMode.FINAL ? "ALL" : (defaultScope || "PART"),
    },
  });

  const scope = form.watch("scope");
  const isFinalMode = gradingMode === GradingMode.FINAL;

  const targetIncrement = form.watch("targetBandIncrement");
  const predictedBand = Math.min(9.0, currentBand + targetIncrement);

  const onSubmit = (values: FormValues) => {
    onGenerate(values);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        <DialogHeader>
          <DialogTitle>
            <Sparkles className="h-5 w-5 fill-current text-primary" />
            Tạo câu trả lời mẫu
          </DialogTitle>
          <DialogDescription>
            Sử dụng AI để tạo các câu trả lời tham khảo, giúp bạn học cách phát triển ý tưởng và nâng cấp từ vựng.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col flex-1 overflow-hidden">
            <DialogBody className="flex-1 overflow-y-auto pr-2">
              <div className="space-y-4">
                <FormField
                  control={form.control}
                  name="scope"
                  render={({ field }) => (
                    <FormItem className="space-y-2">
                      <FormLabel className="text-sm font-bold text-primary flex items-center gap-2">
                         
                         1. Phạm vi tạo gợi ý
                      </FormLabel>
                      <FormControl>
                        <RadioGroup
                          onValueChange={field.onChange}
                          value={field.value}
                          disabled={isFinalMode}
                        className="grid grid-cols-2 gap-2"
                        >
                           <FormItem className="space-y-0">
                             <FormControl>
                               <RadioGroupItem value="PART" className="peer sr-only" id="scope-part" />
                             </FormControl>
                             <Label
                               htmlFor="scope-part"
                               className="flex flex-col items-center justify-center rounded-lg border-2 border-muted bg-popover p-2 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5 transition-all cursor-pointer text-center"
                             >
                                <span className="text-sm font-bold">Phần hiện tại</span>
                                <span className="text-xs mt-1">Chỉ tạo cho riêng Part này</span>
                             </Label>
                           </FormItem>
  
                           <FormItem className="space-y-0">
                             <FormControl>
                               <RadioGroupItem value="ALL" className="peer sr-only" id="scope-all" />
                             </FormControl>
                             <Label
                               htmlFor="scope-all"
                               className="flex flex-col items-center justify-center rounded-lg border-2 border-muted bg-popover p-2 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5 transition-all cursor-pointer text-center"
                             >
                                <span className="text-sm font-bold">Tất cả (Toàn bộ)</span>
                                <span className="text-xs mt-1">Tạo gợi ý cho tất cả Part đã chọn</span>
                             </Label>
                           </FormItem>
                        </RadioGroup>
                      </FormControl>
                      {isFinalMode && (
                        <Alert variant="warning" >
                          <AlertDescription >
                            Bạn đã chọn chế độ <b>Chấm cuối cùng (Final)</b>, hệ thống cần tạo gợi ý cho toàn bộ buổi thi để đảm bảo tính đồng nhất.
                          </AlertDescription>
                        </Alert>
                      )}
                    </FormItem>
                  )}
                />
  
                <FormField
                  control={form.control}
                  name="mode"
                  render={({ field }) => (
                    <FormItem className="space-y-2">
                      <FormLabel className="text-sm font-bold text-primary">2. Chế độ tạo</FormLabel>
                      <FormControl>
                        <RadioGroup
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        className="grid grid-cols-2 gap-2"
                        >
                          <FormItem className="space-y-0">
                            <FormControl>
                              <RadioGroupItem value="REFINE" className="peer sr-only" id="refine" />
                            </FormControl>
                            <Label
                              htmlFor="refine"
                              className="flex flex-col items-start justify-between rounded-lg border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-success peer-data-[state=checked]:bg-success/10 transition-all cursor-pointer h-full"
                            >
                              <div className="flex items-center gap-2 mb-2">
                                <CheckCircle2 className="h-5 w-5 text-success" />
                                <span className="text-sm font-semibold">Refine (Cải thiện)</span>
                              </div>
                              <span className="text-xs text-muted-foreground leading-relaxed">
                                Chỉnh sửa và nâng cấp trực tiếp từ câu trả lời của bạn để đạt được band cao hơn.
                              </span>
                              <div className="mt-2 flex items-center gap-1.5 text-xs text-success font-medium">
                                <Zap className="h-3.5 w-3.5" />
                                <span>Tối ưu từ vựng & ngữ pháp</span>
                              </div>
                            </Label>
                          </FormItem>
  
                          <FormItem className="space-y-0">
                            <FormControl>
                              <RadioGroupItem value="CREATE" className="peer sr-only" id="create" />
                            </FormControl>
                            <Label
                              htmlFor="create"
                              className="flex flex-col items-start justify-between rounded-lg border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-success peer-data-[state=checked]:bg-success/10 transition-all cursor-pointer h-full"
                            >
                              <div className="flex items-center gap-2 mb-2">
                                <CheckCircle2 className="h-5 w-5 text-success" />
                                <span className="text-sm font-semibold">Create (Khởi tạo mới)</span>
                              </div>
                              <span className="text-xs text-muted-foreground leading-relaxed">
                                Tạo ra các câu trả lời hoàn toàn mới dựa trên chủ đề và trình độ mục tiêu.
                              </span>
                              <div className="mt-2 flex items-center gap-1.5 text-xs text-success font-medium">
                                <Zap className="h-3.5 w-3.5" />
                                <span>Mở rộng ý tưởng mới</span>
                              </div>
                            </Label>
                          </FormItem>
                        </RadioGroup>
                      </FormControl>
                    </FormItem>
                  )}
                />
  
                <FormField
                  control={form.control}
                  name="targetBandIncrement"
                  render={({ field }) => (
                    <FormItem>
                      <div className="flex items-center justify-between">
                        <FormLabel className="text-sm font-bold text-primary">3. Mức tăng band mục tiêu</FormLabel>
                        <div className="flex items-center gap-2">
                          <Badge variant={field.value >= 1.5 ? "warning" : "secondary"} className="text-sm">
                            +{field.value.toFixed(1)}
                          </Badge>
                          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-primary/5 border border-primary/10">
                            <span className="text-xs font-semibold text-muted-foreground/60 line-through">{currentBand.toFixed(1)}</span>
                            <TrendingUp className="h-3 w-3 text-primary" />
                            <span className="text-sm font-semibold text-primary">{predictedBand.toFixed(1)}</span>
                          </div>
                        </div>
                      </div>
                      <FormControl>
                        <Slider
                          min={0.5}
                          max={Math.min(2.0, 9.0 - currentBand)}
                          step={0.5}
                          value={[field.value]}
                          onValueChange={(vals) => field.onChange(vals[0])}
                          className="py-2"
                        />
                      </FormControl>
                      <FormDescription className="flex items-center gap-2 text-xs">
                        <Info className="h-3 w-3" />
                        Đề xuất tăng từ 0.5 - 1.0 để đạt hiệu quả học tập tốt nhất.
                      </FormDescription>
                    </FormItem>
                  )}
                />
              </div>
            </DialogBody>
  
            <DialogFooter className="border-t mt-4">
              <Button
                type="button"
                variant="ghost"
                onClick={() => onOpenChange(false)}
                disabled={isLoading}
              >
                Hủy
              </Button>
              <Button type="submit" disabled={isLoading} className="min-w-[120px]">
                {isLoading ? "Đang xử lý..." : "Bắt đầu tạo"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
