import { Badge, BadgeProps } from "@/components/ui/badge";
import { WritingTaskDifficulty } from "@/types/writing";

interface DifficultyBadgeProps extends Omit<BadgeProps, "variant" | "children"> {
  difficulty: WritingTaskDifficulty | null | undefined;
}

const DIFFICULTY_CONFIG: Record<
  WritingTaskDifficulty,
  { label: string; variant: "success" | "warning" | "destructive" }
> = {
  EASY: { label: "Dễ", variant: "success" },
  MEDIUM: { label: "Trung bình", variant: "warning" },
  HARD: { label: "Khó", variant: "destructive" },
};

export const DifficultyBadge = ({ difficulty, ...props }: DifficultyBadgeProps) => {
  if (!difficulty) return null;

  const config = DIFFICULTY_CONFIG[difficulty];

  // Provide sensible defaults for this specific badge that can be overridden by props
  return (
    <Badge
      variant={config.variant}
      rounded="full"
      mode="subtle"
      {...props}
    >
      {config.label}
    </Badge>
  );
};
