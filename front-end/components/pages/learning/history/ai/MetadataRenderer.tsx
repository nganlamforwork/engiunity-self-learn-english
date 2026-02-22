import { Badge } from "@/components/ui/badge";
import { AI_FEATURE_GROUPS, getFeatureInfo } from "@/constants/ai-usage";
import { getSubtypeLabel } from "@/lib/constants/writing-task-subtypes";
import { History, Info } from "lucide-react";
import Link from "next/link";
import * as React from "react";

interface MetadataRendererProps {
  record: any;
}

/**
 * Registry of specialized metadata renderers based on feature group
 */
const RENDERERS: Record<string, React.FC<{ metadata: any }>> = {
  CAM_METHOD: ({ metadata }) => <CamMethodMetadata metadata={metadata} />,
  SPEAKING_SIMULATION: ({ metadata }) => <SpeakingSimulationMetadata metadata={metadata} />,
  WRITING_SIMULATION: ({ metadata }) => <WritingSimulationMetadata metadata={metadata} />,
  GENERAL: ({ metadata }) => <GeneralMetadata metadata={metadata} />,
};

/**
 * Feature-specific renderers (override group when metadata shape differs)
 */
const FEATURE_RENDERERS: Record<string, React.FC<{ metadata: any }>> = {
  SPEAKING_EXAMPLE_RESPONSE_GEN: ({ metadata }) => <SpeakingExampleResponseMetadata metadata={metadata} />,
};

export const MetadataRenderer: React.FC<MetadataRendererProps> = ({ record }) => {
  const featureInfo = getFeatureInfo(record.feature);
  const Renderer = FEATURE_RENDERERS[record.feature] ?? RENDERERS[featureInfo.group];
  
  if (!Renderer || !record.metadata) return null;

  return (
    <div className="sm:col-span-3 space-y-3">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <History size={14} />
        <span>Thông tin ngữ cảnh ({AI_FEATURE_GROUPS[featureInfo.group].label})</span>
      </div>
      <Renderer metadata={record.metadata} />
    </div>
  );
};

/**
 * Specialized renderer for CAM_METHOD group
 */
