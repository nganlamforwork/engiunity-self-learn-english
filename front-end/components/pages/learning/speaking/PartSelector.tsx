import { Alert, AlertDescription } from '@/components/ui/alert';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { AlertTriangle } from 'lucide-react';
import React from 'react';

interface PartSelectorProps {
  selectedParts: Record<number, boolean>;
  onChange: (parts: Record<number, boolean>) => void;
}

export const PartSelector: React.FC<PartSelectorProps> = ({ selectedParts, onChange }) => {
  const handlePartToggle = (partNumber: number, checked: boolean) => {
    onChange({
      ...selectedParts,
      [partNumber]: checked,
    });
  };

  const showPart2Warning = selectedParts[2] && !selectedParts[3];
  const showPart3Warning = selectedParts[3] && !selectedParts[2];

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        <div className="flex items-center space-x-3 p-3 rounded-lg border border-border hover:bg-accent/50 transition-colors">
          <Checkbox
            id="part-1"
            checked={selectedParts[1] || false}
            onCheckedChange={(checked) => handlePartToggle(1, checked as boolean)}
          />
          <div className="flex-1">
            <Label htmlFor="part-1" className="font-medium cursor-pointer">
              Part 1: Introduction & Interview
            </Label>
            <p className="text-xs text-muted-foreground mt-0.5">
              4-12 short questions about familiar topics (4-5 minutes)
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3 p-3 rounded-lg border border-border hover:bg-accent/50 transition-colors">
          <Checkbox
            id="part-2"
            checked={selectedParts[2] || false}
            onCheckedChange={(checked) => handlePartToggle(2, checked as boolean)}
          />
          <div className="flex-1">
            <Label htmlFor="part-2" className="font-medium cursor-pointer">
              Part 2: Long Turn (Cue Card)
            </Label>
            <p className="text-xs text-muted-foreground mt-0.5">
              1 minute preparation + 2 minute monologue on a topic
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3 p-3 rounded-lg border border-border hover:bg-accent/50 transition-colors">
          <Checkbox
            id="part-3"
            checked={selectedParts[3] || false}
            onCheckedChange={(checked) => handlePartToggle(3, checked as boolean)}
          />
          <div className="flex-1">
            <Label htmlFor="part-3" className="font-medium cursor-pointer">
              Part 3: Discussion
            </Label>
            <p className="text-xs text-muted-foreground mt-0.5">
              4-8 analytical questions related to Part 2 topic (4-5 minutes)
            </p>
          </div>
        </div>
      </div>

      {(showPart2Warning || showPart3Warning) && (
        <Alert variant="warning" className="border-warning/50 bg-warning/10">
          <AlertTriangle className="h-4 w-4 text-warning" />
          <AlertDescription className="text-sm">
            {showPart2Warning && (
              <span>
                <strong>Lưu ý:</strong> Part 2 và Part 3 thường đi cùng nhau vì chúng chia sẻ cùng chủ đề. 
                Bạn có thể bỏ qua Part 3 nhưng điều này không được khuyến khích trong luyện thi thực tế.
              </span>
            )}
            {showPart3Warning && (
              <span>
                <strong>Lưu ý:</strong> Part 3 yêu cầu Part 2 vì các câu hỏi Part 3 được xây dựng dựa trên chủ đề của Part 2. 
                Vui lòng chọn cả Part 2 để có trải nghiệm luyện tập hoàn chỉnh.
              </span>
            )}
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
};
