import type { SourceVariant } from "@/components/ui/source-badge";
import type { TaskSource } from "@/types/writing";

/** Writing: map TaskSource to badge variant + label (admin and user view). */
export const WRITING_TASK_SOURCE_BADGE: Record<
  TaskSource,
  { variant: SourceVariant; label: string }
> = {
  SYSTEM: { variant: "system", label: "Hệ thống" },
  AI: { variant: "ai", label: "AI" },
  USER: { variant: "user", label: "Chính bạn" },
};