const CamMethodMetadata: React.FC<{ metadata: any }> = ({ metadata }) => {
  const sessionId = metadata.id || metadata.sessionId;
  
  return (
    <div className="bg-muted rounded-xl p-4 grid grid-cols-2 sm:grid-cols-5 gap-4">
      {sessionId && (
        <div className="space-y-1 col-span-2">
          <p className="text-xs font-semibold text-muted-foreground">Mã phiên học</p>
          <Link 
            href={`/learning/vocabulary/cam-method/sessions/${sessionId}`}
            title="Đi tới chi tiết phiên học"
            className="text-sm font-semibold text-primary hover:underline font-mono"
          >
            {sessionId}
          </Link>
        </div>
      )}
      {metadata.topic && (
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground">Chủ đề</p>
          <p className="text-sm font-semibold">{metadata.topic}</p>
        </div>
      )}
      {metadata.subTopic && (
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground">Chủ đề phụ</p>
          <p className="text-sm font-semibold">{metadata.subTopic}</p>
        </div>
      )}
      {metadata.level && (
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground">Trình độ</p>
          <Badge variant="brandPrimary" mode="subtle" size="sm">{metadata.level}</Badge>
        </div>
      )}
      {metadata.vocabCount && (
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground">Số lượng từ</p>
          <p className="text-sm font-semibold">{metadata.vocabCount} mục tiêu</p>
        </div>
      )}
      {metadata.vocabList && (
        <div className="sm:col-span-5 space-y-1.5 pt-2 border-t border-brand-primary/10">
          <p className="text-xs text-muted-foreground font-semibold">Danh sách từ vựng</p>
          <div className="flex flex-wrap gap-1.5">
            {metadata.vocabList.split(',').map((word: string, i: number) => (
              <Badge key={i} variant="info" mode="subtle" size="sm">
                {word.trim()}
              </Badge>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

/**
 * Specialized renderer for SPEAKING_EXAMPLE_RESPONSE_GEN (same style as SPEAKING_SIMULATION)
 */
const SpeakingExampleResponseMetadata: React.FC<{ metadata: any }> = ({ metadata }) => {
  const sessionId = metadata.id || metadata.sessionId;
  const modeLabel = metadata.mode === "CREATE" ? "Tạo mới hoàn toàn" : metadata.mode === "REFINE" ? "Cải thiện câu trả lời" : metadata.mode;

  return (
    <div className="bg-muted rounded-xl p-4 flex flex-wrap gap-x-8 gap-y-4">
      {sessionId && (
        <div className="space-y-1 min-w-[200px]">
          <p className="text-xs font-semibold text-muted-foreground">Mã phiên học</p>
          <Link
            href={`/learning/speaking/simulation/sessions/${sessionId}`}
            title="Đi tới chi tiết phiên học"
            className="text-sm font-semibold text-primary hover:underline font-mono"
          >
            {sessionId}
          </Link>
        </div>
      )}
      {metadata.partNumber != null && (
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground">Phần thi</p>
          <p className="text-sm font-semibold">Part {metadata.partNumber}</p>
        </div>
      )}
      {(metadata.partSelect ?? metadata.selectedParts) != null && (
        <div className="space-y-1.5">
          <p className="text-xs text-muted-foreground font-semibold">Các phần được tạo mẫu</p>
          <div className="flex flex-wrap gap-1.5">
            {(typeof (metadata.partSelect ?? metadata.selectedParts) === "string"
              ? (metadata.partSelect ?? metadata.selectedParts).replace(/[\[\]\s]/g, "").split(",")
              : Array.isArray(metadata.partSelect ?? metadata.selectedParts)
                ? (metadata.partSelect ?? metadata.selectedParts)
                : []
            ).map((part: string | number) => (
              <Badge key={part} variant="info" mode="subtle" size="sm">
                Part {part}
              </Badge>
            ))}
          </div>
        </div>
      )}
      {metadata.bandIncrement != null && metadata.bandIncrement !== "" && (
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground">Mức band mục tiêu (+)</p>
          <p className="text-sm font-semibold">+{metadata.bandIncrement} band</p>
        </div>
      )}
      {metadata.mode && (
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground">Chế độ</p>
          <Badge variant="info" mode="subtle" size="sm">
            {modeLabel}
          </Badge>
        </div>
      )}
    </div>
  );
};

/**
 * Specialized renderer for SPEAKING_SIMULATION group
 */
const SpeakingSimulationMetadata: React.FC<{ metadata: any }> = ({ metadata }) => {
  const sessionId = metadata.id || metadata.sessionId;

  return (
    <div className="bg-muted rounded-xl p-4 flex flex-wrap gap-x-8 gap-y-4">
      {sessionId && (
        <div className="space-y-1 min-w-[200px]">
          <p className="text-xs font-semibold text-muted-foreground">Mã phiên học</p>
          <Link 
            href={`/learning/speaking/simulation/sessions/${sessionId}`}
            title="Đi tới chi tiết phiên học"
            className="text-sm font-semibold text-primary hover:underline font-mono"
          >
            {sessionId}
          </Link>
        </div>
      )}

      {metadata.part1Topic && (
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground">Chủ đề (Part 1)</p>
          <p className="text-sm font-semibold truncate max-w-[200px]" title={metadata.part1Topic}>{metadata.part1Topic}</p>
        </div>
      )}

      {metadata.part1Subtopic && (
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground">Chủ đề phụ (Part 1)</p>
          <p className="text-sm font-semibold truncate max-w-[200px]" title={metadata.part1Subtopic}>{metadata.part1Subtopic}</p>
        </div>
      )}

      {metadata.part2And3Topic && (
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground">Chủ đề (Part 2 & 3)</p>
          <p className="text-sm font-semibold truncate max-w-[200px]" title={metadata.part2And3Topic}>{metadata.part2And3Topic}</p>
        </div>
      )}

      {metadata.part2And3Subtopic && (
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground">Chủ đề phụ (Part 2 & 3)</p>
          <p className="text-sm font-semibold truncate max-w-[200px]" title={metadata.part2And3Subtopic}>{metadata.part2And3Subtopic}</p>
        </div>
      )}

      {/* Fallbacks for generic topic/subtopic if part-specific ones are missing */}
      {!metadata.part1Topic && !metadata.part2And3Topic && metadata.topic && (
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground">Chủ đề</p>
          <p className="text-sm font-semibold truncate max-w-[200px]" title={metadata.topic}>{metadata.topic}</p>
        </div>
      )}

      {!metadata.part1Subtopic && !metadata.part2And3Subtopic && metadata.subTopic && (
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground">Chủ đề phụ</p>
          <p className="text-sm font-semibold truncate max-w-[200px]" title={metadata.subTopic}>{metadata.subTopic}</p>
        </div>
      )}

      {metadata.partNumber && (
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground">Phần thi</p>
          <p className="text-sm font-semibold">Part {metadata.partNumber}</p>
        </div>
      )}

      {metadata.selectedParts && (
        <div className="w-full space-y-1.5">
          <p className="text-xs text-muted-foreground font-semibold">Các phần thi được chọn</p>
          <div className="flex flex-wrap gap-1.5">
            {(typeof metadata.selectedParts === 'string' 
              ? metadata.selectedParts.replace(/[\[\]\s]/g, '').split(',') 
              : Array.isArray(metadata.selectedParts) ? metadata.selectedParts : []
            ).map((part: string | number) => (
              <Badge key={part} variant="info" mode="subtle" size="sm">
                Part {part}
              </Badge>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

/**
 * Specialized renderer for WRITING_SIMULATION group
 */
const WritingSimulationMetadata: React.FC<{ metadata: any }> = ({ metadata }) => {
  const taskId = metadata.id || metadata.taskId;
  const attemptId = metadata.attemptId;
  const modeLabel = metadata.mode === "CREATE" ? "Tạo mới hoàn toàn" : metadata.mode === "REFINE" ? "Cải thiện câu trả lời" : metadata.mode;
  
  return (
    <div className="bg-muted rounded-xl p-4 flex flex-wrap gap-x-8 gap-y-4">
      {taskId && (
        <div className="space-y-1 col-span-2">
          <p className="text-xs font-semibold text-muted-foreground">Mã đề bài</p>
          <Link 
            href={`/learning/writing/test?previewTaskId=${taskId}`}
            title="Xem chi tiết đề bài trong danh sách"
            className="text-sm font-semibold text-primary hover:underline font-mono"
          >
            {taskId}
          </Link>
        </div>
      )}

      {attemptId && (
        <div className="space-y-1 col-span-2">
          <p className="text-xs font-semibold text-muted-foreground">Mã lượt làm</p>
          <Link 
            href={`/learning/writing/task/${taskId}/history/${attemptId}`}
            title="Xem chi tiết lượt chấm chữa"
            className="text-sm font-semibold text-brand-primary hover:underline font-mono"
          >
            {attemptId}
          </Link>
        </div>
      )}

      {metadata.mode && (
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground">Chế độ</p>
          <Badge variant="info" mode="subtle" size="sm">
            {modeLabel}
          </Badge>
        </div>
      )}

      {metadata.targetBand != null && (
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground">Band mục tiêu</p>
          <p className="text-sm font-semibold">Band {metadata.targetBand}</p>
        </div>
      )}

      {metadata.currentBand != null && (
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground">Band hiện tại</p>
          <p className="text-sm font-semibold">Band {metadata.currentBand}</p>
        </div>
      )}

      {metadata.bandIncrement != null && (
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground">Mức tăng (+)</p>
          <p className="text-sm font-semibold text-success">+{metadata.bandIncrement} band</p>
        </div>
      )}

      {metadata.topic && (
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground">Chủ đề</p>
          <p className="text-sm font-semibold truncate max-w-[200px]" title={metadata.topic}>{metadata.topic}</p>
        </div>
      )}

      {metadata.taskType && (
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground">Loại</p>
          <Badge variant="cyan" mode="subtle" size="sm" rounded="full">
            {metadata.taskType === 'TASK_1' ? "Task 1" : "Task 2"}
          </Badge>
        </div>
      )}

      {metadata.taskSubtype && (
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground">Dạng bài</p>
          <p className="text-sm font-semibold truncate max-w-[150px]" title={metadata.taskSubtype}>
            {getSubtypeLabel(metadata.taskSubtype)}
          </p>
        </div>
      )}

      {metadata.difficulty != null && (
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground">Độ khó</p>
          <p className="text-sm font-semibold text-primary">{metadata.difficulty}/10</p>
        </div>
      )}
    </div>
  );
};

/**
 * General fallback renderer
 */
const GeneralMetadata: React.FC<{ metadata: any }> = ({ metadata }) => {
  return (
    <div className="bg-muted rounded-lg border p-3 flex items-start gap-3">
      <Info size={16} className="text-muted-foreground mt-0.5" />
      <div className="space-y-2 w-full">
        <p className="text-xs font-semibold text-muted-foreground border-b pb-1">Chi tiết kỹ thuật</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
           {Object.entries(metadata).map(([key, value]) => (
             <div key={key} className="text-[10px] bg-background/50 border px-2 py-1 rounded flex justify-between items-center gap-2">
                <span className="text-muted-foreground font-medium uppercase tracking-wider">{key}</span> 
                <span className="font-mono text-foreground truncate max-w-[150px]" title={String(value)}>{String(value)}</span>
             </div>
           ))}
        </div>
      </div>
    </div>
  );
};
