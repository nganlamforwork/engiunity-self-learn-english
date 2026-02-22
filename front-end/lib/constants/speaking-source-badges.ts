import type { SourceVariant } from "@/components/ui/source-badge";
import { QuestionsSource } from "@/types/speaking-simulation";

/** Speaking: map QuestionsSource to badge variant + label (table, card, user view). */
export const SPEAKING_SOURCE_BADGE: Record<
  QuestionsSource,
  { variant: SourceVariant; label: string }
> = {
  [QuestionsSource.AI_GENERATED]: { variant: "ai", label: "AI Generated" },
  [QuestionsSource.MANUAL]: { variant: "user", label: "Thủ công" },
  [QuestionsSource.CSV_IMPORT]: { variant: "user", label: "Import CSV" },
};
