import { Badge } from "@/components/ui/badge";
import { getFeatureInfo } from "@/constants/ai-usage";
import { History } from "lucide-react";
import Link from "next/link";
import * as React from "react";

interface MetadataRendererProps {
  record: any;
}

export const MetadataRenderer: React.FC<MetadataRendererProps> = ({ record }) => {
  const featureInfo = getFeatureInfo(record.feature);
  
  // Only render if it's a CAM Method or Speaking Simulation feature
  if (featureInfo.group !== "CAM_METHOD" && featureInfo.group !== "SPEAKING_SIMULATION") return null;

  const isCamMethod = featureInfo.group === "CAM_METHOD";

  return (
    <div className="sm:col-span-3 space-y-3">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <History size={14} />
        <span>Thông tin ngữ cảnh ({isCamMethod ? "CAM Method" : "Speaking Simulation"})</span>
      </div>
      <div className="bg-muted rounded-lg border p-4 grid grid-cols-2 sm:grid-cols-5 gap-4">
        {(record.metadata?.id || record.metadata?.sessionId) && (
          <div className="space-y-1 col-span-2">
            <p className="text-xs font-semibold text-muted-foreground">Mã phiên học</p>
            <Link 
              href={isCamMethod 
                ? `/learning/vocabulary/cam-method/sessions/${record.metadata.id || record.metadata.sessionId}`
                : `/learning/speaking/simulation/sessions/${record.metadata.id || record.metadata.sessionId}`
              }
              title="Đi tới chi tiết phiên học"
              className="text-sm font-semibold text-primary hover:underline font-mono"
            >
              {record.metadata.id || record.metadata.sessionId}
            </Link>
          </div>
        )}
        {(record.metadata?.topic || record.metadata?.part1Topic || record.metadata?.part2And3Topic) && (
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">Chủ đề</p>
            <p className="text-sm font-semibold">
              {record.metadata.topic || record.metadata.part1Topic || record.metadata.part2And3Topic}
            </p>
          </div>
        )}
        {(record.metadata?.subTopic || record.metadata?.part1Subtopic || record.metadata?.part2And3Subtopic) && (
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">Chủ đề phụ</p>
            <p className="text-sm font-semibold">
              {record.metadata.subTopic || record.metadata.part1Subtopic || record.metadata.part2And3Subtopic}
            </p>
          </div>
        )}
        {record.metadata?.level && (
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">Trình độ</p>
            <Badge variant="brandPrimary" mode="subtle" size="sm">{record.metadata.level}</Badge>
          </div>
        )}
        {isCamMethod && record.metadata?.vocabCount && (
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">Số lượng từ</p>
            <p className="text-sm font-semibold">{record.metadata.vocabCount} mục tiêu</p>
          </div>
        )}
        {!isCamMethod && record.metadata?.partNumber && (
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">Phần thi</p>
            <p className="text-sm font-semibold">Part {record.metadata.partNumber}</p>
          </div>
        )}
        {!isCamMethod && record.metadata?.wordCount && (
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">Số lượng từ</p>
            <p className="text-sm font-semibold">{record.metadata.wordCount} từ</p>
          </div>
        )}
        {!isCamMethod && record.metadata?.selectedParts && (
          <div className="sm:col-span-5 space-y-1.5">
            <p className="text-xs text-muted-foreground">Các phần thi được chọn</p>
            <div className="flex flex-wrap gap-1.5">
              {record.metadata.selectedParts.replace(/[\[\]\s]/g, '').split(',').map((part: string) => (
                <Badge key={part} variant="outline" size="sm" className="bg-background/50">
                  Part {part}
                </Badge>
              ))}
            </div>
          </div>
        )}
        {isCamMethod && record.metadata?.vocabList && (
          <div className="sm:col-span-5 space-y-1.5">
            <p className="text-xs text-muted-foreground">Danh sách từ vựng</p>
            <div className="flex flex-wrap gap-1.5">
              {record.metadata.vocabList.split(',').map((word: string, i: number) => (
                <Badge key={i} variant="info" mode="subtle" size="sm">
                  {word.trim()}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
