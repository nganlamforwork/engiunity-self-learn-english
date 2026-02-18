import { Alert, AlertDescription } from '@/components/ui/alert';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { SPEAKING_GRADING_MODE_LABELS } from '@/lib/constants/speaking-simulation';
import { GradingMode } from '@/types/speaking-simulation';
import { CheckCircle2, Zap } from 'lucide-react';
import React from 'react';

interface GradingModeSelectorProps {
  value: GradingMode;
  onChange: (mode: GradingMode) => void;
}

export const GradingModeSelector: React.FC<GradingModeSelectorProps> = ({ value, onChange }) => {
  return (
    <div className="space-y-4">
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
              className="flex flex-col items-start justify-between rounded-lg border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-success peer-data-[state=checked]:bg-success/10 transition-all cursor-pointer h-full"
            >
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle2 className="h-5 w-5 text-success" />
                <span className="text-sm font-semibold">{SPEAKING_GRADING_MODE_LABELS[GradingMode.PER_PART]}</span>
              </div>
              <span className="text-xs text-muted-foreground leading-relaxed">
                AI chấm điểm và đưa feedback ngay sau mỗi Part.
              </span>
              <div className="mt-2 flex items-center gap-1.5 text-xs text-success font-medium">
                <Zap className="h-3.5 w-3.5" />
                <span>Phù hợp cho học tập</span>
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
              className="flex flex-col items-start justify-between rounded-lg border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-success peer-data-[state=checked]:bg-success/10 transition-all cursor-pointer h-full"
            >
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle2 className="h-5 w-5 text-success" />
                <span className="text-sm font-semibold">{SPEAKING_GRADING_MODE_LABELS[GradingMode.FINAL]}</span>
              </div>
              <span className="text-xs text-muted-foreground leading-relaxed">
                Hoàn thành tất cả Parts trước khi nhận kết quả.
              </span>
              <div className="mt-2 flex items-center gap-1.5 text-xs text-success font-medium">
                <Zap className="h-3.5 w-3.5" />
                <span>Mô phỏng thi thật</span>
              </div>
            </Label>
          </div>
        </div>
      </RadioGroup>

      {/* Dynamic Mode Info/Warning Box */}
      {value === GradingMode.PER_PART ? (
        <Alert variant="warning">
          <AlertDescription>
            Chế độ này tiêu tốn nhiều request API hơn do hệ thống thực hiện chấm điểm ngay sau mỗi phần thi.
          </AlertDescription>
        </Alert>
      ) : (
        <Alert variant="info">
          <AlertDescription>
            Tối ưu số lượng request (gộp 1 lần), tuy nhiên thời gian xử lý AI ở bước cuối cùng sẽ lâu hơn đáng kể.
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
};
