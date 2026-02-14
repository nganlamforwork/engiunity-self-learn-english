import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { GradingMode } from '@/types/speaking-simulation';
import { CheckCircle2, Zap } from 'lucide-react';
import React from 'react';

interface GradingModeSelectorProps {
  value: GradingMode;
  onChange: (mode: GradingMode) => void;
}

export const GradingModeSelector: React.FC<GradingModeSelectorProps> = ({ value, onChange }) => {
  return (
    <div className="space-y-3">
      <RadioGroup value={value} onValueChange={(val) => onChange(val as GradingMode)}>
        <div className="grid gap-4 sm:grid-cols-2">
          {/* PER_PART Mode */}
          <div className="relative">
            <RadioGroupItem
              value={GradingMode.PER_PART}
              id="per-part"
              className="peer sr-only"
            />
            <Label
              htmlFor="per-part"
              className="flex flex-col items-start justify-between rounded-lg border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/10 transition-all cursor-pointer h-full"
            >
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle2 className="h-5 w-5 text-primary" />
                <span className="text-base font-semibold">Chấm từng Part</span>
              </div>
              <span className="text-sm text-muted-foreground leading-relaxed">
                AI chấm điểm và đưa feedback ngay sau mỗi Part. Phù hợp cho học tập và cải thiện dần.
              </span>
              <div className="mt-3 flex items-center gap-1.5 text-xs text-primary font-medium">
                <Zap className="h-3.5 w-3.5" />
                <span>Học tập hiệu quả</span>
              </div>
            </Label>
          </div>

          {/* FINAL Mode */}
          <div className="relative">
            <RadioGroupItem
              value={GradingMode.FINAL}
              id="final"
              className="peer sr-only"
            />
            <Label
              htmlFor="final"
              className="flex flex-col items-start justify-between rounded-lg border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/10 transition-all cursor-pointer h-full"
            >
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle2 className="h-5 w-5 text-primary" />
                <span className="text-base font-semibold">Chấm cuối cùng</span>
              </div>
              <span className="text-sm text-muted-foreground leading-relaxed">
                Hoàn thành tất cả Parts trước khi nhận kết quả. Mô phỏng bài thi thực tế.
              </span>
              <div className="mt-3 flex items-center gap-1.5 text-xs text-primary font-medium">
                <Zap className="h-3.5 w-3.5" />
                <span>Mô phỏng thi thật</span>
              </div>
            </Label>
          </div>
        </div>
      </RadioGroup>
    </div>
  );
};
